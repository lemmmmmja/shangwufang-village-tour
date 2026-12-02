/* Picking stays in the viewer iframe so only visible photogrammetric geometry can be targeted. */
(() => {
  'use strict';
  function create(T, viewer, fixtureGroup, callbacks) {
    const {renderer, streaming, camera} = viewer;
    const canvas = renderer.domElement;
    const raycaster = new T.Raycaster();
    const ndc = new T.Vector2();
    const pointers = new Set();
    let tap = null;
    let placement = null;
    let lastHover = 0;
    let selectedLamp = null;

    const marker = (inner,outer,color) => {
      const material = new T.MeshBasicMaterial({color,side:T.DoubleSide,depthWrite:false,toneMapped:false});
      const ring = new T.Mesh(new T.RingGeometry(inner,outer,36),material);
      ring.visible = false;
      ring.renderOrder = 3;
      fixtureGroup.add(ring);
      return ring;
    };
    const selection = marker(.25,.29,0x80e7ed);
    const target = marker(.24,.30,0xffdf8d);
    const crosshair = document.createElement('div');
    crosshair.textContent = '＋';
    crosshair.setAttribute('aria-hidden','true');
    crosshair.style.cssText = 'position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font:25px system-ui;color:#ffedba;text-shadow:0 0 3px black;pointer-events:none;z-index:3';
    crosshair.hidden = true;
    canvas.parentElement.append(crosshair);

    function send(type,detail) {
      window.parent.dispatchEvent(new CustomEvent(type,{detail}));
    }
    function rayAt(x,y) {
      const box = canvas.getBoundingClientRect();
      if (!box.width || !box.height) return;
      ndc.set((x-box.left)*2/box.width-1,1-(y-box.top)*2/box.height);
      camera.updateMatrixWorld();
      raycaster.setFromCamera(ndc,camera);
      raycaster.far = camera.far;
      return raycaster;
    }
    function surfaceHit(ray) {
      const meshes = streaming.visibleMeshes();
      const preview = streaming.preview?.mesh;
      if (preview?.visible) meshes.push(preview);
      return ray.intersectObjects(meshes,false)[0];
    }
    function groundSurface(ray) {
      const hit = surfaceHit(ray);
      if (!hit?.face) return null;
      const normal = hit.face.normal.clone().transformDirection(hit.object.matrixWorld);
      // Double-sided survey triangles may have reversed winding. Orient the
      // normal toward the ray's origin, then exclude walls and ceiling undersides.
      if (normal.dot(ray.ray.direction) > 0) normal.negate();
      if (normal.y < .4) return null;
      return {hit,normal};
    }
    function cancelPlacement(notify=false) {
      const previous = placement;
      placement = null;
      target.visible = false;
      crosshair.hidden = true;
      canvas.style.cursor = 'grab';
      viewer.state.dirty = true;
      if (previous && notify) send('lighting-placement-cancelled',{zoneId:previous});
    }
    function beginPlacement(zoneId) {
      placement = zoneId;
      viewer.state.picking = false;
      canvas.style.cursor = 'crosshair';
      crosshair.hidden = false;
      canvas.focus({preventScroll:true});
      return true;
    }
    function placeAt(x,y) {
      if (!placement) return false;
      const ray = rayAt(x,y);
      const surface = ray && groundSurface(ray);
      if (!surface) {
        send('lighting-placement-missed',{zoneId:placement});
        return false;
      }
      const zoneId = placement, {hit,normal} = surface;
      cancelPlacement();
      send('lighting-surface-picked',{zoneId, point:streaming.source(hit.point), normal:[normal.x,-normal.z,normal.y]});
      return true;
    }
    function pickPlacementCenter() {
      const box = canvas.getBoundingClientRect();
      return placeAt(box.left+box.width/2,box.top+box.height/2);
    }
    function select(lamp) {
      selectedLamp = lamp;
      selection.visible = Boolean(lamp && callbacks.localView());
      if (lamp) selection.position.copy(lamp.position);
      viewer.state.dirty = true;
    }
    function beforeRender(){
      selection.visible = Boolean(selectedLamp && callbacks.localView());
      if (selection.visible) {
        selection.quaternion.copy(camera.quaternion);
        // Keep the editing handle legible at a range of walk and local aerial scales.
        selection.scale.setScalar(T.MathUtils.clamp(camera.position.distanceTo(selection.position)*.042,.8,3.6));
        selection.updateMatrixWorld();
      }
    }
    canvas.addEventListener('pointerdown',event=>{
      pointers.add(event.pointerId);
      if (pointers.size !== 1 || event.button!==0) { tap=null;return; }
      tap={id:event.pointerId,x:event.clientX,y:event.clientY,drag:false};
    });
    canvas.addEventListener('pointermove',event=>{
      if(tap && tap.id===event.pointerId &&
          Math.hypot(event.clientX-tap.x,event.clientY-tap.y)>4) tap.drag=true;
      if (!placement || pointers.size || event.pointerType==='touch' || performance.now()-lastHover<80) return;
      lastHover = performance.now();
      const ray = rayAt(event.clientX,event.clientY), surface = ray && groundSurface(ray);
      target.visible = Boolean(surface);
      if(surface){
        target.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),surface.normal);
        target.position.copy(surface.hit.point).addScaledVector(surface.normal,.04);
      }
      viewer.state.dirty=true;
    });
    canvas.addEventListener('pointerup',event=>{
      pointers.delete(event.pointerId);
      const down=tap;tap=null;
      if(!down || down.id!==event.pointerId || down.drag ||
          Math.hypot(event.clientX-down.x,event.clientY-down.y)>4) return;
      if(placement){placeAt(event.clientX,event.clientY);return;}
      if(!callbacks.localView())return;
      const ray=rayAt(event.clientX,event.clientY);
      if(!ray)return;
      const hit=callbacks.fixtureHit(ray);
      if(!hit)return;
      const obstacle=surfaceHit(ray);
      if(obstacle && obstacle.distance+.10<hit.distance)return;
      send('lighting-fixture-picked',{zoneId:hit.lamp.zone.id,id:hit.lamp.site.id});
    });
    canvas.addEventListener('pointercancel',event=>{pointers.delete(event.pointerId);tap=null;});
    canvas.addEventListener('pointerleave',()=>{if(target.visible){target.visible=false;viewer.state.dirty=true;}});
    window.addEventListener('blur',()=>{pointers.clear();tap=null;});
    window.addEventListener('keydown',event=>{
      if(!placement || !['Enter','Escape'].includes(event.key))return;
      event.preventDefault();event.stopImmediatePropagation();
      if(event.key==='Enter')pickPlacementCenter();else cancelPlacement(true);
    },true);
    return {beginPlacement,cancelPlacement,pickPlacementCenter,select,beforeRender};
  }
  window.VillageSceneEditor={create};
})();
