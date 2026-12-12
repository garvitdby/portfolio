/**
 * Outward cylinder carousel maths. Slot i sits at angle i·step + angle around a ring of `radius`, seen from outside:
 * the front card faces the viewer at the screen plane, zoomed in, and the others shrink as they curve away behind it.
 */

export const FRONT_SCALE = 1.12;
export const SIDE_SCALE = 0.86;
export const TURN_MS = 900; // one turn of the ring (buttons, keys, clicks, snap after a drag)

/**
 * Ring size: a multiple of `n` (so copies keep the order). The radius is large next to the page width, so the ring
 * curves gently and its cards run from the left edge of the screen to the right (the edges sit about 40° round).
 */
export function ringSlots(n: number, slotWidth: number, viewport: number): number {
  const radius = viewport * 0.75;
  const k = Math.max(1, Math.round((2 * Math.PI * radius) / slotWidth / n));
  return n * k;
}

/** How a slot looks: its opacity and scale, from its angle to the front. */
export function slotView(i: number, angle: number, count: number) {
  const deg = ((((i * 360) / count + angle) % 360) + 540) % 360 - 180;
  const cos = Math.cos((deg * Math.PI) / 180);
  const vis = Math.max(0, Math.min(1, (cos - 0.42) / 0.5)); // full near the front, faint past the screen edges
  // Zoom follows the turn smoothly: full at the front, side size one slot away, so drift and drag stay fluid.
  const t = Math.max(0, 1 - Math.abs(deg) / (360 / count));
  const scale = SIDE_SCALE + (FRONT_SCALE - SIDE_SCALE) * t * t * (3 - 2 * t);
  return { opacity: vis * (0.75 + 0.25 * t), scale }; // side cards stay readable, a little quieter than the front
}

/** Ring angle `elapsed` ms into a turn from `from` to `to`, with a strong ease-out. Reaches `to` at TURN_MS. */
export function turnAngle(from: number, to: number, elapsed: number): number {
  const p = Math.max(0, Math.min(1, elapsed / TURN_MS));
  return from + (to - from) * (1 - (1 - p) ** 4);
}
