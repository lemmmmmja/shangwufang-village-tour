(() => {
  'use strict';

  const zones = window.VILLAGE_LIGHTING_ZONES;
  const byId = id => document.getElementById(id);
  const frame = byId('scene');
  const scenario = byId('scenario');
  const zonePicker = byId('zone');
  const fixturePicker = byId('fixture-options');
  const power = byId('power');
  const master = byId('master');
  const masterPower = byId('master-power');
  const parameterUnits = {intensity:'%', kelvin:' K', angle:'°', beam:'°'};
  const cameraButtons = [...document.querySelectorAll('[data-view]')];
  const touch = matchMedia('(pointer: coarse)');

  function showError(message) {
    const overlay = byId('scene-loading');
    overlay.hidden = false;
    overlay.classList.add('failed');
    byId('scene-status').textContent = message;
    byId('retry').hidden = false;
  }

  if (!Array.isArray(zones) || !zones.length) {
    showError('照明分区未能加载，请重新加载页面。');
    byId('retry').onclick = () => location.reload();
    return;
  }

  const defaultsFor = zone => zone.fixtures.map(fixture => ({...fixture.defaults}));
  const plans = new Map(zones.map(zone => [zone.id, {
    zone, lamps: defaultsFor(zone), fixtureIndex: 0, scenario: 'base'
  }]));
  const totalLamps = zones.reduce((total, zone) => total + zone.fixtures.length, 0);
  let plan = plans.get(zones[0].id);
  let currentView = 'village';
  let model = null;
  let polling = null;
  let watchStarted = 0;

  function paintRange(input, value, suffix) {
    input.value = value;
    input.setAttribute('aria-valuetext', value + suffix);
    const fill = 100 * (value - Number(input.min)) / (Number(input.max) - Number(input.min));
    input.style.setProperty('--fill', fill + '%');
    byId(input.id + '-value').value = value + suffix;
  }

  function updateHints() {
    const rotate = touch.matches ? '拖动旋转 · 双指缩放' : '拖动旋转 · 滚轮缩放';
    const hints = {
      village: '点选村内分区查看灯光',
      aerial: rotate,
      street: touch.matches ? '拖动环顾 · 方向键行走' : '拖动环顾 · WASD 行走'
    };
    byId('scene-place').textContent = currentView === 'village' ? '全村夜景' : plan.zone.name;
    byId('view-hint').textContent = hints[currentView];
    cameraButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.view === currentView)));
  }

  function refreshControls() {
    const {zone, lamps, fixtureIndex} = plan;
    const lamp = lamps[fixtureIndex];
    zonePicker.value = zone.id;
    scenario.querySelector('[value="custom"]').hidden = plan.scenario !== 'custom';
    scenario.value = plan.scenario;
    const masterOn = masterPower.checked && Number(master.value) > 0;
    const emit = item => item.enabled && item.intensity > 0;
    byId('coverage-count').textContent = zones.length + ' 个分区 · ' + totalLamps + ' 盏灯';
    byId('master-label').textContent = masterPower.checked ? '开启' : '关闭';
    byId('active-count').textContent = '亮灯 ' + (masterOn ? lamps.filter(emit).length : 0) + ' / ' + lamps.length;
    byId('fixture-name').textContent = zone.fixtures[fixtureIndex].name;
    power.checked = lamp.enabled;
    power.setAttribute('aria-label', zone.fixtures[fixtureIndex].name + '电源');
    byId('power-label').textContent = lamp.enabled ? '开启' : '关闭';
    fixturePicker.querySelectorAll('input').forEach((radio, i) => {
      radio.checked = i === fixtureIndex;
      radio.setAttribute('aria-label', zone.fixtures[i].name + (lamps[i].enabled ? '，已开启' : '，已关闭'));
      radio.nextElementSibling.classList.toggle('on', masterOn && emit(lamps[i]));
    });
    Object.entries(parameterUnits).forEach(([key, unit]) => paintRange(byId(key), lamp[key], unit));
    paintRange(master, Number(master.value), '%');
  }

  function buildFixturePicker() {
    const labels = plan.zone.fixtures.map((fixture, i) => {
      const label = document.createElement('label');
      const radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = 'fixture';
      radio.value = i;
      const face = document.createElement('span');
      face.className = 'lamp-option';
      const code = document.createElement('b');
      code.textContent = 'L' + (i + 1);
      const name = document.createElement('span');
      name.textContent = fixture.name;
      const status = document.createElement('i');
      status.setAttribute('aria-hidden','true');
      face.append(code, name, status);
      label.append(radio, face);
      return label;
    });
    fixturePicker.replaceChildren(...labels);
  }

  function changeView(view) {
    currentView = view;
    updateHints();
    model?.setView(view);
  }

  function changeZone(id) {
    const next = plans.get(id);
    if (!next) return;
    plan = next;
    buildFixturePicker();
    refreshControls();
    model?.setZone(id);
    changeView('aerial');
  }

  function applyPlan() {
    model?.applyZone(plan.zone.id, plan.lamps);
    refreshControls();
  }

  function pickScenario(name) {
    plan.lamps = defaultsFor(plan.zone);
    plan.scenario = name;
    const last = plan.lamps.length - 1;
    if (name !== 'base') {
      plan.lamps.forEach((lamp, index) => {
        lamp.enabled = (name === 'entrance' && index === 0)
          || (name === 'corner' && (index === 0 || index === last));
      });
    }
    applyPlan();
  }

  function updateLamp(key, value) {
    plan.lamps[plan.fixtureIndex][key] = value;
    plan.scenario = 'custom';
    applyPlan();
  }

  for (const zone of zones) zonePicker.add(new Option(zone.name, zone.id));
  zonePicker.addEventListener('change', () => changeZone(zonePicker.value));
  window.addEventListener('lighting-zone-picked', event => changeZone(event.detail?.zoneId));
  for (const key of Object.keys(parameterUnits)) {
    byId(key).addEventListener('input', event => updateLamp(key, Number(event.target.value)));
  }
  power.addEventListener('change', () => updateLamp('enabled', power.checked));
  master.addEventListener('input', () => {
    model?.setMaster(Number(master.value));
    refreshControls();
  });
  masterPower.addEventListener('change', () => {
    model?.setVillagePower(masterPower.checked);
    refreshControls();
  });
  fixturePicker.addEventListener('change', event => {
    plan.fixtureIndex = Number(event.target.value);
    refreshControls();
  });
  cameraButtons.forEach(button => button.addEventListener('click', () => changeView(button.dataset.view)));
  scenario.addEventListener('change', () => pickScenario(scenario.value));
  byId('reset').addEventListener('click', () => {
    plan.fixtureIndex = 0;
    pickScenario('base');
  });
  touch.addEventListener?.('change', updateHints);

  function stopWatching() {
    clearInterval(polling);
    polling = null;
  }

  function checkScene() {
    try {
      const child = frame.contentWindow;
      if (child.viewer?.state.failure) {
        stopWatching();
        showError('三维实景未能加载，请检查网络和浏览器的三维显示设置后重试。');
        return;
      }
      const next = child.lightingPilot;
      if (next?.ready && typeof next.applyZone === 'function') {
        for (const entry of plans.values()) {
          if (entry.scenario !== 'base') next.applyZone(entry.zone.id, entry.lamps);
        }
        next.setMaster(Number(master.value));
        next.setVillagePower(masterPower.checked);
        next.setZone(plan.zone.id);
        next.setView(currentView);
        model = next;
        stopWatching();
        byId('scene-loading').hidden = true;
        return;
      }
    } catch {
      stopWatching();
      showError('无法打开村庄夜景，请重新加载。');
      return;
    }
    if (Date.now() - watchStarted > 45000 && byId('retry').hidden) {
      byId('scene-status').textContent = '实景仍在加载，可以继续等待或重新加载。';
      byId('retry').hidden = false;
    }
  }

  function startWatching() {
    stopWatching();
    model = null;
    watchStarted = Date.now();
    byId('scene-loading').hidden = false;
    byId('scene-loading').classList.remove('failed');
    byId('scene-status').textContent = '正在加载全村夜景…';
    byId('retry').hidden = true;
    polling = setInterval(checkScene, 200);
    checkScene();
  }
  frame.addEventListener('load', startWatching);
  frame.addEventListener('error', () => {
    stopWatching();
    showError('三维实景未能连接，请重新加载。');
  });
  byId('retry').addEventListener('click', () => {
    stopWatching();
    model = null;
    byId('retry').hidden = true;
    byId('scene-loading').classList.remove('failed');
    byId('scene-status').textContent = '正在重新加载全村夜景…';
    frame.src = 'scene.html?retry=' + Date.now();
  });
  buildFixturePicker();
  refreshControls();
  updateHints();
  startWatching();
})();
