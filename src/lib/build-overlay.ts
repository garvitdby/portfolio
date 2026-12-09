/**
 * "Agents build the portrait": once per visit, many agent cursors assemble the hero photo tile by tile, then leave.
 * Pure maths for the tiles, the schedule and how each tile appears (coarse blocks, then the real photo).
 */

export interface Box { x: number; y: number; w: number; h: number }

export const FLY_IN = 0.7; // seconds before the first tile lands
export const REVEAL = 0.36; // seconds a tile takes from coarse blocks to the real photo
export const FLY_OUT = 0.8; // seconds for the cursors to leave once the photo is done

/** Grid tiles over a pw×ph image, keeping those `keep` accepts, in build order: top to bottom with some jitter. */
export function buildTiles(pw: number, ph: number, cols: number, rows: number, keep: (b: Box) => boolean, rand: () => number): Box[] {
  const tw = pw / cols, th = ph / rows;
  const out: { b: Box; k: number }[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const b = { x: c * tw, y: r * th, w: tw, h: th };
      if (keep(b)) out.push({ b, k: r / rows + rand() * 0.22 });
    }
  }
  return out.sort((a, b) => a.k - b.k).map((t) => t.b);
}

/** When tile i lands (seconds): evenly spread over `build` seconds after the fly-in. Tile i belongs to agent i % agents. */
export function landAt(i: number, count: number, build: number): number {
  return FLY_IN + (count > 1 ? (i / (count - 1)) * build : 0);
}

/** Seconds until the photo is complete. */
export function doneAt(count: number, build: number): number {
  return count ? landAt(count - 1, count, build) + REVEAL : 0;
}

/** A tile's look at t seconds after it landed: hidden (block -1), coarse blocks (8 or 4 px), then sharp (0). */
export function tileReveal(t: number): { block: number; alpha: number } {
  if (t < 0) return { block: -1, alpha: 0 };
  const k = t / REVEAL;
  if (k < 0.4) return { block: 8, alpha: 0.35 + (k / 0.4) * 0.65 };
  if (k < 0.75) return { block: 4, alpha: 1 };
  return { block: 0, alpha: 1 };
}

/** Ease in and out (0–1). */
export const ease = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);

/**
 * Cursor position at time t along waypoints [x, y, time]: it rests at each waypoint for the first 35% of the gap to
 * the next one, then glides there. Before the first and after the last waypoint it stays put.
 */
export function pathAt(points: [number, number, number][], t: number): [number, number] {
  if (!points.length) return [0, 0];
  if (t <= points[0][2]) return [points[0][0], points[0][1]];
  for (let i = 0; i < points.length - 1; i++) {
    const [x0, y0, t0] = points[i], [x1, y1, t1] = points[i + 1];
    if (t > t1) continue;
    const k = t1 > t0 ? Math.max(0, ((t - t0) / (t1 - t0) - 0.35) / 0.65) : 1;
    const e = ease(Math.min(1, k));
    return [x0 + (x1 - x0) * e, y0 + (y1 - y0) * e];
  }
  const last = points[points.length - 1];
  return [last[0], last[1]];
}

/** Average colour of an s×s block at (x, y) in RGBA pixel data of width `w` (clamped to the data). */
export function blockColor(data: Uint8ClampedArray, w: number, h: number, x: number, y: number, s: number): [number, number, number, number] {
  let r = 0, g = 0, b = 0, a = 0, n = 0;
  const x1 = Math.min(w, Math.floor(x + s)), y1 = Math.min(h, Math.floor(y + s));
  for (let yy = Math.max(0, Math.floor(y)); yy < y1; yy++) {
    for (let xx = Math.max(0, Math.floor(x)); xx < x1; xx++) {
      const i = (yy * w + xx) * 4;
      r += data[i]; g += data[i + 1]; b += data[i + 2]; a += data[i + 3]; n++;
    }
  }
  return n ? [r / n, g / n, b / n, a / n] : [0, 0, 0, 0];
}
