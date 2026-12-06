// Play a Selected work scene only while it is on screen, and only after the page has loaded and gone idle,
// so the animations never compete with the first paint.
export function initScenes() {
  const start = () => {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) e.target.classList.toggle('is-playing', e.isIntersecting);
    }, { rootMargin: '0px 0px -10% 0px' });
    document.querySelectorAll('[data-scene]').forEach((el) => io.observe(el));
  };
  const idle = () => ('requestIdleCallback' in window ? requestIdleCallback(start, { timeout: 2500 }) : setTimeout(start, 600));
  document.readyState === 'complete' ? idle() : addEventListener('load', idle, { once: true });
}
