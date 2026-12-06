import { glyphFor, reach, sampleCells } from '../lib/glyph-field';

const CELL = 11; // CSS px per symbol
const RADIUS = 95; // cursor reach, CSS px
const FADE_S = 0.9; // how long a symbol takes to turn back into photo
const TILE = 0.93; // cells above this strength near the cursor become orange tiles

/** Maths-symbol hover over the hero <img>. The <img> stays the LCP element and is never replaced. */
export function initGlyphPortrait(root: HTMLElement) {
  const img = root.querySelector('img')!;
  const canvas = root.querySelector('canvas')!;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const css = getComputedStyle(document.documentElement);
  const ground = css.getPropertyValue('--ground').trim() || '#0c0e13';
  const ink = css.getPropertyValue('--ink').trim() || '#f3f4f6';
  const accent = css.getPropertyValue('--accent-fill').trim() || '#ff6a2b';
  const font = css.getPropertyValue('--font-mono').trim() || 'monospace';

  // Dark backing behind the symbols: one pixel per cell, scaled up smoothly, so no seams between cells.
  const back = document.createElement('canvas');
  const bctx = back.getContext('2d')!;
  let backPx = new ImageData(1, 1);
  const rgb = (hex: string) => { const n = parseInt(hex.replace('#', '').slice(0, 6), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const [gr, gg, gb] = rgb(ground.startsWith('#') ? ground : '#0c0e13');
  let cells = sampleCells(new Uint8ClampedArray(0), 0, 0);
  let on = new Float32Array(0); // 0–1 strength per cell, fades out
  let strength = new Float32Array(0); // cursor reach this frame
  let w = 0, h = 0, raf = 0, last = 0;
  const mouse = { x: -1e4, y: -1e4, inside: false };

  function build() {
    const box = root.getBoundingClientRect();
    if (!box.width) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = box.width;
    h = box.height;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    const cols = Math.ceil(w / CELL), rows = Math.ceil(h / CELL);
    const off = document.createElement('canvas');
    off.width = cols;
    off.height = rows;
    const o = off.getContext('2d', { willReadFrequently: true })!;
    o.drawImage(img, 0, 0, cols, rows);
    cells = sampleCells(o.getImageData(0, 0, cols, rows).data, cols, rows);
    on = new Float32Array(cols * rows);
    strength = new Float32Array(cols * rows);
    back.width = cols;
    back.height = rows;
    backPx = bctx.createImageData(cols, rows);
    ctx!.clearRect(0, 0, w, h);
  }

  function frame(now: number) {
    raf = 0;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
    last = now;
    const { cols, rows, lum, solid } = cells;
    ctx!.clearRect(0, 0, w, h);
    ctx!.font = `500 ${CELL}px ${font}`;
    ctx!.textAlign = 'center';
    ctx!.textBaseline = 'middle';
    let busy = mouse.inside;
    const px = backPx.data;
    for (let i = 0; i < cols * rows; i++) {
      const c = i % cols, r = (i / cols) | 0;
      const k = mouse.inside && solid[i] ? reach(Math.hypot(c * CELL + CELL / 2 - mouse.x, r * CELL + CELL / 2 - mouse.y), RADIUS) : 0;
      on[i] = solid[i] ? Math.max(k, on[i] - dt / FADE_S) : 0;
      strength[i] = k;
      if (on[i] > 0) busy = true;
      px[i * 4] = gr; px[i * 4 + 1] = gg; px[i * 4 + 2] = gb;
      px[i * 4 + 3] = Math.min(255, on[i] * 2.4 * 255);
    }
    bctx.putImageData(backPx, 0, 0);
    ctx!.imageSmoothingEnabled = true;
    ctx!.drawImage(back, 0, 0, cols * CELL, rows * CELL);
    for (let i = 0; i < cols * rows; i++) {
      if (on[i] <= 0) continue;
      const c = i % cols, r = (i / cols) | 0;
      const cx = c * CELL + CELL / 2, cy = r * CELL + CELL / 2;
      const tile = strength[i] > TILE && (c + r) % 3 === 0;
      if (tile) {
        ctx!.globalAlpha = 1;
        ctx!.fillStyle = accent;
        ctx!.fillRect(c * CELL, r * CELL, CELL, CELL);
      }
      ctx!.globalAlpha = tile ? 1 : on[i] * (0.35 + 0.65 * lum[i]);
      ctx!.fillStyle = tile ? ground : ink;
      ctx!.fillText(glyphFor(lum[i]), cx, cy + 0.5);
    }
    ctx!.globalAlpha = 1;
    if (busy) raf = requestAnimationFrame(frame);
    else last = 0;
  }
  const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };

  root.addEventListener('pointermove', (e) => {
    const b = canvas.getBoundingClientRect();
    mouse.x = e.clientX - b.left;
    mouse.y = e.clientY - b.top;
    mouse.inside = true;
    wake();
  }, { passive: true });
  root.addEventListener('pointerleave', () => { mouse.inside = false; wake(); });

  let timer = 0;
  new ResizeObserver(() => { clearTimeout(timer); timer = window.setTimeout(build, 150); }).observe(root);
  build();
}
