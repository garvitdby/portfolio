import { dotScale, follow, settled } from '../lib/cursor';

/** Cards the dot grows over. */
const CARDS = '.tile, [data-cert], .xcard, .edu-card, .end-link, .preview, .notepad';

/**
 * A small see-through gradient dot that trails the cursor and grows over cards. Mouse/trackpad only, off with reduced
 * motion. Moves with transform only, and stops animating when it comes to rest.
 */
export function initCursorDot(dot: HTMLElement) {
  if (!matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return;
  let x = -100, y = -100, s = 1, tx = -100, ty = -100, ts = 1, raf = 0, last = 0;

  const frame = (now: number) => {
    const dt = last ? Math.min(64, now - last) : 16;
    last = now;
    x = follow(x, tx, dt);
    y = follow(y, ty, dt);
    s = follow(s, ts, dt, 90);
    dot.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${s.toFixed(3)})`;
    if (settled(tx - x, ty - y, ts - s)) { raf = 0; last = 0; return; }
    raf = requestAnimationFrame(frame);
  };
  const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };

  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    if (!dot.classList.contains('is-on')) { x = tx = e.clientX; y = ty = e.clientY; dot.classList.add('is-on'); }
    tx = e.clientX; ty = e.clientY;
    const over = e.target instanceof Element && !!e.target.closest(CARDS);
    ts = dotScale(over);
    dot.classList.toggle('is-big', over);
    wake();
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => dot.classList.remove('is-on'));
  addEventListener('blur', () => dot.classList.remove('is-on'));
}
