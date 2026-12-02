"""Exercise the deployed page layout and compare actual WebGL renders in headless Chrome."""

import argparse
import base64
import contextlib
import functools
import json
import math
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

    def click_viewport(self, x, y):
        self.call("POST", self.session + "/actions", {"actions":[{
            "type":"pointer", "id":"survey-mouse", "parameters":{"pointerType":"mouse"},
            "actions":[{"type":"pointerMove","duration":0,"origin":"viewport","x":x,"y":y},
                       {"type":"pointerDown","button":0}, {"type":"pointerUp","button":0}]
        }]})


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


def click_control(driver, name):
    driver.run("const e=document.getElementById(arguments[0]); if(!e || e.disabled) "
               "throw new Error('Control unavailable: '+arguments[0]); e.click();", name)


def set_control(driver, name, value):
    driver.run("""
        const e=document.getElementById(arguments[0]);
        if(!e || e.disabled) throw new Error('Control unavailable: '+arguments[0]);
        e.value=arguments[1];
        if(String(e.value)!==String(arguments[1]) && Number(e.value)!==Number(arguments[1]))
            throw new Error('Control rejected value: '+arguments[0]+' = '+arguments[1]);
        e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}));
    """,name,value)


def get_layout(driver, zone):
    return driver.run(SCENE + "return p.getLayout(arguments[0]);", zone)


def zone_spots(driver):
    return driver.run(SCENE + """return v.scene.children.filter(s=>s.isSpotLight && s.visible && s.intensity>0)
        .map(s=>s.intensity).sort((a,b)=>a-b)""")


def verify_zone_controls(driver, external):
    # Compare real light intensities to measured baselines at fixed settings and camera.
    def matches(baseline, fraction):
        current = zone_spots(driver)
        return (len(current)==len(baseline) and all(math.isclose(b*fraction,c,rel_tol=.025,abs_tol=.05)
                for b,c in zip(baseline,current)))

    select_zone(driver,external)
    external_baseline = await_result(lambda:zone_spots(driver),12,"external region baseline")
    select_zone(driver,"historic-house")
    historic_baseline = await_result(lambda:zone_spots(driver),12,"historic region baseline")
    if len(historic_baseline)<2:
        raise RuntimeError("Zone test needs at least two active lights")
    click_control(driver,"tab-dynamics")
    set_control(driver,"night-time",0)
    set_control(driver,"zone-level",60)
    set_control(driver,"zone-profile","lane")
    await_result(lambda:matches(historic_baseline,.60),12,"whole zone at 18:00")
    set_control(driver,"night-time",360)
    await_result(lambda:matches(historic_baseline,.33),12,"relative zone levels at midnight")
    select_zone(driver,external)
    await_result(lambda:matches(external_baseline,1),12,"independent external region")
    select_zone(driver,"historic-house")
    click_control(driver,"tab-dynamics")
    set_control(driver,"zone-profile","custom")
    driver.run("""
        const field=document.querySelectorAll('#zone-dynamics .dynamics-custom input')[2];
        field.value='30';
        field.dispatchEvent(new Event('input',{bubbles:true}));
        field.dispatchEvent(new Event('change',{bubbles:true}));
    """)
    await_result(lambda:matches(historic_baseline,.18),12,"custom midnight dimming curve")
    set_control(driver,"zone-profile","lane")
    click_control(driver,"time-play")
    await_result(lambda:driver.run("return +document.getElementById('night-time').value>360;"),12,"clock playback")
    click_control(driver,"time-play")
    minute=driver.run("return +document.getElementById('night-time').value")
    time.sleep(.35)
    if driver.run("return +document.getElementById('night-time').value")!=minute:
        raise RuntimeError("Clock continued advancing after pause")
    set_control(driver,"night-time",360)
    print("scheduled intensities",historic_baseline,"midnight",zone_spots(driver),flush=True)
    click_control(driver,"tab-edit")


PICK_SCREEN = SCENE + """
const other=arguments[0], el=w.document.getElementById('view');
const rect=el.getBoundingClientRect(), outer=frame.getBoundingClientRect();
const cast=new w.THREE.Raycaster(), vector=new w.THREE.Vector2();
const survey=w.VILLAGE_LIGHTING_ZONES.find(z=>z.id==='historic-house');
const ground=survey.fixtures.map(l=>l.aim);
const meshes=v.streaming.visibleMeshes();
if(!meshes.length) return null;
const preview=v.streaming.preview?.mesh;
if(preview?.visible) meshes.push(preview);
v.camera.updateMatrixWorld(true);
const candidates=[];
for(const point of ground) {
    const projected=v.streaming.point(point).project(v.camera);
    for(const dx of [0,-.13,.13,-.25,.25])
        for(const dy of [0,-.14,.14]) candidates.push([projected.x+dx,projected.y+dy]);
}
for(const y of [-.35,-.12,-.62,.18]) for(const x of [0,-.25,.25,-.52,.52]) candidates.push([x,y]);
for(const [x,y] of candidates){
    if(Math.abs(x)>.85 || Math.abs(y)>.78)continue;
    const fx=rect.left+(x+1)*rect.width/2, fy=rect.top+(1-y)*rect.height/2;
    const px=Math.round(outer.left+fx), py=Math.round(outer.top+fy);
    if(document.elementFromPoint(px,py)!==frame || w.document.elementFromPoint(fx,fy)!==el) continue;
    cast.setFromCamera(vector.set((px-outer.left-rect.left)*2/rect.width-1,
        1-(py-outer.top-rect.top)*2/rect.height),v.camera);
    const hit=cast.intersectObjects(meshes,false)[0];
    if(!hit?.face || hit.object===preview)continue;
    const normal=hit.face.normal.clone().transformDirection(hit.object.matrixWorld);
    if(Math.abs(normal.y)<.7) continue;
    const source=v.streaming.source(hit.point);
    const near=ground.some(a=>Math.hypot(a[0]-source[0],a[1]-source[1])<14 && Math.abs(a[2]-source[2])<1.7);
    if(!near || other && Math.hypot(source[0]-other[0],source[1]-other[1])<1.9) continue;
    return {x:px,y:py,source};
}
return null;
"""


def pick_surface(driver, other=None):
    driver.run("""window.lastSurveyPick=null;window.addEventListener('lighting-surface-picked',
        e=>{window.lastSurveyPick=e.detail;},{once:true});""")
    sample=await_result(lambda:driver.run(PICK_SCREEN,other),35,"clickable real street surface")
    driver.click_viewport(sample["x"],sample["y"])
    hit=await_result(lambda:driver.run("return window.lastSurveyPick;"),12,"actual pointer picking the survey mesh")
    if hit["zoneId"]!="historic-house" or math.dist(hit["point"],sample["source"])>.6:
        raise RuntimeError("Picked point did not match independently raycast surface: "+str((hit,sample)))
    return hit["point"]


def fixture_parts(driver, lamp_id):
    return driver.run(SCENE + """
        const parts=[];
        v.scene.getObjectByName('pilot-fixtures').traverse(o=>{
            for(const entry of o.userData.fixtureParts || []) {
                if(entry.lamp?.site?.id===arguments[0] || entry.lamp?.id===arguments[0]) parts.push(entry.part);
            }
        });
        return [...new Set(parts)].sort();
    """,lamp_id)


def verify_editor(driver, external, results_dir):
    verify_zone_controls(driver,external)
    click_view(driver,"street")
    zone="historic-house"
    baseline=get_layout(driver,zone)
    ids={item["id"] for item in baseline}
    levels=driver.run("return window.VILLAGE_LIGHTING_ZONES.find(z=>z.id==='southeast-fields').fixtures.map(l=>l.kind)")
    if not levels or any(kind!="field" for kind in levels):
        raise RuntimeError("The field-edge defaults should be tall field lamps: "+str(levels))
    set_control(driver,"add-module","pendant")
    click_control(driver,"add-fixture")
    one=pick_surface(driver)
    added=await_result(lambda:next((l for l in get_layout(driver,zone) if l["id"] not in ids),None),12,"new hanging lamp")
    lamp_id=added["id"]
    if added["kind"]!="pendant" or math.dist(added["ground"],one)>.1:
        raise RuntimeError("New pendant ground anchor differs from the clicked surface")
    pendant_parts=fixture_parts(driver,lamp_id)
    if "cable" not in pendant_parts:
        raise RuntimeError("Suspended fixture has no cable geometry: "+str(pendant_parts))

    click_control(driver,"move-fixture")
    two=pick_surface(driver,one)
    def item():
        return next((l for l in get_layout(driver,zone) if l["id"]==lamp_id),None)
    await_result(lambda:(s:=item()) and math.dist(s["ground"],two)<.12,12,"fixture moved onto second surface")
    set_control(driver,"fixture-kind","field")
    set_control(driver,"fixture-height",6.5)
    def changed_fixture():
        site=item()
        if site and site["kind"]=="field" and abs(site["height"]-6.5)<.02:
            return site
        return None
    changed=await_result(changed_fixture,12,"different fixture body and mounting height")
    field_parts=fixture_parts(driver,lamp_id)
    if "cable" in field_parts or pendant_parts==field_parts or abs(changed["mount"][2]-two[2]-6.5)>.1:
        raise RuntimeError("Changing to a field pole did not update its geometry/height: "+str(field_parts))
    set_control(driver,"kelvin",4000)

    driver.run("const el=document.getElementById('module-label');el.closest('details').open=true;")
    set_control(driver,"module-label","田边六米半")
    click_control(driver,"module-save")
    await_result(lambda:driver.run("return [...document.getElementById('module-select').options].some(o=>o.textContent.includes('田边六米半'))"),8,"saved lamp module")
    click_control(driver,"module-place")
    three=pick_surface(driver,two)
    duplicates=await_result(lambda:[s for s in get_layout(driver,zone) if s["id"] not in ids|{lamp_id}],12,"second independent module instance")
    copy=duplicates[0]
    if copy["kind"]!="field" or abs(copy["height"]-6.5)>.02 or math.dist(copy["ground"],three)>.12:
        raise RuntimeError("Reusable template instance differs in type, height or surface")
    if driver.run("return +document.getElementById('kelvin').value")!=4000:
        raise RuntimeError("Reusable lamp lost its saved light settings")
    set_control(driver,"kelvin",5600)
    index=[s["id"] for s in get_layout(driver,zone)]
    driver.run("document.querySelectorAll('[name=fixture]')[arguments[0]].click()",index.index(lamp_id))
    if driver.run("return +document.getElementById('kelvin').value")!=4000:
        raise RuntimeError("Changing the copied lamp altered its source")
    driver.run("document.querySelectorAll('[name=fixture]')[arguments[0]].click()",index.index(copy["id"]))
    click_control(driver,"delete-fixture")
    await_result(lambda:all(s["id"]!=copy["id"] for s in get_layout(driver,zone)),10,"delete fixture")
    click_control(driver,"undo-edit")
    await_result(lambda:any(s["id"]==copy["id"] for s in get_layout(driver,zone)),10,"undo fixture deletion")
    capture(driver,results_dir,"layout-editor")

    driver.open(driver.run("return location.href"))
    await_result(lambda:driver.run(SCENE+"return p?.ready && document.getElementById('scene-loading').hidden"),100,"restored lighting editor")
    select_zone(driver,zone)
    recovered=item()
    settings=driver.run("""
        return [Number(document.getElementById('zone-level').value),document.getElementById('zone-profile').value,
                Number(document.getElementById('night-time').value),document.getElementById('time-play').getAttribute('aria-pressed')];
    """)
    if (not recovered or recovered["kind"]!="field" or math.dist(recovered["ground"],two)>.05
            or len(get_layout(driver,zone))!=len(baseline)+2 or settings!=[60,"lane",360,"false"]):
        raise RuntimeError("Saved layout or zone clock failed to restore: "+str((recovered,settings)))
    print("layout editing",{"original":len(baseline),"restored":len(get_layout(driver,zone)),
                            "moveMetres":round(math.dist(one,two),2),"fixtureParts":field_parts},flush=True)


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
    verify_editor(driver,external,results_dir)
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
