/** Cursor dot maths: smooth follow and the size it grows to over cards. */

/** Move `from` a fraction of the way to `to`, adjusted for frame time so speed is the same at 60 and 120 Hz. */
export function follow(from: number, to: number, dtMs: number, halfLifeMs = 45): number {
  const k = 1 - Math.pow(0.5, Math.max(0, dtMs) / halfLifeMs);
  return from + (to - from) * k;
}

/** Scale of the dot: 1 normally, `big` over a card. */
export const dotScale = (overCard: boolean, big = 3.6) => (overCard ? big : 1);

/** True once the dot is close enough to rest that the animation can stop. */
export const settled = (dx: number, dy: number, ds: number) => Math.abs(dx) < 0.1 && Math.abs(dy) < 0.1 && Math.abs(ds) < 0.002;
