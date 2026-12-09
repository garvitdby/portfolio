import { mulberry32 } from '../lib/backdrop';
import { blockColor, buildTiles, doneAt, FLY_OUT, landAt, pathAt, tileReveal, type Box } from '../lib/build-overlay';

// Agents build the portrait, once per visit: many cursors fly in, each places tiles of the photo (coarse blocks, then
// the real thing), and once the photo is whole they leave and never touch it again. Tiles are drawn on a canvas inside
// .portrait (so the photo's bottom fade applies), cursors on the stage canvas. The <img> stays underneath the whole
// time (it is the LCP element), hidden by a cover that is removed when the last tile lands.

const CREW = [
  { name: 'pixel agent', color: '#ff6a2b' },
  { name: 'render agent', color: '#3d6bff' },
  { name: 'layout agent', color: '#8b7fe0' },
  { name: 'image agent', color: '#3f9d6a' },
] as const;
const AGENTS = 16; // cursors at work, the first CREW.length carry a label
const TILE_PX = 24; // tile size, CSS px
const BUILD = 2.6; // seconds from the first tile landing to the last

export function initPortraitBuild(stageCanvas: HTMLCanvasElement, tileCanvas: HTMLCanvasElement, img: HTMLImageElement): Promise<void> {
  return new Promise((resolve) => {
    const sctx = stageCanvas.getContext('2d');
    const tctx = tileCanvas.getContext('2d');
    const stage = stageCanvas.parentElement!;
    const portrait = tileCanvas.parentElement!;
    if (!sctx || !tctx) return resolve();
    const css = getComputedStyle(document.documentElement);
    const ink = css.getPropertyValue('--ink').trim() || '#f3f4f6';
    const mono = css.getPropertyValue('--font-mono').trim() || 'monospace';
    const rand = mulberry32(20261210);

    // Sizes and the photo's pixels at its shown size.
    const dpr = Math.min(1.5, devicePixelRatio || 1);
    const s = stage.getBoundingClientRect(), p = portrait.getBoundingClientRect();
    const sw = s.width, sh = s.height, pw = p.width, ph = p.height;
    const ox = p.left - s.left, oy = p.top - s.top; // portrait offset inside the stage
    stageCanvas.width = Math.round(sw * dpr); stageCanvas.height = Math.round(sh * dpr);
    sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    tileCanvas.width = Math.round(pw * dpr); tileCanvas.height = Math.round(ph * dpr);
    tctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const off = document.createElement('canvas');
    off.width = Math.max(1, Math.round(pw)); off.height = Math.max(1, Math.round(ph));
    const o = off.getContext('2d', { willReadFrequently: true });
    if (!o || !pw || !ph) return resolve();
    o.drawImage(img, 0, 0, off.width, off.height);
    const px = o.getImageData(0, 0, off.width, off.height).data;
    // Sharp tiles come from a copy of the photo at the tile canvas's own resolution (drawImage source rects on the
    // <img> itself use its file pixels, which differ from its CSS size with srcset).
    const sharpSrc = document.createElement('canvas');
    sharpSrc.width = tileCanvas.width; sharpSrc.height = tileCanvas.height;
    sharpSrc.getContext('2d')?.drawImage(img, 0, 0, sharpSrc.width, sharpSrc.height);

    // Tiles that hold some of the photo (the cut-out's empty background is skipped), and the agents' routes.
    const cols = Math.max(6, Math.round(pw / TILE_PX)), rows = Math.max(6, Math.round(ph / TILE_PX));
    const tiles = buildTiles(pw, ph, cols, rows, (b) => blockColor(px, off.width, off.height, b.x, b.y, Math.max(b.w, b.h))[3] > 6, rand);
    const n = tiles.length;
    const lands = tiles.map((_, i) => landAt(i, n, BUILD));
    const done = doneAt(n, BUILD);
    const edge = (): [number, number] => {
      const a = rand() * Math.PI * 2, r = Math.max(sw, sh) * 0.75;
      return [sw / 2 + Math.cos(a) * r, sh * 0.35 + Math.sin(a) * r * 0.6];
    };
    const routes = Array.from({ length: AGENTS }, (_, a) => {
      const pts: [number, number, number][] = [[...edge(), 0]];
      for (let i = a; i < n; i += AGENTS) pts.push([ox + tiles[i].x + tiles[i].w / 2, oy + tiles[i].y + tiles[i].h / 2, lands[i]]);
      const last = pts[pts.length - 1][2];
      pts.push([...edge(), Math.max(last, done) + FLY_OUT]);
      return pts;
    });
    const color = (a: number) => CREW[a % CREW.length].color;

    // One tile: coarse blocks from the sampled pixels, or the real photo once sharp.
    const drawTile = (b: Box, block: number, alpha: number) => {
      tctx.clearRect(b.x, b.y, b.w, b.h);
      tctx.globalAlpha = alpha;
      if (block === 0) {
        tctx.drawImage(sharpSrc, b.x * dpr, b.y * dpr, b.w * dpr, b.h * dpr, b.x, b.y, b.w, b.h);
      } else {
        for (let y = b.y; y < b.y + b.h - 0.5; y += block) {
          for (let x = b.x; x < b.x + b.w - 0.5; x += block) {
            const [r, g, bl, al] = blockColor(px, off.width, off.height, x, y, block);
            if (al < 40) continue;
            tctx.fillStyle = `rgb(${r | 0},${g | 0},${bl | 0})`;
            tctx.fillRect(x, y, Math.min(block, b.x + b.w - x), Math.min(block, b.y + b.h - y));
          }
        }
      }
      tctx.globalAlpha = 1;
    };

    const drawCursor = (x: number, y: number, c: string, label: string | null, alpha: number) => {
      sctx.globalAlpha = alpha;
      sctx.fillStyle = c;
      sctx.beginPath();
      sctx.moveTo(x, y); sctx.lineTo(x, y + 14); sctx.lineTo(x + 4, y + 10.5); sctx.lineTo(x + 10, y + 10.5);
      sctx.closePath(); sctx.fill();
      if (!label) return;
      sctx.font = `500 10px ${mono}`;
      const tw = sctx.measureText(label).width;
      sctx.globalAlpha = alpha * 0.92;
      sctx.beginPath(); sctx.roundRect(x + 10, y + 13, tw + 12, 17, 8.5); sctx.fill();
      sctx.globalAlpha = alpha;
      sctx.fillStyle = '#ffffff';
      sctx.fillText(label, x + 16, y + 25);
    };

    let t = 0, last = 0, sharp = 0, raf = 0, finished = false;
    const state = new Int8Array(n).fill(-2); // last drawn block size per tile (0 = sharp, final)

    const finish = () => {
      if (finished) return;
      finished = true;
      // The <img> underneath is the same photo: drop the cover and the tile canvas in the same frame.
      document.documentElement.classList.remove('hero-build');
      tctx.setTransform(1, 0, 0, 1, 0, 0);
      tctx.clearRect(0, 0, tileCanvas.width, tileCanvas.height);
      try { sessionStorage.setItem('gd-hero-built', '1'); } catch { /* private mode */ }
    };

    const frame = (now: number) => {
      raf = 0;
      // Time only runs while the tab is visible, so the build is seen even if it started in a background tab.
      t += last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;

      for (let i = sharp; i < n; i++) {
        const { block, alpha } = tileReveal(t - lands[i]);
        if (block === -1) break; // later tiles have not landed yet
        if (state[i] === 0) continue;
        if (block !== state[i] || block === 8) { drawTile(tiles[i], block, alpha); state[i] = block; }
      }
      while (sharp < n && state[sharp] === 0) sharp++;
      if (t >= done) finish();

      sctx.clearRect(0, 0, sw, sh);
      // Each tile being placed gets a thin outline in its agent's colour, fading as it sharpens.
      sctx.lineWidth = 1;
      for (let i = sharp; i < n && lands[i] <= t; i++) {
        const k = (t - lands[i]) / 0.36;
        if (k >= 1) continue;
        sctx.globalAlpha = 0.7 * (1 - k);
        sctx.strokeStyle = color(i % AGENTS);
        const b = tiles[i];
        sctx.strokeRect(ox + b.x + 0.5, oy + b.y + 0.5, b.w - 1, b.h - 1);
      }
      // Progress caption above the portrait while it builds.
      const left = 1 - Math.min(1, Math.max(0, (t - done) / 0.5));
      if (left > 0) {
        sctx.globalAlpha = 0.6 * left;
        sctx.fillStyle = ink;
        sctx.font = `400 10px ${mono}`;
        sctx.fillText(`build portrait  ${Math.round(Math.min(1, Math.max(0, (t - lands[0]) / (done - lands[0]))) * 100)}%`, ox, oy - 8);
      }
      // Cursors, fading as they leave.
      const end = done + FLY_OUT;
      const fade = 1 - Math.min(1, Math.max(0, (t - done - FLY_OUT * 0.4) / (FLY_OUT * 0.6)));
      for (let a = 0; a < AGENTS; a++) {
        const [x, y] = pathAt(routes[a], t);
        const into = Math.min(1, t / 0.4);
        drawCursor(x, y, color(a), a < CREW.length ? CREW[a].name : null, into * fade * (a < CREW.length ? 1 : 0.8));
      }
      sctx.globalAlpha = 1;

      if (t < end) raf = requestAnimationFrame(frame);
      else { ro.disconnect(); sctx.clearRect(0, 0, sw, sh); finish(); resolve(); }
    };

    // A resize mid-build would misplace the tiles: show the finished photo instead.
    let first = true;
    const ro = new ResizeObserver(() => {
      if (first) { first = false; return; }
      ro.disconnect();
      cancelAnimationFrame(raf);
      sctx.setTransform(1, 0, 0, 1, 0, 0);
      sctx.clearRect(0, 0, stageCanvas.width, stageCanvas.height);
      finish();
      resolve();
    });
    ro.observe(stage);
    raf = requestAnimationFrame(frame);
  });
}
