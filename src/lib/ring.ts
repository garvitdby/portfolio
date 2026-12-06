/**
 * Inside-the-cylinder carousel maths. Slot i sits at angle -(i·step + angle) around a ring of `radius`, whose centre
 * is placed `radius - depth` in front of the screen, so the front card is `depth` behind it and the side cards curve
 * past the viewer towards the page edges.
 */

/** Ring size: a multiple of `n` (so copies keep the order) wide enough that the ring spans the `viewport` width. */
export function ringSlots(n: number, slotWidth: number, viewport: number): number {
  const radius = viewport / 1.25; // the edges of the page sit roughly 50° round the ring
  const k = Math.max(1, Math.round((2 * Math.PI * radius) / slotWidth / n));
  return n * k;
}

/** How a slot looks: its angle from the front (degrees), depth towards the viewer (px) and opacity. */
export function slotView(i: number, angle: number, count: number, radius: number, depth: number, perspective: number) {
  const deg = ((((i * 360) / count + angle) % 360) + 540) % 360 - 180;
  const cos = Math.cos((deg * Math.PI) / 180);
  const z = radius - depth - radius * cos; // + is towards the viewer
  // Fade out well before a card would reach the camera, and hide anything behind the viewer.
  const limit = perspective * 0.55;
  const opacity = cos <= 0 ? 0 : Math.max(0, Math.min(1, (limit - z) / (limit * 0.35)));
  return { deg, z, opacity };
}
