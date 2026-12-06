// Pure helpers for the Selected work scenes. Pictures only: no prices, scores or times.
import { mulberry32 } from './backdrop';

export interface Candle { x: number; open: number; close: number; high: number; low: number }

/** A loop of candles (SVG y, so smaller is higher) whose last close is the first open, so the tape repeats
 *  without a jump. A slow wave plus noise keeps it looking like a live market. */
export function candleLoop(count: number, spacing: number, mid: number, swing: number, seed = 11): Candle[] {
  const rand = mulberry32(seed);
  const level = Array.from({ length: count }, (_, i) => mid + swing * Math.sin((2 * Math.PI * i) / count) + (rand() - 0.5) * swing * 0.7);
  return level.map((open, i) => {
    const close = level[(i + 1) % count];
    const high = Math.min(open, close) - rand() * swing * 0.25;
    const low = Math.max(open, close) + rand() * swing * 0.25;
    return { x: spacing / 2 + i * spacing, open, close, high, low };
  });
}

/** Seconds into a loop of `duration` when a candle at pattern x reaches the `now` line, for a tape of width `loop`
 *  drawn twice and moving left by one loop width per duration. */
export function crossingTime(x: number, nowX: number, loop: number, duration: number): number {
  const d = (((x + loop - nowX) % loop) + loop) % loop;
  return (d / loop) * duration;
}
