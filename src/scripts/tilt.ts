import { tiltAngles } from '../lib/tilt';

/** Tilts a card in 3D towards the pointer with a moving shine. Mouse/trackpad only, off with reduced motion. */
export function initTilt(card: HTMLElement) {
  if (!matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return;
  const shine = card.querySelector<HTMLElement>('[data-shine]');
  let raf = 0, x = 0.5, y = 0.5;

  const apply = () => {
    raf = 0;
    const t = tiltAngles(x, y);
    card.style.transform = `perspective(900px) rotateX(${t.rx.toFixed(2)}deg) rotateY(${t.ry.toFixed(2)}deg) scale(1.02)`;
    if (shine) shine.style.transform = `translate(${t.shineX.toFixed(1)}%, ${t.shineY.toFixed(1)}%)`;
  };
  card.addEventListener('pointerenter', () => card.classList.add('is-tilting'));
  card.addEventListener('pointermove', (e) => {
    const r = card.getBoundingClientRect();
    x = (e.clientX - r.left) / r.width;
    y = (e.clientY - r.top) / r.height;
    if (!raf) raf = requestAnimationFrame(apply);
  });
  card.addEventListener('pointerleave', () => {
    cancelAnimationFrame(raf); raf = 0;
    card.classList.remove('is-tilting');
    card.style.transform = '';
    if (shine) shine.style.transform = '';
  });
}
