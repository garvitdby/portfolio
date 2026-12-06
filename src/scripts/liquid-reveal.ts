/**
 * Liquid reveal: blobs trail the cursor inside an SVG goo mask (with a noise-warped edge), uncovering the photo under
 * the avatar. Each blob wanders around its trail point, swells and shrinks on its own rhythm, and flings outward when
 * the cursor moves fast, so the shape never settles into a circle.
 * Touch: tap toggles the full photo. Reduced motion: hover shows the full photo, no trail.
 */
export function initLiquidReveal(root: HTMLElement) {
  const svg = root.querySelector('svg')!;
  const photo = svg.querySelector('image')!;
  const blobs = [...svg.querySelectorAll<SVGCircleElement>('[data-blob]')];
  const vb = svg.viewBox.baseVal;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const BASE = 120; // blob radius in the 760-wide frame

  // Load the photo after the page is idle; it is only seen on interaction.
  const loadPhoto = () => { if (!photo.getAttribute('href')) photo.setAttribute('href', photo.dataset.href!); };
  ('requestIdleCallback' in window ? requestIdleCallback : setTimeout)(loadPhoto as () => void);

  const pts = blobs.map(() => ({ x: vb.width / 2, y: vb.height / 2 }));
  // Per-blob rhythm: orbit distance, orbit speed, phase, size, and how far it flings on fast moves.
  const wob = blobs.map((_, i) => ({
    orbit: 18 + Math.random() * 70,
    speed: (0.6 + Math.random() * 1.4) * (i % 2 ? 1 : -1),
    phase: Math.random() * Math.PI * 2,
    size: 0.55 + Math.random() * 0.75,
    fling: 0.4 + Math.random() * 1.2,
  }));
  const vel = { x: 0, y: 0 };
  const t0 = performance.now();
  const target = { x: vb.width / 2, y: vb.height / 3 };
  let strength = 0, strengthTarget = 0, full = 0, fullTarget = 0, raf = 0;

  const toLocal = (e: PointerEvent) => {
    const r = svg.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * vb.width, y: ((e.clientY - r.top) / r.height) * vb.height };
  };

  function frame() {
    raf = 0;
    const t = (performance.now() - t0) / 1000;
    const k = reduce ? 1 : 0.22;
    const px = pts[0].x, py = pts[0].y;
    pts[0].x += (target.x - pts[0].x) * k;
    pts[0].y += (target.y - pts[0].y) * k;
    vel.x = vel.x * 0.8 + (pts[0].x - px) * 0.2;
    vel.y = vel.y * 0.8 + (pts[0].y - py) * 0.2;
    for (let i = 1; i < pts.length; i++) {
      const follow = reduce ? 1 : 0.16 + (i % 3) * 0.06; // uneven lag, so the trail stretches and bunches
      pts[i].x += (pts[i - 1].x - pts[i].x) * follow;
      pts[i].y += (pts[i - 1].y - pts[i].y) * follow;
    }
    strength += (strengthTarget - strength) * (reduce ? 1 : 0.1);
    full += (fullTarget - full) * (reduce ? 1 : 0.08);
    const big = reduce ? strength : full;
    blobs.forEach((b, i) => {
      const w = wob[i];
      const a = w.phase + t * w.speed;
      const ox = reduce ? 0 : Math.cos(a) * w.orbit * strength - vel.x * w.fling * 3;
      const oy = reduce ? 0 : Math.sin(a * 1.3) * w.orbit * 0.8 * strength - vel.y * w.fling * 3;
      const pulse = reduce ? 1 : 0.75 + 0.35 * Math.sin(t * (1.2 + w.speed * 0.4) + w.phase);
      const r = BASE * w.size * pulse * (1 - i * 0.035) * strength + big * 700;
      b.setAttribute('cx', (pts[i].x + ox).toFixed(1));
      b.setAttribute('cy', (pts[i].y + oy).toFixed(1));
      b.setAttribute('r', Math.max(0, r).toFixed(1));
    });
    // Keep flowing while the cursor is over the avatar; stop once everything has shrunk away.
    const alive = strength > 0.01 || Math.abs(strengthTarget - strength) > 0.002 || Math.abs(fullTarget - full) > 0.002;
    if (alive && !reduce) raf = requestAnimationFrame(frame);
    else if (alive) { const tail = pts[pts.length - 1]; if (Math.abs(target.x - tail.x) + Math.abs(target.y - tail.y) > 0.5) raf = requestAnimationFrame(frame); }
  }
  const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };

  root.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'touch') return;
    loadPhoto();
    const p = toLocal(e);
    target.x = p.x; target.y = p.y;
    pts.forEach((q) => { q.x = p.x; q.y = p.y; });
    strengthTarget = 1;
    wake();
  });
  root.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    const p = toLocal(e);
    target.x = p.x; target.y = p.y;
    wake();
  });
  root.addEventListener('pointerleave', (e) => {
    if (e.pointerType === 'touch') return;
    strengthTarget = 0;
    wake();
  });
  root.addEventListener('click', (e) => {
    if ((e as PointerEvent).pointerType !== 'touch' && !root.matches(':focus-visible')) return;
    loadPhoto();
    const p = toLocal(e as PointerEvent);
    pts.forEach((q) => { q.x = p.x; q.y = p.y; });
    target.x = p.x; target.y = p.y;
    fullTarget = fullTarget ? 0 : 1;
    root.setAttribute('aria-pressed', String(!!fullTarget));
    wake();
  });
  root.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    loadPhoto();
    fullTarget = fullTarget ? 0 : 1;
    root.setAttribute('aria-pressed', String(!!fullTarget));
    wake();
  });
}
