import { describe, expect, it } from 'vitest';
import { REVEAL, blockColor, buildTiles, doneAt, FLY_IN, landAt, pathAt, tileReveal } from '../src/lib/build-overlay';
import { mulberry32 } from '../src/lib/backdrop';

describe('hero portrait build', () => {
  it('covers the kept part of the image once, roughly top to bottom', () => {
    const tiles = buildTiles(160, 160, 8, 8, (b) => b.x >= 40, mulberry32(3));
    expect(tiles).toHaveLength(48);
    expect(new Set(tiles.map((t) => `${t.x},${t.y}`)).size).toBe(48);
    expect(tiles.every((t) => t.x >= 40 && t.x + t.w <= 160 + 1e-9)).toBe(true);
    const half = tiles.length / 2;
    const top = tiles.slice(0, half).reduce((s, t) => s + t.y, 0) / half;
    const bottom = tiles.slice(half).reduce((s, t) => s + t.y, 0) / half;
    expect(top).toBeLessThan(bottom);
  });
  it('lands tiles in order and finishes within the build time', () => {
    expect(landAt(0, 100, 2.6)).toBe(FLY_IN);
    expect(landAt(99, 100, 2.6)).toBeCloseTo(FLY_IN + 2.6);
    expect(landAt(10, 100, 2.6)).toBeLessThan(landAt(11, 100, 2.6));
    expect(doneAt(100, 2.6)).toBeCloseTo(FLY_IN + 2.6 + REVEAL);
    expect(doneAt(0, 2.6)).toBe(0);
  });
  it('shows a tile as coarse blocks, then the real photo', () => {
    expect(tileReveal(-0.1).block).toBe(-1);
    expect(tileReveal(0).block).toBe(8);
    expect(tileReveal(REVEAL * 0.6).block).toBe(4);
    expect(tileReveal(REVEAL).block).toBe(0);
    expect(tileReveal(REVEAL * 5)).toEqual({ block: 0, alpha: 1 });
  });
  it('moves a cursor between waypoints, resting first, then gliding', () => {
    const pts: [number, number, number][] = [[0, 0, 0], [100, 0, 1], [100, 100, 2]];
    expect(pathAt(pts, -1)).toEqual([0, 0]);
    expect(pathAt(pts, 0.3)).toEqual([0, 0]);
    expect(pathAt(pts, 1)[0]).toBeCloseTo(100);
    expect(pathAt(pts, 0.7)[0]).toBeGreaterThan(0);
    expect(pathAt(pts, 0.7)[0]).toBeLessThan(100);
    expect(pathAt(pts, 5)).toEqual([100, 100]);
  });
  it('averages a block of pixels and ignores pixels outside the image', () => {
    const data = new Uint8ClampedArray([255, 0, 0, 255, 0, 0, 255, 255, 255, 0, 0, 255, 0, 0, 255, 255]); // 2×2
    expect(blockColor(data, 2, 2, 0, 0, 2)).toEqual([127.5, 0, 127.5, 255]);
    expect(blockColor(data, 2, 2, 1, 1, 4)).toEqual([0, 0, 255, 255]);
    expect(blockColor(data, 2, 2, 5, 5, 2)).toEqual([0, 0, 0, 0]);
  });
});
