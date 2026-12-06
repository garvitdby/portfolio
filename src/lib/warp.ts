/**
 * Menu warp maths. On open, a grain ribbon of flowing lines (blue to orange, like a flame) rushes in from the right as
 * a shockwave, ripples and twists in 3D, and keeps flowing while the menu is open, its far end breaking into specks.
 * Above it, a grain satellite turns in 3D and sends out ripples.
 */

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

/** Shockwave strength: full at the start, fading slowly (ease-out) to 0 at `duration`. */
export function shockFade(t: number, duration: number): number {
  const k = clamp(t / duration);
  return Math.pow(1 - k, 1.6);
}

/** A breaking speck at age `age` of `life` seconds: fades and shrinks to nothing (alpha and size factor, 0–1). */
export function speck(age: number, life: number) {
  const k = clamp(age / life);
  return { alpha: (1 - k) * (1 - k), size: 1 - k * 0.8 };
}

/** How far along the ribbon (0 = right edge, 1 = far end) the shock front has reached at time t: fast, then slowing. */
export function ribbonFront(t: number, duration: number): number {
  const k = clamp(t / duration);
  return (1 - Math.pow(1 - k, 3)) * 1.1;
}

/**
 * A point on the ribbon in 3D, in a w×h screen. `u` runs along the ribbon from the right edge (0) to its far end (1),
 * `v` across it from one edge line (0) to the other (1). The ribbon snakes, twists (so its lines pinch together where
 * it turns edge-on) and carries fine ripples that travel along it.
 */
export function ribbonPoint(u: number, v: number, t: number, w: number, h: number) {
  const twist = u * Math.PI * 2.4 + t * 0.35 + Math.sin(t * 0.3);
  const width = h * 0.24 * (0.55 + 0.45 * Math.sin(u * Math.PI));
  const off = (v - 0.5) * width;
  const ripple = Math.sin(u * 18 - t * 2.6 + v * 3) * h * 0.012;
  return {
    x: w * (1.04 - 0.8 * u) + Math.sin(twist) * off * 0.25,
    y: h * (0.5 + 0.16 * Math.sin(u * Math.PI * 2.2 + t * 0.5)) + Math.cos(twist) * off + ripple,
    z: Math.sin(twist) * off * 1.4 + Math.sin(u * 5 + t) * 40,
  };
}

const FLAME: [number, number, number][] = [
  [47, 107, 255], // blue
  [120, 180, 255], // pale blue
  [255, 226, 190], // white-hot
  [255, 150, 70], // amber
  [255, 106, 43], // orange
];

/** Flame colour for k (0 = blue edge, 0.5 = white-hot middle, 1 = orange edge), as [r, g, b]. */
export function flameColor(k: number): [number, number, number] {
  const x = clamp(k) * (FLAME.length - 1);
  const i = Math.min(FLAME.length - 2, Math.floor(x));
  const f = x - i;
  const a = FLAME[i], b = FLAME[i + 1];
  return [0, 1, 2].map((j) => Math.round(a[j] + (b[j] - a[j]) * f)) as [number, number, number];
}

export interface SatPoint { x: number; y: number; z: number; part: 'body' | 'panel' | 'strut' | 'dish' }

/**
 * A satellite as a cloud of grain points, centred on (0, 0, 0), in model units (about 300 wide): a box body, two
 * solar panels drawn as their cell grid, struts to the panels, a dish on the front and an antenna. `rand` is the
 * random source, so tests can pass a fixed one.
 */
export function satellitePoints(rand: () => number = Math.random): SatPoint[] {
  const pts: SatPoint[] = [];
  const add = (x: number, y: number, z: number, part: SatPoint['part']) => pts.push({ x, y, z, part });
  // Body: points on the faces of a 56×40×40 box.
  for (let i = 0; i < 520; i++) {
    const face = Math.floor(rand() * 6), a = rand() * 2 - 1, b = rand() * 2 - 1, s = face % 2 ? 1 : -1;
    if (face < 2) add(s * 28, a * 20, b * 20, 'body');
    else if (face < 4) add(a * 28, s * 20, b * 20, 'body');
    else add(a * 28, b * 20, s * 20, 'body');
  }
  // Solar panels: a 110×44 grid of cells on each side, from x = 48 to 158.
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 5; i++) for (let k = 0; k < 60; k++) add(side * (48 + i * 22), 0, -22 + (k / 59) * 44, 'panel');
    for (let j = 0; j <= 2; j++) for (let k = 0; k < 110; k++) add(side * (48 + (k / 109) * 110), 0, -22 + j * 22, 'panel');
    for (let k = 0; k < 20; k++) add(side * (28 + k), 0, 0, 'strut');
  }
  // Dish on the front (z > 0): a shallow bowl of radius 30 drawn as rings, and an antenna at its centre.
  for (let r = 1; r <= 5; r++) for (let k = 0; k < r * 14; k++) {
    const a = (k / (r * 14)) * Math.PI * 2, rr = r * 6;
    add(Math.cos(a) * rr, Math.sin(a) * rr, 26 + (rr * rr) / 70, 'dish');
  }
  for (let k = 0; k < 24; k++) add(0, 0, 20 + k * 1.6, 'dish');
  return pts;
}

/** Turn point p by `yaw` around the vertical axis, then by `pitch` around the horizontal one. */
export function rotate3(p: { x: number; y: number; z: number }, yaw: number, pitch: number) {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
  const x = p.x * cy + p.z * sy, z1 = -p.x * sy + p.z * cy;
  return { x, y: p.y * cp - z1 * sp, z: p.y * sp + z1 * cp };
}

/** Ripple through the satellite: a small push (model units) at distance d from its centre, travelling outwards. */
export function satRipple(d: number, t: number, amp = 3): number {
  return Math.sin(d * 0.09 - t * 4) * amp * Math.exp(-d / 220);
}
