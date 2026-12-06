import { describe, expect, it } from 'vitest';
import { maxRadius, ringFade, ringRadii, shockRadius, swell, waveOffset, wobble } from '../src/lib/ripple';

describe('resume reveal', () => {
  it('reaches the farthest corner from the click', () => {
    expect(maxRadius(0, 0, 300, 400)).toBe(500);
    expect(maxRadius(150, 200, 300, 400)).toBe(250);
  });
  it('spreads idle ripples outwards at a steady spacing', () => {
    const a = ringRadii(0, 40, 50, 300);
    expect(a[0]).toBe(0);
    expect(a[1] - a[0]).toBe(50);
    expect(ringRadii(0.5, 40, 50, 300)[0]).toBeCloseTo(20);
    expect(Math.max(...a)).toBeLessThan(300);
  });
  it('fades rings in near the source and out at the edge', () => {
    expect(ringFade(0, 500)).toBe(0);
    expect(ringFade(500, 500)).toBe(0);
    expect(ringFade(60, 500)).toBeGreaterThan(ringFade(450, 500));
  });
  it('swells the bubble from nothing to full size while it holds air', () => {
    expect(swell(0, 0.6)).toBeCloseTo(0);
    expect(swell(0.6, 0.6)).toBeCloseTo(1);
    expect(swell(0.3, 0.6)).toBeGreaterThan(0.3);
  });
  it('sends the shockwave out fast, then slows, ending at full size', () => {
    expect(shockRadius(0, 1, 800)).toBe(0);
    expect(shockRadius(0.25, 1, 800)).toBeGreaterThan(800 * 0.5);
    expect(shockRadius(1, 1, 800)).toBe(800);
    expect(shockRadius(3, 1, 800)).toBe(800);
  });
  it('keeps the water edge and text wave within their amplitude', () => {
    for (let a = 0; a < 7; a += 0.3) expect(Math.abs(wobble(a, a, 10))).toBeLessThanOrEqual(13.5);
    for (let x = 0; x < 2000; x += 37) expect(Math.abs(waveOffset(x, x / 100, 10))).toBeLessThanOrEqual(13.5);
  });
});
