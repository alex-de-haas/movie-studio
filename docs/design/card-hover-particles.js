/* Optional presentation experiment for the saved card study, not the game runtime. */
'use strict';
(() => {
  const palette = {
    common: { ink: '#657581', light: '#d4e2e9', count: 14 },
    rare: { ink: '#357ca8', light: '#89d9ff', count: 22 },
    epic: { ink: '#865ca5', light: '#dfb1ff', count: 30 },
    legendary: { ink: '#b28a37', light: '#ffe3a0', count: 38 }
  };
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let motionPaused = reducedMotion.matches;
  let enabled = new URLSearchParams(location.search).get('particles') !== 'off';
  let active = null, lastRect = null, grade = 'common', pointer = null, keyboard = false;
  let frame = 0, previous = 0, time = 0, opacity = 0;
  const canvas = document.createElement('canvas');
  canvas.className = 'card-particle-layer';canvas.setAttribute('aria-hidden', 'true');
  document.body.append(canvas);
  const ctx = canvas.getContext('2d');
  const seeds = Array.from({ length: 38 }, (_, i) => ({
    edge: (i * .61803398875) % 1,
    offset: (i * .38196601125) % 1,
    life: 1.4 + (i % 7) * .17,
    size: 1.1 + (i % 4) * .45,
    sway: Math.sin(i * 13.7)
  }));
  function sizeCanvas() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(innerWidth * dpr);canvas.height = Math.round(innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function allowed() { return enabled && !motionPaused && !document.hidden; }
  function currentCard() {
    if (keyboard) return document.activeElement?.closest('.card-choice')?.querySelector('.card') ?? null;
    return pointer ? document.elementFromPoint(pointer.x, pointer.y)?.closest('.card') ?? null : null;
  }
  function schedule() { if (!frame && allowed() && (active || opacity > 0)) frame = requestAnimationFrame(tick); }
  function refresh() {
    const target = allowed() ? currentCard() : null;
    if (target !== active) {
      if (target) { opacity = 0; time = 0; grade = target.dataset.grade; }
      active = target;
    }
    schedule();
  }
  function clear() {
    cancelAnimationFrame(frame);frame = 0;previous = 0;active = null;opacity = 0;
    ctx.clearRect(0, 0, innerWidth, innerHeight);
  }
  function paint(dt) {
    if (active && (!active.isConnected || !active.getClientRects().length)) active = null;
    opacity = Math.max(0, Math.min(1, opacity + (active ? dt / .2 : -dt / .3)));
    time += dt;
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    if (active) lastRect = active.getBoundingClientRect();
    if (!lastRect || !opacity) return;
    const r = lastRect, style = palette[grade] || palette.common;
    const perimeter = 2 * (r.width + r.height);
    for (let i = 0; i < style.count; i++) {
      const p = seeds[i], phase = (time / p.life + p.offset) % 1;
      const distance = p.edge * perimeter;
      let x, y, nx = 0, ny = 0;
      if (distance < r.width) { x = r.left + distance; y = r.top + 3; ny = -1; }
      else if (distance < r.width + r.height) { x = r.right - 3; y = r.top + distance - r.width; nx = 1; }
      else if (distance < 2 * r.width + r.height) { x = r.right - (distance - r.width - r.height); y = r.bottom - 3; ny = 1; }
      else { x = r.left + 3; y = r.bottom - (distance - 2 * r.width - r.height); nx = -1; }
      const drift = phase * (16 + i % 12);
      x += nx * drift + p.sway * Math.sin(phase * Math.PI) * 5;
      y += ny * drift - phase * 9;
      const alpha = Math.sin(phase * Math.PI) * opacity;
      ctx.globalAlpha = alpha * .4;ctx.strokeStyle = style.ink;ctx.lineWidth = 1;
      ctx.beginPath();ctx.moveTo(x - nx * 3, y - ny * 3 + 2);ctx.lineTo(x, y);ctx.stroke();
      ctx.globalAlpha = alpha;ctx.fillStyle = style.light;ctx.shadowColor = style.ink;ctx.shadowBlur = 4;
      ctx.beginPath();ctx.arc(x, y, p.size, 0, Math.PI * 2);ctx.fill();
      ctx.shadowBlur = 0;ctx.strokeStyle = style.ink;ctx.lineWidth = .65;ctx.stroke();
      if (i % 6 === 0) {
        ctx.strokeStyle = style.light;ctx.lineWidth = .8;ctx.globalAlpha = alpha * .8;
        ctx.beginPath();ctx.moveTo(x - 3.5, y);ctx.lineTo(x + 3.5, y);ctx.moveTo(x, y - 3.5);ctx.lineTo(x, y + 3.5);ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }
  function tick(now) {
    frame = 0;
    if (!allowed()) { clear(); return; }
    paint(previous ? Math.min((now - previous) / 1000, .05) : 1 / 60);
    previous = now;
    if (active || opacity > 0) schedule(); else previous = 0;
  }
  document.addEventListener('pointermove', event => { keyboard = false;pointer = { x: event.clientX, y: event.clientY };refresh(); }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { pointer = null;active = null;schedule(); });
  document.addEventListener('keydown', event => { if (event.key === 'Tab' || event.key.startsWith('Arrow')) keyboard = true; });
  document.addEventListener('focusin', refresh);
  document.addEventListener('focusout', () => queueMicrotask(refresh));
  window.addEventListener('study-cards-rendered', refresh);
  window.addEventListener('blur', clear);
  document.addEventListener('visibilitychange', () => { clear();if (!document.hidden) refresh(); });
  window.addEventListener('scroll', () => { clear();refresh(); }, { passive: true });
  window.addEventListener('resize', () => { clear();sizeCanvas();refresh(); });
  function controls() {
    const panel = document.createElement('div');panel.className = 'particle-controls';
    panel.innerHTML = '<label><input type="checkbox" id="hover-particles">Hover particles</label><p>Move over a frame: silver dust, blue motes, violet sparks or gold flecks. Keyboard focus works too.</p><span class="particle-motion-note"></span>';
    document.querySelector('.art-controls').after(panel);
    const toggle = panel.querySelector('input');
    function sync() {
      toggle.checked = enabled;toggle.disabled = motionPaused;
      panel.querySelector('.particle-motion-note').textContent = motionPaused ? 'Motion paused by your system preference.' : 'Prototype only';
      clear();refresh();
    }
    toggle.addEventListener('change', () => {
      enabled = toggle.checked;
      const url = new URL(location.href);url.searchParams.set('particles', enabled ? 'on' : 'off');history.replaceState(null, '', url);
      sync();
    });
    reducedMotion.addEventListener('change', event => { motionPaused = event.matches;sync(); });sync();
  }
  sizeCanvas();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', controls);else controls();
  // Read-only study telemetry and deterministic time advancement for visual review.
  window.render_game_to_text = () => JSON.stringify({ study: 'card-hover-particles', enabled, reducedMotion: motionPaused, activeGrade: active?.dataset.grade ?? null, particles: opacity > 0 ? (palette[grade]?.count ?? 0) : 0, animating: Boolean(frame), coordinates: 'viewport pixels; origin top-left; x right, y down' });
  window.advanceTime = ms => { if (allowed()) { refresh();paint(Math.min(Math.max(ms, 0) / 1000, 5)); } };
})();
