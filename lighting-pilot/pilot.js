(() => {
  'use strict';

  const initial = [
    {enabled:true, intensity:76, kelvin:3000, angle:349, beam:74},
    {enabled:true, intensity:62, kelvin:2700, angle:88, beam:64},
    {enabled:true, intensity:82, kelvin:3500, angle:151, beam:72}
  ];
  const names = ['古宅入口壁灯', '台阶低位灯', '巷口杆灯'];
  const parameterUnits = {intensity:'%', kelvin:' K', angle:'°', beam:'°'};
  const byId = id => document.getElementById(id);
  const frame = byId('scene');
  const scenario = byId('scenario');
  const power = byId('power');
  const fixtureRadios = [...document.querySelectorAll('[name="fixture"]')];
  const cameraButtons = [...document.querySelectorAll('[data-view]')];
  const customOption = scenario.querySelector('[value="custom"]');
  const touch = matchMedia('(pointer: coarse)');
  let lamps = initial.map(lamp => ({...lamp}));
  let currentLamp = 0;
  let currentView = 'street';
  let model = null;
  let renderQueued = false;
  let polling = null;
  let watchStarted = 0;

  function updateHint() {
    const message = currentView === 'aerial'
      ? (touch.matches ? '拖动旋转 · 双指缩放' : '拖动旋转 · 滚轮缩放')
      : (touch.matches ? '拖动环顾 · 方向键行走' : '拖动环顾 · WASD 行走');
    byId('view-hint').textContent = message;
  }

  function refreshControls() {
    const lamp = lamps[currentLamp];
    byId('fixture-name').textContent = names[currentLamp];
    byId('active-count').textContent = '已开 ' + lamps.filter(item => item.enabled).length + ' / 3 盏';
    fixtureRadios.forEach((radio, index) => {
      const enabled = lamps[index].enabled;
      radio.checked = index === currentLamp;
      radio.setAttribute('aria-label', names[index] + (enabled ? '，已开启' : '，已关闭'));
      radio.nextElementSibling.classList.toggle('on', enabled);
    });
    power.checked = lamp.enabled;
    power.setAttribute('aria-label', names[currentLamp] + '电源');
    byId('power-label').textContent = lamp.enabled ? '开启' : '关闭';
    for (const [key, unit] of Object.entries(parameterUnits)) {
      const input = byId(key);
      input.value = lamp[key];
      input.setAttribute('aria-valuetext', lamp[key] + unit);
      const percentage = (lamp[key] - Number(input.min)) * 100 / (Number(input.max) - Number(input.min));
      input.style.setProperty('--fill', percentage + '%');
      byId(key + '-value').value = lamp[key] + unit;
    }
  }

  function showError(message) {
    const overlay = byId('scene-loading');
    overlay.hidden = false;
    overlay.classList.add('failed');
    byId('scene-status').textContent = message;
    byId('retry').hidden = false;
  }

  function setView(name) {
    currentView = name;
    cameraButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.view === name)));
    updateHint();
    if (model) {
      try { model.setView(name); }
      catch { showError('视角切换失败，可以重新加载实景。'); }
    }
  }

  function sendLamps() {
    if (!model || renderQueued) return;
    renderQueued = true;
    requestAnimationFrame(() => {
      renderQueued = false;
      if (!model) return;
      try { model.apply(lamps.map(lamp => ({...lamp}))); }
      catch { showError('灯光预览中断，可以重新加载实景。'); }
    });
  }

  function pickScenario(name) {
    lamps = initial.map(lamp => ({...lamp}));
    if (name === 'entrance' || name === 'corner') {
      lamps[1].enabled = false;
      lamps[2].enabled = name === 'corner';
    }
    customOption.hidden = true;
    scenario.value = name;
    refreshControls();
    sendLamps();
  }

  function updateLamp(key, value) {
    lamps[currentLamp][key] = value;
    customOption.hidden = false;
    scenario.value = 'custom';
    refreshControls();
    sendLamps();
  }

  for (const key of Object.keys(parameterUnits)) {
    byId(key).addEventListener('input', event => updateLamp(key, Number(event.target.value)));
  }
  power.addEventListener('change', () => updateLamp('enabled', power.checked));
  fixtureRadios.forEach(radio => radio.addEventListener('change', () => {
    currentLamp = Number(radio.value);
    refreshControls();
  }));
  cameraButtons.forEach(button => button.addEventListener('click', () => setView(button.dataset.view)));
  scenario.addEventListener('change', () => pickScenario(scenario.value));
  byId('reset').addEventListener('click', () => {
    currentLamp = 0;
    pickScenario('base');
  });
  touch.addEventListener?.('change', updateHint);

  function stopWatching() {
    clearInterval(polling);
    polling = null;
  }

  function checkScene() {
    try {
      const child = frame.contentWindow;
      if (child.viewer?.state.failure) {
        stopWatching();
        showError('实景未能加载，请检查网络和浏览器的三维显示设置后重试。');
        return;
      }
      const nextModel = child.lightingPilot;
      if (nextModel?.ready && typeof nextModel.apply === 'function' && typeof nextModel.setView === 'function') {
        nextModel.apply(lamps.map(lamp => ({...lamp})));
        nextModel.setView(currentView);
        model = nextModel;
        stopWatching();
        byId('scene-loading').hidden = true;
        return;
      }
    } catch {
      stopWatching();
      showError('无法打开街巷实景，请重新加载。');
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
    byId('scene-status').textContent = '正在加载街巷实景…';
    byId('retry').hidden = true;
    polling = setInterval(checkScene, 200);
    checkScene();
  }
  frame.addEventListener('load', startWatching);
  frame.addEventListener('error', () => {
    stopWatching();
    showError('街巷实景未能连接，请重新加载。');
  });
  byId('retry').addEventListener('click', () => {
    stopWatching();
    model = null;
    byId('retry').hidden = true;
    byId('scene-loading').classList.remove('failed');
    byId('scene-status').textContent = '正在重新加载街巷实景…';
    frame.src = 'scene.html?retry=' + Date.now();
    // The load event restarts polling after navigation replaces the old scene.
  });
  refreshControls();
  updateHint();
  startWatching();
})();
