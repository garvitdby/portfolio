import { maxRadius, shockRadius, wobble } from '../lib/ripple';
import { flameColor, ribbonFront, ribbonPoint, rotate3, satellitePoints, satRipple, shockFade, speck, type SatPoint } from '../lib/warp';

const SHOCK = 2.4; // seconds for the shock ring to cross the screen and fade
const FRONT = 1.4; // seconds for the ribbon's shock front to run its length
const LINES = 44; // lines across the ribbon
const SAMPLES = 180; // grain dots along each line
const TAIL = 0.68; // past this far along, the ribbon breaks up into specks
const FOCAL = 900; // ribbon perspective
const MAX_SPECKS = 700;
const SAT_IN = 1.3; // seconds for the satellite to gather out of scattered grain
const SAT_PULSE = 1.8; // seconds between the satellite's signal ripples
const SAT_RINGS = 3; // signal ripples out at once
interface Speck { x: number; y: number; z: number; vx: number; vy: number; vz: number; age: number; life: number; c: number }

const hash = (n: number) => { const s = Math.sin(n) * 43758.5453; return s - Math.floor(s); };

/**
 * Menu warp (mouse/trackpad only, never under reduced motion): a canvas behind the menu items. On open a flame-coloured
 * grain shockwave leaves the right edge, and a ribbon of flowing grain lines (blue to orange) rushes in behind it. The
 * ribbon ripples and twists in 3D, keeps flowing while the menu is open, and its far end keeps breaking into specks
 * that drift off in 3D. Above it, a satellite made of grain gathers out of scattered dots, turns slowly in 3D with a
 * ripple running through it, and sends out grain signal ripples from its dish.
 */
export function createMenuWarp(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0, cx = 0, cy = 0, maxR = 0, raf = 0, t0 = 0, last = 0, frame = 0, dark = true;
  let sat: (SatPoint & { sx: number; sy: number; sz: number; c: number; seed: number })[] = [];
  let specks: Speck[] = [];
  let lineColor: string[] = [];
  let grain: CanvasPattern | null = null;
  // Fixed grain for each dot: a small offset and a seed, so the lines look sandy rather than smooth.
  const jitter = new Float32Array(LINES * SAMPLES * 3);
  for (let i = 0; i < LINES * SAMPLES; i++) {
    jitter[i * 3] = (Math.random() - 0.5) * 3;
    jitter[i * 3 + 1] = (Math.random() - 0.5) * 3;
    jitter[i * 3 + 2] = Math.random();
  }

  // Light theme: skip the white-hot middle of the flame, which would vanish on the light ground.
  const flame = (k: number) => {
    const kk = dark ? k : k < 0.5 ? k * 0.5 : 0.75 + (k - 0.5) * 0.5;
    const [r, g, b] = flameColor(kk);
    return `rgb(${r},${g},${b})`;
  };

  function makeGrain(ink: string) {
    const g = document.createElement('canvas');
    g.width = g.height = 160;
    const o = g.getContext('2d')!;
    o.fillStyle = ink;
    for (let i = 0; i < 1400; i++) {
      o.globalAlpha = Math.random();
      o.fillRect(Math.random() * 160, Math.random() * 160, 1, 1);
    }
    return ctx!.createPattern(g, 'repeat');
  }

  // Each satellite point keeps a scattered start position (where it gathers from), a colour and a grain seed.
  const partColor = { panel: 0.08, strut: 0.35, body: 0.5, dish: 0.95 } as const;
  function makeSatellite() {
    sat = satellitePoints().map((p) => ({
      ...p,
      sx: p.x + (Math.random() - 0.5) * 900,
      sy: p.y + (Math.random() - 0.5) * 900,
      sz: p.z + (Math.random() - 0.5) * 900,
      c: Math.round(Math.min(1, Math.max(0, partColor[p.part] + (Math.random() - 0.5) * 0.12)) * (LINES - 1)),
      seed: Math.random(),
    }));
  }

  function resize() {
    const dpr = Math.min(1.5, devicePixelRatio || 1);
    w = innerWidth; h = innerHeight;
    cx = w * 0.62; cy = h * 0.5;
    maxR = maxRadius(w, cy, w, h);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function shed(x: number, y: number, z: number, vx: number, vy: number, vz: number, c: number) {
    if (specks.length >= MAX_SPECKS) return;
    specks.push({ x, y, z, vx, vy, vz, age: 0, life: 0.7 + Math.random() * 1.1, c });
  }

  // The shock ring: grain dots on a circle around a point on the right edge, its edge wobbling a little.
  function grainRing(r: number, alpha: number, t: number, amp: number, size: number) {
    if (alpha <= 0.01 || r <= 0) return;
    const n = Math.max(24, Math.round((r * Math.PI * 2) / 5));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const rr = r + wobble(a, t, amp) + (hash(i * 3.1 + frame) - 0.5) * 6;
      const x = w + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
      if (x < -2 || y < -2 || x > w + 2 || y > h + 2) continue;
      ctx!.globalAlpha = alpha * hash(i * 12.9898 + r);
      ctx!.fillRect(x, y, size, size);
    }
  }

  function draw(now: number) {
    const t = (now - t0) / 1000;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    frame++;
    const c = ctx!;
    c.clearRect(0, 0, w, h);
    c.globalCompositeOperation = dark ? 'lighter' : 'source-over';

    // Shock ring from the right edge: three grain bands, blue outside, orange inside, fading slowly.
    const fade = shockFade(t, SHOCK);
    if (fade > 0) {
      const r = shockRadius(t, SHOCK * 0.7, maxR * 1.05);
      c.fillStyle = lineColor[0]; grainRing(r, fade * 0.9, t, 7, 1.6);
      c.fillStyle = lineColor[LINES >> 1]; grainRing(r - 12, fade * 0.7, t + 0.3, 9, 1.4);
      c.fillStyle = lineColor[LINES - 1]; grainRing(r - 28, fade * 0.5, t + 0.6, 11, 1.2);
    }

    // Ribbon: each line is a row of grain dots. Behind the shock front it is drawn; at the front it flares and sheds
    // specks; towards the far end dots drop out one by one and fly off, so it disintegrates.
    const front = ribbonFront(t, FRONT);
    for (let l = 0; l < LINES; l++) {
      const v = l / (LINES - 1);
      c.fillStyle = lineColor[l];
      for (let i = 0; i < SAMPLES; i++) {
        const u = i / (SAMPLES - 1);
        if (u > front) break;
        const j = (l * SAMPLES + i) * 3;
        const seed = jitter[j + 2];
        const tail = u > TAIL ? 1 - (u - TAIL) / (1 - TAIL) : 1;
        if (seed > tail) continue; // already broken off
        const flicker = hash(j + frame * 0.37);
        if (flicker < 0.12) continue; // grain: some dots blink out each frame
        const flare = Math.max(0, 1 - (front - u) / 0.08); // 1 right at the shock front
        const p = ribbonPoint(u, v, t, w, h);
        const z = p.z + flare * 90;
        const s = FOCAL / (FOCAL + z);
        const x = cx + (p.x - cx) * s + jitter[j] + (flicker - 0.5) * flare * 10;
        const y = cy + (p.y - cy) * s + jitter[j + 1];
        if (x < -4 || x > w + 4 || y < -4 || y > h + 4) continue;
        const fold = 0.55 + 0.45 * Math.abs(Math.cos(u * Math.PI * 2.4 + t * 0.35)); // brighter where lines bunch up
        c.globalAlpha = Math.min(1, (0.18 + 0.5 * fold) * (0.5 + 0.5 * flicker) * (0.4 + 0.6 * tail) + flare * 0.6);
        const size = (1 + flare * 1.2) * Math.min(1.8, s * 1.2);
        c.fillRect(x, y, size, size);
        // Breaking off: at the front while it runs, and at the edge of the tail all the time.
        if (flare > 0.6 && front < 1.05 && flicker > 0.93)
          shed(p.x, p.y, z, -60 - Math.random() * 120, (Math.random() - 0.5) * 120, (Math.random() - 0.3) * 300, l);
        else if (tail < 1 && seed > tail - 0.04 && flicker > 0.985)
          shed(p.x, p.y, p.z, -30 - Math.random() * 80, (Math.random() - 0.5) * 80, (Math.random() - 0.5) * 400, l);
      }
    }

    // Satellite: drifts on a small loop up on the right, turns slowly, a ripple runs through it, and its dish sends
    // out grain signal ripples. On open it gathers out of scattered grain.
    const scale = Math.min(w, h) / 900; // px per model unit: about 320 px wide on a 900 px tall screen
    const ox = w * (0.8 + 0.03 * Math.sin(t * 0.22)), oy = h * (0.24 + 0.03 * Math.sin(t * 0.31));
    const yaw = 0.6 + t * 0.25, pitch = 0.35 + Math.sin(t * 0.4) * 0.18;
    const gather = 1 - Math.pow(1 - Math.min(1, t / SAT_IN), 3);
    const dish = rotate3({ x: 0, y: 0, z: 40 }, yaw, pitch);
    const dishS = FOCAL / (FOCAL + dish.z * scale);
    const dx = ox + dish.x * scale * dishS, dy = oy + dish.y * scale * dishS;
    for (let k = 0; k < SAT_RINGS; k++) {
      const age = (t - SAT_IN * 0.6) / SAT_PULSE - k / SAT_RINGS;
      if (age < 0) continue;
      const f = age % 1;
      const r = f * 260 * scale;
      const n = Math.max(16, Math.round((r * Math.PI * 2) / 5));
      c.fillStyle = lineColor[Math.round((1 - f) * (LINES - 1))];
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const g = hash(i * 7.7 + k * 31 + frame);
        if (g < 0.3) continue;
        const rr = r + (g - 0.5) * 5;
        c.globalAlpha = (1 - f) * (1 - f) * 0.55 * g;
        c.fillRect(dx + Math.cos(a) * rr, dy + Math.sin(a) * rr * 0.55, 1.3, 1.3); // flattened: seen at an angle
      }
    }
    for (const p of sat) {
      const d = Math.hypot(p.x, p.y, p.z);
      const push = 1 + satRipple(d, t) / Math.max(20, d);
      const m = rotate3({
        x: p.sx + (p.x * push - p.sx) * gather,
        y: p.sy + (p.y * push - p.sy) * gather,
        z: p.sz + (p.z * push - p.sz) * gather,
      }, yaw, pitch);
      const flicker = hash(p.seed * 999 + frame * 0.41);
      if (flicker < 0.1) continue;
      const z = m.z * scale;
      const s = FOCAL / (FOCAL + z);
      const light = 0.45 + 0.55 * Math.min(1, Math.max(0, 0.5 - m.z / 320)); // nearer side brighter
      c.globalAlpha = (0.35 + 0.6 * light) * (0.55 + 0.45 * flicker) * (0.3 + 0.7 * gather);
      c.fillStyle = lineColor[p.c];
      const size = Math.min(2.2, 1.3 * s);
      c.fillRect(ox + m.x * scale * s + (flicker - 0.5) * 1.2, oy + m.y * scale * s, size, size);
    }

    // Specks: fly off in 3D (nearer ones look bigger), slow down, shrink and fade.
    let n = 0;
    for (const p of specks) {
      p.age += dt;
      if (p.age >= p.life) continue;
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      p.vx *= 0.98; p.vy *= 0.98; p.vz *= 0.98;
      const k = speck(p.age, p.life);
      const s = FOCAL / Math.max(200, FOCAL + p.z);
      c.globalAlpha = k.alpha * 0.85;
      c.fillStyle = lineColor[p.c];
      const size = 1.8 * k.size * s;
      c.fillRect(cx + (p.x - cx) * s, cy + (p.y - cy) * s, size, size);
      specks[n++] = p;
    }
    specks.length = n;

    // Film grain over everything, shifted every frame.
    c.globalCompositeOperation = 'source-over';
    if (grain) {
      c.save();
      c.globalAlpha = 0.07 + fade * 0.08;
      c.translate(Math.random() * 160, Math.random() * 160);
      c.fillStyle = grain;
      c.fillRect(-160, -160, w + 160, h + 160);
      c.restore();
    }
    c.globalAlpha = 1;
    raf = requestAnimationFrame(draw);
  }

  return {
    start() {
      if (!ctx || raf) return;
      const ink = getComputedStyle(document.documentElement).getPropertyValue('--ink').trim() || '#f6f8fb';
      dark = matchMedia('(prefers-color-scheme: dark)').matches;
      lineColor = Array.from({ length: LINES }, (_, l) => flame(l / (LINES - 1)));
      grain = makeGrain(ink);
      resize();
      makeSatellite();
      specks = [];
      frame = 0;
      t0 = last = performance.now();
      addEventListener('resize', resize);
      raf = requestAnimationFrame(draw);
    },
    stop() {
      cancelAnimationFrame(raf);
      raf = 0;
      removeEventListener('resize', resize);
      sat = []; specks = [];
      ctx?.clearRect(0, 0, w, h);
    },
  };
}
