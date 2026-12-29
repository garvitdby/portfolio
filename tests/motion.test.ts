import { describe, expect, it } from 'vitest';
import { angleToFront, flyActive, frontIndex, genieProgress, genieShape, runwayFocus, runwayState } from '../src/lib/motion';

describe('runway fly-through', () => {
  it('starts just before the first card and ends just past the last', () => {
    expect(runwayFocus(0, 2)).toBeCloseTo(-0.4);
    expect(runwayFocus(1, 2)).toBeCloseTo(1.4);
    expect(flyActive(0, 2)).toBe(0);
    expect(flyActive(1, 2)).toBe(1);
  });
  it('lifts a card to face the viewer only when the camera reaches it', () => {
    const mid = (0.4 / 1.8);
    expect(runwayState(0, mid, 2).lift).toBeCloseTo(1);
    expect(runwayState(1, mid, 2).lift).toBe(0);
  });
  it('keeps upcoming cards visible and fades passed ones', () => {
    expect(runwayState(1, 0, 2).opacity).toBeCloseTo(0.8);
    expect(runwayState(0, 1, 2).opacity).toBe(0);
  });
});

describe('cylinder carousel', () => {
  it('finds the card facing the viewer', () => {
    expect(frontIndex(0, 5)).toBe(0);
    expect(frontIndex(-72, 5)).toBe(1);
    expect(frontIndex(72, 5)).toBe(4);
    expect(frontIndex(-720, 5)).toBe(0);
  });
  it('turns the short way round', () => {
    expect(angleToFront(0, 1, 5)).toBe(-72);
    expect(angleToFront(0, 4, 5)).toBe(72);
    expect(frontIndex(angleToFront(-1000, 3, 5), 5)).toBe(3);
  });
});

describe('genie', () => {
  it('is fully open in the middle of the viewport', () => {
    expect(genieShape(0.5)).toEqual({ top: 1, bottom: 1, sy: 1, y: 0, opacity: 1 });
  });
  it('pinches the bottom edge while entering', () => {
    const s = genieShape(0);
    expect(s.bottom).toBeCloseTo(0.06);
    expect(s.top).toBeGreaterThan(s.bottom);
    expect(s.opacity).toBe(0);
  });
  it('pinches the top edge while leaving', () => {
    const s = genieShape(1);
    expect(s.top).toBeCloseTo(0.06);
    expect(s.bottom).toBeGreaterThan(s.top);
    expect(s.opacity).toBe(0);
  });
  it.each([[560, 900], [560, 390], [300, 900]])('opens and closes a %i px card on a %i px screen', (h, vh) => {
    expect(genieProgress(vh, h, vh)).toBe(0);
    expect(genieProgress(-h, h, vh)).toBe(1);
    expect(genieProgress((vh - h) / 2, h, vh)).toBe(0.5);
    expect(genieProgress(vh - 0.6 * Math.min(h, vh), h, vh)).toBe(0.5);
  });
});
