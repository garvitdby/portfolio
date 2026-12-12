import { describe, expect, it } from 'vitest';
import { FRONT_SCALE, SIDE_SCALE, TURN_MS, ringSlots, slotView, turnAngle } from '../src/lib/ring';

describe('outward ring', () => {
  it('uses a multiple of the certificate count and grows with the page width', () => {
    expect(ringSlots(5, 336, 1440) % 5).toBe(0);
    expect(ringSlots(5, 336, 1440)).toBeGreaterThan(ringSlots(5, 288, 390));
    expect(ringSlots(5, 288, 300)).toBeGreaterThanOrEqual(5);
  });
  it('shows the front card fully, zoomed in, and hides cards round the back', () => {
    const front = slotView(0, 0, 20);
    expect(front.opacity).toBe(1);
    expect(front.scale).toBeCloseTo(FRONT_SCALE);
    expect(slotView(10, 0, 20).opacity).toBe(0);
  });
  it('shrinks and fades cards as they curve away', () => {
    const near = slotView(1, 0, 20);
    const far = slotView(4, 0, 20);
    expect(near.scale).toBeCloseTo(SIDE_SCALE);
    expect(near.opacity).toBeGreaterThan(far.opacity);
  });
  it('zooms smoothly while the ring turns', () => {
    const half = slotView(0, 9, 20).scale;
    expect(half).toBeGreaterThan(SIDE_SCALE);
    expect(half).toBeLessThan(FRONT_SCALE);
  });
  it('turns with an ease-out and lands exactly on the target', () => {
    expect(turnAngle(0, 36, -5)).toBe(0);
    expect(turnAngle(0, 36, TURN_MS / 4)).toBeGreaterThan(18); // most of the turn happens early
    expect(turnAngle(0, 36, TURN_MS)).toBe(36);
    expect(turnAngle(0, 36, TURN_MS * 2)).toBe(36);
  });
});
