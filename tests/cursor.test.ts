import { describe, expect, it } from 'vitest';
import { dotScale, follow, settled } from '../src/lib/cursor';

describe('cursor dot', () => {
  it('moves halfway in one half-life and never overshoots', () => {
    expect(follow(0, 100, 45, 45)).toBeCloseTo(50);
    expect(follow(0, 100, 10_000)).toBeLessThanOrEqual(100);
    expect(follow(0, 100, 0)).toBe(0);
  });
  it('covers the same distance at 60 Hz and 120 Hz', () => {
    let a = 0, b = 0;
    for (let i = 0; i < 6; i++) a = follow(a, 100, 1000 / 60);
    for (let i = 0; i < 12; i++) b = follow(b, 100, 1000 / 120);
    expect(a).toBeCloseTo(b);
  });
  it('grows over cards and rests when still', () => {
    expect(dotScale(false)).toBe(1);
    expect(dotScale(true)).toBeGreaterThan(3);
    expect(settled(0.05, 0.05, 0.001)).toBe(true);
    expect(settled(2, 0, 0)).toBe(false);
  });
});
