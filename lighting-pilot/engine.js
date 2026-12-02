/* Night-lighting pilot for the streamed Shangwufang photogrammetric model. */
(() => {
  'use strict';
  const T = window.THREE;
  if (!T || !window.viewer) return;
  const viewer = window.viewer;
  const stream = viewer.streaming;
  const {scene, renderer, camera} = viewer;
  const fixtures = [];
  const fixtureMeshes = new T.Group();
  fixtureMeshes.name = 'pilot-fixtures';

  // The source survey uses Z up. These lamp positions and aim points were
  // checked against the L24 entrance, stair tread and lane surface meshes.
  const sites = [
    {kind:'wall', mount:[-4.53,-24.52,96.83], aim:[-4.699,-23.655,94.096], peak:80},
    {kind:'low', mount:[-8.80,-22.34,94.94], aim:[-8.061,-22.317,94.295], peak:15},
    {kind:'pole', mount:[0.25,-26.82,97.86], aim:[1.027,-28.245,94.023], peak:155}
  ];
  const defaults = [
    {enabled:true, intensity:76, kelvin:3000, angle:349, beam:74},
    {enabled:true, intensity:62, kelvin:2700, angle:88, beam:64},
    {enabled:true, intensity:82, kelvin:3500, angle:151, beam:72}
  ];
  const range = 19;
  const moonColor = new T.Color(0xb6c6e9);
  const moonStrength = 0.31;
  const distantTint = moonColor.clone().multiplyScalar(moonStrength / Math.PI);
  const sourceToWorld = point => stream.point(point);
  const radians = T.MathUtils.degToRad;
  const clamp = T.MathUtils.clamp;
  const sceneCenter = [-4,-23.8,94.65];
  let view = 'street';

  function bounded(input, fallback, min, max) {
    return Number.isFinite(input) ? clamp(input, min, max) : fallback;
  }

  // Approximate chromaticity of a black-body source, normalized to equal
  // luminance so changing its CCT does not also act as the dimming control.
  function lampColor(kelvin) {
    const temp = clamp(kelvin, 2200, 6500) / 100;
    const green = clamp(99.4708025861 * Math.log(temp) - 161.1195681661, 0, 255);
    const blue = clamp(138.5177312231 * Math.log(temp - 10) - 305.0447927307, 0, 255);
    const color = new T.Color().setRGB(1, green / 255, blue / 255, T.SRGBColorSpace);
    return color.multiplyScalar(1 / (0.2126 * color.r + 0.7152 * color.g + 0.0722 * color.b));
  }

  function lightSurface(mesh, nearby) {
    const old = mesh.material;
    if (!nearby) {
      old.color.copy(distantTint);
      return;
    }
    if (old.userData.pilotLit) return;
    const geometry = mesh.geometry;
    if (!geometry.attributes.normal) geometry.computeVertexNormals();
    const material = new T.MeshPhongMaterial({
      map:old.map, side:T.DoubleSide, specular:0x060708, shininess:8,
      flatShading:true
    });
    material.userData.pilotLit = true;
    material.shadowSide = T.DoubleSide;
    mesh.material = material;
    mesh.castShadow = mesh !== stream.preview?.mesh;
    mesh.receiveShadow = true;
    old.dispose(); // NativeLOD continues to own the shared photograph texture.
  }

  function configurePage(page) {
    for (const part of page.parts) {
      if (!part.group) continue;
      const nearby = fixtures.some(fixture => part.box.distanceToPoint(fixture.spot.position) <= range);
      for (const mesh of part.group.children) lightSurface(mesh, nearby);
    }
  }

  function installSurfaceLighting() {
    // Hook the stream's own material lifecycle so later refinements and
    // evictions follow exactly the same path as the initial street meshes.
    const stylePage = stream.stylePage.bind(stream);
    stream.stylePage = page => {
      stylePage(page);
      configurePage(page);
    };
    if (stream.preview) lightSurface(stream.preview.mesh, true);
    for (const page of stream.pages.values()) {
      if (page.status === 'ready') configurePage(page);
    }
  }

  function makeHalo() {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 64;
    const context = canvas.getContext('2d');
    const glow = context.createRadialGradient(32,32,0,32,32,32);
    glow.addColorStop(0,'rgba(255,255,255,.8)');
    glow.addColorStop(.16,'rgba(255,255,255,.36)');
    glow.addColorStop(.5,'rgba(255,255,255,.07)');
    glow.addColorStop(1,'rgba(255,255,255,0)');
    context.fillStyle = glow;
    context.fillRect(0,0,64,64);
    return new T.CanvasTexture(canvas);
  }

  function buildFixture(site, haloTexture) {
    const position = sourceToWorld(site.mount);
    const checkedAim = sourceToWorld(site.aim).sub(position).normalize();
    const tilt = Math.acos(-checkedAim.y);
    const spot = new T.SpotLight(0xffffff, site.peak, range, Math.PI / 4, 0.60, 2);
    spot.position.copy(position);
    spot.castShadow = true;
    const mapSize = matchMedia('(pointer:coarse)').matches ? 256 : 512;
    spot.shadow.mapSize.set(mapSize,mapSize);
    spot.shadow.camera.near = 0.09;
    spot.shadow.bias = -0.00045;
    spot.shadow.normalBias = 0.012;
    scene.add(spot,spot.target);

    const body = new T.Mesh(
      new T.CylinderGeometry(.09,.13,.13,12),
      new T.MeshBasicMaterial({color:0x39414a})
    );
    const emitter = new T.Mesh(
      new T.SphereGeometry(.080,12,8),
      new T.MeshBasicMaterial({color:0xffe4bf})
    );
    const halo = new T.Sprite(new T.SpriteMaterial({
      map:haloTexture, transparent:true, opacity:.4, depthWrite:false,
      blending:T.AdditiveBlending, toneMapped:false
    }));
    halo.scale.setScalar(site.kind === 'low' ? .39 : .60);
    emitter.position.copy(position);
    halo.position.copy(position);
    fixtureMeshes.add(body,emitter,halo);

    // The two short housings sit at their survey anchors. The street light
    // gets a narrow support immediately behind the optical centre.
    if (site.kind === 'pole') {
      const length = site.mount[2] - 94.04;
      const pole = new T.Mesh(
        new T.CylinderGeometry(.04,.068,length,10),
        new T.MeshBasicMaterial({color:0x37434d})
      );
      pole.position.copy(position);
      pole.position.x -= .18;
      pole.position.y -= length / 2;
      fixtureMeshes.add(pole);
      const arm = new T.Mesh(new T.BoxGeometry(.26,.055,.065),pole.material);
      arm.position.copy(position).add(new T.Vector3(-.095,.10,0));
      fixtureMeshes.add(arm);
    }
    return {spot,body,emitter,halo,tilt};
  }

  function apply(settings) {
    fixtures.forEach(({spot,body,emitter,halo,tilt},i) => {
      const input = settings?.[i] || defaults[i];
      const fallback = defaults[i];
      const strength = bounded(input.intensity,fallback.intensity,0,100) / 100;
      const power = input.enabled === false ? 0 : strength;
      const heading = radians(bounded(input.angle,fallback.angle,0,360));
      const beam = radians(bounded(input.beam,fallback.beam,20,100));
      const cct = bounded(input.kelvin,fallback.kelvin,2200,6500);
      const direction = new T.Vector3(
        Math.sin(heading) * Math.sin(tilt),
        -Math.cos(tilt),
        -Math.cos(heading) * Math.sin(tilt)
      );
      spot.color.copy(lampColor(cct));
      spot.intensity = sites[i].peak * power;
      spot.angle = beam / 2;
      spot.target.position.copy(spot.position).add(direction);
      spot.target.updateMatrixWorld();
      body.position.copy(spot.position).addScaledVector(direction,-.095);
      body.quaternion.setFromUnitVectors(new T.Vector3(0,-1,0), direction);
      emitter.material.color.copy(spot.color).multiplyScalar(.18 + .95 * power);
      if (!power) emitter.material.color.setHex(0x3b4548);
      halo.material.color.copy(spot.color);
      halo.material.opacity = .55 * Math.sqrt(power);
      halo.visible = power > 0;
    });
    viewer.state.dirty = true;
  }

  function fitFov() {
    // Keep the outer two fixtures in the starting street frame on narrow
    // canvases while preserving the original perspective on wide screens.
    const required = 2 * Math.atan(Math.tan(radians(31.5)) / Math.max(.5,camera.aspect));
    const fov = view === 'street' ? clamp(T.MathUtils.radToDeg(required),48,90) : 48;
    if (camera.fov !== fov) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
      viewer.state.dirty = true;
    }
  }

  function setView(mode) {
    if (mode !== 'street' && mode !== 'aerial') return;
    view = mode;
    fitFov();
    if (mode === 'street') {
      viewer.setPoseSource({
        position:[0,-15,95.782765337], yaw:2.705, pitch:-.037,
        grounded:true, title:'古宅街巷'
      });
    } else {
      const radius = camera.aspect < 1 ? Math.min(35,22/camera.aspect) : 22;
      viewer.setOrbit({target:sourceToWorld(sceneCenter).toArray(),radius,azimuth:2.89,polar:.47});
      viewer.state.keys.clear();
      viewer.state.down = null;
      viewer.state.picking = false;
    }
  }

  function initialize() {
    if (!viewer.ready) {
      if (!viewer.state.failure) requestAnimationFrame(initialize);
      return;
    }
    scene.background = new T.Color(0x1a2836);
    scene.fog = new T.FogExp2(0x213144,.006);
    scene.add(new T.AmbientLight(moonColor, moonStrength), fixtureMeshes);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    const haloTexture = makeHalo();
    for (const site of sites) fixtures.push(buildFixture(site,haloTexture));
    installSurfaceLighting();
    apply(defaults);
    setView('street');
    new ResizeObserver(fitFov).observe(renderer.domElement);
    // The parent reads this same-origin API only after the manifest and
    // overview mesh are available; full street detail continues streaming.
    window.lightingPilot = {ready:true,apply,setView};
    window.dispatchEvent(new Event('lighting-pilot-ready'));
  }
  initialize();
})();
