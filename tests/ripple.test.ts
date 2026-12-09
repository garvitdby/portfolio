import { describe, expect, it } from 'vitest';
import { maxRadius, shockRadius, wobble } from '../src/lib/ripple';

describe('menu warp wave', () => {
  it('reaches the farthest corner from the source', () => {
    expect(maxRadius(0, 0, 300, 400)).toBe(500);
    expect(maxRadius(150, 200, 300, 400)).toBe(250);
  });
  it('sends the shockwave out fast, then slows, ending at full size', () => {
    expect(shockRadius(0, 1, 800)).toBe(0);
    expect(shockRadius(0.25, 1, 800)).toBeGreaterThan(800 * 0.5);
    expect(shockRadius(1, 1, 800)).toBe(800);
    expect(shockRadius(3, 1, 800)).toBe(800);
  });
  it('keeps the water edge within its amplitude', () => {
    for (let a = 0; a < 7; a += 0.3) expect(Math.abs(wobble(a, a, 10))).toBeLessThanOrEqual(13.5);
  });
});
