import { genieProgress, genieShape } from '../lib/motion';

/** Genie scroll: each card pours in from a pinched bottom edge and pinches shut as it leaves the top.
 *  The list item stays still and is measured, the card inside it is shaped, so the effect never feeds back into itself. */
export function initGenie(list: HTMLElement) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const items = [...list.querySelectorAll<HTMLElement>('[data-genie]')];
  const visible = new Set<HTMLElement>();
  let raf = 0;

  const pct = (w: number, side: -1 | 1) => `${(50 + side * w * 50).toFixed(2)}%`;
  const update = () => {
    raf = 0;
    const vh = innerHeight;
    for (const el of visible) {
      const r = el.getBoundingClientRect();
      const s = genieShape(genieProgress(r.top, r.height, vh));
      const card = el.firstElementChild as HTMLElement;
      // Fully open: no clip, so the focus ring and hover border are never cut.
      const open = s.top === 1 && s.bottom === 1;
      card.style.clipPath = open ? '' : `polygon(${pct(s.top, -1)} 0, ${pct(s.top, 1)} 0, ${pct(s.bottom, 1)} 100%, ${pct(s.bottom, -1)} 100%)`;
      card.style.transform = `translate3d(0, ${s.y.toFixed(1)}px, 0) scaleY(${s.sy.toFixed(3)})`;
      card.style.opacity = s.opacity.toFixed(3);
    }
  };
  const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };

  // Only entries near the viewport are measured each frame.
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) e.isIntersecting ? visible.add(e.target as HTMLElement) : visible.delete(e.target as HTMLElement);
    onScroll();
  }, { rootMargin: '10% 0px' });
  items.forEach((el) => io.observe(el));

  // Keyboard users: a focused card is always shown in full. Mouse clicks must not scroll, or the click could miss.
  list.addEventListener('focusin', (e) => {
    const t = e.target as HTMLElement;
    if (t.matches(':focus-visible')) t.closest<HTMLElement>('[data-genie]')?.scrollIntoView({ block: 'center' });
  });

  list.classList.add('is-genie');
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
}
