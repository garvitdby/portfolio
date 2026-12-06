// Hover effect on the hero portrait: cells near the cursor turn into maths symbols drawn from the photo's brightness.

/** Sparse to dense: brighter parts of the photo get heavier symbols. */
export const GLYPHS = ['·', '-', '+', '=', '×', '÷', '±', '≈', '≠', 'π', 'λ', 'μ', 'σ', 'θ', 'Δ', '∂', '√', '∫', '∇', '∑'];

export interface Cells {
  cols: number;
  rows: number;
  /** brightness 0–1 per cell */
  lum: Float32Array;
  /** cell belongs to the person, not the transparent background */
  solid: Uint8Array;
}

/** Average RGBA pixels (one pixel per cell, already downscaled) into brightness and a solid mask. */
export function sampleCells(rgba: Uint8ClampedArray, cols: number, rows: number, minAlpha = 0.5): Cells {
  const n = cols * rows;
  const lum = new Float32Array(n);
  const solid = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const a = rgba[i * 4 + 3] / 255;
    lum[i] = (0.2126 * rgba[i * 4] + 0.7152 * rgba[i * 4 + 1] + 0.0722 * rgba[i * 4 + 2]) / 255;
    solid[i] = a >= minAlpha ? 1 : 0;
  }
  return { cols, rows, lum, solid };
}

export function glyphFor(lum: number): string {
  const i = Math.min(GLYPHS.length - 1, Math.max(0, Math.floor(lum * GLYPHS.length)));
  return GLYPHS[i];
}

/** How strongly the cursor switches a cell on: 1 at the cursor, 0 at the radius. */
export function reach(dist: number, radius: number): number {
  if (dist >= radius) return 0;
  const t = 1 - dist / radius;
  return t * t * (3 - 2 * t);
}
