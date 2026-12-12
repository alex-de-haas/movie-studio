import { useEffect } from 'react';
import { cardRarityPresentation, type CardRarity } from '@/domain/cardRarity';

const palette = {
  common: { ink: cardRarityPresentation.common.color, light: '#d4e2e9', count: 14 },
  rare: { ink: cardRarityPresentation.rare.color, light: '#89d9ff', count: 22 },
  epic: { ink: cardRarityPresentation.epic.color, light: '#dfb1ff', count: 30 },
  legendary: { ink: cardRarityPresentation.legendary.color, light: '#ffe3a0', count: 38 },
};
const seeds = Array.from({ length: 38 }, (_, i) => ({
  edge: (i * .61803398875) % 1, offset: (i * .38196601125) % 1,
  life: 1.4 + (i % 7) * .17, size: 1.1 + (i % 4) * .45, sway: Math.sin(i * 13.7),
}));
const selector = [
  '.personnel-art-card[data-rarity]:not([data-card-reversible] *)',
  '.story-art-card[data-rarity]:not([data-card-reversible] *)',
  '.collection-entry [data-card-reversible][data-flipped="false"] .personnel-art-card[data-rarity]',
  '.collection-entry [data-card-reversible][data-flipped="false"] .story-art-card[data-rarity]',
  '.collection-entry [data-card-reversible][data-flipped="false"] .building-plan-front',
].join(', ');

/** One decorative layer for every card, including cards rendered in dialog portals. */
export function CardRarityEffects() {
  useEffect(() => {
    const canvas = document.createElement('canvas');
    canvas.className = 'card-rarity-particle-layer';
    canvas.setAttribute('aria-hidden', 'true');
    const context = canvas.getContext('2d');
    if (!context) return;
    const ctx = context;
    document.body.append(canvas);
    const controller = new AbortController();
    const signal = controller.signal;
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    let motionPaused = preference.matches;
    let active: HTMLElement | null = null;
    let lastRect: DOMRect | null = null;
    let grade: CardRarity = 'common';
    let pointer: { x: number; y: number } | null = null;
    let keyboard = false, dragging = false, blurred = false, disposed = false;
    let frame = 0, previous = 0, time = 0, opacity = 0;

    function resize() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(innerWidth * dpr);
      canvas.height = Math.round(innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function allowed() { return !disposed && !motionPaused && !dragging && !blurred && !document.hidden; }
    function currentCard(): HTMLElement | null {
      if (!allowed()) return null;
      const inspected = document.querySelector<HTMLElement>('[role="dialog"][data-state="open"][data-card-effects="persistent"] .personnel-art-card[data-rarity]');
      if (inspected) return inspected;
      if (!keyboard) return pointer ? document.elementFromPoint(pointer.x, pointer.y)?.closest<HTMLElement>(selector) ?? null : null;
      const focus = document.activeElement;
      const card = focus?.closest<HTMLElement>(selector) ?? focus?.querySelector<HTMLElement>(selector) ?? null;
      if (!card) return null;
      const r = card.getBoundingClientRect();
      // Do not paint a keyboard-focused card through a dialog or the sticky HUD.
      return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.closest(selector) === card ? card : null;
    }
    function clear() {
      cancelAnimationFrame(frame); frame = 0; previous = 0; opacity = 0; active = null;
      canvas.dataset.activeRarity = '';
      ctx.clearRect(0, 0, innerWidth, innerHeight);
    }
    function schedule() { if (!frame && allowed() && (active || opacity > 0)) frame = requestAnimationFrame(tick); }
    function refresh() {
      const target = currentCard();
      // A newly opened modal must not inherit the previous card's fade-out.
      if (!target && opacity > 0 && document.querySelector('[role="dialog"]')) { clear(); return; }
      if (target !== active) {
        if (target) { opacity = 0; time = 0; }
        active = target;
      }
      if (active) {
        const value = active.dataset.rarity as CardRarity;
        grade = Object.prototype.hasOwnProperty.call(palette, value) ? value : 'common';
      }
      canvas.dataset.activeRarity = active ? grade : '';
      schedule();
    }
    function paint(dt: number) {
      opacity = Math.max(0, Math.min(1, opacity + (active ? dt / .2 : -dt / .3)));
      time += dt;
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      if (active) lastRect = active.getBoundingClientRect();
      if (!lastRect || !opacity) return;
      const r = lastRect, style = palette[grade];
      const perimeter = 2 * (r.width + r.height);
      for (let i = 0; i < style.count; i++) {
        const p = seeds[i], phase = (time / p.life + p.offset) % 1;
        const distance = p.edge * perimeter;
        let x = 0, y = 0, nx = 0, ny = 0;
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
    function tick(now: number) {
      // Re-resolve the hit target: assignments, navigation and dialogs can replace it.
      if (!allowed() || (active && currentCard() !== active)) { clear(); return; }
      paint(previous ? Math.min((now - previous) / 1000, .05) : 1 / 60);
      previous = now; frame = 0;
      if (active || opacity > 0) schedule(); else previous = 0;
    }
    document.addEventListener('pointermove', event => {
      keyboard = false; pointer = { x: event.clientX, y: event.clientY }; refresh();
    }, { passive: true, signal });
    document.documentElement.addEventListener('pointerleave', () => { pointer = null; refresh(); }, { signal });
    document.addEventListener('keydown', event => { if (event.key === 'Tab' || event.key.startsWith('Arrow')) keyboard = true; }, { signal });
    document.addEventListener('focusin', refresh, { signal });
    document.addEventListener('focusout', () => queueMicrotask(() => { if (!disposed) refresh(); }), { signal });
    document.addEventListener('dragstart', () => { dragging = true; clear(); }, { capture: true, signal });
    document.addEventListener('dragend', () => { dragging = false; pointer = null; clear(); }, { capture: true, signal });
    window.addEventListener('blur', () => { blurred = true; clear(); }, { signal });
    window.addEventListener('focus', () => { blurred = false; refresh(); }, { signal });
    document.addEventListener('visibilitychange', () => { clear(); if (!document.hidden) refresh(); }, { signal });
    document.addEventListener('scroll', () => { clear(); refresh(); }, { capture: true, passive: true, signal });
    window.addEventListener('resize', () => { clear(); resize(); refresh(); }, { signal });
    preference.addEventListener('change', event => { motionPaused = event.matches; clear(); refresh(); }, { signal });
    document.addEventListener('transitionend', event => {
      if (event.propertyName === 'transform' && event.target instanceof Element && event.target.closest('[data-card-reversible]')) refresh();
    }, { signal });
    // Modal portals can appear without any pointer or keyboard movement.
    const observer = new MutationObserver(refresh);
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-state', 'data-flipped'] });
    resize();
    refresh();
    return () => { disposed = true; observer.disconnect(); controller.abort(); clear(); canvas.remove(); };
  }, []);
  return null;
}
