/**
 * Resume reveal maths. Before the click: grain ripples spread in circles from a point near the top, where "Click Here"
 * sits. On click, water: a bubble swells and wobbles at the click (holding air), bursts into droplets, and a shockwave
 * races outwards, uncovering the page behind it.
 */

/** Radius that reaches the farthest corner of a w×h box from (x, y). */
export function maxRadius(x: number, y: number, w: number, h: number): number {
  return Math.hypot(Math.max(x, w - x), Math.max(y, h - y));
}

/** Radii of the idle ripples at time t: rings `spacing` apart travelling outwards at `speed` px/s, up to `max`. */
export function ringRadii(t: number, speed: number, spacing: number, max: number): number[] {
  const first = (t * speed) % spacing;
  const out: number[] = [];
  for (let r = first; r < max; r += spacing) out.push(r);
  return out;
}

/** Ring opacity: rises from the source, then fades out towards `max` (0–1). */
export function ringFade(r: number, max: number): number {
  if (r <= 0 || r >= max) return 0;
  const k = r / max;
  return Math.min(1, k * 6) * (1 - k) * (1 - k);
}

/** Bubble size while it holds air: swells with a small overshoot, 0 at t = 0, about 1 at t = hold. */
export function swell(t: number, hold: number): number {
  const k = Math.min(1, Math.max(0, t / hold));
  return 1 - Math.cos(k * Math.PI * 0.5) * (1 - k) - (1 - k) * k * 0.6 + Math.sin(k * Math.PI) * 0.12;
}

/** Shockwave radius after the burst: very fast at first, slowing like a wave in water, ends at `max`. */
export function shockRadius(t: number, duration: number, max: number): number {
  const k = Math.min(1, Math.max(0, t / duration));
  return (1 - Math.pow(1 - k, 3)) * max;
}

/** Wobble of a water edge at `angle` (radians) and time t, in px: a few slow lobes plus fine ripples. */
export function wobble(angle: number, t: number, amp: number): number {
  return Math.sin(angle * 3 + t * 5) * amp + Math.sin(angle * 7 - t * 8) * amp * 0.35;
}

/** Vertical wave offset (px) for a grain at x, at time t: two travelling sines so the text ripples like water. */
export function waveOffset(x: number, t: number, amp = 10): number {
  return Math.sin(x * 0.012 + t * 1.6) * amp + Math.sin(x * 0.031 - t * 2.3) * amp * 0.35;
}
