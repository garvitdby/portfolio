/**
 * "Agents building the hero": an agent selects a patch of the portrait or a few letters of the name, renders it as
 * pixel blocks that refine (12 → 6 → 3 px) and then dissolve into the real thing, glitching now and then.
 */

export interface Box { x: number; y: number; w: number; h: number }

export const BLOCKS = [12, 6, 3] as const;

/** Where a job is at time t (seconds) of `dur`: cursor travel, selection box, block size and mosaic opacity. */
export function phaseAt(t: number, dur: number) {
  const k = Math.min(1, Math.max(0, t / dur));
  const travel = Math.min(1, k / 0.15); // 0–15%: cursor flies in
  const box = Math.min(1, Math.max(0, (k - 0.1) / 0.1)); // 10–20%: selection box draws
  // 20–70%: mosaic refines through the block sizes, then 70–85% it dissolves into the real image.
  const m = (k - 0.2) / 0.5;
  const block = m < 0 ? 0 : m < 1 / 3 ? BLOCKS[0] : m < 2 / 3 ? BLOCKS[1] : m <= 1 ? BLOCKS[2] : BLOCKS[2];
  const mosaic = k < 0.2 ? 0 : k < 0.7 ? 0.92 : Math.max(0, 0.92 * (1 - (k - 0.7) / 0.15));
  const progress = Math.min(1, Math.max(0, (k - 0.2) / 0.65)); // shown as "render 0–100%"
  const out = Math.min(1, Math.max(0, (k - 0.85) / 0.15)); // 85–100%: box and cursor fade
  return { travel, box, block, mosaic, progress, out };
}

/** A patch of the portrait to rebuild: 28–46% of its width, square-ish, kept clear of the faded bottom. */
export function pickRegion(pw: number, ph: number, rand: () => number): Box {
  const w = pw * (0.28 + rand() * 0.18);
  const h = w * (0.8 + rand() * 0.4);
  const maxY = Math.max(0, ph * 0.72 - h);
  return { x: rand() * (pw - w), y: rand() * maxY, w, h };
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
