import { introLayout, introSteps, newestLetter, visibleCount } from '../lib/name-intro';

const STEP_MS = 300;
const FONT = '700 1em "Clash Display"';

// Runs only when the inline script in Hero.astro added .intro (motion allowed). Moves letters with transform only.
export async function initNameIntro(h1: HTMLElement) {
  const finish = () => {
    h1.querySelectorAll<HTMLElement>('.ch').forEach((c) => { c.style.transform = ''; c.classList.remove('is-on', 'is-new'); });
    h1.classList.remove('intro', 'is-run');
    h1.classList.add('is-done');
  };

  // Wait for the loading screen to finish (first visit only), so the intro is seen.
  if (document.documentElement.classList.contains('loading')) {
    await new Promise((r) => { addEventListener('gd:loaded', r, { once: true }); setTimeout(r, 3200); });
  }
  // Positions are measured, so wait for the real font. If it is slow, skip the intro.
  await Promise.race([document.fonts.load(FONT), new Promise((r) => setTimeout(r, 1200))]).catch(() => {});
  if (!document.fonts.check(FONT)) return finish();

  const words = [...h1.querySelectorAll('.word')].map((w) => [...w.querySelectorAll<HTMLElement>('.ch')]);
  const rects = words.map((w) => w.map((c) => c.getBoundingClientRect()));
  const first = rects[0][0];
  const last = rects[rects.length - 1].at(-1)!;
  const centre = (first.left + last.right) / 2;
  const widths = rects.map((w) => w.map((r) => r.width));
  const gap = rects.length > 1 ? rects[1][0].left - rects[0].at(-1)!.right : 0;
  const steps = introSteps(widths);

  const apply = (k: number) => {
    const layout = introLayout(widths, gap, k);
    words.forEach((w, j) => w.forEach((c, i) => {
      c.style.transform = `translateX(${(layout[j][i] - (rects[j][i].left - centre)).toFixed(2)}px)`;
      c.classList.toggle('is-on', i < visibleCount(w.length, k));
      c.classList.toggle('is-new', i === newestLetter(w.length, k));
    }));
  };

  apply(0);
  void h1.offsetWidth; // place step 0 before transitions switch on
  h1.classList.add('is-run');

  let k = 0;
  const timer = setInterval(() => {
    k += 1;
    if (k < steps) return apply(k);
    clearInterval(timer);
    h1.querySelectorAll('.is-new').forEach((c) => c.classList.remove('is-new'));
    setTimeout(finish, STEP_MS);
  }, STEP_MS);
}
