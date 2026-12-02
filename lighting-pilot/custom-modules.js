/* User-defined fixture presets, stored with this browser's village workspace. */
(() => {
  'use strict';
  const storageKey = 'shangwufang.night.lamp-modules.v1';

  function copySettings(settings) {
    const {enabled, intensity, kelvin, angle, beam} = settings;
    return {enabled, intensity, kelvin, angle, beam};
  }

  function readModules(serialized) {
    if (!serialized) return [];
    const saved = JSON.parse(serialized);
    if (saved.version !== 1 || !Array.isArray(saved.items)) return [];
    const ids = new Set();
    return saved.items.filter(item => {
      if (!item || typeof item.id !== 'string' || !item.id || ids.has(item.id) ||
          typeof item.label !== 'string' || !item.label.trim() || typeof item.kind !== 'string' ||
          !Number.isFinite(item.height) || typeof item.settings?.enabled !== 'boolean' ||
          !['intensity','kelvin','angle','beam'].every(key => Number.isFinite(item.settings[key]))) return false;
      ids.add(item.id);
      return true;
    });
  }

  function mount(container, {getFixture, startPlacement}) {
    container.innerHTML = `
      <details class="custom-modules">
        <summary>我的灯具模块<span class="module-count" id="module-count"></span></summary>
        <div class="module-panel">
          <form id="module-form">
            <label for="module-label">将当前灯具保存为模块</label>
            <div class="module-line">
              <input id="module-label" name="name" type="text" maxlength="40" required placeholder="例如：巷道暖光吊灯" autocomplete="off">
              <button type="submit" id="module-save">保存</button>
            </div>
          </form>
          <div class="module-library" id="module-library" hidden>
            <label for="module-select">已保存模块</label>
            <div class="select-wrap"><select id="module-select"></select></div>
            <p id="module-description" class="module-description"></p>
            <div class="module-actions">
              <button type="button" id="module-place">放置此模块</button>
              <button type="button" id="module-remove">移除模块</button>
            </div>
          </div>
          <div class="module-feedback">
            <span id="module-status" role="status" aria-live="polite"></span>
            <button type="button" id="module-undo" hidden>撤销移除</button>
          </div>
        </div>
      </details>`;
    const get = id => container.querySelector('#' + id);
    const input = get('module-label');
    const selector = get('module-select');
    const status = get('module-status');
    const undo = get('module-undo');
    let modules = [];
    let removed = null;
    let storage;
    try {
      storage = window.localStorage;
      modules = readModules(storage.getItem(storageKey));
    } catch {
      status.textContent = '未能读取已保存的模块。';
    }

    function reload() {
      // Merge other tabs' latest changes before editing the collection.
      if (!storage) return;
      try { modules = readModules(storage.getItem(storageKey)); }
      catch { storage = null; }
    }

    function write(message) {
      try {
        if (!storage) throw new Error();
        storage.setItem(storageKey, JSON.stringify({version:1, items:modules}));
        status.textContent = message;
      } catch {
        storage = null;
        status.textContent = message + ' 本次可用，浏览器未能保存更改。';
      }
    }

    function describe() {
      const item = modules.find(module => module.id === selector.value);
      get('module-description').textContent = item
        ? [window.VillageLampTypes.catalog[item.kind]?.label, item.height + ' m', item.settings.kelvin + ' K',
          '亮度 ' + item.settings.intensity + '%', '光束 ' + item.settings.beam + '°'].filter(Boolean).join(' · ')
        : '';
    }

    function refresh() {
      get('module-save').disabled = !getFixture();
    }

    function render(preferredId) {
      const chosen = preferredId || selector.value;
      selector.replaceChildren(...modules.map(item => new Option(item.label, item.id)));
      if (modules.some(item => item.id === chosen)) selector.value = chosen;
      get('module-library').hidden = !modules.length;
      get('module-count').textContent = modules.length ? String(modules.length) : '';
      undo.hidden = !removed;
      describe();
      refresh();
    }

    get('module-form').addEventListener('submit', event => {
      event.preventDefault();
      const current = getFixture();
      if (!current) { status.textContent = '先选择一盏灯，再保存为模块。'; return; }
      const label = input.value.trim();
      reload();
      if (!label || modules.some(item => item.label === label)) {
        input.setCustomValidity(label ? '已有同名模块，请换一个名称。' : '请输入模块名称。');
        input.reportValidity();
        return;
      }
      const item = {id:crypto.randomUUID(), label, kind:current.kind,
        height:current.height, settings:copySettings(current.settings)};
      modules.push(item);
      removed = null;
      input.value = '';
      write('已保存「' + label + '」。');
      render(item.id);
    });
    input.addEventListener('input', () => input.setCustomValidity(''));
    selector.addEventListener('change', describe);
    get('module-place').addEventListener('click', () => {
      const item = modules.find(module => module.id === selector.value);
      if (!item) return;
      // The editor receives independent settings each time a fixture is placed.
      const started = startPlacement({...item, settings:copySettings(item.settings)});
      status.textContent = started === false ? '实景正在准备，请稍后放置。' : '请在实景中点选「' + item.label + '」的安装位置。';
    });
    get('module-remove').addEventListener('click', () => {
      const id = selector.value;
      reload();
      const index = modules.findIndex(item => item.id === id);
      if (index === -1) { render(); return; }
      removed = {index, item:modules.splice(index, 1)[0]};
      write('已移除「' + removed.item.label + '」，已放置的灯具会保留。');
      render();
      undo.focus();
    });
    undo.addEventListener('click', () => {
      if (!removed) return;
      reload();
      const {item, index} = removed;
      if (modules.some(module => module.id === item.id || module.label === item.label)) {
        status.textContent = '列表中已有同名模块。';
        removed = null;
        render();
        return;
      }
      modules.splice(Math.min(index, modules.length), 0, item);
      removed = null;
      write('已恢复「' + item.label + '」。');
      render(item.id);
      selector.focus();
    });
    window.addEventListener('storage', event => {
      if (!storage || (event.key !== storageKey && event.key !== null)) return;
      reload();
      render();
    });
    render();
    return {refresh};
  }

  window.VillageCustomModules = {mount};
})();
