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
        self.timeout = 100

    def call(self, method, endpoint, body=None):
        request = Request(self.base + endpoint, data=json.dumps(body).encode() if body is not None else None,
                          headers={"Content-Type": "application/json"}, method=method)
        try:
            with self.http.open(request, timeout=self.timeout) as response:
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
const original=arguments[0], village=arguments[1], individual=arguments[2];
const lights=original.map(s=>({...s,enabled:true,intensity:100}));
const off=lights.map(light=>({...light,enabled:false}));
const housings=v.scene.getObjectByName('pilot-fixtures');
if(!housings) throw new Error('Fixture group missing');
housings.visible=false; // Compare illuminated village surfaces, excluding glowing bulbs.
// Same task, camera and model surfaces for all three captures. No asynchronous tile updates intervene.
function render(settings, power) {
  if(village) p.setVillagePower(power);
  else p.apply(settings);
  v.renderer.render(v.scene,v.camera);
  const bytes=new Uint8Array(width*height*4);
  gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
  return bytes;
}
const dark=render(off,false), lit=render(lights,true);
const singles=individual ? lights.map((_,n)=>render(lights.map((s,i)=>({...s,enabled:i===n})),true)) : [];
const darkAgain=render(off,false);
housings.visible=true;
if(village) p.setVillagePower(true);
else p.apply(original);
v.renderer.render(v.scene, v.camera);
let changed=0, brighter=0, repeat=0, sampled=0, textured=0, peak=0;
const stride=village ? 1 : Math.max(1,Math.round(Math.min(width,height)/200));
const blocks=new Set(), colors=new Set();
const perLamp=singles.map(()=>0), scores=new Uint8Array(Math.ceil(width/stride)*Math.ceil(height/stride));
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


def verify_day(driver, path, wait_for_model):
    result = await_result(lambda: driver.run("""
        const link = document.querySelector('a.lighting-entry');
        if (location.pathname !== arguments[0] || !link) return false;
        const v = window.villageViewer;
        if (arguments[1] && (!v?.ready || !v.diagnostics().triangles)) return false;
        return {
            path: location.pathname, nightTarget: new URL(link.href).pathname,
            nightLoaded: Boolean(window.lightingPilot || document.querySelector('#scene') ||
                v?.scene.getObjectByName('pilot-fixtures')),
            nightRequests: performance.getEntriesByType('resource').filter(r =>
              r.name.includes('/night-lighting/') || r.name.includes('/lighting-pilot/')).length,
            overview: Boolean(document.querySelector('#overview.active')),
            optionalEntry: !link.closest('.views'),
            color: getComputedStyle(document.documentElement).backgroundColor,
            overviewBackground: v?.scene.background?.isColor ? v.scene.background.getHex() : null,
            mode: v?.state.mode
        };
    """, path, wait_for_model), 90 if wait_for_model else 25, "daytime village at " + path)
    if (result["nightTarget"] != "/night-lighting/" or result["nightLoaded"] or result["nightRequests"]
            or not result["optionalEntry"] or (wait_for_model and
            (not result["overview"] or result["mode"] != "orbit" or result["color"] != "rgb(255, 255, 255)"
             or result["overviewBackground"] is not None))):
        raise RuntimeError("Original daytime entrance changed: " + str(result))
    print("day entry " + json.dumps(result), flush=True)


def wait_view(driver, view):
    mode = "walk" if view == "street" else "orbit"
    await_result(lambda: driver.run(SCENE + """
        const d = v?.diagnostics();
        if (!d || d.mode !== arguments[0]) return false;
        if (arguments[1] === 'village') return d.triangles > 0;
        return d.visibleParts > 0 && (d.mode !== 'walk' || (!d.groundPending && !!d.areaLevel));
    """, mode, view), 95, view + " photogrammetric surfaces")


def click_view(driver, view):
    driver.run("document.querySelector('[data-view=' + arguments[0] + ']').click()", view)
    wait_view(driver, view)


def select_zone(driver, zone):
    driver.run("""
        const select = document.getElementById('zone');
        select.value=arguments[0];
        select.dispatchEvent(new Event('change', {bubbles:true}));
    """, zone)


def capture(driver, results_dir, name):
    if results_dir:
        driver.screenshot(results_dir / (name + ".png"))


def check_pixels(driver, label, lamps, *, village=False, individual=False):
    # A camera jump may initially draw coarse tiles while the finer surfaces stream in.
    for attempt in range(3):
        measured = driver.run(PIXEL_TEST, lamps, village, individual)
        print(label + " " + json.dumps(measured), flush=True)
        if measured["glLost"] or measured["badPrograms"]:
            break
        if (measured["quantizedColors"] >= 8 and measured["peak"] >= 8
                and measured["largestPatch"] >= 3 and measured["coveredBlocks"] >= (4 if village else 2)
                and measured["changedPct"] > measured["controlNoisePct"]):
            return measured
        if attempt < 2:
            time.sleep(3)
    raise RuntimeError("Village surface illumination check failed for " + label)


def zone_lamps(driver):
    return driver.run("""
        const id=document.getElementById('zone').value;
        return window.VILLAGE_LIGHTING_ZONES.find(z=>z.id===id).fixtures.map(f=>f.defaults);
    """)


def verify(driver, url, results_dir):
    # Entry pages must keep the original daytime viewer independent of the night module.
    driver.open(url)
    verify_day(driver, "/", True)
    capture(driver, results_dir, "daytime")
    driver.open(url + "viewer/")
    verify_day(driver, "/viewer/", False)
    driver.open(url + "lighting-pilot/")
    verify_day(driver, "/", False)
    driver.run("document.querySelector('a.lighting-entry').click()")
    await_result(lambda: driver.run(SCENE + """
        return location.pathname==='/night-lighting/' && p?.ready && v?.ready &&
            document.querySelector('#scene-loading')?.hidden;
    """), 150, "dedicated night page")
    wait_view(driver, "village")
    info=driver.run("""
        const zones=window.VILLAGE_LIGHTING_ZONES;
        const select=document.getElementById('zone');
        return {
          zones:zones.length, lamps:zones.reduce((n,z)=>n+z.fixtures.length,0),
          optionIds:[...select.options].map(x=>x.value), ids:zones.map(z=>z.id),
          fullView:document.querySelector('[data-view=village]').getAttribute('aria-pressed')==='true',
          historic:select.value, overflow:document.documentElement.scrollWidth>innerWidth+2
        };
    """)
    if (info["zones"]<5 or info["lamps"]<info["zones"]*2 or not info["fullView"] or info["overflow"]
            or set(info["optionIds"])!=set(info["ids"]) or info["historic"]!="historic-house"):
        raise RuntimeError("Village overview or selectable zones incomplete: " + str(info))
    print("zones and lamps " + json.dumps(info), flush=True)
    time.sleep(2)
    check_pixels(driver, "whole village", [], village=True)
    capture(driver, results_dir, "night-village")
    await_result(lambda:driver.run(SCENE + """
        const buttons=[...w.document.querySelectorAll('button[data-zone-id]')];
        const valid=b=>b.dataset.zoneId!=='historic-house' && b.getBoundingClientRect().width>0 &&
            w.getComputedStyle(b).visibility!=='hidden';
        const target=buttons.find(b=>b.dataset.zoneId==='north-road' && valid(b)) || buttons.find(valid);
        if(!target) return false;
        target.click();
        return target.dataset.zoneId;
    """), 20, "clickable village map zone")
    external = await_result(lambda: driver.run("""
        const id=document.getElementById('zone').value;
        return id!=='historic-house' && id;
    """), 12, "zone opened from village marker")
    if "north-road" in info["ids"] and external!="north-road":
        select_zone(driver,"north-road")
        external="north-road"
    click_view(driver,"aerial")
    time.sleep(2)
    check_pixels(driver, external+" aerial", zone_lamps(driver))
    capture(driver, results_dir, "outlying-zone")
    click_view(driver,"street")
    check_pixels(driver, external+" street", zone_lamps(driver))
    capture(driver, results_dir, "outlying-street")
    select_zone(driver,"historic-house")
    click_view(driver,"street")
    time.sleep(2)
    historic = zone_lamps(driver)
    street = check_pixels(driver,"historic street",historic,individual=True)
    capture(driver, results_dir,"street")
    click_view(driver,"aerial")
    time.sleep(2)
    aerial = check_pixels(driver,"historic aerial",historic,individual=True)
    if any(max(n,m)<3 for n,m in zip(street["perLamp"],aerial["perLamp"])):
        raise RuntimeError("A historic fixture did not illuminate model surfaces")
    capture(driver, results_dir, "historic-zone")

    # Drive the controls through the same DOM events as a visitor and check the rendered lights.
    spots=SCENE + "const spot=v.scene.children.find(x=>x.isSpotLight && x.intensity>0);"
    driver.run("""
        const select=document.getElementById('scenario');select.value='entrance';
        select.dispatchEvent(new Event('change',{bubbles:true}));
        document.querySelector('[name=fixture][value="0"]').click();
        const intensity=document.getElementById('intensity');
        intensity.value=37;intensity.dispatchEvent(new Event('input',{bubbles:true}));
    """)
    base=await_result(lambda:driver.run(spots+"return spot?.intensity;"),10,"historic fixture intensity")
    driver.run("document.getElementById('master').value=31;document.getElementById('master').dispatchEvent(new Event('input',{bubbles:true}));")
    await_result(lambda:driver.run(spots+"return spot && spot.intensity<arguments[0]*.9",base),10,"global dimming")
    driver.run("document.getElementById('master-power').click()")
    await_result(lambda:driver.run(spots+"return !spot"),10,"village master power")
    driver.run("document.getElementById('master-power').click(); document.getElementById('master').value=100;document.getElementById('master').dispatchEvent(new Event('input',{bubbles:true}));")
    driver.run("document.getElementById('power').click()")
    await_result(lambda:driver.run(SCENE+"return v.scene.children.filter(x=>x.isSpotLight).every(s=>!s.intensity || !s.visible)"),10,"individual power")
    driver.run("document.getElementById('power').click()")
    select_zone(driver,external)
    external_value=driver.run("document.querySelector('[name=fixture]').click();return +document.getElementById('intensity').value")
    select_zone(driver,"historic-house")
    restored=driver.run("document.querySelector('[name=fixture]').click();return +document.getElementById('intensity').value")
    if restored!=37 or external_value!=zone_default(driver,external):
        raise RuntimeError("Switching zones lost the independent fixture settings")
    driver.run("document.getElementById('reset').click()")
    if driver.run("return +document.getElementById('intensity').value")!=zone_default(driver,"historic-house"):
        raise RuntimeError("Default zone restoration failed")
    driver.call("POST",driver.session+"/window/rect",{"width":420,"height":800})
    await_result(lambda:driver.run("return innerWidth <= 600"),8,"narrow viewport")
    mobile=driver.run("""
        const r=document.querySelector('iframe').getBoundingClientRect();
        return {width:innerWidth,sceneHeight:r.height,overflow:document.documentElement.scrollWidth>innerWidth+2};
    """)
    print("narrow-layout " + json.dumps(mobile),flush=True)
    if mobile["overflow"] or mobile["sceneHeight"]<140:
        raise RuntimeError("Narrow layout hides scene or controls")
    driver.run("document.querySelector('.back-link').click()")
    verify_day(driver,"/",True)


def zone_default(driver, zone_id):
    return driver.run("return window.VILLAGE_LIGHTING_ZONES.find(z=>z.id===arguments[0]).fixtures[0].defaults.intensity",zone_id)


def report_browser_failure(driver, results_dir):
    # Keep diagnostics best-effort, including when the original failure was a dead browser.
    driver.timeout = 6
    for endpoint in ("/log", "/se/log"):
        try:
            logs = driver.call("POST",driver.session + endpoint,{"type":"browser"})
        except (OSError, RuntimeError):
            continue
        relevant = [str(entry.get("message","")) for entry in logs
                    if entry.get("level")=="SEVERE" or "shader error" in str(entry.get("message","")).lower()]
        print("browser errors "+json.dumps([line[:1400] for line in relevant[-8:]],ensure_ascii=False),flush=True)
        break
    with contextlib.suppress(Exception):
        context = driver.run("""
            const frame=document.querySelector('iframe'), child=frame?.contentWindow;
            const v=child?.villageViewer || window.villageViewer;
            const d=v?.diagnostics();
            return {path:location.pathname, innerPath:child?.location.pathname, title:document.title,
                viewerReady:v?.ready, viewerFailure:v?.state.failure, nightReady:child?.lightingPilot?.ready,
                zone:document.getElementById('zone')?.value, view:document.querySelector('[data-view][aria-pressed=true]')?.dataset.view,
                overlay:document.getElementById('scene-status')?.textContent, mode:d?.mode,
                tiles:d?.visibleParts, groundPending:d?.groundPending, surface:d?.areaLevel,
                tileErrors:(d?.errors||[]).slice(-3), triangles:d?.triangles, glLost:v?.renderer.getContext().isContextLost()};
        """)
        print("last viewer state "+json.dumps(context,ensure_ascii=False)[:2500],flush=True)
    if results_dir:
        with contextlib.suppress(Exception):
            driver.screenshot(results_dir/"failed.png")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path, help="Assembled Pages root, such as _site")
    parser.add_argument("--screenshots", type=Path)
    args = parser.parse_args()
    if not (args.directory / "night-lighting/index.html").is_file():
        parser.error("The night-lighting page must be inside the assembled site.")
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
                capabilities={"alwaysMatch":{"browserName":"chrome","goog:chromeOptions":options,
                    "goog:loggingPrefs":{"browser":"ALL"},"pageLoadStrategy":"eager"}}
                session = driver.call("POST","/session",{"capabilities":capabilities})
                driver.session = "/session/" + session["sessionId"]
                try:
                    verify(driver, f"http://127.0.0.1:{httpd.server_port}/", args.screenshots)
                except Exception:
                    with contextlib.suppress(Exception):
                        report_browser_failure(driver, args.screenshots)
                    raise
            finally:
                try:
                    if driver.session:
                        driver.call("DELETE", driver.session)
                finally:
                    process.terminate()


if __name__ == "__main__":
    main()
