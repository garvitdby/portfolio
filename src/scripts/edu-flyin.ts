import { dissolve, hash01 } from '../lib/backdrop';
import { landDots } from '../lib/earth-land';
import { centerOn, flyStages, lerpAngle, projectOrbit, smooth, spherePoint } from '../lib/orbit';

// The NorthCap University, Sector 23-A, Gurugram (approximate).
const UNI = { lat: 28.503, lon: 77.05 };
const ELEV = 0.42; // radians the orbit plane is seen from above
const DEPTH = 900; // perspective distance (orbit units)
const PLANETS = [
  { r: 46, size: 2.2, color: '#a39d95', speed: 0.9 },
  { r: 70, size: 3.4, color: '#d9b27c', speed: 0.6 },
  { r: 96, size: 3.6, color: '#4d8dff', speed: 0.42, earth: true },
  { r: 124, size: 2.8, color: '#c9603c', speed: 0.32 },
  { r: 178, size: 8, color: '#d8a070', speed: 0.16 },
  { r: 228, size: 7, color: '#e3c98a', speed: 0.12, ring: true },
  { r: 270, size: 4.6, color: '#8fd3e0', speed: 0.08 },
  { r: 306, size: 4.4, color: '#5c7cfa', speed: 0.06 },
] as const;

/**
 * Education fly-in: scrolling through the pinned section flies from the whole solar system to Earth, turns the
 * dotted globe to India, dives to the university with a pin, shows the card, then breaks into particles.
 * `live` (mouse/trackpad, motion allowed) pins and plays it with scroll. Otherwise one still frame of the pin is drawn.
 */
export function initEduFlyin(section: HTMLElement, live: boolean) {
  const canvas = section.querySelector<HTMLCanvasElement>('[data-orbit]');
  const card = section.querySelector<HTMLElement>('[data-edu-card]');
  const ctx = canvas?.getContext('2d');
  if (!canvas || !card || !ctx) return;
  const css = getComputedStyle(document.documentElement);
  const ink = css.getPropertyValue('--ink').trim() || '#f4f4f5';
  const muted = css.getPropertyValue('--muted').trim() || '#8b93a3';
  const orange = css.getPropertyValue('--accent-fill').trim() || '#ff6a2b';
  const mono = css.getPropertyValue('--font-mono').trim() || 'monospace';
  const label = [canvas.dataset.school || '', canvas.dataset.place || ''];

  // The dot grids take a moment to build, so they are made only when the section comes near the screen.
  let world: [number, number][] = [], india: [number, number][] = [];
  const ocean: [number, number][] = [];
  let built = false;
  const build = () => {
    if (built) return;
    built = true;
    world = landDots(2.4);
    india = landDots(0.45, BOX);
    for (let lat = -78; lat <= 78; lat += 9) for (let lon = -180; lon < 180; lon += 9 / Math.max(0.3, Math.cos((lat * Math.PI) / 180))) ocean.push([lon, lat]);
  };
  const BOX: [number, number, number, number] = [58, 4, 106, 46];
  // 0 at the edge of the fine area, 1 once 6° inside it, so the fine and coarse dots blend without a seam.
  const inner = (lon: number, lat: number) => Math.max(0, Math.min(1, Math.min(lon - BOX[0], BOX[2] - lon, lat - BOX[1], BOX[3] - lat) / 6));
  const stars = Array.from({ length: 260 }, (_, i) => [hash01(i * 3 + 1), hash01(i * 3 + 2), hash01(i * 3 + 3)]);
  const target = centerOn(UNI.lat, UNI.lon);

  let w = 0, h = 0, raf = 0, visible = false;
  const t0 = performance.now();

  function resize() {
    const dpr = Math.min(1.5, devicePixelRatio || 1);
    const r = canvas!.getBoundingClientRect();
    w = r.width; h = r.height;
    canvas!.width = Math.round(w * dpr); canvas!.height = Math.round(h * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!live && built) draw(0.84, 0);
  }

  const progress = () => {
    const r = section.getBoundingClientRect();
    return Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
  };

  function dot(x: number, y: number, s: number, i: number, crumble: number, alpha: number) {
    if (crumble > 0) {
      const d = dissolve(crumble, hash01(i), hash01(i + 7777));
      x += d.dx * 1.4; y += d.dy * 1.4; alpha *= d.alpha;
    }
    if (alpha <= 0.02 || x < -4 || y < -4 || x > w + 4 || y > h + 4) return;
    ctx!.globalAlpha = Math.min(1, alpha);
    ctx!.fillRect(x - s / 2, y - s / 2, s, s);
  }

  function draw(p: number, time: number) {
    const st = flyStages(p);
    const cx = w / 2, cy = live ? h * 0.4 : h * 0.5;
    const R0 = Math.min(w, h) * 0.3; // globe radius when the zoom ends
    const R1 = Math.min(w, h) * 2.4; // globe radius at the university
    ctx!.clearRect(0, 0, w, h);

    // Solar system, seen from above at an angle, the camera moving from the Sun to Earth.
    const fit = Math.min((w * 0.46) / 306, (h * 0.42) / (306 * Math.sin(ELEV)));
    const pos = PLANETS.map((pl, i) => {
      const a = time * pl.speed * 0.25 + i * 1.7;
      return projectOrbit(Math.cos(a) * pl.r, Math.sin(a) * pl.r, ELEV, DEPTH);
    });
    const earthIdx = PLANETS.findIndex((pl) => 'earth' in pl);
    const earth = pos[earthIdx];
    const tx = earth.x * st.toEarth, ty = earth.y * st.toEarth;
    const discAtZoom1 = PLANETS[earthIdx].size * earth.f * fit;
    const zoom = Math.exp(Math.log(R0 / discAtZoom1) * st.zoom);
    const S = fit * zoom;
    const toScreen = (x: number, y: number) => [cx + (x - tx) * S, cy + (y - ty) * S] as const;
    const sys = 1 - smooth(0.3, 0.5, p); // the system fades as Earth fills the view
    let i = 0;

    // Stars stream outwards as the camera flies in.
    ctx!.fillStyle = ink;
    const stream = 1 + Math.log(zoom) * 0.22;
    for (const [sx, sy, sb] of stars) {
      const x = cx + (sx - 0.5) * w * stream, y = cy + (sy - 0.5) * h * stream;
      dot(x, y, sb > 0.9 ? 1.8 : 1.1, i++, st.crumble, (0.15 + sb * 0.4) * (1 - st.dive * 0.6));
    }

    if (sys > 0) {
      // Orbits as grain.
      ctx!.fillStyle = muted;
      PLANETS.forEach((pl) => {
        const n = Math.round(pl.r * 0.9);
        for (let k = 0; k < n; k++) {
          const a = (k / n) * Math.PI * 2;
          const q = projectOrbit(Math.cos(a) * pl.r, Math.sin(a) * pl.r, ELEV, DEPTH);
          const [x, y] = toScreen(q.x, q.y);
          dot(x, y, 1.2, i++, st.crumble, 0.45 * sys);
        }
      });
      // Sun.
      const [sx, sy] = toScreen(0, 0);
      const sr = 14 * fit * zoom;
      if (sx > -sr && sx < w + sr && sy > -sr && sy < h + sr) {
        const g = ctx!.createRadialGradient(sx, sy, 0, sx, sy, sr * 2.6);
        g.addColorStop(0, '#fff3e0'); g.addColorStop(0.25, orange); g.addColorStop(1, 'rgba(255,106,43,0)');
        ctx!.globalAlpha = sys * (1 - st.crumble);
        ctx!.fillStyle = g;
        ctx!.beginPath(); ctx!.arc(sx, sy, sr * 2.6, 0, Math.PI * 2); ctx!.fill();
      }
      // Planets (Earth is drawn as the globe once it is big enough).
      PLANETS.forEach((pl, k) => {
        const [x, y] = toScreen(pos[k].x, pos[k].y);
        const r = pl.size * pos[k].f * S;
        if ('earth' in pl && r > 22) return;
        if (x < -r * 3 || x > w + r * 3 || y < -r * 3 || y > h + r * 3) return;
        ctx!.globalAlpha = ('earth' in pl ? 1 : sys) * (1 - st.crumble);
        ctx!.fillStyle = pl.color;
        ctx!.beginPath(); ctx!.arc(x, y, Math.max(1.5, r), 0, Math.PI * 2); ctx!.fill();
        if ('ring' in pl) {
          ctx!.strokeStyle = pl.color; ctx!.lineWidth = Math.max(1, r * 0.25);
          ctx!.beginPath(); ctx!.ellipse(x, y, r * 2, r * 0.6, -0.3, 0, Math.PI * 2); ctx!.stroke();
        }
        if ('earth' in pl && st.toEarth > 0.5 && sys > 0.5) {
          ctx!.globalAlpha = sys * smooth(0.5, 1, st.toEarth);
          ctx!.font = `500 10px ${mono}`;
          ctx!.fillStyle = ink;
          ctx!.fillText('EARTH', x + r + 6, y + 3);
        }
      });
    }

    // Dotted globe: grows from Earth's disc, turns India to the front, then dives to the university.
    const discNow = PLANETS[earthIdx].size * earth.f * S;
    const R = discNow * Math.exp(Math.log(R1 / R0) * st.dive);
    const globe = smooth(14, 30, discNow);
    if (globe > 0) {
      const [gx, gy] = live ? toScreen(earth.x, earth.y) : [cx, cy];
      const spin = lerpAngle(time * 0.18, target.spin, st.turn);
      const tilt = 0.4 + (target.tilt - 0.4) * st.turn;
      const size = Math.max(1, Math.min(2.6, R / 160));
      // Atmosphere and sphere edge.
      if (R < Math.max(w, h) * 1.5) {
        ctx!.globalAlpha = 0.5 * globe * (1 - st.crumble);
        ctx!.strokeStyle = '#4d8dff';
        ctx!.lineWidth = 1;
        ctx!.beginPath(); ctx!.arc(gx, gy, R, 0, Math.PI * 2); ctx!.stroke();
      }
      ctx!.fillStyle = muted;
      for (const [lon, lat] of ocean) {
        const q = spherePoint(lat, lon, spin, tilt);
        if (q.z > 0) dot(gx + q.x * R, gy - q.y * R, size * 0.8, i, st.crumble, 0.22 * globe * q.z);
        i++;
      }
      ctx!.fillStyle = ink;
      // Coarse world dots, minus India's area once the fine grid has taken over there (no hard edge).
      const fine = st.dive > 0.15;
      for (const [lon, lat] of world) {
        const keep = fine ? 1 - inner(lon, lat) : 1;
        if (keep <= 0) { i++; continue; }
        const q = spherePoint(lat, lon, spin, tilt);
        if (q.z > 0) dot(gx + q.x * R, gy - q.y * R, size, i, st.crumble, (0.25 + 0.75 * q.z) * 0.85 * globe * keep);
        i++;
      }
      if (st.dive > 0) {
        // The fine India grid fades in as the dive starts, then replaces the coarse dots there.
        const k = Math.min(1, st.dive / 0.15);
        for (const [lon, lat] of india) {
          const q = spherePoint(lat, lon, spin, tilt);
          if (q.z > 0) dot(gx + q.x * R, gy - q.y * R, size, i, st.crumble, (0.25 + 0.75 * q.z) * 0.85 * globe * k * inner(lon, lat));
          i++;
        }
      }

      // Pin on the university, with pulse rings and its name.
      if (st.pin > 0) {
        const q = spherePoint(UNI.lat, UNI.lon, spin, tilt);
        const px = gx + q.x * R, py = gy - q.y * R;
        const a = st.pin * (1 - st.crumble);
        const drop = (1 - st.pin) * -40;
        for (let k = 0; k < 3; k++) {
          const ph = ((time * 0.6 + k / 3) % 1);
          ctx!.globalAlpha = a * (1 - ph) * 0.7;
          ctx!.strokeStyle = orange;
          ctx!.lineWidth = 1.5;
          ctx!.beginPath(); ctx!.arc(px, py, 6 + ph * 46, 0, Math.PI * 2); ctx!.stroke();
        }
        ctx!.globalAlpha = a;
        ctx!.fillStyle = orange;
        ctx!.beginPath(); ctx!.arc(px, py + drop, 6, 0, Math.PI * 2); ctx!.fill();
        ctx!.fillStyle = '#ffffff';
        ctx!.beginPath(); ctx!.arc(px, py + drop, 2.2, 0, Math.PI * 2); ctx!.fill();
        ctx!.globalAlpha = a * st.pin;
        ctx!.font = `600 11px ${mono}`;
        // The label sits right of the pin, or left of it when it would run off the edge (narrow phones).
        const flip = px + 16 + ctx!.measureText(label[0].toUpperCase()).width > w - 8;
        const lx = flip ? px - 16 : px + 16;
        ctx!.textAlign = flip ? 'right' : 'left';
        ctx!.fillStyle = ink;
        ctx!.fillText(label[0].toUpperCase(), lx, py - 6);
        ctx!.font = `400 10px ${mono}`;
        ctx!.fillStyle = muted;
        ctx!.fillText(label[1].toUpperCase(), lx, py + 9);
        ctx!.textAlign = 'left';
      }
    }
    ctx!.globalAlpha = 1;
  }

  function frame(now: number) {
    raf = 0;
    const p = progress();
    draw(p, (now - t0) / 1000);
    const st = flyStages(p);
    const out = smooth(0.93, 1, p);
    card!.style.opacity = (st.card * (1 - out)).toFixed(3);
    card!.style.transform = `translate(-50%, ${((1 - st.card) * 30 - out * 40).toFixed(1)}px)`;
    card!.style.visibility = st.card * (1 - out) > 0.01 ? 'visible' : 'hidden';
    if (visible && !document.hidden) raf = requestAnimationFrame(frame);
  }
  const wake = () => { if (live && visible && !raf && !document.hidden) raf = requestAnimationFrame(frame); };

  // Build the dots once the section is within a screen of the viewport. A still frame needs only one draw.
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !built) { build(); if (!live) draw(0.84, 0); }
  }, { rootMargin: '100% 0px' }).observe(section);
  if (live) {
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) build(); wake(); }).observe(section);
    document.addEventListener('visibilitychange', wake);
  }
  let timer = 0;
  new ResizeObserver(() => { clearTimeout(timer); timer = window.setTimeout(resize, 120); }).observe(canvas);
  resize();
}
