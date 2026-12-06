import { runwayFocus, runwayState } from '../lib/motion';

const TILT = 58; // degrees the runway leans away from the viewer
const LIFT_Z = 40; // px a card rises off the runway when it faces the viewer

/** Pins the experience section and slides the tilted runway towards the viewer as the page scrolls. */
export function initFlythrough(section: HTMLElement) {
  const runway = section.querySelector<HTMLElement>('[data-runway]')!;
  const cards = [...section.querySelectorAll<HTMLElement>('[data-card]')];
  const n = cards.length;
  const mq = matchMedia('(min-width: 56rem) and (prefers-reduced-motion: no-preference)');
  let raf = 0, slot = 560;

  const update = () => {
    raf = 0;
    const r = section.getBoundingClientRect();
    const travel = section.offsetHeight - innerHeight;
    const p = Math.min(1, Math.max(0, -r.top / (travel || 1)));
    runway.style.transform = `translateX(-50%) rotateX(${TILT}deg) translateY(${(runwayFocus(p, n) * slot).toFixed(1)}px)`;
    cards.forEach((c, i) => {
      const s = runwayState(i, p, n);
      c.style.transform = `rotateX(${(-TILT * s.lift).toFixed(2)}deg) translateZ(${(LIFT_Z * s.lift).toFixed(1)}px)`;
      c.style.opacity = s.opacity.toFixed(3);
      c.style.pointerEvents = s.lift > 0.6 ? 'auto' : 'none';
    });
  };
  const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };

  const layout = () => {
    if (!mq.matches) {
      section.classList.remove('is-fly');
      section.style.height = '';
      runway.style.transform = '';
      cards.forEach((c) => ['transform', 'opacity', 'pointer-events'].forEach((k) => c.style.removeProperty(k))); // keeps --i
      removeEventListener('scroll', onScroll);
      return;
    }
    section.classList.add('is-fly');
    section.style.height = `${innerHeight * (1.4 + n * 0.9)}px`;
    slot = parseFloat(getComputedStyle(runway).getPropertyValue('--slot')) || 560;
    addEventListener('scroll', onScroll, { passive: true });
    update();
  };

  mq.addEventListener('change', layout);
  addEventListener('resize', layout);
  layout();
}
