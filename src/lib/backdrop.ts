// Hero backdrop maths: agent panels being drawn at the sides, and the grain field.

export interface Rect { x: number; y: number; w: number; h: number }

/** Small seeded PRNG so layouts are repeatable in tests. */
export function mulberry32(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The two side zones left free by the centred hero content (portrait + name). */
export function sideZones(w: number, h: number, keepOut: number, margin = 24): Rect[] {
  const side = (w - keepOut) / 2 - margin * 2;
  if (side < 140) return [];
  return [
    { x: margin, y: margin, w: side, h: h - margin * 2 },
    { x: w - margin - side, y: margin, w: side, h: h - margin * 2 },
  ];
}

const overlaps = (a: Rect, b: Rect, gap: number) =>
  a.x < b.x + b.w + gap && b.x < a.x + a.w + gap && a.y < b.y + b.h + gap && b.y < a.y + a.h + gap;

/** A new panel inside a zone that does not touch the panels already shown. Null if there is no room. */
export function placePanel(zone: Rect, taken: Rect[], rand: () => number, gap = 20): Rect | null {
  for (let tries = 0; tries < 24; tries++) {
    const w = Math.min(zone.w, 140 + rand() * 120);
    const h = 70 + rand() * 90;
    if (h > zone.h) return null;
    const r = { x: zone.x + rand() * (zone.w - w), y: zone.y + rand() * (zone.h - h), w, h };
    if (!taken.some((t) => overlaps(r, t, gap))) return r;
  }
  return null;
}

/** Point on the rectangle's outline, going clockwise from the top-left corner, t in 0–1. */
export function perimeterPoint(r: Rect, t: number): [number, number] {
  const total = 2 * (r.w + r.h);
  let d = Math.min(1, Math.max(0, t)) * total;
  if (d <= r.w) return [r.x + d, r.y];
  d -= r.w;
  if (d <= r.h) return [r.x + r.w, r.y + d];
  d -= r.h;
  if (d <= r.w) return [r.x + r.w - d, r.y + r.h];
  d -= r.w;
  return [r.x, r.y + r.h - d];
}

/** Grain pushed away from the cursor: offset grows towards the cursor, zero at the radius. */
export function pushAway(px: number, py: number, mx: number, my: number, radius: number, strength: number): [number, number] {
  const dx = px - mx, dy = py - my;
  const d = Math.hypot(dx, dy);
  if (d >= radius || d < 0.001) return [0, 0];
  const k = 1 - d / radius;
  const f = k * k * strength;
  return [(dx / d) * f, (dy / d) * f];
}

/** Scroll dissolve: grains drift up and apart and fade as the hero scrolls away (progress 0–1). */
export function dissolve(progress: number, r1: number, r2: number): { dx: number; dy: number; alpha: number } {
  let t = Math.min(1, Math.max(0, progress * 1.5 - r1 * 0.5));
  t *= t;
  return { dx: (r1 - 0.5) * 220 * t, dy: -(80 + 260 * r2) * t, alpha: 1 - t };
}

/** Repeatable pseudo-random number in [0, 1) for an integer seed, so each particle keeps its own path. */
export function hash01(n: number): number {
  const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/** Points along the traced part of a panel's outline, `count` evenly spaced, for the scroll disintegration. */
export function outlinePoints(r: Rect, trace: number, count: number): [number, number][] {
  const n = Math.max(0, Math.round(count * Math.min(1, Math.max(0, trace))));
  return Array.from({ length: n }, (_, i) => perimeterPoint(r, i / Math.max(1, count)));
}
