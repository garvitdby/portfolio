const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

/** Runway lead-in and lead-out, in card slots: the first card starts a little way off, the last one passes by. */
export const RUNWAY_PAD = 0.4;

/** Runway: how far along the sheet the camera is, in card slots, for scroll progress `p` (0–1). */
export function runwayFocus(p: number, n: number): number {
  return clamp(p) * (Math.max(1, n - 1) + RUNWAY_PAD * 2) - RUNWAY_PAD;
}

/**
 * Runway (3D fly-through): card `i` lies on a long sheet tilted away from the viewer.
 * d = slots ahead of the camera. Near d = 0 the card lifts up to face the viewer (lift 1), upcoming cards wait
 * flat further down the sheet, and passed cards slide out at the bottom and fade.
 */
export function runwayState(i: number, p: number, n: number) {
  const d = i - runwayFocus(p, n);
  const lift = clamp(1 - Math.abs(d) * 1.8);
  const opacity = d >= 0 ? clamp(1 - (d - 1) * 0.5) : clamp(1 + d * 1.6);
  return { d, lift, opacity };
}

/** Index of the card nearest the camera at progress `p`. */
export function flyActive(p: number, n: number): number {
  return Math.round(clamp(runwayFocus(p, n), 0, Math.max(0, n - 1)));
}

/** Carousel: index facing the viewer for a ring rotated by `angle` degrees (ring turns by -index·step). */
export function frontIndex(angle: number, n: number): number {
  const step = 360 / n;
  return ((Math.round(-angle / step) % n) + n) % n;
}

/** Carousel: ring angle that brings `index` to the front by the shortest turn from `current`. */
export function angleToFront(current: number, index: number, n: number): number {
  const step = 360 / n;
  const delta = ((((-index * step - current) % 360) + 540) % 360) - 180;
  return current + delta;
}

/**
 * Genie: shape of a list entry at viewport position `t` (0 = its centre at the bottom edge, 1 = at the top edge).
 * Entering from below, the bottom edge is pinched to a point and opens up, like a window poured out of the dock.
 * Leaving at the top, the top edge pinches closed. `top`/`bottom` are edge widths (0–1), `sy` vertical scale.
 */
export function genieShape(t: number) {
  const ease = (x: number) => 1 - (1 - clamp(x)) ** 3;
  const lerp = (a: number, b: number, x: number) => a + (b - a) * x;
  const enter = ease(t / 0.32);
  const exit = ease((1 - t) / 0.18);
  return {
    top: Math.min(lerp(0.55, 1, enter), lerp(0.06, 1, exit)),
    bottom: Math.min(lerp(0.06, 1, enter), lerp(0.55, 1, exit)),
    sy: Math.min(lerp(0.55, 1, enter), lerp(0.7, 1, exit)),
    y: lerp(70, 0, enter) + lerp(-40, 0, exit),
    opacity: Math.min(enter, exit),
  };
}
