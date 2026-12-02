"""Exercise the deployed page layout and compare actual WebGL renders in headless Chrome."""

import argparse
import base64
import contextlib
import functools
import json
import os
from pathlib import Path
import shutil
import socket
import subprocess
import threading
import time
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.error import HTTPError, URLError
from urllib.request import ProxyHandler, Request, build_opener


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


class LocalServer(ThreadingHTTPServer):
    daemon_threads = True

    def handle_error(self, request, client_address):
        # A user moving their camera may cancel in-flight resource requests.
        pass


def await_result(test, timeout, description):
    end = time.monotonic() + timeout
    while time.monotonic() < end:
        value = test()
        if value:
            return value
        time.sleep(0.5)
    raise RuntimeError("Timed out waiting for " + description)


class Driver:
    def __init__(self, port):
        self.base = f"http://127.0.0.1:{port}"
        self.session = ""
        self.http = build_opener(ProxyHandler({}))

    def call(self, method, endpoint, body=None):
        request = Request(self.base + endpoint, data=json.dumps(body).encode() if body is not None else None,
                          headers={"Content-Type": "application/json"}, method=method)
        try:
            with self.http.open(request, timeout=100) as response:
                return json.load(response)["value"]
        except HTTPError as error:
            raise RuntimeError(error.read().decode()[:3000]) from error

    def started(self):
        try:
            return self.call("GET", "/status")["ready"]
        except URLError:
            return False

    def run(self, script, *args):
        return self.call("POST", self.session + "/execute/sync", {"script":script, "args":args})

    def open(self, url):
        self.call("POST", self.session + "/url", {"url":url})

    def screenshot(self, path):
        data = self.call("GET", self.session + "/screenshot")
        path.write_bytes(base64.b64decode(data))


SCENE = """
const frame = document.querySelector('iframe');
const w = frame?.contentWindow;
const v = w?.villageViewer;
const p = w?.lightingPilot;
"""

PIXEL_TEST = SCENE + """
const diagnostics = v.diagnostics();
const gl = v.renderer.getContext();
const width = gl.drawingBufferWidth, height = gl.drawingBufferHeight;
const lights = arguments[0], off = lights.map(light => ({...light, enabled:false}));
const housings=v.scene.getObjectByName('pilot-fixtures');
if(!housings) throw new Error('Fixture group missing');
housings.visible=false; // Compare illuminated village surfaces, excluding glowing bulbs.
// Same task, camera and model surfaces for all three captures. No asynchronous tile updates intervene.
function render(settings) {
  p.apply(settings);
  v.renderer.render(v.scene,v.camera);
  const bytes=new Uint8Array(width*height*4);
  gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
  return bytes;
}
const dark=render(off), lit=render(lights);
const singles=lights.map((_,n)=>render(lights.map((s,i)=>({...s,enabled:i===n}))));
const darkAgain=render(off);
housings.visible=true;
p.apply(lights);
let changed=0, brighter=0, repeat=0, sampled=0, textured=0, peak=0;
const stride=Math.max(1,Math.round(Math.min(width,height)/200));
const blocks=new Set(), colors=new Set();
const perLamp=[0,0,0], scores=new Uint8Array(Math.ceil(width/stride)*Math.ceil(height/stride));
const sampleWidth=Math.ceil(width/stride), sampleHeight=Math.ceil(height/stride);
for(let y=0;y<height;y+=stride){
  for(let x=0;x<width;x+=stride){
    const i=(y*width+x)*4;
    const delta=lit[i]+lit[i+1]+lit[i+2]-dark[i]-dark[i+1]-dark[i+2];
    const difference=Math.max(Math.abs(lit[i]-dark[i]),Math.abs(lit[i+1]-dark[i+1]),Math.abs(lit[i+2]-dark[i+2]));
    const drift=Math.max(Math.abs(dark[i]-darkAgain[i]),Math.abs(dark[i+1]-darkAgain[i+1]),Math.abs(dark[i+2]-darkAgain[i+2]));
    if(difference>5) scores[sampled]=1;
    singles.forEach((s,n)=>{
      if(s[i]+s[i+1]+s[i+2]-dark[i]-dark[i+1]-dark[i+2]>6) perLamp[n]++;
    });
    sampled++;
    if(difference>5){changed++; blocks.add(Math.floor(x*8/width)+','+Math.floor(y*8/height));}
    if(delta>7) brighter++;
    if(drift>5) repeat++;
    peak=Math.max(peak,difference);
    if(lit[i+3]) { textured++; colors.add(((lit[i]>>3)*1024)+((lit[i+1]>>3)*32)+(lit[i+2]>>3)); }
  }
}
let largestPatch=0;
for(let j=0;j<scores.length;j++){
  if(!scores[j]) continue;
  let cells=0, stack=[j]; scores[j]=0;
  while(stack.length){
    const at=stack.pop(), col=at%sampleWidth;
    cells++;
    const neighbors=[];
    if(col) neighbors.push(at-1);
    if(col+1<sampleWidth) neighbors.push(at+1);
    if(at>=sampleWidth) neighbors.push(at-sampleWidth);
    if(at+sampleWidth<sampleWidth*sampleHeight) neighbors.push(at+sampleWidth);
    for(const n of neighbors) if(scores[n]){scores[n]=0;stack.push(n);}
  }
  largestPatch=Math.max(largestPatch,cells);
}
const programs=(v.renderer.info.programs||[]).filter(program=>program.diagnostics?.runnable===false).length;
return {width,height,visibleParts:diagnostics.visibleParts,loaded:diagnostics.loaded,mode:diagnostics.mode,
        changedPct:100*changed/sampled,brighterPct:100*brighter/sampled,controlNoisePct:100*repeat/sampled,
        coveredBlocks:blocks.size,peak,largestPatch,perLamp,opaquePct:100*textured/sampled,quantizedColors:colors.size,badPrograms:programs,
        tileErrors:diagnostics.errors?.length || 0, glLost:gl.isContextLost()};
"""


def verify(driver, url, results_dir):
    driver.open(url)
    await_result(lambda: driver.run(SCENE+"return Boolean(p?.ready && v?.ready && document.querySelector('#scene-loading')?.hidden)"), 150, "pilot startup")
    ui = driver.run("""
        return {sliders:document.querySelectorAll('input[type=range]').length,
          desktopOverflow:document.documentElement.scrollWidth>innerWidth+2};
    """)
    if ui["sliders"] < 1 or ui["desktopOverflow"]:
        raise RuntimeError("Pilot controls or desktop layout failed: " + str(ui))
    spots = SCENE + "const spots=v.scene.children.filter(x=>x.isSpotLight);"
    driver.run("""
        const preset=document.getElementById('scenario');
        preset.value='entrance'; preset.dispatchEvent(new Event('change',{bubbles:true}));
    """)
    await_result(lambda:driver.run(spots + "return spots.length===3 && spots[0].intensity>0 && spots.slice(1).every(s=>s.intensity===0);"),
                 8,"entrance-only lighting scenario in 3D")
    driver.run("document.getElementById('power').click()")
    await_result(lambda:driver.run(spots+"return spots.every(s=>s.intensity===0)"),8,"single fixture power switch in 3D")
    driver.run("document.getElementById('power').click()")
    initial_power = await_result(lambda:driver.run(spots+"return spots[0].intensity"),8,"lit entrance")
    driver.run("""
        const intensity=document.getElementById('intensity');
        intensity.value='37'; intensity.dispatchEvent(new Event('input',{bubbles:true}));
    """)
    await_result(lambda:driver.run(spots+"return spots[0].intensity>0 && spots[0].intensity<arguments[0]",initial_power),
                 8, "intensity slider in 3D")
    controls = driver.run("""
        const byId=id=>document.getElementById(id);
        const fixtures=[...document.querySelectorAll('input[name=fixture]')];
        const scenario=byId('scenario'), intensity=byId('intensity');
        if(fixtures.length!==3 || !scenario || !intensity) return {ok:false};
        scenario.value='entrance';
        scenario.dispatchEvent(new Event('change',{bubbles:true}));
        const states=fixtures.map(r=>{ r.click(); return byId('power').checked; });
        fixtures[0].click();
        intensity.value='37';
        intensity.dispatchEvent(new Event('input',{bubbles:true}));
        const display=byId('intensity-value').textContent;
        fixtures[1].click(); fixtures[0].click();
        const remembered=intensity.value==='37';
        byId('reset').click();
        const lights=fixtures.map(r=>{
            r.click();
            const actual={enabled:byId('power').checked};
            for(const key of ['intensity','kelvin','angle','beam']) actual[key]=Number(byId(key).value);
            return actual;
        });
        fixtures[0].click();
        return {ok:remembered && display.includes('37') && states.join(',')==='true,false,false',lights};
    """)
    if not controls["ok"]:
        raise RuntimeError("Lamp selection, scenario, or brightness binding failed: " + str(controls))
    print("controls " + json.dumps(controls), flush=True)
    lamps = [{**lamp,"enabled":True,"intensity":100} for lamp in controls["lights"]]
    visible_by_lamp = [False,False,False]
    for view, mode in (("street", "walk"), ("aerial", "orbit")):
        driver.run("document.querySelector('[data-view=\"'+arguments[0]+'\"]').click();", view)
        await_result(lambda: driver.run(SCENE+"""
              const d=v?.diagnostics();
              return d?.mode===arguments[0] && d.visibleParts>0 &&
                (d.mode!=='walk' || (!d.groundPending && !!d.areaLevel));
        """, mode), 100, view + " photogrammetric meshes")
        # Keep the view interactive while finer tiles settle before taking pixel measurements.
        time.sleep(3)
        measured = driver.run(PIXEL_TEST, lamps)
        visible_by_lamp = [seen or count>=3 for seen,count in zip(visible_by_lamp,measured["perLamp"])]
        print(view + " " + json.dumps(measured, ensure_ascii=False), flush=True)
        if results_dir:
            driver.screenshot(results_dir / (view + ".png"))
        if (measured["glLost"] or measured["badPrograms"] or measured["quantizedColors"] < 8
                or measured["peak"] < 10 or measured["brighterPct"] < 0.03
                or measured["largestPatch"] < 9 or measured["coveredBlocks"] < 2
                or measured["changedPct"] <= measured["controlNoisePct"]):
            raise RuntimeError("Illumination pixel check failed in " + view)
    if not all(visible_by_lamp):
        raise RuntimeError("Some fixtures did not illuminate visible model surfaces: " + str(visible_by_lamp))
    driver.call("POST", driver.session + "/window/rect", {"width":420,"height":800})
    await_result(lambda: driver.run("return innerWidth <= 600"), 8, "narrow viewport")
    mobile = driver.run("""
       const r=document.querySelector('iframe').getBoundingClientRect();
       return {width:innerWidth, sceneHeight:r.height, overflow:document.documentElement.scrollWidth>innerWidth+2};
    """)
    print("narrow-layout " + json.dumps(mobile), flush=True)
    if mobile["overflow"] or mobile["sceneHeight"] < 140:
        raise RuntimeError("Narrow layout hides scene or overflows")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path, help="Assembled Pages root, such as _site")
    parser.add_argument("--screenshots", type=Path)
    args = parser.parse_args()
    if not (args.directory / "lighting-pilot/index.html").is_file():
        parser.error("The lighting-pilot page must be inside the assembled site.")
    if args.screenshots:
        args.screenshots.mkdir(parents=True, exist_ok=True)
    binary = os.environ.get("CHROMEDRIVER") or shutil.which("chromedriver")
    if not binary:
        raise RuntimeError("ChromeDriver is required")
    handler = functools.partial(QuietHandler, directory=str(args.directory.resolve()))
    with LocalServer(("127.0.0.1",0), handler) as httpd, contextlib.ExitStack() as cleanup:
        threading.Thread(target=httpd.serve_forever, daemon=True).start()
        cleanup.callback(httpd.shutdown)
        with socket.socket() as sock:
            sock.bind(("127.0.0.1",0))
            port = sock.getsockname()[1]
        with subprocess.Popen([binary, f"--port={port}"], stdout=subprocess.DEVNULL) as process:
            driver = Driver(port)
            try:
                await_result(driver.started, 15, "ChromeDriver")
                options = {"args":["--headless=new","--no-sandbox","--disable-dev-shm-usage","--use-gl=angle",
                    "--use-angle=swiftshader","--enable-unsafe-swiftshader","--window-size=1050,800"]}
                chrome = os.environ.get("CHROME_BIN") or shutil.which("google-chrome") or shutil.which("chromium")
                if chrome:
                    options["binary"] = chrome
                capabilities={"alwaysMatch":{"browserName":"chrome","goog:chromeOptions":options,"pageLoadStrategy":"eager"}}
                session = driver.call("POST","/session",{"capabilities":capabilities})
                driver.session = "/session/" + session["sessionId"]
                verify(driver, f"http://127.0.0.1:{httpd.server_port}/lighting-pilot/", args.screenshots)
            finally:
                try:
                    if driver.session:
                        driver.call("DELETE", driver.session)
                finally:
                    process.terminate()


if __name__ == "__main__":
    main()
