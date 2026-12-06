import { maxRadius, ringFade, ringRadii, shockRadius, swell, waveOffset, wobble } from '../lib/ripple';

const FONT = '700 1em "Clash Display"';
const SOURCE_Y = 0.22; // the ripple source and "Click Here" sit this far down the screen (matches .veil-cta)
const RING_SPEED = 46; // px per second
const RING_GAP = 34; // px between idle ripples
const HOLD = 0.6; // seconds the bubble swells and holds air before it bursts
const SHOCK = 1.15; // seconds for the shockwave to clear the screen
const BUBBLE = 64; // px, full bubble radius
const DROPS = 70;
const SEEN = 'gd-resume-revealed';

interface Drop { a: number; v: number; s: number }

/**
 * Resume veil: grain ripples spread in circles from a point near the top, where "Click Here" is written. A click
 * (or Enter/Space on the button) makes a water bubble swell and hold at that point, then burst into droplets with a
 * shockwave that uncovers the resume. Shown once per visit. The resume is in the page the whole time, the veil is a
 * canvas on top, and nothing in the page layout moves.
 */
export async function initResumeVeil(veil: HTMLElement) {
  const canvas = veil.querySelector<HTMLCanvasElement>('canvas')!;
  const cta = veil.querySelector<HTMLButtonElement>('[data-veil-cta]')!;
  const page = document.querySelector<HTMLElement>('[data-veiled]');
  const ctx = canvas.getContext('2d');
  const root = document.documentElement;
  if (!ctx || !root.classList.contains('veiled')) return;
  page?.setAttribute('inert', '');
  const live = matchMedia('(hover: hover) and (pointer: fine)').matches; // touch: still frame, burst on tap
  const css = getComputedStyle(root);
  const ground = css.getPropertyValue('--ground').trim() || '#0c0e13';
  const ink = css.getPropertyValue('--ink').trim() || '#f6f8fb';
  const orange = css.getPropertyValue('--accent-fill').trim() || '#ff6a2b';

  let w = 0, h = 0, sx = 0, sy = 0, raf = 0;
  const t0 = performance.now();
  let text: { x: number; y: number; r: number }[] = [];
  let burst: { x: number; y: number; start: number; max: number; drops: Drop[] } | null = null;

  await Promise.race([document.fonts.load(FONT), new Promise((r) => setTimeout(r, 1200))]).catch(() => {});

  function sampleText() {
    const size = Math.min(w * 0.085, 76);
    const off = document.createElement('canvas');
    off.width = w; off.height = Math.ceil(size * 1.5);
    const o = off.getContext('2d')!;
    o.font = `700 ${size}px "Clash Display", system-ui, sans-serif`;
    o.textAlign = 'center'; o.textBaseline = 'middle';
    o.fillText(live ? 'Click Here' : 'Tap Here', w / 2, off.height / 2);
    const data = o.getImageData(0, 0, off.width, off.height).data;
    const stepPx = Math.max(2, Math.round(size / 30));
    const top = sy - off.height / 2;
    text = [];
    for (let y = 0; y < off.height; y += stepPx)
      for (let x = 0; x < off.width; x += stepPx)
        if (data[(y * off.width + x) * 4 + 3] > 128) text.push({ x, y: y + top, r: 0.6 + Math.random() * 0.8 });
  }

  function resize() {
    const dpr = Math.min(1.5, devicePixelRatio || 1);
    w = innerWidth; h = innerHeight;
    sx = w / 2; sy = h * SOURCE_Y;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    sampleText();
    if (!raf) draw(performance.now());
  }

  // A circle of grain dots around (cx, cy), its edge wobbling like water.
  function grainRing(cx: number, cy: number, r: number, alpha: number, t: number, amp: number, size = 1.4) {
    if (alpha <= 0.01 || r <= 0) return;
    const n = Math.max(12, Math.round((r * Math.PI * 2) / 7));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const rr = r + wobble(a, t + r * 0.01, amp);
      const shimmer = 0.55 + 0.45 * Math.sin(i * 1.7 + t * 2 + r * 0.05);
      ctx!.globalAlpha = alpha * shimmer;
      ctx!.fillRect(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, size, size);
    }
  }

  function draw(now: number) {
    raf = 0;
    const t = (now - t0) / 1000;
    ctx!.globalCompositeOperation = 'source-over';
    ctx!.globalAlpha = 1;
    ctx!.fillStyle = ground;
    ctx!.fillRect(0, 0, w, h);
    veil.style.background = 'transparent'; // the canvas now covers the page, so the burst can uncover it

    const bt = burst ? (now - burst.start) / 1000 : 0; // time since the click
    const held = burst ? Math.min(1, bt / HOLD) : 0; // 0–1 while the bubble holds air

    // Idle ripples from the source. While the bubble holds air they slow and draw in towards it.
    const reach = maxRadius(sx, sy, w, h);
    ctx!.fillStyle = ink;
    for (const r of ringRadii(t * (1 - held * 0.85), RING_SPEED, RING_GAP, reach)) {
      grainRing(sx, sy, r * (1 - held * 0.12), ringFade(r, reach * 0.9) * 0.6 * (1 - held * 0.4), t, 1.5 + r * 0.008, 1.7);
    }

    // "Click Here" in orange grain at the source, rippling. It pulls in as the bubble swells.
    ctx!.fillStyle = orange;
    const pull = 1 - held * 0.08;
    for (const p of text) {
      ctx!.globalAlpha = (0.6 + 0.4 * Math.sin(p.x * 0.07 + t * 3)) * (1 - held);
      ctx!.fillRect(sx + (p.x - sx) * pull, sy + (p.y + waveOffset(p.x, t, 3) - sy) * pull, p.r * 1.5, p.r * 1.5);
    }
    ctx!.globalAlpha = 1;

    if (burst) {
      const { x, y } = burst;
      if (bt < HOLD) {
        // Holding air: a trembling bubble of orange grain swells at the click.
        const k = swell(bt, HOLD);
        const R = BUBBLE * k;
        const g = ctx!.createRadialGradient(x - R * 0.3, y - R * 0.35, R * 0.1, x, y, R);
        g.addColorStop(0, 'rgba(255,255,255,0.10)');
        g.addColorStop(0.7, 'rgba(255,106,43,0.10)');
        g.addColorStop(1, 'rgba(255,106,43,0.28)');
        ctx!.fillStyle = g;
        ctx!.beginPath(); ctx!.arc(x, y, Math.max(0, R), 0, Math.PI * 2); ctx!.fill();
        ctx!.fillStyle = orange;
        grainRing(x, y, R, 0.95, t * 3, 2 + bt * 6, 1.7);
        ctx!.fillStyle = ink;
        grainRing(x, y, R * 0.55, 0.25 * k, t * 2, 1.5, 1.1);
      } else {
        // Burst: the page shows inside a wobbling hole that follows the shockwave out.
        const st = bt - HOLD;
        const r = shockRadius(st, SHOCK, burst.max);
        const amp = 10 * (1 - st / SHOCK);
        ctx!.globalCompositeOperation = 'destination-out';
        ctx!.beginPath();
        for (let i = 0; i <= 72; i++) {
          const a = (i / 72) * Math.PI * 2;
          const rr = Math.max(0, r - 10 + wobble(a, st, amp));
          i ? ctx!.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : ctx!.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
        }
        ctx!.fill();
        ctx!.globalCompositeOperation = 'source-over';
        // Shockwave front: a bright orange band, then two softer echoes behind it.
        const band = ctx!.createRadialGradient(x, y, Math.max(0, r - 60), x, y, r + 10);
        band.addColorStop(0, 'rgba(255,106,43,0)');
        band.addColorStop(0.8, 'rgba(255,106,43,0.4)');
        band.addColorStop(0.94, orange);
        band.addColorStop(1, 'rgba(255,106,43,0)');
        ctx!.fillStyle = band;
        ctx!.beginPath(); ctx!.arc(x, y, r + 10, 0, Math.PI * 2); ctx!.fill();
        ctx!.fillStyle = orange;
        grainRing(x, y, r * 0.78, 0.5 * (1 - st / SHOCK), st, amp, 1.4);
        grainRing(x, y, r * 0.55, 0.3 * (1 - st / SHOCK), st, amp, 1.2);
        // Droplets thrown out by the burst, falling back under gravity.
        for (const d of burst.drops) {
          const dist = d.v * st;
          const dx = x + Math.cos(d.a) * dist;
          const dy = y + Math.sin(d.a) * dist + 420 * st * st;
          const a = Math.max(0, 1 - st / (SHOCK * 0.8));
          if (a <= 0) continue;
          ctx!.globalAlpha = a;
          ctx!.fillRect(dx, dy, d.s, d.s);
        }
        ctx!.globalAlpha = 1;
        if (r >= burst.max) return done();
      }
    }
    if (live || burst) raf = requestAnimationFrame(draw);
  }

  function reveal(x: number, y: number) {
    if (burst) return;
    const drops = Array.from({ length: DROPS }, () => ({ a: Math.random() * Math.PI * 2, v: 140 + Math.random() * 380, s: 1.5 + Math.random() * 2.5 }));
    burst = { x, y, start: performance.now(), max: maxRadius(x, y, w, h) + 80, drops };
    cta.disabled = true;
    if (!raf) raf = requestAnimationFrame(draw);
  }

  function done() {
    cancelAnimationFrame(raf); raf = 0;
    veil.remove();
    root.classList.remove('veiled');
    page?.removeAttribute('inert');
    window.__lenis?.start();
    try { sessionStorage.setItem(SEEN, '1'); } catch { /* private mode */ }
    document.querySelector<HTMLElement>('[data-veiled] h1')?.focus({ preventScroll: true });
    removeEventListener('resize', resize);
  }

  veil.addEventListener('click', (e) => {
    // Keyboard "clicks" on the button have no pointer position: burst from the source.
    const fromKey = e.detail === 0;
    reveal(fromKey ? sx : e.clientX, fromKey ? sy : e.clientY);
  });
  addEventListener('resize', resize);
  window.__lenis?.stop();
  addEventListener('load', () => { if (root.classList.contains('veiled')) window.__lenis?.stop(); });
  resize();
}
