import { angleToFront, frontIndex } from '../lib/motion';
import { TURN_MS, ringSlots, slotView, turnAngle } from '../lib/ring';

const GAP = 32; // px between cards along the ring
const DRIFT = 2.6; // degrees per second of slow auto-rotation (fine pointers only)

/**
 * Outward cylinder carousel: certificates sit round the outside of a ring. The front one is zoomed in and the rest
 * shrink and fade as they curve away. The page holds each certificate once. Copies (aria-hidden, not focusable) fill
 * the rest of the ring. Buttons, arrow keys, drag/swipe, clicking a side card and focus all turn the ring, animated
 * here frame by frame so a drag always starts from where the cards are. It drifts slowly while idle.
 */
export function initCertCarousel(root: HTMLElement) {
  const ring = root.querySelector<HTMLElement>('[data-ring]')!;
  const scene = root.querySelector<HTMLElement>('[data-scene]')!;
  const pos = root.querySelector<HTMLElement>('[data-pos]')!;
  const originals = [...ring.querySelectorAll<HTMLElement>('[data-cert]')];
  const n = originals.length;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  let slots: HTMLElement[] = originals;
  let count = n, step = 360 / n, radius = 0, angle = 0;
  let drag: { x: number; start: number; moved: boolean } | null = null;
  let turn: { from: number; to: number; t0: number } | null = null;
  let paused = false, inView = false, raf = 0, last = 0;

  const pad = (v: number) => String(v).padStart(2, '0');

  function render() {
    const front = frontIndex(angle, count);
    slots.forEach((c, i) => {
      const v = slotView(i, angle, count);
      // Each card carries its full place on the ring. A rotated ring layer would break clicks near 90° (Chrome
      // hit-tests through it), so the ring itself stays flat.
      c.style.transform = `translateZ(${-radius}px) rotateY(${i * step + angle}deg) translateZ(${radius}px) scale(${v.scale.toFixed(3)})`;
      c.style.setProperty('--dim', (1 - v.opacity).toFixed(3));
      c.style.visibility = v.opacity > 0.01 ? '' : 'hidden';
      c.classList.toggle('is-front', i === front);
    });
    pos.textContent = `${pad((front % n) + 1)} / ${pad(n)}`;
  }

  function build() {
    const w = originals[0].offsetWidth;
    const next = ringSlots(n, w + GAP, root.clientWidth);
    if (next !== count || !root.classList.contains('is-3d')) {
      slots.slice(n).forEach((c) => c.remove());
      const copies: HTMLElement[] = [];
      for (let i = n; i < next; i++) {
        const c = originals[i % n].cloneNode(true) as HTMLElement;
        c.setAttribute('aria-hidden', 'true');
        c.removeAttribute('aria-roledescription');
        c.removeAttribute('aria-label');
        c.querySelectorAll('a, button').forEach((el) => el.setAttribute('tabindex', '-1'));
        copies.push(c);
      }
      ring.append(...copies);
      slots = [...originals, ...copies];
      count = next;
      step = 360 / count;
      angle = angleToFront(angle, frontIndex(angle, count), count);
      turn = null;
    }
    root.classList.add('is-3d');
    radius = Math.round((count * (w + GAP)) / (2 * Math.PI));
    scene.style.perspective = `${Math.max(1000, Math.round(radius * 1.5))}px`;
    render();
  }

  // The slot the ring is at, or turning to, so quick repeated presses each move one card.
  const current = () => frontIndex(turn ? turn.to : angle, count);
  const go = (slot: number) => {
    const to = angleToFront(turn ? turn.to : angle, ((slot % count) + count) % count, count);
    if (reduce) { turn = null; angle = to; render(); return; }
    turn = { from: angle, to, t0: performance.now() };
    wake();
  };

  // One loop runs a turn, then the slow drift while idle and on screen.
  const tick = (t: number) => {
    raf = 0;
    if (turn) {
      const elapsed = t - turn.t0;
      angle = turnAngle(turn.from, turn.to, elapsed);
      if (elapsed >= TURN_MS) turn = null;
      render();
      last = 0;
      raf = requestAnimationFrame(tick);
      return;
    }
    if (!fine || reduce || paused || drag || !inView || document.hidden) { last = 0; return; }
    if (last) { angle += (DRIFT * Math.min(64, t - last)) / 1000; render(); }
    last = t;
    raf = requestAnimationFrame(tick);
  };
  const wake = () => { if (!raf && (turn || (fine && !reduce))) raf = requestAnimationFrame(tick); };
  const hold = (on: boolean) => { paused = on; if (!on) wake(); };
  root.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') hold(true); });
  root.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'touch') hold(false); });
  root.addEventListener('focusin', () => hold(true));
  root.addEventListener('focusout', (e) => { if (!root.contains(e.relatedTarget as Node)) hold(false); });
  new IntersectionObserver(([e]) => { inView = e.isIntersecting; wake(); }).observe(root);
  document.addEventListener('visibilitychange', wake);

  root.querySelector('[data-prev]')!.addEventListener('click', () => go(current() - 1));
  root.querySelector('[data-next]')!.addEventListener('click', () => go(current() + 1));
  root.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(current() - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); go(current() + 1); }
  });
  originals.forEach((c, i) => c.addEventListener('focusin', () => { if (current() % n !== i) go(i); }));

  scene.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    drag = { x: e.clientX, start: angle, moved: false };
  });
  addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (Math.abs(dx) > 6 && !drag.moved) {
      // Take over from any turn in progress, from where the cards are now.
      drag.moved = true;
      turn = null;
      drag.start = angle + (dx / (radius || 1)) * (180 / Math.PI);
      scene.setPointerCapture?.(e.pointerId);
    }
    if (!drag.moved) return;
    angle = drag.start - (dx / (radius || 1)) * (180 / Math.PI); // the ring follows the finger
    render();
  });
  const end = () => {
    if (!drag) return;
    const moved = drag.moved;
    drag = null;
    if (moved) { scene.dataset.justDragged = '1'; go(current()); }
    wake();
  };
  addEventListener('pointerup', end);
  addEventListener('pointercancel', end);
  // A drag is not a click. A click on a side card turns it to the front instead of opening its links.
  scene.addEventListener('click', (e) => {
    if (scene.dataset.justDragged) { e.preventDefault(); e.stopPropagation(); delete scene.dataset.justDragged; return; }
    const card = (e.target as Element).closest<HTMLElement>('[data-cert]');
    if (card && !card.classList.contains('is-front')) { e.preventDefault(); e.stopPropagation(); go(slots.indexOf(card)); }
  }, true);

  new ResizeObserver(build).observe(root);
  build();
}
