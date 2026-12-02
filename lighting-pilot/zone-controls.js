/* Night schedules use elapsed minutes from 18:00 through 06:00 the next day. */
(() => {
  'use strict';

  const knots = [0, 180, 360, 540, 720];
  const presets = {
    fixed:    {label:'恒定亮度', values:[100, 100, 100, 100, 100]},
    lane:     {label:'街巷夜行', values:[100, 95, 55, 35, 50]},
    field:    {label:'田边节能', values:[75, 45, 20, 15, 35]},
    festival: {label:'晚间活动', values:[80, 100, 80, 35, 45]}
  };
  const duration = knots[knots.length - 1];
  const msPerSimMinute = 60000 / duration;
  const clamp = (value, max, fallback) => Number.isFinite(value)
    ? Math.max(0, Math.min(max, Math.round(value))) : fallback;
  const clock = t => {
    const hours = Math.floor((18 * 60 + t) / 60) % 24;
    return String(hours).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0');
  };
  const validProfile = key => key === 'custom' || Object.hasOwn(presets, key);
  const curveFor = zone => zone.profile === 'custom' ? zone.custom : presets[zone.profile].values;

  function sample(values, minutes) {
    const index = knots.findIndex(mark => mark >= minutes);
    if (index === 0) return values[0];
    const weight = (minutes - knots[index - 1]) / (knots[index] - knots[index - 1]);
    return values[index - 1] * (1 - weight) + values[index] * weight;
  }

  function create({zones, saved, onLevels, onChange}) {
    const settings = new Map();
    for (const {id} of zones) {
      const record = saved?.zones?.[id];
      const custom = Array.isArray(record?.custom) ? record.custom : [];
      settings.set(id, {
        level:clamp(record?.level, 100, 100),
        profile:validProfile(record?.profile) ? record.profile : 'fixed',
        custom:knots.map((_, index) => clamp(custom[index], 100, presets.lane.values[index]))
      });
    }
    let selected = zones[0].id;
    let minutes = clamp(saved?.minutes, duration, 0);
    let root = null, controls = null;
    let running = false, frame = 0, startTime = 0, startMinute = 0, lastPaint = 0;
    const sentLevels = new Map();
    const valueFor = item => Math.round(item.level * sample(curveFor(item), minutes) / 10) / 10;

    function exportState() {
      return {minutes, zones:Object.fromEntries(Array.from(settings, ([id, item]) =>
        [id, {level:item.level, profile:item.profile, custom:[...item.custom]}]))};
    }

    function emitLevels(force = false) {
      const changed = {};
      for (const [id, item] of settings) {
        const value = valueFor(item);
        if (force || sentLevels.get(id) !== value) {
          changed[id] = value;
          sentLevels.set(id, value);
        }
      }
      if (Object.keys(changed).length) onLevels?.(changed);
    }

    function draw(values, level) {
      const canvas = controls.chart;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const w = canvas.width, h = canvas.height, pad = 6;
      const x = t => pad + (w - 2 * pad) * t / duration;
      const y = pct => h - pad - (h - 2 * pad) * pct / 100;
      ctx.clearRect(0, 0, w, h);
      ctx.lineWidth = 1;
      ctx.strokeStyle = '#b9bfaf';
      ctx.beginPath();
      for (const t of knots) {
        ctx.moveTo(x(t), y(0)); ctx.lineTo(x(t), y(100));
      }
      ctx.stroke();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#3d634c';
      ctx.beginPath();
      knots.forEach((t, i) => {
        const top = y(values[i] * level / 100);
        if (i === 0) ctx.moveTo(x(t), top);
        else ctx.lineTo(x(t), top);
      });
      ctx.stroke();
      const nowX = x(minutes), nowY = y(sample(values, minutes) * level / 100);
      ctx.strokeStyle = '#9e692f'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(nowX, y(0)); ctx.lineTo(nowX, y(100)); ctx.stroke();
      ctx.fillStyle = '#8a5927';
      ctx.beginPath(); ctx.arc(nowX, nowY, 4, 0, 2 * Math.PI); ctx.fill();
    }

    function render() {
      if (!controls) return;
      const item = settings.get(selected);
      const values = curveFor(item);
      const activeSchedules = Array.from(settings.values()).some(zone => zone.profile !== 'fixed');
      const output = valueFor(item);
      controls.level.value = item.level;
      controls.level.style.setProperty('--fill', item.level + '%');
      controls.level.setAttribute('aria-valuetext', item.level + '%');
      controls.levelValue.value = item.level + '%';
      controls.profile.value = item.profile;
      controls.time.value = minutes;
      controls.time.style.setProperty('--fill', (minutes / duration * 100) + '%');
      controls.time.setAttribute('aria-valuetext', clock(minutes));
      controls.timeValue.value = clock(minutes);
      controls.output.textContent = '本区输出 ' + Math.round(output) + '%';
      controls.custom.hidden = item.profile !== 'custom';
      for (let i = 0; i < knots.length; i++) {
        if (document.activeElement !== controls.points[i]) controls.points[i].value = item.custom[i];
      }
      controls.play.disabled = !activeSchedules;
      controls.play.setAttribute('aria-pressed', String(running));
      controls.play.textContent = running ? '暂停' : '播放整夜';
      controls.note.textContent = activeSchedules
        ? '全村共享模拟时间。各区按自己的曲线调光，60 秒演示一夜。'
        : '为本区选择时段曲线，即可播放整夜变化。';
      draw(values, item.level);
    }

    function updated() {
      emitLevels();
      render();
      onChange?.(exportState());
    }

    function pause() {
      running = false;
      cancelAnimationFrame(frame);
      frame = 0;
    }

    function animate(now) {
      if (!running) return;
      // At most six lighting uploads per wall-clock second. Sampling absolute
      // elapsed time keeps different zones and lower-frame-rate devices in sync.
      if (now - lastPaint >= 165) {
        minutes = Math.min(duration, startMinute + Math.floor((now - startTime) / msPerSimMinute));
        lastPaint = now;
        if (minutes >= duration) pause();
        emitLevels();
        render();
        if (!running) onChange?.(exportState());
      }
      if (running) frame = requestAnimationFrame(animate);
    }

    function mount(container) {
      root = container;
      root.innerHTML = `
        <div class="panel-intro"><h2>分区联动</h2><span class="dynamics-output"></span></div>
        <div class="range-row">
          <div><label for="zone-level">本区整体亮度</label><output id="zone-level-value" for="zone-level"></output></div>
          <input id="zone-level" type="range" min="0" max="100" step="1">
        </div>
        <div class="scenario-row"><label for="zone-profile">时段曲线</label>
          <div class="select-wrap"><select id="zone-profile"></select></div>
        </div>
        <fieldset class="dynamics-custom" hidden><legend>设置各时段输出（%）</legend></fieldset>
        <canvas class="dynamics-chart" width="480" height="60" aria-hidden="true"></canvas>
        <div class="dynamics-ticks" aria-hidden="true"><span>18:00</span><span>21:00</span><span>00:00</span><span>03:00</span><span>06:00</span></div>
        <div class="range-row">
          <div><label for="night-time">全村模拟时间</label><output id="night-time-value" for="night-time"></output></div>
          <input id="night-time" type="range" min="0" max="720" step="1">
        </div>
        <div class="dynamics-playback"><button id="time-play" type="button" aria-pressed="false"></button>
        <p class="dynamics-note"></p></div>`;
      if (!document.getElementById('zone-controls-style')) {
        const style = document.createElement('style');
        style.id = 'zone-controls-style';
        style.textContent = `
          #zone-dynamics {padding:.8rem 0;border-top:1px solid var(--line)}
          #zone-dynamics .panel-intro {margin-bottom:.7rem}
          .dynamics-output {color:var(--muted);font-size:.84rem;white-space:nowrap;font-variant-numeric:tabular-nums}
          .dynamics-chart {display:block;width:100%;height:42px}
          .dynamics-ticks {display:flex;justify-content:space-between;font:11px/1.5 ui-monospace,monospace;color:var(--muted);margin-bottom:.65rem}
          .dynamics-playback {display:flex;align-items:center;gap:.7rem}
          #time-play {flex:none;font-size:.86rem;border:1px solid #899c85;border-radius:4px;padding:.42rem .64rem;background:#f1f3e8;color:#344733}
          #time-play:disabled {opacity:.55;cursor:default}
          .dynamics-note,.dynamics-custom legend {margin:0;color:var(--muted);font-size:.8rem;line-height:1.45}
          .dynamics-custom {border:0;padding:0;margin:.5rem 0;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:.3rem}
          .dynamics-custom legend {margin-bottom:.4rem}
          .dynamics-custom label {font-size:.74rem;color:var(--muted);min-width:0}
          .dynamics-custom input {display:block;width:100%;min-width:0;font-size:.9rem;padding:.3rem .2rem;border:1px solid #adb3a6;border-radius:3px;color:var(--ink);background:#fff}
        `;
        document.head.append(style);
      }
      const get = sel => root.querySelector(sel);
      controls = {
        level:get('#zone-level'), levelValue:get('#zone-level-value'), profile:get('#zone-profile'),
        time:get('#night-time'), timeValue:get('#night-time-value'), play:get('#time-play'),
        custom:get('.dynamics-custom'), chart:get('.dynamics-chart'), note:get('.dynamics-note'),
        output:get('.dynamics-output'), points:[]
      };
      for (const [id, preset] of Object.entries(presets)) controls.profile.add(new Option(preset.label,id));
      controls.profile.add(new Option('自定义曲线','custom'));
      knots.forEach((t, i) => {
        const label = document.createElement('label');
        const input = document.createElement('input');
        input.type='number'; input.min='0'; input.max='100'; input.step='1';
        input.setAttribute('aria-label', clock(t) + ' 分区输出百分比');
        label.append(clock(t),input);
        controls.custom.append(label);
        controls.points.push(input);
        input.oninput = () => {
          if (!input.validity.valid || !Number.isFinite(input.valueAsNumber)) return;
          settings.get(selected).custom[i] = clamp(input.valueAsNumber, 100, 100);
          updated();
        };
        input.onblur = () => { input.value = settings.get(selected).custom[i]; };
      });
      controls.level.oninput = () => {
        settings.get(selected).level = Number(controls.level.value);
        updated();
      };
      controls.profile.onchange = () => {
        const item = settings.get(selected);
        item.profile = controls.profile.value;
        if (!Array.from(settings.values()).some(zone => zone.profile !== 'fixed')) pause();
        updated();
      };
      controls.time.oninput = () => {
        pause();
        minutes = Number(controls.time.value);
        updated();
      };
      controls.play.onclick = () => {
        if (running) pause();
        else {
          if (minutes >= duration) minutes = 0;
          running = true;
          startMinute = minutes;
          startTime = lastPaint = performance.now();
          frame = requestAnimationFrame(animate);
        }
        updated();
      };
      const stopAndSave = () => {
        if (running) { pause(); updated(); }
      };
      document.addEventListener('visibilitychange', () => { if (document.hidden) stopAndSave(); });
      window.addEventListener('pagehide', stopAndSave);
      emitLevels(true);
      render();
    }

    return {
      mount, exportState,
      apply() { emitLevels(true); },
      selectZone(id) { if (settings.has(id)) { selected = id; render(); } }
    };
  }
  window.VillageZoneControls = {create};
})();
