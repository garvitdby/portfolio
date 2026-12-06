import { describe, expect, it } from 'vitest';
import { tiltAngles } from '../src/lib/tilt';

describe('tilt card', () => {
  it('stays flat with the pointer in the centre', () => {
    const t = tiltAngles(0.5, 0.5);
    expect(t.rx + 0).toBe(0);
    expect(t.ry + 0).toBe(0);
  });
  it('dips the corner under the pointer, up to the limit', () => {
    expect(tiltAngles(1, 0)).toEqual({ rx: 10, ry: 10, shineX: 50, shineY: -50 });
    expect(tiltAngles(-3, 9).ry).toBe(-10);
  });
});
