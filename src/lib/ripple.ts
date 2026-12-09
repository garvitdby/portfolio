/**
 * Menu warp wave maths: a water edge that wobbles and a shockwave that races outwards.
 */

/** Radius that reaches the farthest corner of a w×h box from (x, y). */
export function maxRadius(x: number, y: number, w: number, h: number): number {
  return Math.hypot(Math.max(x, w - x), Math.max(y, h - y));
}

/** Shockwave radius: very fast at first, slowing like a wave in water, ends at `max`. */
export function shockRadius(t: number, duration: number, max: number): number {
  const k = Math.min(1, Math.max(0, t / duration));
  return (1 - Math.pow(1 - k, 3)) * max;
}

/** Wobble of a water edge at `angle` (radians) and time t, in px: a few slow lobes plus fine ripples. */
export function wobble(angle: number, t: number, amp: number): number {
  return Math.sin(angle * 3 + t * 5) * amp + Math.sin(angle * 7 - t * 8) * amp * 0.35;
}
