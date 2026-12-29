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
 * Genie: where a card is on its way through the viewport, as the `t` for genieShape. Works from the card's edges, not its
 * centre, so a card taller than the screen still opens: fully open once 60% of it (or of the screen) has come in,
 * and closing only when less than 40% is left at the top.
 */
export function genieProgress(top: number, height: number, vh: number) {
  const span = Math.min(height, vh);
  const enter = clamp((vh - top) / (0.6 * span));
  const exit = clamp((top + height) / (0.4 * span));
  if (enter < 1) return 0.32 * enter;
  return exit < 1 ? 1 - 0.18 * exit : 0.5;
}

/**
 * Genie: shape of a card at progress `t` from genieProgress (0 = about to enter at the bottom, 1 = gone at the top).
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
