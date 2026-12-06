import { describe, expect, it } from 'vitest';
import { ringSlots, slotView } from '../src/lib/ring';

describe('full-width ring', () => {
  it('uses a multiple of the certificate count and grows with the page width', () => {
    expect(ringSlots(5, 336, 1440) % 5).toBe(0);
    expect(ringSlots(5, 336, 1440)).toBeGreaterThan(ringSlots(5, 288, 390));
    expect(ringSlots(5, 288, 300)).toBeGreaterThanOrEqual(5);
  });
  it('shows the front card fully and hides cards behind the viewer', () => {
    const front = slotView(0, 0, 20, 1070, 150, 1000);
    expect(front.deg).toBe(0);
    expect(front.z).toBeCloseTo(-150);
    expect(front.opacity).toBe(1);
    expect(slotView(10, 0, 20, 1070, 150, 1000).opacity).toBe(0);
  });
  it('fades cards out as they curve towards the camera', () => {
    const near = slotView(1, 0, 20, 1070, 150, 1000).opacity;
    const far = slotView(4, 0, 20, 1070, 150, 1000).opacity;
    expect(near).toBeGreaterThan(far);
  });
});
