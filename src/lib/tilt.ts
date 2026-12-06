/**
 * Tilt card: rotation (degrees) for a pointer at (x, y), given as 0–1 across the card, and where the shine sits.
 * The side under the pointer dips away from the viewer, as if pressed.
 */
export function tiltAngles(x: number, y: number, max = 10) {
  const cx = Math.min(1, Math.max(0, x)) - 0.5;
  const cy = Math.min(1, Math.max(0, y)) - 0.5;
  return { rx: -cy * 2 * max, ry: cx * 2 * max, shineX: cx * 100, shineY: cy * 100 };
}
