import { describe, expect, it } from 'vitest';
import { centerOn, flyStages, inPolygon, lerpAngle, projectOrbit, spherePoint } from '../src/lib/orbit';
import { isLand, landDots } from '../src/lib/earth-land';

describe('education fly-in', () => {
  it('runs the stages in order, from the solar system to the card and the particles', () => {
    expect(flyStages(0)).toEqual({ toEarth: 0, zoom: 0, turn: 0, dive: 0, pin: 0, card: 0, crumble: 0 });
    const mid = flyStages(0.56);
    expect(mid.zoom).toBe(1);
    expect(mid.turn).toBeGreaterThan(0);
    expect(mid.dive).toBe(0);
    expect(flyStages(0.86).card).toBe(1);
    expect(flyStages(1).crumble).toBe(1);
  });
  it('squashes orbits seen from above and shrinks far points', () => {
    const near = projectOrbit(0, -100, 0.4, 900);
    const far = projectOrbit(0, 100, 0.4, 900);
    expect(far.f).toBeLessThan(near.f);
    expect(Math.abs(far.y)).toBeLessThan(100);
  });
  it('turns the globe so the university faces the viewer at the centre', () => {
    const { spin, tilt } = centerOn(28.5, 77.05);
    const p = spherePoint(28.5, 77.05, spin, tilt);
    expect(p.x).toBeCloseTo(0);
    expect(p.y).toBeCloseTo(0);
    expect(p.z).toBeCloseTo(1);
  });
  it('turns the short way round', () => {
    expect(lerpAngle(0.1, Math.PI * 2 - 0.1, 1)).toBeCloseTo(-0.1);
  });
  it('knows land from sea on the coarse outline', () => {
    expect(inPolygon(1, 1, [[0, 0], [2, 0], [2, 2], [0, 2]])).toBe(true);
    expect(isLand(77.05, 28.5)).toBe(true); // Gurugram
    expect(isLand(78, 23)).toBe(true); // central India
    expect(isLand(65, 15)).toBe(false); // Arabian Sea
    expect(isLand(-30, 30)).toBe(false); // Atlantic
    expect(landDots(4).length).toBeGreaterThan(300);
  });
});
