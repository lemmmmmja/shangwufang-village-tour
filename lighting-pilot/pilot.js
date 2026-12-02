(() => {
  'use strict';

  const zones = window.VILLAGE_LIGHTING_ZONES;
  const types = window.VillageLampTypes;
  const byId = id => document.getElementById(id);
  const frame = byId('scene');
  const scenario = byId('scenario');
  const zonePicker = byId('zone');
  const fixturePicker = byId('fixture-options');
  const power = byId('power');
  const master = byId('master');
  const masterPower = byId('master-power');
  const moduleSelect = byId('add-module');
  const kindSelect = byId('fixture-kind');
  const heightRange = byId('fixture-height');
  const parameterUnits = {intensity:'%', kelvin:' K', angle:'°', beam:'°'};
  const cameraButtons = [...document.querySelectorAll('[data-view]')];
  const touch = matchMedia('(pointer: coarse)');
  const storeKey = 'shangwufang-lighting-editor-v1';
  const clone = value => JSON.parse(JSON.stringify(value));
  const sourcePoint = p => Array.isArray(p) && p.length === 3 && p.every(Number.isFinite);
  const validView = v => ['village','aerial','street'].includes(v);
  const clamp = (n, min, max, fallback) => Number.isFinite(n) ? Math.max(min, Math.min(max,n)) : fallback;
  const feedback = message => { byId('edit-status').textContent = message; };

  function showError(message) {
    const overlay = byId('scene-loading');
    overlay.hidden = false;
    overlay.classList.add('failed');
    byId('scene-status').textContent = message;
    byId('retry').hidden = false;
  }

  if (!zones?.length || !types?.catalog || !window.VillageZoneControls || !window.VillageCustomModules) {
    showError('布灯工具未能完整加载，请重新加载页面。');
    byId('retry').onclick = () => location.reload();
    return;
  }

  function readSaved() {
    try {
      const value = JSON.parse(localStorage.getItem(storeKey) || 'null');
      return value?.version === 1 && typeof value.zones === 'object' && value.zones ? value : {};
    } catch { return {}; }
  }

  function validSettings(value, defaults) {
    const v = value || {};
    return {
      enabled: typeof v.enabled === 'boolean' ? v.enabled : defaults.enabled,
      intensity: clamp(v.intensity, 0,100, defaults.intensity),
      kelvin: clamp(v.kelvin,2200,6500, defaults.kelvin),
      angle: clamp(v.angle,0,360, defaults.angle),
      beam: clamp(v.beam,20,100, defaults.beam)
    };
  }

  function makePlan(zone, saved) {
    const original = zone.fixtures.map((site,i) => ({...clone(site), id:site.id || (zone.id + ':' + (i+1))}));
    const okSite = s => typeof s?.id === 'string' && typeof s.name === 'string' &&
      Object.hasOwn(types.catalog,s.kind) && sourcePoint(s.mount) && sourcePoint(s.aim) &&
      sourcePoint(s.ground || s.base) && Number.isFinite(s.peak) && Number.isFinite(s.height) &&
      s.defaults && Object.keys(parameterUnits).every(k => Number.isFinite(s.defaults[k]));
    const ok = Array.isArray(saved?.sites) && saved.sites.every(okSite) &&
      new Set(saved.sites.map(s=>s.id)).size === saved.sites.length && Array.isArray(saved.lamps) &&
      saved.lamps.length === saved.sites.length;
    const sites = clone(ok ? saved.sites : original);
    return {
      zone, original, sites, lamps:sites.map((s,i)=>validSettings(ok ? saved.lamps[i] : null,s.defaults)),
      selectedId:sites.some(s=>s.id===saved?.selectedId) ? saved.selectedId : (sites[0]?.id || null),
      scenario:ok && ['base','entrance','corner','off','custom'].includes(saved.scenario) ? saved.scenario : 'base',
      history:[], changed:ok, layoutEdited:ok && JSON.stringify(sites)!==JSON.stringify(original)
    };
  }

  const saved = readSaved();
  const plans = new Map(zones.map(zone=>[zone.id,makePlan(zone,saved.zones?.[zone.id])]));
  let plan = plans.get(saved.selectedZoneId) || plans.get(zones[0].id);
  let currentView = validView(saved.view) ? saved.view : 'village';
  let model = null, polling = null, watchStarted = 0, pending = null;
  let dynamic = null, modulePanel = null, heightEdit = null;
  let dynamicLevels = {};
  master.value = clamp(saved.master,0,100,100);
  masterPower.checked = saved.powered !== false;
  const activeIndex = () => plan.sites.findIndex(s=>s.id === plan.selectedId);
  const currentSite = () => plan.sites[activeIndex()];
  const snapshot = entry => ({sites:clone(entry.sites),lamps:clone(entry.lamps),selectedId:entry.selectedId,scenario:entry.scenario});

  function save() {
    const savedZones = {};
    for (const [id,entry] of plans) if (entry.changed) savedZones[id] = snapshot(entry);
    try {
      localStorage.setItem(storeKey, JSON.stringify({
        version:1, selectedZoneId:plan.zone.id, view:currentView,
        master:Number(master.value), powered:masterPower.checked, zones:savedZones,
        dynamic:dynamic?.exportState() || saved.dynamic
      }));
    } catch {
      byId('save-status').textContent = '当前浏览器无法保存改动，本次页面仍可使用。';
    }
  }

  function remember() {
    plan.history.push(snapshot(plan));
    if (plan.history.length>25) plan.history.shift();
  }

  function paintRange(input, value, suffix) {
    input.value = value;
    const formatted = input.id === 'fixture-height' ? Number(value).toFixed(2).replace(/0$/, '').replace(/\.0$/, '') : value;
    input.setAttribute('aria-valuetext', formatted + suffix);
    const fill = (value - Number(input.min)) * 100 / (Number(input.max) - Number(input.min));
    input.style.setProperty('--fill', fill + '%');
    byId(input.id + '-value').value = formatted + suffix;
  }

  function updateHints() {
    const rotate = touch.matches ? '拖动旋转 · 双指缩放' : '拖动旋转 · 滚轮缩放';
    const hints = {village:'点选村内分区查看灯光',aerial:rotate,
      street:touch.matches ? '拖动环顾 · 方向键行走' : '拖动环顾 · WASD 行走'};
    byId('scene-place').textContent = currentView === 'village' ? '全村夜景' : plan.zone.name;
    byId('view-hint').textContent = hints[currentView];
    cameraButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===currentView)));
  }

  function buildFixturePicker() {
    fixturePicker.replaceChildren(...plan.sites.map((site,i)=>{
      const label=document.createElement('label'), radio=document.createElement('input');
      radio.type='radio'; radio.name='fixture'; radio.value=i;
      const face=document.createElement('span'), code=document.createElement('b');
      const name=document.createElement('span'), status=document.createElement('i');
      face.className='lamp-option'; code.textContent='L'+(i+1); name.textContent=site.name;
      status.setAttribute('aria-hidden','true'); face.append(code,name,status); label.append(radio,face);
      return label;
    }));
  }

  function listModules() {
    const preferred = types.recommended(plan.zone);
    const list = [...new Set([...preferred,...types.keys])];
    moduleSelect.replaceChildren(...list.map(k=>new Option(types.catalog[k].label,k)));
    const short = preferred.slice(0,2).map(k=>types.catalog[k].label).join('、');
    byId('zone-recommendation').textContent = short ? '本区可先试 '+short+'。' : '';
  }

  function refresh() {
    const site=currentSite(), index=activeIndex(), lamp=plan.lamps[index];
    zonePicker.value=plan.zone.id;
    scenario.querySelector('[value=custom]').hidden=plan.scenario!=='custom';
    scenario.value=plan.scenario;
    const masterOn=masterPower.checked && Number(master.value)>0 && (dynamicLevels[plan.zone.id] ?? 100)>0;
    const emits=item=>item.enabled && item.intensity>0;
    const count=[...plans.values()].reduce((n,p)=>n+p.sites.length,0);
    byId('coverage-count').textContent=zones.length+' 个分区 · '+count+' 盏灯';
    byId('master-label').textContent=masterPower.checked ? '开启':'关闭';
    byId('active-count').textContent='亮灯 '+(masterOn?plan.lamps.filter(emits).length:0)+' / '+plan.sites.length;
    paintRange(master,Number(master.value),'%');
    document.querySelector('section.fixture').hidden=!site;
    byId('empty-zone').hidden=Boolean(site);
    byId('undo-edit').disabled=!plan.history.length;
    byId('add-fixture').disabled=!model || Boolean(pending);
    byId('move-fixture').disabled=!model || !site || Boolean(pending);
    byId('delete-fixture').disabled=!site || Boolean(pending);
    byId('place-prompt').hidden=!pending;
    fixturePicker.querySelectorAll('input').forEach((r,i)=>{
      r.checked=i===index;
      r.setAttribute('aria-label',plan.sites[i].name+'，'+(plan.lamps[i].enabled?'已开启':'已关闭'));
      r.nextElementSibling.classList.toggle('on',masterOn && emits(plan.lamps[i]));
    });
    if (site) {
      byId('fixture-name').textContent=site.name;
      power.checked=lamp.enabled; power.setAttribute('aria-label',site.name+'电源');
      byId('power-label').textContent=lamp.enabled?'开启':'关闭';
      kindSelect.value=site.kind;
      const spec=types.catalog[site.kind];
      heightRange.min=spec.minHeight; heightRange.max=spec.maxHeight;
      paintRange(heightRange,site.height,' m');
      Object.entries(parameterUnits).forEach(([k,unit])=>paintRange(byId(k),lamp[k],unit));
    }
    modulePanel?.refresh();
  }

  function applyLayout() {
    plan.changed=true; plan.layoutEdited=true;
    model?.setLayout(plan.zone.id,plan.sites);
    model?.applyZone(plan.zone.id,plan.lamps);
    model?.selectFixture(plan.zone.id,plan.selectedId);
    buildFixturePicker(); refresh(); save();
  }

  let heightTimer;
  function applyHeight() {
    clearTimeout(heightTimer);
    if (!heightEdit || !heightEdit.pending) return;
    heightEdit.pending=false;
    const i=activeIndex();
    if (i<0 || plan.sites[i].id!==heightEdit.id) return;
    plan.sites[i]=types.resizeSite(plan.sites[i],heightEdit.value);
    plan.scenario='custom';
    applyLayout();
  }

  function finishHeight() { applyHeight(); heightEdit=null; }

  function cancelPlacement(silent=false) {
    if (!pending) return;
    pending=null; model?.cancelPlacement();
    refresh();
    if (!silent) feedback('已取消选点。');
  }

  function changeView(view) {
    if (!validView(view)) return;
    finishHeight(); cancelPlacement(true);
    currentView=view; model?.setView(view); updateHints(); save();
  }

  function changeZone(id) {
    const next=plans.get(id); if (!next) return;
    finishHeight(); cancelPlacement(true);
    plan=next; model?.setZone(id); model?.selectFixture(id,plan.selectedId);
    dynamic?.selectZone(id); listModules(); buildFixturePicker();
    refresh(); changeView('aerial');
  }

  function selectSite(id) {
    if (!plan.sites.some(s=>s.id===id)) return;
    finishHeight(); cancelPlacement(true); plan.selectedId=id; plan.changed=true;
    model?.selectFixture(plan.zone.id,id); refresh(); save();
  }

  function setTab(name,focus=false) {
    const edit=name==='edit';
    byId('edit-tools').hidden=!edit; byId('time-tools').hidden=edit;
    for (const [id,on] of [['tab-edit',edit],['tab-dynamics',!edit]]) {
      const tab=byId(id); tab.setAttribute('aria-selected',String(on)); tab.tabIndex=on?0:-1;
      if (on && focus) tab.focus();
    }
    if (!edit) { finishHeight(); cancelPlacement(true); }
  }

  function startPick(action,template) {
    if (!model) { feedback('实景正在加载，完成后即可选点。'); return; }
    if (action==='move' && !currentSite()) return;
    finishHeight(); cancelPlacement(true); setTab('edit');
    if (currentView==='village') changeView('aerial');
    const kind=template?.kind || (action==='add'?moduleSelect.value:currentSite().kind);
    pending={action,kind,template,zoneId:plan.zone.id,siteId:plan.selectedId};
    const name=template?.label || (action==='move'?currentSite().name:types.catalog[kind].label);
    byId('place-instruction').textContent=(action==='move'?'移动':'添加')+'「'+name+'」：点选灯具下方的路面或地面。';
    if (!model.beginPlacement(plan.zone.id)) {
      pending=null;
      feedback('未能开始选点，请重新选择该分区后再试。');
    }
    refresh();
  }

  function completePick(event) {
    if (!pending || pending.zoneId!==event.detail?.zoneId || !sourcePoint(event.detail?.point)) return;
    const target=pending;
    const ground=event.detail.point;
    const index=activeIndex();
    if (target.action==='move' && (index<0 || target.siteId!==plan.selectedId)) { cancelPlacement(); return; }
    pending=null; model?.cancelPlacement(); remember();
    if (target.action==='move') {
      plan.sites[index]=types.moveSite(plan.sites[index],ground);
      feedback('已移动「'+plan.sites[index].name+'」。');
    } else {
      const preset=target.template;
      const heading=preset?.settings?.angle ?? plan.zone.fixtures[0]?.defaults?.angle ?? 0;
      let site=types.createSite(target.kind,ground,heading);
      if (preset) site=types.resizeSite(site,preset.height);
      site.id=typeof crypto.randomUUID==='function' ? crypto.randomUUID() : 'new-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
      if (preset) { site.name=preset.label; site.defaults=validSettings(preset.settings,site.defaults); }
      plan.sites.push(site); plan.lamps.push({...site.defaults}); plan.selectedId=site.id;
      feedback('已在'+plan.zone.name+'添加「'+site.name+'」。');
    }
    plan.scenario='custom';
    applyLayout();
  }

  function pickScenario(name) {
    finishHeight(); cancelPlacement(true);
    plan.scenario=name;
    plan.lamps=plan.sites.map((s,i)=>{
      const lamp={...s.defaults};
      if (name!=='base') lamp.enabled=(name==='entrance' && i===0) || (name==='corner' && (i===0 || i===plan.sites.length-1));
      return lamp;
    });
    plan.changed=true; model?.applyZone(plan.zone.id,plan.lamps); refresh(); save();
  }

  function updateLamp(key,value) {
    if (!currentSite()) return;
    plan.lamps[activeIndex()][key]=value;
    plan.scenario='custom'; plan.changed=true; model?.applyZone(plan.zone.id,plan.lamps); refresh(); save();
  }

  for (const z of zones) zonePicker.add(new Option(z.name,z.id));
  for (const k of types.keys) kindSelect.add(new Option(types.catalog[k].label,k));
  zonePicker.addEventListener('change',()=>changeZone(zonePicker.value));
  window.addEventListener('lighting-zone-picked',e=>changeZone(e.detail?.zoneId));
  window.addEventListener('lighting-fixture-picked',e=>{
    if (pending || !plans.has(e.detail?.zoneId)) return;
    if (plan.zone.id!==e.detail.zoneId) changeZone(e.detail.zoneId);
    setTab('edit'); selectSite(e.detail.id);
  });
  window.addEventListener('lighting-surface-picked',completePick);
  window.addEventListener('lighting-placement-missed',()=>{
    if(pending) byId('place-instruction').textContent='该位置未选到地面。请点路面，或调整视角后重新选点。';
  });
  window.addEventListener('lighting-placement-cancelled',()=>cancelPlacement());
  byId('cancel-placement').onclick=()=>cancelPlacement();
  byId('place-center').onclick=()=>model?.pickPlacementCenter();
  byId('add-fixture').onclick=()=>startPick('add');
  byId('move-fixture').onclick=()=>startPick('move');
  byId('delete-fixture').onclick=()=>{
    const index=activeIndex(); if (index<0) return;
    finishHeight(); cancelPlacement(true); remember();
    const [removed]=plan.sites.splice(index,1);
    plan.lamps.splice(index,1); plan.selectedId=plan.sites[Math.max(0,index-1)]?.id || null;
    plan.scenario='custom'; applyLayout(); feedback('已移除「'+removed.name+'」，可撤销。');
  };
  byId('undo-edit').onclick=()=>{
    finishHeight(); cancelPlacement(true); const before=plan.history.pop(); if (!before) return;
    Object.assign(plan,before); applyLayout(); feedback('已撤销本区上一次布灯操作。');
  };
  kindSelect.onchange=()=>{
    if (!currentSite()) return;
    finishHeight(); cancelPlacement(true); remember();
    const i=activeIndex();
    const prior=plan.lamps[i];
    const retained={enabled:prior.enabled,intensity:prior.intensity,angle:prior.angle};
    const site={...plan.sites[i],defaults:{...plan.sites[i].defaults,...retained}};
    plan.sites[i]=types.changeKind(site,kindSelect.value);
    plan.lamps[i]={...plan.sites[i].defaults,...retained};
    plan.scenario='custom'; applyLayout(); feedback('已更换灯具形式。');
  };
  heightRange.oninput=()=>{
    if (!currentSite()) return;
    if (!heightEdit) { remember(); heightEdit={id:plan.selectedId}; }
    heightEdit.value=Number(heightRange.value); heightEdit.pending=true;
    paintRange(heightRange,heightEdit.value,' m'); clearTimeout(heightTimer);
    heightTimer=setTimeout(applyHeight,85);
  };
  heightRange.onchange=finishHeight;
  for (const key of Object.keys(parameterUnits)) byId(key).addEventListener('input',e=>updateLamp(key,Number(e.target.value)));
  power.onchange=()=>updateLamp('enabled',power.checked);
  master.oninput=()=>{model?.setMaster(Number(master.value)); refresh(); save();};
  masterPower.onchange=()=>{model?.setVillagePower(masterPower.checked); refresh(); save();};
  fixturePicker.onchange=e=>{
    if (e.target.name==='fixture') selectSite(plan.sites[Number(e.target.value)]?.id);
  };
  cameraButtons.forEach(b=>b.onclick=()=>changeView(b.dataset.view));
  scenario.onchange=()=>pickScenario(scenario.value);
  byId('reset').onclick=()=>{
    finishHeight(); cancelPlacement(true); remember();
    plan.sites=clone(plan.original); plan.lamps=plan.sites.map(s=>({...s.defaults}));
    plan.selectedId=plan.sites[0]?.id || null; plan.scenario='base'; applyLayout();
    feedback('已恢复'+plan.zone.name+'的默认灯位和参数，可撤销。');
  };
  for (const [id,name] of [['tab-edit','edit'],['tab-dynamics','dynamics']]) {
    const tab=byId(id);
    tab.onclick=()=>setTab(name);
    tab.onkeydown=e=>{
      if (['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) {
        e.preventDefault();
        setTab(e.key==='Home'?'edit':e.key==='End'?'dynamics':name==='edit'?'dynamics':'edit',true);
      }
    };
  }
  window.addEventListener('keydown',e=>{if(e.key==='Escape') cancelPlacement();});
  window.addEventListener('pagehide',()=>{finishHeight();save();});
  touch.addEventListener?.('change',updateHints);

  dynamic=window.VillageZoneControls.create({
    zones,saved:saved.dynamic,
    onLevels:levels=>{
      const wasLit=(dynamicLevels[plan.zone.id] ?? 100)>0;
      Object.assign(dynamicLevels,levels);
      model?.setZoneLevels(levels);
      if(modulePanel && wasLit!==((dynamicLevels[plan.zone.id] ?? 100)>0)) refresh();
    },
    onChange:save
  });
  dynamic.mount(byId('zone-dynamics')); dynamic.selectZone(plan.zone.id);
  modulePanel=window.VillageCustomModules.mount(byId('custom-modules'),{
    getFixture:()=>{
      const s=currentSite(); return s ? {kind:s.kind,height:s.height,settings:{...plan.lamps[activeIndex()]}} : null;
    },
    startPlacement:template=>startPick('add',template)
  });

  function stopWatching() { clearInterval(polling); polling=null; }
  function checkScene() {
    try {
      const child=frame.contentWindow;
      if (child.viewer?.state.failure) {
        stopWatching(); showError('三维实景未能加载，请检查网络和浏览器的三维显示设置后重试。'); return;
      }
      const next=child.lightingPilot;
      if (next?.ready && typeof next.setLayout==='function') {
        model=next;
        const layouts={};
        for(const entry of plans.values()) if(entry.layoutEdited) layouts[entry.zone.id]=entry.sites;
        if(Object.keys(layouts).length) next.setLayouts(layouts);
        for(const entry of plans.values()) if(entry.changed) next.applyZone(entry.zone.id,entry.lamps);
        next.setMaster(Number(master.value)); next.setVillagePower(masterPower.checked);
        dynamic.apply(); next.setZone(plan.zone.id); next.setView(currentView);
        next.selectFixture(plan.zone.id,plan.selectedId);
        stopWatching(); byId('scene-loading').hidden=true; refresh(); return;
      }
    } catch(error) {
      console.error('Lighting editor scene initialization:',error);
      stopWatching(); showError('无法打开村庄夜景，请重新加载。'); return;
    }
    if (Date.now()-watchStarted>45000 && byId('retry').hidden) {
      byId('scene-status').textContent='实景仍在加载，可以继续等待或重新加载。'; byId('retry').hidden=false;
    }
  }
  function startWatching() {
    stopWatching(); pending=null; model=null; watchStarted=Date.now(); refresh();
    byId('scene-loading').hidden=false; byId('scene-loading').classList.remove('failed');
    byId('scene-status').textContent='正在加载全村夜景…'; byId('retry').hidden=true;
    polling=setInterval(checkScene,200); checkScene();
  }
  frame.addEventListener('load',startWatching);
  frame.addEventListener('error',()=>{stopWatching();showError('三维实景未能连接，请重新加载。');});
  byId('retry').onclick=()=>{
    stopWatching(); model=null; byId('retry').hidden=true; byId('scene-loading').classList.remove('failed');
    byId('scene-status').textContent='正在重新加载全村夜景…'; frame.src='scene.html?v=editor2&retry='+Date.now();
  };
  listModules(); buildFixturePicker(); refresh(); updateHints(); startWatching();
})();
