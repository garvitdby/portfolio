import { describe, expect, it } from 'vitest';
import { dissolve, hash01, mulberry32, outlinePoints, perimeterPoint, placePanel, pushAway, sideZones } from '../src/lib/backdrop';

describe('backdrop', () => {
  it('leaves the centre free for the hero content', () => {
    const [l, r] = sideZones(1280, 800, 760);
    expect(l.x + l.w).toBeLessThanOrEqual((1280 - 760) / 2);
    expect(r.x).toBeGreaterThanOrEqual((1280 + 760) / 2);
  });

  it('has no side zones when the screen is too narrow', () => {
    expect(sideZones(900, 800, 760)).toEqual([]);
  });

  it('places panels inside the zone without overlapping', () => {
    const zone = { x: 0, y: 0, w: 300, h: 800 };
    const rand = mulberry32(7);
    const taken = [];
    for (let i = 0; i < 3; i++) {
      const p = placePanel(zone, taken, rand);
      expect(p).not.toBeNull();
      taken.push(p!);
    }
    for (const p of taken) {
      expect(p.x).toBeGreaterThanOrEqual(0);
      expect(p.x + p.w).toBeLessThanOrEqual(300);
      expect(p.y + p.h).toBeLessThanOrEqual(800);
    }
    const [a, b] = taken;
    expect(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y).toBe(true);
  });

  it('walks the outline clockwise', () => {
    const r = { x: 0, y: 0, w: 100, h: 50 };
    expect(perimeterPoint(r, 0)).toEqual([0, 0]);
    expect(perimeterPoint(r, 100 / 300)).toEqual([100, 0]);
    expect(perimeterPoint(r, 0.5)).toEqual([100, 50]);
    expect(perimeterPoint(r, 1)).toEqual([0, 0]);
  });

  it('pushes grain away from the cursor, not beyond the radius', () => {
    const [dx, dy] = pushAway(110, 100, 100, 100, 100, 40);
    expect(dx).toBeGreaterThan(0);
    expect(dy).toBe(0);
    expect(pushAway(300, 100, 100, 100, 100, 40)).toEqual([0, 0]);
  });

  it('dissolves upwards and fades out with scroll', () => {
    expect(dissolve(0, 0.5, 0.5)).toEqual({ dx: 0, dy: -0, alpha: 1 });
    const end = dissolve(1, 0.2, 0.5);
    expect(end.dy).toBeLessThan(0);
    expect(end.alpha).toBe(0);
  });

  it('gives each particle a repeatable random value in [0, 1)', () => {
    const v = [0, 1, 2, 3, 500].map(hash01);
    v.forEach((x) => { expect(x).toBeGreaterThanOrEqual(0); expect(x).toBeLessThan(1); });
    expect(hash01(7)).toBe(hash01(7));
    expect(new Set(v).size).toBe(v.length);
  });

  it('spreads particles over the traced part of a panel outline only', () => {
    const r = { x: 0, y: 0, w: 100, h: 50 };
    expect(outlinePoints(r, 0, 60)).toHaveLength(0);
    expect(outlinePoints(r, 0.5, 60)).toHaveLength(30);
    expect(outlinePoints(r, 1, 60)).toHaveLength(60);
    expect(outlinePoints(r, 1, 60)[0]).toEqual([0, 0]);
  });
});
