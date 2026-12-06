import { dissolve, hash01, mulberry32, outlinePoints, perimeterPoint, placePanel, pushAway, sideZones, type Rect } from '../lib/backdrop';

// "Agents are building this page": five agents on random timings trace panels and fill them at the sides of the hero,
// glitching now and then, a build log types out, and a fine grain field scatters around the cursor. On scroll the
// grain and the panels break apart into particles that drift up and fade.
// One 2D canvas, mouse/trackpad only, paused when the hero is off screen.

const GRAIN_PER_PX = 1 / 420; // grain density (finer, denser grain)
const PUSH_RADIUS = 160;
const PUSH = 70;
const CYCLE = 7.2; // base seconds per panel: travel, trace, fill, hold, fade (each panel is 0.75–1.3× this)
const GLITCH_RATE = 0.35; // glitches per agent per second
const PARTICLES = 70; // particles per panel outline when it breaks apart
const AGENTS = [
  { name: 'layout agent', color: 'accent' },
  { name: 'content agent', color: 'blue' },
  { name: 'data agent', color: 'ink' },
  { name: 'test agent', color: 'lilac' },
  { name: 'search agent', color: 'sage' },
] as const;
const LOG = [
  'layout agent   place hero.portrait center',
  'content agent  write tagline',
  'data agent     load projects.ts',
  'layout agent   draw sections',
  'content agent  set name Clash Display 700',
  'data agent     check links',
  'test agent     run tests',
  'search agent   index pages',
  'layout agent   retry  ▒▒ glitch',
  'build          0 errors  0 warnings',
];

interface Job { zone: number; rect: Rect | null; start: number; cycle: number; bars: number[]; glitch: number; gx: number; gy: number; seed: number }

export function initAgentBackdrop(hero: HTMLElement, canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const css = getComputedStyle(document.documentElement);
  const v = (n: string, f: string) => css.getPropertyValue(n).trim() || f;
  const colors = { accent: v('--accent-fill', '#ff6a2b'), blue: '#3d6bff', ink: v('--ink', '#f3f4f6'), lilac: '#8b7fe0', sage: '#3f9d6a', line: v('--muted', '#8b93a3') };
  const mono = v('--font-mono', 'monospace');
  const keepOut = () => Math.min(hero.clientWidth * 0.62, 780);

  const rand = mulberry32(20261206);
  let w = 0, h = 0, zones: Rect[] = [];
  let gx = new Float32Array(0), gy = new Float32Array(0), gr1 = new Float32Array(0), gr2 = new Float32Array(0), ga = new Float32Array(0);
  let jobs: Job[] = [];
  const mouse = { x: -1e4, y: -1e4, tx: -1e4, ty: -1e4, on: 0, onT: 0 };
  let scroll = 0, raf = 0, visible = true, lastNow = 0;
  const t0 = performance.now();

  function build() {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    w = hero.clientWidth;
    h = hero.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    zones = sideZones(w, h, keepOut());
    const n = Math.round(w * h * GRAIN_PER_PX);
    gx = new Float32Array(n); gy = new Float32Array(n); gr1 = new Float32Array(n); gr2 = new Float32Array(n); ga = new Float32Array(n);
    for (let i = 0; i < n; i++) { gx[i] = rand() * w; gy[i] = rand() * h; gr1[i] = rand(); gr2[i] = rand(); ga[i] = 0.12 + rand() * 0.3; }
    const now = (performance.now() - t0) / 1000;
    jobs = zones.length ? AGENTS.map((_, a) => ({ zone: a % zones.length, rect: null, start: now - rand() * CYCLE, cycle: CYCLE, bars: [], glitch: 0, gx: 0, gy: 0, seed: a * 1000 })) : [];
  }

  const LOG_Y = () => h * 0.8 - 64; // first line of the build log
  const logRect = (): Rect => ({ x: 0, y: LOG_Y() - 14, w: 300, h: 4 * 15 + 10 });

  function nextPanel(job: Job, now: number) {
    const taken = jobs.filter((j) => j !== job && j.rect).map((j) => j.rect!);
    taken.push(logRect()); // keep panels off the build log
    job.zone = (job.zone + 1) % zones.length;
    job.rect = placePanel(zones[job.zone], taken, rand);
    job.start = now;
    job.cycle = CYCLE * (0.75 + rand() * 0.55);
    job.seed += 97;
    job.bars = [0.9, 0.7, 0.8, 0.45].slice(0, 2 + Math.floor(rand() * 3)).map((b) => b * (0.7 + rand() * 0.3));
  }

  // Label sits right of the cursor, or left of it when it would leave the zone (never over the name or off screen).
  function drawAgent(x: number, y: number, label: string, color: string, alpha: number, zone: Rect) {
    ctx!.globalAlpha = alpha;
    ctx!.fillStyle = color;
    ctx!.beginPath();
    ctx!.moveTo(x, y); ctx!.lineTo(x, y + 14); ctx!.lineTo(x + 4, y + 10.5); ctx!.lineTo(x + 10, y + 10.5);
    ctx!.closePath();
    ctx!.fill();
    ctx!.font = `500 10px ${mono}`;
    const tw = ctx!.measureText(label).width;
    const lx = x + 10 + tw + 12 > zone.x + zone.w ? x - tw - 14 : x + 10;
    ctx!.globalAlpha = alpha * 0.9;
    ctx!.beginPath();
    ctx!.roundRect(lx, y + 13, tw + 12, 17, 8.5);
    ctx!.fill();
    ctx!.globalAlpha = alpha;
    ctx!.fillStyle = color === colors.ink ? '#0c0e13' : '#ffffff';
    ctx!.fillText(label, lx + 6, y + 25);
  }

  function frame() {
    raf = 0;
    const now = (performance.now() - t0) / 1000;
    const dt = lastNow ? Math.min(0.05, now - lastNow) : 0.016;
    lastNow = now;
    mouse.x += (mouse.tx - mouse.x) * 0.2;
    mouse.y += (mouse.ty - mouse.y) * 0.2;
    mouse.on += (mouse.onT - mouse.on) * 0.08;
    ctx!.clearRect(0, 0, w, h);

    // Grain field
    ctx!.fillStyle = colors.line;
    for (let i = 0; i < gx.length; i++) {
      const drift = Math.sin(now * 0.4 + gr1[i] * 6.28) * 3;
      const [px, py] = pushAway(gx[i], gy[i], mouse.x, mouse.y, PUSH_RADIUS, PUSH * mouse.on * (0.4 + gr2[i]));
      const d = dissolve(scroll, gr1[i], gr2[i]);
      const hit = px || py ? Math.min(1, Math.hypot(px, py) / 25) : 0;
      const a = ga[i] * d.alpha * (1 + hit * 2.2);
      if (a <= 0.01) continue;
      ctx!.globalAlpha = Math.min(1, a);
      const s = 1.1 + hit;
      ctx!.fillRect(gx[i] + drift + px + d.dx, gy[i] + py + d.dy, s, s);
    }

    // Agents building panels. Lines while the hero is in place, particles once it starts scrolling away.
    const fade = 1 - Math.min(1, scroll * 1.6);
    const solid = 1 - Math.min(1, scroll * 8);
    const crumble = 1 - solid;
    if (scroll < 0.95) {
      for (let a = 0; a < jobs.length; a++) {
        const job = jobs[a];
        let t = now - job.start;
        const cycle = job.cycle;
        if (!job.rect || t > cycle) { nextPanel(job, now); t = 0; }
        const r = job.rect;
        if (!r) continue;
        const agent = AGENTS[a];
        const color = colors[agent.color];
        // Glitch: now and then the panel jumps, splits into orange and blue, and the cursor flickers.
        if (job.glitch <= now && rand() < GLITCH_RATE * dt) {
          job.glitch = now + 0.08 + rand() * 0.16;
          job.gx = (rand() - 0.5) * 24;
          job.gy = (rand() - 0.5) * 8;
        }
        const glitching = job.glitch > now;
        const ox = glitching ? job.gx * (rand() < 0.5 ? 1 : -0.6) : 0;
        const oy = glitching ? job.gy : 0;
        const trace = Math.min(1, Math.max(0, (t - 0.8) / (cycle * 0.22)));
        const fillStart = 0.8 + cycle * 0.22;
        const fill = Math.min(1, Math.max(0, (t - fillStart) / (cycle * 0.17)));
        const out = Math.min(1, Math.max(0, (t - (cycle - 1)) / 1));
        const alpha = (1 - out) * (glitching ? 0.45 + rand() * 0.55 : 1);
        const shown = Math.floor(fill * job.bars.length + 0.001);

        if (solid > 0) {
          const outline = (dx: number, dy: number, stroke: string, k: number) => {
            ctx!.globalAlpha = k * alpha * solid;
            ctx!.strokeStyle = stroke;
            ctx!.lineWidth = 1;
            ctx!.beginPath();
            ctx!.moveTo(r.x + dx, r.y + dy);
            for (let s = 1; s <= 24; s++) { const [x, y] = perimeterPoint(r, (s / 24) * trace); ctx!.lineTo(x + dx, y + dy); }
            ctx!.stroke();
          };
          if (glitching) { outline(ox + 3, oy, colors.accent, 0.5); outline(ox - 3, oy, colors.blue, 0.5); }
          outline(ox, oy, colors.line, 0.32);
          ctx!.fillStyle = colors.line;
          job.bars.forEach((b, i) => {
            if (i >= shown) return;
            ctx!.globalAlpha = (i === 0 ? 0.3 : 0.18) * alpha * solid;
            const slice = glitching && i % 2 ? (rand() - 0.5) * 18 : 0;
            ctx!.fillRect(r.x + 12 + ox + slice, r.y + 14 + i * 16 + oy, (r.w - 24) * b, i === 0 ? 7 : 5);
          });
        }
        if (crumble > 0) {
          // The traced outline and the bars break into fine particles that drift up and apart with the grain.
          ctx!.fillStyle = color;
          const pts = outlinePoints(r, trace, PARTICLES);
          job.bars.forEach((b, i) => {
            if (i >= shown) return;
            for (let k = 0; k < 10; k++) pts.push([r.x + 12 + (r.w - 24) * b * (k / 9), r.y + 16 + i * 16]);
          });
          for (let i = 0; i < pts.length; i++) {
            const h1 = hash01(job.seed + i), h2 = hash01(job.seed + i + 5000);
            const d = dissolve(scroll, h1, h2);
            const k = alpha * crumble * d.alpha * (0.35 + h2 * 0.5);
            if (k <= 0.01) continue;
            ctx!.globalAlpha = k;
            ctx!.fillRect(pts[i][0] + d.dx * 0.8, pts[i][1] + d.dy * 0.8, 1.3, 1.3);
          }
        }
        // cursor: travel in, follow the outline, then the bars, then rest at the corner
        let cx: number, cy: number;
        if (t < 0.8) { const k = t / 0.8; cx = r.x - 60 * (1 - k); cy = r.y - 30 * (1 - k); }
        else if (trace < 1) [cx, cy] = perimeterPoint(r, trace);
        else if (fill < 1) { const i = Math.min(job.bars.length - 1, shown); cx = r.x + 12 + (r.w - 24) * job.bars[i]; cy = r.y + 16 + i * 16; }
        else { cx = r.x + r.w - 6; cy = r.y + r.h - 6; }
        drawAgent(cx + ox, cy + oy, agent.name, color, alpha * fade, zones[job.zone]);
      }

      // Build log, bottom left
      if (zones.length) {
        const line = Math.floor(now / 1.6);
        ctx!.font = `400 10px ${mono}`;
        ctx!.fillStyle = colors.line;
        for (let k = 0; k < 4; k++) {
          const idx = line - 3 + k;
          if (idx < 0) continue;
          let text = LOG[idx % LOG.length];
          if (k === 3) text = text.slice(0, Math.floor(((now % 1.6) / 1.2) * text.length));
          ctx!.globalAlpha = (0.22 + k * 0.1) * fade;
          ctx!.fillText(text, 24, LOG_Y() + k * 15);
        }
      }
    }
    ctx!.globalAlpha = 1;
    if (visible && !document.hidden) raf = requestAnimationFrame(frame);
  }
  const wake = () => { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame); };

  addEventListener('pointermove', (e) => {
    const b = canvas.getBoundingClientRect();
    mouse.tx = e.clientX - b.left;
    mouse.ty = e.clientY - b.top;
    if (mouse.onT === 0) { mouse.x = mouse.tx; mouse.y = mouse.ty; }
    mouse.onT = 1;
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { mouse.onT = 0; });
  addEventListener('scroll', () => {
    const r = hero.getBoundingClientRect();
    scroll = Math.min(1, Math.max(0, -r.top / (r.height * 0.8)));
  }, { passive: true });
  document.addEventListener('visibilitychange', wake);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); }).observe(hero);
  let timer = 0;
  new ResizeObserver(() => { clearTimeout(timer); timer = window.setTimeout(build, 150); }).observe(hero);

  build();
  hero.classList.add('has-backdrop');
  wake();
}
