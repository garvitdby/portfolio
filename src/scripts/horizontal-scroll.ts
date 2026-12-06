/**
 * Pins a section and maps vertical scroll to horizontal track movement.
 * Desktop with a fine pointer and motion allowed only; otherwise the track stays a native swipe/scroll row.
 */
export function initHorizontalScroll(section: HTMLElement) {
  const track = section.querySelector<HTMLElement>('[data-track]');
  if (!track) return;
  const mq = matchMedia('(min-width: 64rem) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  let distance = 0;
  let raf = 0;

  const update = () => {
    raf = 0;
    const top = section.getBoundingClientRect().top;
    const progress = Math.min(1, Math.max(0, -top / (distance || 1)));
    track.style.transform = `translate3d(${-progress * distance}px, 0, 0)`;
  };
  const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };

  const layout = () => {
    if (!mq.matches) {
      section.classList.remove('is-pinned');
      section.style.height = '';
      track.style.transform = '';
      removeEventListener('scroll', onScroll);
      return;
    }
    section.classList.add('is-pinned');
    track.style.transform = '';
    // scrollWidth drops the trailing padding of a flex row, so measure to the last card plus the gutter.
    const last = track.lastElementChild as HTMLElement;
    const gutter = parseFloat(getComputedStyle(track).paddingRight) || 0;
    distance = Math.max(0, last.offsetLeft + last.offsetWidth + gutter - track.clientWidth);
    section.style.height = `${innerHeight + distance}px`;
    addEventListener('scroll', onScroll, { passive: true });
    update();
  };

  // Keyboard users tabbing through cards: jump the page so the focused card is in view.
  const sticky = track.parentElement!;
  track.addEventListener('focusin', (e) => {
    if (!section.classList.contains('is-pinned')) return;
    const slide = (e.target as HTMLElement).closest('li');
    if (!slide) return;
    const x = Math.min(distance, Math.max(0, slide.offsetLeft - track.offsetLeft - 24));
    const y = section.getBoundingClientRect().top + scrollY + x;
    // The browser scrolls the clipped sticky box to reveal focus; undo that and move the page instead.
    requestAnimationFrame(() => {
      sticky.scrollLeft = 0;
      window.__lenis ? window.__lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo(0, y);
    });
  });

  mq.addEventListener('change', layout);
  new ResizeObserver(() => layout()).observe(track);
  layout();
}
