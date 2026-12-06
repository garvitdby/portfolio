import { mulberry32 } from '../lib/backdrop';
import { blockColor, phaseAt, pickRegion, type Box } from '../lib/build-overlay';

// Agents working on the hero itself: they select a patch of the portrait or a few letters of the name, render it as
// pixel blocks that refine and dissolve into the real thing, and glitch now and then. One canvas over the stage,
// mouse/trackpad only (started by Hero.astro), paused off screen, fades out as the hero scrolls away.

const CREW = [
  { name: 'pixel agent', color: '#ff6a2b', task: 'render portrait' },
  { name: 'type agent', color: '#3d6bff', task: 'set name' },
  { name: 'render agent', color: '#8b7fe0', task: 'render portrait' },
  { name: 'glyph agent', color: '#3f9d6a', task: 'set name' },
] as const;
const ACTIVE = 2; // agents at work at once
const GLITCH_RATE = 0.9; // glitches per job per second while rendering

interface Cell { x: number; y: number; c: string }
interface Job {
  agent: (typeof CREW)[number];
  kind: 'image' | 'name';
  box: Box; // stage coordinates
  start: number;
  dur: number;
  cells: Map<number, Cell[]>; // block size → blocks
  from: [number, number];
  glitch: number;
  gx: number;
}

export function initBuildOverlay(hero: HTMLElement, canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d');
  const stage = canvas.parentElement!;
  const img = stage.querySelector<HTMLImageElement>('.portrait img');
  const name = stage.querySelector<HTMLElement>('.name');
  if (!ctx || !img || !name) return;
  const css = getComputedStyle(document.documentElement);
  const ink = css.getPropertyValue('--ink').trim() || '#f6f8fb';
  const mono = css.getPropertyValue('--font-mono').trim() || 'monospace';
  const rand = mulberry32(906);

  let w = 0, h = 0, raf = 0, visible = true, scroll = 0, lastNow = 0;
  let pix: { data: Uint8ClampedArray; w: number; h: number; box: Box } | null = null;
  const jobs: Job[] = [];
  const t0 = performance.now();

  const rel = (r: DOMRect): Box => {
    const s = stage.getBoundingClientRect();
    return { x: r.left - s.left, y: r.top - s.top, w: r.width, h: r.height };
  };

  function resize() {
    const dpr = Math.min(1.5, devicePixelRatio || 1);
    const s = stage.getBoundingClientRect();
    w = s.width; h = s.height;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    // Sample the portrait at its shown size, so each block takes the colour of the photo under it.
    const box = rel(img!.getBoundingClientRect());
    const off = document.createElement('canvas');
    off.width = Math.max(1, Math.round(box.w)); off.height = Math.max(1, Math.round(box.h));
    const o = off.getContext('2d', { willReadFrequently: true });
    if (!o) return;
    o.drawImage(img!, 0, 0, off.width, off.height);
    try { pix = { data: o.getImageData(0, 0, off.width, off.height).data, w: off.width, h: off.height, box }; } catch { pix = null; }
    jobs.length = 0;
  }

  // Pixel blocks for a patch of the portrait, at each block size.
  function imageCells(region: Box): Map<number, Cell[]> {
    const out = new Map<number, Cell[]>();
    if (!pix) return out;
    for (const s of [12, 6, 3]) {
      const list: Cell[] = [];
      for (let y = region.y; y < region.y + region.h; y += s) {
        for (let x = region.x; x < region.x + region.w; x += s) {
          const [r, g, b, a] = blockColor(pix.data, pix.w, pix.h, x, y, s);
          if (a < 60) continue; // transparent background of the cut-out
          list.push({ x: pix.box.x + x, y: pix.box.y + y, c: `rgb(${r | 0},${g | 0},${b | 0})` });
        }
      }
      out.set(s, list);
    }
    return out;
  }

  // Pixel blocks covering a run of letters of the name, drawn from the letters' own shapes.
  function nameCells(letters: HTMLElement[]): { box: Box; cells: Map<number, Cell[]> } {
    const boxes = letters.map((l) => rel(l.getBoundingClientRect()));
    const x0 = Math.min(...boxes.map((b) => b.x)), y0 = Math.min(...boxes.map((b) => b.y));
    const x1 = Math.max(...boxes.map((b) => b.x + b.w)), y1 = Math.max(...boxes.map((b) => b.y + b.h));
    const box = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
    const off = document.createElement('canvas');
    off.width = Math.max(1, Math.ceil(box.w)); off.height = Math.max(1, Math.ceil(box.h));
    const o = off.getContext('2d', { willReadFrequently: true })!;
    const fs = getComputedStyle(name!);
    o.font = `${fs.fontWeight} ${fs.fontSize} ${fs.fontFamily}`;
    o.textAlign = 'center'; o.textBaseline = 'middle';
    o.fillStyle = '#000';
    letters.forEach((l, i) => o.fillText(l.textContent || '', boxes[i].x - x0 + boxes[i].w / 2, boxes[i].y - y0 + boxes[i].h * 0.55));
    const data = o.getImageData(0, 0, off.width, off.height).data;
    const cells = new Map<number, Cell[]>();
    for (const s of [12, 6, 3]) {
      const list: Cell[] = [];
      for (let y = 0; y < off.height; y += s)
        for (let x = 0; x < off.width; x += s)
          if (blockColor(data, off.width, off.height, x, y, s)[3] > 70) list.push({ x: x0 + x, y: y0 + y, c: ink });
      cells.set(s, list);
    }
    return { box, cells };
  }

  function newJob(now: number) {
    const busy = new Set(jobs.map((j) => j.agent.name));
    const free = CREW.filter((a) => !busy.has(a.name));
    if (!free.length) return;
    const agent = free[Math.floor(rand() * free.length)];
    const nameReady = !name!.classList.contains('intro') || name!.classList.contains('is-done');
    const kind = agent.task === 'set name' && nameReady ? 'name' : 'image';
    let box: Box, cells: Map<number, Cell[]>;
    if (kind === 'name') {
      const letters = [...name!.querySelectorAll<HTMLElement>('.ch')];
      const n = 2 + Math.floor(rand() * 3);
      const first = Math.floor(rand() * Math.max(1, letters.length - n));
      ({ box, cells } = nameCells(letters.slice(first, first + n)));
    } else {
      if (!pix) return;
      // Keep trying until the patch covers enough of the photo (not the empty space beside the cut-out).
      let r = pickRegion(pix.w, pix.h, rand);
      cells = imageCells(r);
      for (let tries = 0; tries < 8 && (cells.get(6)?.length ?? 0) < ((r.w / 6) * (r.h / 6)) * 0.55; tries++) {
        r = pickRegion(pix.w, pix.h, rand);
        cells = imageCells(r);
      }
      box = { x: pix.box.x + r.x, y: pix.box.y + r.y, w: r.w, h: r.h };
    }
    const side = rand() < 0.5 ? -1 : 1;
    jobs.push({ agent, kind, box, cells, start: now, dur: 3.4 + rand() * 1.6, from: [box.x + box.w / 2 + side * 260, box.y - 80], glitch: 0, gx: 0 });
  }

  function frame() {
    raf = 0;
    const now = (performance.now() - t0) / 1000;
    const dt = lastNow ? Math.min(0.05, now - lastNow) : 0.016;
    lastNow = now;
    ctx!.clearRect(0, 0, w, h);
    const fade = 1 - Math.min(1, scroll * 2);
    if (jobs.length < ACTIVE && rand() < dt * 1.2) newJob(now);

    for (let j = jobs.length - 1; j >= 0; j--) {
      const job = jobs[j];
      const p = phaseAt(now - job.start, job.dur);
      if (p.out >= 1) { jobs.splice(j, 1); continue; }
      const { box, agent } = job;
      const alpha = (1 - p.out) * fade;
      if (alpha <= 0) continue;
      if (job.glitch <= now && p.mosaic > 0 && rand() < GLITCH_RATE * dt) { job.glitch = now + 0.06 + rand() * 0.14; job.gx = (rand() - 0.5) * 22; }
      const glitching = job.glitch > now;

      // Pixel blocks: the patch is "rendered" coarse to fine, then dissolves into the real photo or letters.
      if (p.block && p.mosaic > 0) {
        const cells = job.cells.get(p.block) || [];
        const s = p.block;
        for (let i = 0; i < cells.length; i++) {
          const c = cells[i];
          // Rows slice sideways while glitching, and a few blocks flicker out as it dissolves.
          const slice = glitching && Math.floor(c.y / 9) % 3 === 0 ? job.gx : 0;
          if (p.mosaic < 0.9 && ((i * 2654435761) >>> 0) % 100 > p.mosaic * 110) continue;
          ctx!.globalAlpha = p.mosaic * fade;
          ctx!.fillStyle = c.c;
          ctx!.fillRect(c.x + slice, c.y, s - (s > 3 ? 1 : 0), s - (s > 3 ? 1 : 0));
        }
        if (glitching) {
          // Colour split: offset orange and blue copies of the patch edge.
          ctx!.globalAlpha = 0.45 * fade;
          ctx!.fillStyle = '#ff6a2b'; ctx!.fillRect(box.x + job.gx * 0.5 - 3, box.y + box.h * rand(), box.w, 2 + rand() * 4);
          ctx!.fillStyle = '#3d6bff'; ctx!.fillRect(box.x - job.gx * 0.5 + 3, box.y + box.h * rand(), box.w, 2 + rand() * 4);
        }
      }

      // Selection box drawn corner to corner, with a task caption and render progress.
      if (p.box > 0) {
        ctx!.globalAlpha = 0.85 * alpha;
        ctx!.strokeStyle = agent.color;
        ctx!.lineWidth = 1;
        ctx!.setLineDash([4, 3]);
        const bw = box.w * p.box, bh = box.h * p.box;
        ctx!.strokeRect(box.x + (glitching ? job.gx * 0.3 : 0), box.y, bw, bh);
        ctx!.setLineDash([]);
        ctx!.font = `500 10px ${mono}`;
        ctx!.fillStyle = agent.color;
        ctx!.fillText(`${agent.task} ${Math.round(p.progress * 100)}%`, box.x, box.y - 6);
      }

      // Cursor: flies in, then scans the patch row by row while it renders, then rests at the corner.
      const scan = Math.min(1, p.progress * 1.15);
      const rows = 4;
      const row = Math.min(rows - 1, Math.floor(scan * rows));
      const along = (scan * rows) % 1;
      let cx = box.x + (row % 2 ? 1 - along : along) * box.w;
      let cy = box.y + ((row + 0.5) / rows) * box.h;
      if (p.travel < 1) { const k = 1 - Math.pow(1 - p.travel, 3); cx = job.from[0] + (box.x - job.from[0]) * k; cy = job.from[1] + (box.y - job.from[1]) * k; }
      if (glitching) { cx += job.gx; cy += (rand() - 0.5) * 6; }
      drawAgent(cx, cy, agent.name, agent.color, alpha * (glitching ? 0.4 + rand() * 0.6 : 1));
    }
    ctx!.globalAlpha = 1;
    if (visible && !document.hidden) raf = requestAnimationFrame(frame);
  }

  function drawAgent(x: number, y: number, label: string, color: string, alpha: number) {
    ctx!.globalAlpha = alpha;
    ctx!.fillStyle = color;
    ctx!.beginPath();
    ctx!.moveTo(x, y); ctx!.lineTo(x, y + 14); ctx!.lineTo(x + 4, y + 10.5); ctx!.lineTo(x + 10, y + 10.5);
    ctx!.closePath(); ctx!.fill();
    ctx!.font = `500 10px ${mono}`;
    const tw = ctx!.measureText(label).width;
    ctx!.globalAlpha = alpha * 0.92;
    ctx!.beginPath(); ctx!.roundRect(x + 10, y + 13, tw + 12, 17, 8.5); ctx!.fill();
    ctx!.globalAlpha = alpha;
    ctx!.fillStyle = '#ffffff';
    ctx!.fillText(label, x + 16, y + 25);
  }

  const wake = () => { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame); };
  addEventListener('scroll', () => {
    const r = hero.getBoundingClientRect();
    scroll = Math.min(1, Math.max(0, -r.top / (r.height * 0.8)));
  }, { passive: true });
  document.addEventListener('visibilitychange', wake);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); }).observe(hero);
  let timer = 0;
  new ResizeObserver(() => { clearTimeout(timer); timer = window.setTimeout(resize, 150); }).observe(stage);
  resize();
  wake();
}
