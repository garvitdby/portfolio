import { describe, expect, it } from 'vitest';
import { flameColor, ribbonFront, ribbonPoint, rotate3, satellitePoints, satRipple, shockFade, speck } from '../src/lib/warp';

describe('menu warp', () => {
  it('fades the shockwave slowly from full to nothing', () => {
    expect(shockFade(0, 2)).toBe(1);
    expect(shockFade(2, 2)).toBe(0);
    expect(shockFade(5, 2)).toBe(0);
    expect(shockFade(0.5, 2)).toBeGreaterThan(shockFade(1.5, 2));
  });
  it('shrinks and fades a breaking speck', () => {
    expect(speck(0, 1)).toEqual({ alpha: 1, size: 1 });
    expect(speck(1, 1).alpha).toBe(0);
    expect(speck(0.5, 1).size).toBeCloseTo(0.6);
  });
  it('sends the shock front from the right edge past the far end, slowing as it goes', () => {
    expect(ribbonFront(0, 1.4)).toBe(0);
    expect(ribbonFront(1.4, 1.4)).toBeCloseTo(1.1);
    expect(ribbonFront(0.35, 1.4)).toBeGreaterThan(0.5);
  });
  it('starts the ribbon at the right edge and runs it leftwards', () => {
    const start = ribbonPoint(0, 0.5, 0, 1000, 800);
    const end = ribbonPoint(1, 0.5, 0, 1000, 800);
    expect(start.x).toBeGreaterThan(1000);
    expect(end.x).toBeLessThan(start.x);
  });
  it('runs the flame from blue through white-hot to orange', () => {
    expect(flameColor(0)).toEqual([47, 107, 255]);
    expect(flameColor(0.5)).toEqual([255, 226, 190]);
    expect(flameColor(1)).toEqual([255, 106, 43]);
  });
  it('builds a satellite with a body, two panels, struts and a dish, about 300 units wide', () => {
    let n = 0;
    const pts = satellitePoints(() => ((n = (n * 9301 + 49297) % 233280) / 233280));
    for (const part of ['body', 'panel', 'strut', 'dish']) expect(pts.some((p) => p.part === part)).toBe(true);
    const xs = pts.map((p) => p.x);
    expect(Math.min(...xs)).toBe(-158);
    expect(Math.max(...xs)).toBe(158);
  });
  it('turns points without changing their distance from the centre', () => {
    const p = { x: 30, y: -10, z: 20 };
    const q = rotate3(p, 1.1, 0.4);
    expect(Math.hypot(q.x, q.y, q.z)).toBeCloseTo(Math.hypot(30, -10, 20));
    expect(rotate3(p, 0, 0)).toEqual(p);
  });
  it('ripples strongest near the centre and dies away outwards', () => {
    const near = Math.max(...[0, 0.2, 0.4, 0.6, 0.8, 1, 1.2, 1.4].map((t) => Math.abs(satRipple(10, t))));
    const far = Math.max(...[0, 0.2, 0.4, 0.6, 0.8, 1, 1.2, 1.4].map((t) => Math.abs(satRipple(400, t))));
    expect(near).toBeGreaterThan(far);
  });
});
