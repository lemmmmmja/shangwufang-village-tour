/* Virtual fixture catalogue, editing geometry and instanced village luminaires. */
(() => {
  'use strict';
  const catalog = {
    wall: {label:'壁挂灯', height:2.15, minHeight:.4, maxHeight:4, peak:72, tilt:32, beam:70, kelvin:2800},
    bollard: {label:'矮柱灯', height:.82, minHeight:.35, maxHeight:1.5, peak:22, tilt:36, beam:76, kelvin:2700},
    pendant: {label:'跨巷悬灯', height:3.45, minHeight:2.1, maxHeight:6, peak:110, tilt:9, beam:88, kelvin:2800},
    street: {label:'挑臂路灯', height:3.8, minHeight:2.2, maxHeight:7, peak:150, tilt:24, beam:76, kelvin:3200},
    field: {label:'田边高杆灯', height:6, minHeight:4, maxHeight:10, peak:330, tilt:26, beam:84, kelvin:3400},
    ground: {label:'地埋投光灯', height:.12, minHeight:.02, maxHeight:.35, peak:32, tilt:116, beam:54, kelvin:2700}
  };
  const keys = Object.keys(catalog);
  function recommended(zone) {
    return zone?.recommended?.filter(key => keys.includes(key)) || ['street', 'bollard'];
  }
  function fixtureType(kind) {
    if (!keys.includes(kind)) throw new Error('未知灯具类型');
    return catalog[kind];
  }
  function point(value) {
    if (!Array.isArray(value) || value.length !== 3 || value.some(x => !Number.isFinite(x))) {
      throw new Error('请在三维实景中选择灯位');
    }
    return value.slice();
  }
  function groundOf(site) {
    if (site.ground) return point(site.ground);
    if (site.base) return point(site.base);
    const xyz = point(site.mount);
    xyz[2] -= site.height ?? fixtureType(site.kind).height;
    return xyz;
  }
  function mountAt(ground, height) {
    return [ground[0], ground[1], ground[2] + height];
  }
  function createSite(kind, ground, angle = 0) {
    const type = fixtureType(kind);
    const foot = point(ground);
    const heading = Number.isFinite(angle) ? ((angle % 360) + 360) % 360 : 0;
    const radians = heading * Math.PI / 180;
    const tilt = type.tilt * Math.PI / 180;
    // Uplights project toward a façade. Other fixtures target pedestrian ground.
    const run = kind === 'ground' ? 2.4 : type.height * Math.tan(tilt);
    const aimZ = kind === 'ground' ? foot[2]+type.height-run/Math.tan(tilt) : foot[2];
    const aim = [foot[0] + Math.sin(radians)*run, foot[1] + Math.cos(radians)*run, aimZ];
    return {kind, name:type.label, height:type.height, ground:foot, mount:mountAt(foot,type.height), aim,
      peak:type.peak, defaults:{enabled:true, intensity:76, kelvin:type.kelvin, angle:heading, beam:type.beam}};
  }
  function moveSite(site, ground) {
    const before = groundOf(site), after = point(ground);
    return {...site, ground:after, mount:mountAt(after,site.height),
      aim:site.aim.map((value,i) => value + after[i] - before[i])};
  }
  function resizeSite(site, height) {
    const type = fixtureType(site.kind);
    const value = Number(height);
    if (!Number.isFinite(value)) throw new Error('灯高需要有效数值');
    const next = Math.max(type.minHeight,Math.min(type.maxHeight,value));
    const ground = groundOf(site);
    return {...site, height:next, ground, mount:mountAt(ground,next), aim:point(site.aim)};
  }
  function changeKind(site, kind) {
    const type = fixtureType(kind);
    const next = createSite(kind, groundOf(site), site.defaults.angle);
    const aim = kind === 'ground' || site.kind === 'ground' ? next.aim : point(site.aim);
    return {...site, ...next, aim, name:type.label,
      defaults:{...next.defaults, enabled:site.defaults.enabled, intensity:site.defaults.intensity}};
  }

  // Each component is described in a head-centred frame: sideways, up, forward.
  // Only the optical components follow the adjustable beam. Installation
  // hardware keeps its position on the surveyed ground or virtual support.
  const metal = 0x46515c, dark = 0x303a46, edge = 0x70808a, wood = 0x68604e;
  const box = (part, at, size, color = metal) => ({shape:'box',part,at,size,color});
  const barrel = (part, at, size, color = metal) => ({shape:'round',part,at,size,color});
  const cup = (part, at, size, color = metal) => ({shape:'cup',part,at,size,color});
  const rod = (part, from, to, diameter, color = metal) => ({shape:'round',part,from,to,diameter,color});
  const lens = (shape, size, directed = false) => ({shape, part:'lens', at:[0,0,0], size, directed});
  function components(kind, height) {
    switch (kind) {
      case 'wall':
        return [
          box('plate',[0,.10,-.25],[.14,.31,.035],edge),
          box('wall-arm',[0,.17,-.12],[.055,.055,.26]),
          cup('shade',[0,.075,0],[.26,.14,.26],dark),
          lens('round',[.20,.035,.20],true)
        ];
      case 'bollard':
        return [
          barrel('foot',[0,-height+.035,0],[.24,.07,.24],edge),
          box('bollard',[0,-height/2,0],[.16,height,.16]),
          box('cap',[0,.085,0],[.23,.055,.23],dark),
          lens('box',[.174,.105,.174])
        ];
      case 'pendant':
        return [
          // Short schematic cable with a visible sag. Its two endpoints
          // indicate the planned span; the model does not certify attachments.
          rod('cable',[-2.25,.77,0],[-1,.60,0],.025,dark),
          rod('cable',[-1,.60,0],[0,.53,0],.025,dark),
          rod('cable',[0,.53,0],[1,.60,0],.025,dark),
          rod('cable',[1,.60,0],[2.25,.77,0],.025,dark),
          rod('drop',[0,.53,0],[0,.18,0],.035,metal),
          cup('shade',[0,.10,0],[.48,.18,.48],wood),
          lens('round',[.31,.04,.31],true)
        ];
      case 'street':
        return [
          rod('support',[0,-height,-.48],[0,.13,-.48],.105),
          rod('arm',[0,.13,-.48],[0,.26,-.23],.064,edge),
          rod('arm',[0,.26,-.23],[0,.11,0],.064,edge),
          box('hood',[0,.065,0],[.22,.10,.40],dark),
          lens('box',[.18,.028,.30],true)
        ];
      case 'field':
        return [
          barrel('pole-base',[0,-height+.15,-.78],[.23,.30,.23],edge),
          rod('support',[0,-height,-.78],[0,.34,-.78],.135),
          rod('brace',[0,-.23,-.78],[0,.28,-.24],.065),
          rod('crossarm',[0,.34,-.78],[0,.34,.04],.093,edge),
          box('yoke',[0,.19,0],[.49,.08,.12],dark),
          rod('yoke',[-.22,.19,0],[-.22,.035,0],.045),
          rod('yoke',[.22,.19,0],[.22,.035,0],.045),
          box('flood-head',[0,.06,0],[.43,.095,.36],metal),
          lens('box',[.39,.034,.31],true)
        ];
      case 'ground':
        return [
          barrel('recess',[0,-height/2,0],[.23,Math.max(.026,height),.23],dark),
          barrel('bezel',[0,-.012,0],[.27,.032,.27],edge),
          lens('round',[.188,.027,.188],true)
        ];
      default:
        throw new Error('未知灯具外形');
    }
  }

  function createModels(T, group, lamps) {
    const pools = new Map();
    const shapeCache = new Map();
    const matrix = new T.Object3D();
    const up = new T.Vector3(0,1,0), down = new T.Vector3(0,-1,0);
    const a = new T.Vector3(), b = new T.Vector3(), v = new T.Vector3();
    const lensColor = new T.Color(), off = new T.Color(0x5a6570);

    for (const lamp of lamps) {
      const parts = components(lamp.site.kind,lamp.site.height);
      const entries = [];
      for (const descriptor of parts) {
        const optical = descriptor.part === 'lens';
        const key = descriptor.shape + (optical ? '-lens' : '-housing');
        if (!pools.has(key)) pools.set(key,{shape:descriptor.shape,optical,entries:[]});
        const pool = pools.get(key);
        const entry = {lamp,part:descriptor.part,descriptor,pool,index:pool.entries.length};
        pool.entries.push(entry);
        entries.push(entry);
      }
      shapeCache.set(lamp,{height:lamp.site.height, entries});
    }
    const color = new T.Color();
    for (const pool of pools.values()) {
      let geometry;
      if (pool.shape === 'box') geometry = new T.BoxGeometry(1,1,1);
      else if (pool.shape === 'cup') geometry = new T.CylinderGeometry(.20,.50,1,12);
      else geometry = new T.CylinderGeometry(.50,.50,1,12);
      const material = new T.MeshBasicMaterial({color:0xffffff});
      const mesh = new T.InstancedMesh(geometry, material, pool.entries.length);
      mesh.name = 'village-fixtures-' + pool.shape + (pool.optical ? '-lens' : '-housing');
      mesh.frustumCulled = false;
      mesh.userData.fixtureParts = pool.entries;
      for (const entry of pool.entries) {
        mesh.setColorAt(entry.index,color.setHex(entry.descriptor.color ?? 0xffffff));
      }
      pool.mesh = mesh;
      group.add(mesh);
    }
    function instancePositions(lamp) {
      const site = lamp.site;
      const horizontal = Math.hypot(site.aim[0]-site.mount[0],site.aim[1]-site.mount[1]);
      const heading = horizontal > 1e-6 ?
        Math.atan2(site.aim[0]-site.mount[0],site.aim[1]-site.mount[1]) :
        (site.defaults.angle ?? 0)*Math.PI/180;
      return {sin:Math.sin(heading), cos:Math.cos(heading)};
    }
    function world(local, lamp, basis, out) {
      const [side,y,forward] = local;
      return out.set(lamp.position.x + side*basis.cos + forward*basis.sin,
        lamp.position.y + y,
        lamp.position.z + side*basis.sin - forward*basis.cos);
    }
    function update(lightingOnly = false) {
      const frames = new Map();
      if (!lightingOnly) {
        for (const [lamp, shape] of shapeCache) {
          if (shape.height === lamp.site.height) continue;
          shape.height = lamp.site.height;
          const parts = components(lamp.site.kind,shape.height);
          shape.entries.forEach((entry,index) => {entry.descriptor = parts[index];});
        }
      }
      for (const pool of pools.values()) {
        if (lightingOnly && !pool.optical) continue;
        for (const entry of pool.entries) {
          const {lamp,descriptor:d} = entry;
          if (pool.optical) {
            if (lamp.strength > 0 && lamp.color) {
              lensColor.copy(lamp.color).multiplyScalar(.22 + 1.35*Math.sqrt(lamp.strength));
            } else lensColor.copy(off);
            pool.mesh.setColorAt(entry.index,lensColor);
          }
          if (lightingOnly) continue;
          if (!frames.has(lamp)) frames.set(lamp,instancePositions(lamp));
          const basis = frames.get(lamp);
          if (d.from) {
            world(d.from,lamp,basis,a);
            world(d.to,lamp,basis,b);
            v.subVectors(b,a);
            const length = v.length();
            matrix.position.copy(a).addScaledVector(v,.5);
            matrix.quaternion.setFromUnitVectors(up,v.multiplyScalar(1/length));
            matrix.scale.set(d.diameter,length,d.diameter);
          } else {
            world(d.at,lamp,basis,matrix.position);
            if (d.directed && lamp.direction) {
              matrix.quaternion.setFromUnitVectors(down,lamp.direction);
            } else matrix.quaternion.setFromAxisAngle(up,-Math.atan2(basis.sin,basis.cos));
            matrix.scale.fromArray(d.size);
          }
          matrix.updateMatrix();
          pool.mesh.setMatrixAt(entry.index,matrix.matrix);
        }
        if (pool.optical) pool.mesh.instanceColor.needsUpdate = true;
        if (!lightingOnly) {
          pool.mesh.instanceMatrix.needsUpdate = true;
          pool.mesh.computeBoundingSphere();
        }
      }
    }
    const meshes = [...pools.values()].map(p => p.mesh);
    function pickHit(raycaster) {
      const hit = raycaster.intersectObjects(meshes,false)[0];
      if (!hit) return null;
      return {lamp:hit.object.userData.fixtureParts[hit.instanceId].lamp,distance:hit.distance};
    }
    function dispose() {
      for (const mesh of meshes) {
        group.remove(mesh);
        mesh.dispose();
        mesh.geometry.dispose();
        mesh.material.dispose();
      }
    }
    update();
    return {update,dispose,pickHit,pick:ray => pickHit(ray)?.lamp || null};
  }

  window.VillageLampTypes = {catalog,keys,recommended,createSite,moveSite,resizeSite,changeKind,createModels};
})();
