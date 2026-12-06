import { describe, expect, it } from 'vitest';
import { candleLoop, crossingTime } from '../src/lib/scenes';

describe('selected work scenes', () => {
  it('builds a candle loop that closes where it opened', () => {
    const c = candleLoop(20, 20, 80, 24);
    expect(c).toHaveLength(20);
    expect(c.at(-1)!.close).toBeCloseTo(c[0].open);
    for (const k of c) {
      expect(k.high).toBeLessThanOrEqual(Math.min(k.open, k.close));
      expect(k.low).toBeGreaterThanOrEqual(Math.max(k.open, k.close));
    }
  });

  it('times when a candle reaches the now line', () => {
    expect(crossingTime(300, 300, 400, 12)).toBe(0);
    expect(crossingTime(100, 300, 400, 12)).toBe(6);
    expect(crossingTime(10, 300, 400, 12)).toBeCloseTo(3.3);
  });
});
