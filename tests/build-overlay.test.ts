import { describe, expect, it } from 'vitest';
import { blockColor, phaseAt, pickRegion } from '../src/lib/build-overlay';
import { mulberry32 } from '../src/lib/backdrop';

describe('hero build overlay', () => {
  it('flies in, refines the pixel blocks, dissolves, then fades out', () => {
    expect(phaseAt(0, 4).travel).toBe(0);
    expect(phaseAt(0, 4).block).toBe(0);
    expect(phaseAt(0.2 * 4 + 0.01, 4).block).toBe(12);
    expect(phaseAt(0.45 * 4, 4).block).toBe(6);
    expect(phaseAt(0.65 * 4, 4).block).toBe(3);
    expect(phaseAt(0.5 * 4, 4).mosaic).toBeCloseTo(0.92);
    expect(phaseAt(0.85 * 4, 4).mosaic).toBe(0);
    expect(phaseAt(4, 4).out).toBe(1);
    expect(phaseAt(4, 4).progress).toBe(1);
  });
  it('picks portrait patches inside the image and above its faded bottom', () => {
    const rand = mulberry32(7);
    for (let i = 0; i < 50; i++) {
      const r = pickRegion(384, 388, rand);
      expect(r.x).toBeGreaterThanOrEqual(0);
      expect(r.x + r.w).toBeLessThanOrEqual(384 + 1e-9);
      expect(r.y + r.h).toBeLessThanOrEqual(388 * 0.72 + 1e-9);
    }
  });
  it('averages a block of pixels and ignores pixels outside the image', () => {
    const data = new Uint8ClampedArray([255, 0, 0, 255, 0, 0, 255, 255, 255, 0, 0, 255, 0, 0, 255, 255]); // 2×2
    expect(blockColor(data, 2, 2, 0, 0, 2)).toEqual([127.5, 0, 127.5, 255]);
    expect(blockColor(data, 2, 2, 1, 1, 4)).toEqual([0, 0, 255, 255]);
    expect(blockColor(data, 2, 2, 5, 5, 2)).toEqual([0, 0, 0, 0]);
  });
});
