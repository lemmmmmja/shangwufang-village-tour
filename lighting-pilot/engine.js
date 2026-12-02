/* Independent night renderer. The daytime tour does not load this module. */
(() => {
  'use strict';

  const T = window.THREE;
  const viewer = window.viewer;
  const zones = window.VILLAGE_LIGHTING_ZONES;
  if (!T || !viewer || !zones?.length) return;
  const {scene, camera, renderer, streaming} = viewer;
  const range = 19;
  const cellSize = 12;
  const radians = T.MathUtils.degToRad;
  const clamp = T.MathUtils.clamp;
  const moon = new T.Color(0xb6c6e9);
  const moonStrength = .31;
  const nightTint = moon.clone().multiplyScalar(moonStrength / Math.PI);
  const fixtures = [];
  const byZone = new Map();
  const spots = [];
  const fixtureMeshes = new T.Group();
  fixtureMeshes.name = 'pilot-fixtures';
  let selected = zones[0], view = 'village', master = 100, powered = true;
  let atlas, models, markers, villageBounds, overviewPose;

  function bounded(number, fallback, low, high) {
    return Number.isFinite(number) ? clamp(number,low,high) : fallback;
  }

  function colorTemperature(kelvin) {
    const t = kelvin / 100;
    const green = clamp(99.4708 * Math.log(t) - 161.1196, 0, 255);
    const blue = clamp(138.5177 * Math.log(t-10) - 305.0448, 0, 255);
    const color = new T.Color().setRGB(1, green/255, blue/255, T.SRGBColorSpace);
    return color.multiplyScalar(1 / (.2126 * color.r + .7152 * color.g + .0722 * color.b));
  }

  function readSurvey() {
    for (const zone of zones) {
      const list = zone.fixtures.map(site => {
        const position = streaming.point(site.mount);
        const axis = streaming.point(site.aim).sub(position).normalize();
        const lamp = {
          id:fixtures.length, zone, site, position,
          tilt:Math.acos(clamp(-axis.y,-1,1)),
          defaultHeading:(T.MathUtils.radToDeg(Math.atan2(axis.x,-axis.z))+360)%360,
          settings:{...site.defaults}
        };
        fixtures.push(lamp);
        return lamp;
      });
      byZone.set(zone.id,list);
    }
    villageBounds = new T.Box3().setFromPoints(fixtures.map(lamp => lamp.position));
  }

  function bytesTexture(bytes, width, height) {
    const texture = new T.DataTexture(bytes,width,height,T.RGBAFormat,T.UnsignedByteType);
    texture.minFilter = texture.magFilter = T.NearestFilter;
    texture.generateMipmaps = false;
    texture.needsUpdate = true;
    return texture;
  }

  // A ground-plane spatial index restricts each fragment to fixtures within
  // reach of its cell. The same lookup also works on roofs and vertical walls.
  function makeAtlas() {
    if (fixtures.length >= 255) throw Error('The lighting index exceeds the byte lookup capacity.');
    const origin = new T.Vector2(
      Math.floor((villageBounds.min.x-range)/cellSize)*cellSize,
      Math.floor((villageBounds.min.z-range)/cellSize)*cellSize
    );
    const cols = Math.ceil((villageBounds.max.x+range-origin.x)/cellSize);
    const rows = Math.ceil((villageBounds.max.z+range-origin.y)/cellSize);
    const cells = Array.from({length:cols*rows},()=>[]);
    for (const lamp of fixtures) {
      const p = lamp.position;
      for (let y=Math.max(0,Math.floor((p.z-range-origin.y)/cellSize)); y<rows && origin.y+y*cellSize<=p.z+range; y++) {
        for (let x=Math.max(0,Math.floor((p.x-range-origin.x)/cellSize)); x<cols && origin.x+x*cellSize<=p.x+range; x++) {
          const xmin=origin.x+x*cellSize, zmin=origin.y+y*cellSize;
          const dx=Math.max(xmin-p.x,p.x-xmin-cellSize,0), dz=Math.max(zmin-p.z,p.z-zmin-cellSize,0);
          if (dx*dx+dz*dz <= range*range) cells[y*cols+x].push(lamp.id+1);
        }
      }
    }
    const groups = Math.max(1,Math.ceil(Math.max(...cells.map(ids=>ids.length))/4));
    const indexBytes = new Uint8Array(rows*cols*groups*4);
    cells.forEach((ids,i)=>indexBytes.set(ids,i*groups*4));
    const min = villageBounds.min.clone().addScalar(-.1);
    const span = villageBounds.getSize(new T.Vector3()).addScalar(.2);
    const params = new Uint8Array(fixtures.length*16);
    return {origin,cols,rows,groups,min,span,params,
      index:bytesTexture(indexBytes,cols*groups,rows),
      values:bytesTexture(params,4,fixtures.length)};
  }

  function encodeLamp(lamp) {
    const {position:p, direction:d, site, color, strength} = lamp;
    const row = lamp.id*16, bytes = atlas.params;
    for (const [axis,offset] of [['x',0],['y',2],['z',4]]) {
      const encoded = Math.round(65535 * (p[axis]-atlas.min[axis])/atlas.span[axis]);
      bytes[row+offset] = encoded >> 8;
      bytes[row+offset+1] = encoded & 255;
    }
    bytes[row+6] = Math.round((d.x*.5+.5)*255);
    bytes[row+7] = Math.round((d.y*.5+.5)*255);
    bytes[row+8] = Math.round((d.z*.5+.5)*255);
    bytes[row+9] = Math.round(Math.cos(lamp.halfBeam)*255);
    bytes[row+10] = Math.round(Math.cos(lamp.halfBeam*.4)*255);
    const peakColor = Math.max(color.r,color.g,color.b);
    bytes[row+12] = Math.round(255*color.r/peakColor);
    bytes[row+13] = Math.round(255*color.g/peakColor);
    bytes[row+14] = Math.round(255*color.b/peakColor);
    // The selected fixtures use real Three.js shadow-mapped lights. Leave
    // their energy out of the additional diffuse field to avoid double light.
    const energy = lamp.zone===selected ? 0 : peakColor*site.peak*strength;
    bytes[row+15] = Math.round(255*Math.sqrt(clamp(energy/2048,0,1)));
  }

  function addVillageShader(shader) {
    Object.assign(shader.uniforms,{
      villageIndices:{value:atlas.index}, villageParams:{value:atlas.values},
      villageOrigin:{value:atlas.origin}, villageMin:{value:atlas.min}, villageSpan:{value:atlas.span}
    });
    shader.vertexShader = 'varying vec3 villagePosition;\n' + shader.vertexShader.replace(
      '#include <project_vertex>',
      '#include <project_vertex>\nvillagePosition=(modelMatrix*vec4(transformed,1.0)).xyz;'
    );
    const field = `
      varying vec3 villagePosition;
      uniform sampler2D villageIndices, villageParams;
      uniform vec2 villageOrigin;
      uniform vec3 villageMin, villageSpan;
      float villageU16(vec2 bytes) { return dot(bytes,vec2(65280.,255.))/65535.; }
      vec3 villageLamp(float encoded,vec3 normalWorld) {
        if(encoded<.001) return vec3(0.);
        float row=(floor(encoded*255.+.5)-.5)/${fixtures.length}.;
        vec4 energy=texture2D(villageParams,vec2(.875,row));
        if(energy.a<.001) return vec3(0.);
        vec4 p=texture2D(villageParams,vec2(.125,row));
        vec4 q=texture2D(villageParams,vec2(.375,row));
        vec3 lamp=villageMin+villageSpan*vec3(villageU16(p.xy),villageU16(p.zw),villageU16(q.xy));
        vec3 ray=villagePosition-lamp;
        float dist2=dot(ray,ray);
        if(dist2>=${range*range}.) return vec3(0.);
        vec4 cone=texture2D(villageParams,vec2(.625,row));
        vec3 axis=normalize(vec3(q.zw,cone.x)*2.-1.);
        vec3 direction=ray*inversesqrt(max(dist2,.0001));
        float mask=smoothstep(cone.y,max(cone.y+.0001,cone.z),dot(direction,axis));
        float cosine=max(dot(normalWorld,-direction),0.);
        float cutoff=clamp(1.-pow(dist2/${range*range}.,2.),0.,1.);
        return energy.rgb*(2048.*energy.a*energy.a*mask*cosine*cutoff*cutoff/max(dist2,.09));
      }
      vec3 villageIrradiance(vec3 normalWorld) {
        vec2 cell=floor((villagePosition.xz-villageOrigin)/${cellSize}.);
        if(any(lessThan(cell,vec2(0.)))||any(greaterThanEqual(cell,vec2(${atlas.cols}.,${atlas.rows}.)))) return vec3(0.);
        vec3 sum=vec3(0.);
        for(int g=0;g<${atlas.groups};g++){
          vec2 uv=vec2((cell.x*${atlas.groups}.+float(g)+.5)/${atlas.cols*atlas.groups}.,(cell.y+.5)/${atlas.rows}.);
          vec4 ix=texture2D(villageIndices,uv);
          if(ix.x<.001) break;
          sum+=villageLamp(ix.x,normalWorld)+villageLamp(ix.y,normalWorld)+villageLamp(ix.z,normalWorld)+villageLamp(ix.w,normalWorld);
        }
        return sum;
      }
    `;
    shader.fragmentShader = field + shader.fragmentShader.replace('#include <opaque_fragment>',`
      outgoingLight+=diffuseColor.rgb*villageIrradiance(inverseTransformDirection(normal,viewMatrix))*.31831;
      #include <opaque_fragment>`);
  }

  function styleMesh(mesh,nearby) {
    const old = mesh.material;
    if (old.userData.villageLit) return;
    if (!nearby) {
      old.color.copy(nightTint);
      return;
    }
    if (!mesh.geometry.attributes.normal) mesh.geometry.computeVertexNormals();
    const next = new T.MeshPhongMaterial({map:old.map,side:T.DoubleSide,flatShading:true,specular:0x060708,shininess:8});
    next.userData.villageLit = true;
    next.onBeforeCompile = addVillageShader;
    next.customProgramCacheKey = ()=>'village-light-field-v1';
    next.shadowSide = T.DoubleSide;
    mesh.material = next;
    mesh.castShadow = mesh !== streaming.preview?.mesh;
    mesh.receiveShadow = true;
    old.dispose();
  }

  function installMaterials() {
    function style(page) {
      for (const part of page.parts) {
        if (!part.group) continue;
        const nearby=fixtures.some(lamp=>part.box.distanceToPoint(lamp.position)<=range);
        for (const mesh of part.group.children) styleMesh(mesh,nearby);
      }
    }
    const original = streaming.stylePage.bind(streaming);
    streaming.stylePage = page=>{original(page);style(page);};
    if (streaming.preview) styleMesh(streaming.preview.mesh,true);
    for (const page of streaming.pages.values()) if (page.status==='ready') style(page);
  }

  function makeSpot() {
    const spot=new T.SpotLight(0xffffff,0,range,Math.PI/4,.60,2);
    spot.castShadow=true;
    const size=matchMedia('(pointer:coarse)').matches?256:512;
    spot.shadow.mapSize.set(size,size);
    spot.shadow.camera.near=.09;
    spot.shadow.bias=-.00045;
    spot.shadow.normalBias=.012;
    scene.add(spot,spot.target);
    return spot;
  }

  // All village housings and emitters share a handful of instanced draws.
  function makeModels() {
    function batch(geometry,color,count) {
      const batch=new T.InstancedMesh(geometry,new T.MeshBasicMaterial({color}),count);
      batch.frustumCulled=false;
      fixtureMeshes.add(batch);
      return batch;
    }
    const poles=fixtures.filter(lamp=>lamp.site.kind==='pole');
    const body=batch(new T.CylinderGeometry(.09,.13,.13,8),0x39414a,fixtures.length);
    const emitter=batch(new T.SphereGeometry(.08,8,6),0xffffff,fixtures.length);
    const support=batch(new T.CylinderGeometry(.046,.067,1,8),0x37434d,poles.length);
    const arm=batch(new T.BoxGeometry(.26,.055,.065),0x37434d,poles.length);
    const object=new T.Object3D();
    poles.forEach((lamp,i)=>{
      const length=Math.max(.35,lamp.site.mount[2]-lamp.site.aim[2]);
      object.position.copy(lamp.position).add(new T.Vector3(-.18,-length/2,0));
      object.scale.set(1,length,1);object.updateMatrix();support.setMatrixAt(i,object.matrix);
      object.position.copy(lamp.position).add(new T.Vector3(-.095,.1,0));
      object.scale.set(1,1,1);object.updateMatrix();arm.setMatrixAt(i,object.matrix);
    });
    for(const lamp of fixtures) {
      object.position.copy(lamp.position);object.updateMatrix();emitter.setMatrixAt(lamp.id,object.matrix);
    }
    return {body,emitter,object};
  }

  function updateFixtures() {
    const down = new T.Vector3(0,-1,0);
    for (const lamp of fixtures) {
      const {site,settings,position} = lamp, base=site.defaults;
      const input=key=>settings[key] ?? base[key];
      const heading=radians(bounded(input('angle'),lamp.defaultHeading,0,360));
      lamp.halfBeam=radians(bounded(input('beam'),70,20,100))/2;
      const relative=settings.enabled===false?0:bounded(input('intensity'),75,0,100)/100;
      lamp.strength=relative*(powered?master/100:0);
      lamp.color=colorTemperature(bounded(input('kelvin'),3000,2200,6500));
      lamp.direction=new T.Vector3(Math.sin(heading)*Math.sin(lamp.tilt),-Math.cos(lamp.tilt),-Math.cos(heading)*Math.sin(lamp.tilt));
      encodeLamp(lamp);
      const object=models.object;
      object.position.copy(position).addScaledVector(lamp.direction,-.095);
      object.quaternion.setFromUnitVectors(down,lamp.direction);
      object.updateMatrix();models.body.setMatrixAt(lamp.id,object.matrix);
      const color=lamp.strength?lamp.color.clone().multiplyScalar(.18+.95*lamp.strength):new T.Color(0x394248);
      models.emitter.setColorAt(lamp.id,color);
    }
    const locals=byZone.get(selected.id);
    spots.forEach((spot,i)=>{
      const lamp=locals[i];
      if(!lamp){spot.intensity=0;return;}
      spot.position.copy(lamp.position);
      spot.target.position.copy(lamp.position).add(lamp.direction);
      spot.target.updateMatrixWorld();
      spot.color.copy(lamp.color);
      spot.intensity=lamp.site.peak*lamp.strength;
      spot.angle=lamp.halfBeam;
    });
    models.body.instanceMatrix.needsUpdate=true;
    models.emitter.instanceColor.needsUpdate=true;
    atlas.values.needsUpdate=true;
    viewer.state.dirty=true;
  }

  function applyZone(id,settings) {
    const group=byZone.get(id);
    if (!group||!Array.isArray(settings)) return;
    group.forEach((lamp,i)=>{if(settings[i]) lamp.settings={...lamp.site.defaults,...settings[i]};});
    updateFixtures();
  }
  function setMaster(value) {master=bounded(value,100,0,100);updateFixtures();}
  function setVillagePower(enabled) {powered=Boolean(enabled);updateFixtures();}

  function makeMarkers() {
    const layer=document.createElement('div');
    layer.className='night-zone-markers';
    layer.setAttribute('aria-label','村庄照明区域');
    const css=document.createElement('style');
    css.textContent=`
      .night-zone-markers{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:3}
      .night-zone-pin{position:absolute;pointer-events:auto;transform:translate(-50%,-50%);padding:0;border:0;background:transparent;width:25px;height:25px;min-width:0;display:grid;place-items:center;color:#ffe3a5;box-shadow:none}
      .night-zone-pin::before{content:"";width:6px;height:6px;border:1px solid #fff3cd;border-radius:50%;background:#dda849;box-shadow:0 0 0 2px #312311a3}
      .night-zone-pin:hover,.night-zone-pin:focus-visible,.night-zone-pin[aria-pressed="true"]{background:transparent;border:0;z-index:1}
      .night-zone-pin:focus-visible{outline:2px solid #ffdc8b;outline-offset:0}
      .night-zone-pin span{font:12px/1.4 system-ui,sans-serif;position:absolute;white-space:nowrap;left:100%;background:#18222be8;color:white;border:1px solid #b99b68;padding:3px 6px;border-radius:3px;opacity:0;pointer-events:none}
      .night-zone-pin:hover span,.night-zone-pin:focus-visible span,.night-zone-pin[aria-pressed="true"] span{opacity:1}
      .night-zone-pin[aria-pressed="true"]::before{width:9px;height:9px;background:#ffde87}
    `;
    document.head.append(css);
    document.getElementById('viewport').append(layer);
    const pins=zones.map(zone=>{
      const button=document.createElement('button');
      button.type='button';button.className='night-zone-pin';button.dataset.zoneId=zone.id;
      button.setAttribute('aria-label',zone.name);
      const label=document.createElement('span');label.textContent=zone.name;button.append(label);
      button.addEventListener('click',()=>{
        setZone(zone.id);
        setView('aerial');
        window.parent.dispatchEvent(new CustomEvent('lighting-zone-picked',{detail:{zoneId:zone.id}}));
      });
      layer.append(button);
      const anchor=streaming.point(zone.center);anchor.y+=1.5;
      return {zone,button,anchor};
    });
    const point=new T.Vector3(), previous=new T.Matrix4();
    let oldZone=null;
    const combined=new T.Matrix4();
    function show() {
      layer.hidden=view!=='village';
      if(layer.hidden)return;
      combined.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
      if(previous.equals(combined)&&oldZone===selected)return;
      previous.copy(combined);oldZone=selected;
      for(const {zone,button,anchor} of pins){
        point.copy(anchor).project(camera);
        button.hidden=point.z< -1||point.z>1||Math.abs(point.x)>1||Math.abs(point.y)>1;
        button.style.left=(50+point.x*50)+'%';
        button.style.top=(50-point.y*50)+'%';
        button.setAttribute('aria-pressed',String(selected===zone));
      }
    }
    scene.onBeforeRender=show;
    return {show};
  }

  function fitFov() {
    const required=2*Math.atan(Math.tan(radians(31.5))/Math.max(.5,camera.aspect));
    camera.fov=view==='street'?clamp(T.MathUtils.radToDeg(required),48,90):48;
    camera.updateProjectionMatrix();
    viewer.state.dirty=true;
  }

  function villageCamera() {
    const bounds=streaming.bounds(streaming.manifest.bounds);
    const center=bounds.getCenter(new T.Vector3()), polar=.32, azimuth=0;
    const towardEye=new T.Vector3(0,Math.cos(polar),Math.sin(polar));
    const up=new T.Vector3(0,Math.sin(polar),-Math.cos(polar));
    const tanV=Math.tan(radians(camera.fov/2)), tanH=tanV*Math.max(.1,camera.aspect);
    let radius=3;
    for(const x of [bounds.min.x,bounds.max.x])for(const y of [bounds.min.y,bounds.max.y])for(const z of [bounds.min.z,bounds.max.z]){
      const corner=new T.Vector3(x,y,z).sub(center);
      radius=Math.max(radius,corner.dot(towardEye)+Math.max(Math.abs(corner.x)/tanH,Math.abs(corner.dot(up))/tanV)/.94);
    }
    overviewPose={target:center,radius,azimuth,polar};
    viewer.setOrbit({target:center.toArray(),radius,azimuth,polar});
  }
  function resizeView() {
    fitFov();
    const s=viewer.state;
    if(view==='village' && overviewPose && s.mode==='orbit' &&
        s.radius===overviewPose.radius && s.azimuth===overviewPose.azimuth && s.polar===overviewPose.polar &&
        s.target.distanceToSquared(overviewPose.target)<1e-8) villageCamera();
  }
  function setView(mode) {
    if(!['street','aerial','village'].includes(mode))return;
    view=mode;
    viewer.state.keys.clear();viewer.state.down=null;viewer.state.picking=false;
    fitFov();
    if(mode==='village') villageCamera();
    else if(mode==='street') viewer.setPoseSource({...selected.camera,grounded:true,title:selected.name});
    else{
      const extent=new T.Box3().setFromPoints(byZone.get(selected.id).map(l=>l.position)).getSize(new T.Vector3());
      const span=Math.max(extent.x,extent.z,9);
      const radius=Math.max(22,span*1.65)/Math.min(1,Math.max(.55,camera.aspect));
      viewer.setOrbit({target:streaming.point(selected.center).toArray(),radius,azimuth:2.89,polar:.47});
    }
    scene.fog.density=mode==='village'?.00048:.004;
    markers.show();
  }
  function setZone(id) {
    const zone=byZone.get(id)?.[0]?.zone;
    if(!zone||zone===selected)return;
    selected=zone;
    updateFixtures();
    if(view!=='village')setView(view);
    else markers.show();
  }

  function initialize() {
    if (!viewer.ready) {
      if(!viewer.state.failure)requestAnimationFrame(initialize);
      return;
    }
    readSurvey();
    atlas=makeAtlas();
    scene.background=new T.Color(0x182530);
    scene.fog=new T.FogExp2(0x202e3d,.00048);
    scene.add(new T.AmbientLight(moon,moonStrength),fixtureMeshes);
    renderer.shadowMap.enabled=true;
    renderer.shadowMap.type=T.PCFSoftShadowMap;
    for(let i=0;i<Math.max(...zones.map(z=>z.fixtures.length));i++)spots.push(makeSpot());
    models=makeModels();
    installMaterials();
    markers=makeMarkers();
    updateFixtures();
    setView('village');
    new ResizeObserver(resizeView).observe(renderer.domElement);
    window.lightingPilot={
      ready:true,applyZone,setZone,setView,setMaster,setVillagePower,
      apply:settings=>applyZone(selected.id,settings),
      get zoneId(){return selected.id;},
      get view(){return view;}
    };
    window.dispatchEvent(new Event('lighting-pilot-ready'));
  }
  initialize();
})();
