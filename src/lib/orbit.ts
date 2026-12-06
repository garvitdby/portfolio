/**
 * Education fly-in maths: a tilted solar system seen in perspective, a dotted globe, and the scroll stages that take
 * the camera from the whole system to Earth, turn the globe to India and dive to the university.
 */

/** 0 before a, 1 after b, smooth in between. */
export function smooth(a: number, b: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

/** Where the scroll (0–1) is in the fly-in. */
export function flyStages(p: number) {
  return {
    toEarth: smooth(0.06, 0.2, p), // camera target: Sun → Earth
    zoom: smooth(0.16, 0.5, p), // zoom from the whole system to the globe
    turn: smooth(0.48, 0.64, p), // globe turns India to the front
    dive: smooth(0.62, 0.8, p), // zoom down to the university
    pin: smooth(0.74, 0.8, p),
    card: smooth(0.78, 0.86, p),
    crumble: smooth(0.9, 1, p), // everything breaks into particles
  };
}

/** A point on the orbit plane (x, z) seen from `elev` radians above it, with perspective distance `d`. */
export function projectOrbit(x: number, z: number, elev: number, d: number): { x: number; y: number; f: number } {
  const y2 = -z * Math.sin(elev);
  const z2 = z * Math.cos(elev);
  const f = d / (d + z2);
  return { x: x * f, y: y2 * f, f };
}

/** Unit-sphere point for lat/lon (degrees), after spinning by `spin` and tilting by `tilt` (radians). z > 0 faces us. */
export function spherePoint(lat: number, lon: number, spin: number, tilt: number) {
  const la = (lat * Math.PI) / 180, lo = (lon * Math.PI) / 180 + spin;
  const x = Math.cos(la) * Math.sin(lo);
  const y = Math.sin(la);
  const z = Math.cos(la) * Math.cos(lo);
  return { x, y: y * Math.cos(tilt) - z * Math.sin(tilt), z: y * Math.sin(tilt) + z * Math.cos(tilt) };
}

/** Spin and tilt that bring lat/lon to the centre of the globe, facing the viewer. */
export function centerOn(lat: number, lon: number): { spin: number; tilt: number } {
  return { spin: (-lon * Math.PI) / 180, tilt: (lat * Math.PI) / 180 };
}

/** Angle interpolation the short way round. */
export function lerpAngle(a: number, b: number, t: number): number {
  let d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return a + d * t;
}

/** Ray-casting point-in-polygon test on [lon, lat] pairs. */
export function inPolygon(x: number, y: number, poly: readonly (readonly [number, number])[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
