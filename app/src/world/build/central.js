// Michigan Central: Roosevelt Park and the streets in front of the station as they were at the drift events of 2013 to 2015, drawn from the shapes in T.circuit.core (tools/central/), with every curb where the laser scan has it.
// The station itself is in station.js. What follows photos and what is our own choice: docs/michigan-central.md. Called by circuit.js, which draws the land, streets and buildings around it.
import { pairs } from '../../physics/circuit.js';
import { edgeAt } from '../../physics/survey.js';
import { elevAt } from '../../physics/terrain.js';
import { clamp, mulberry } from '../../physics/util.js';
import { capBeg, capEnd } from './capture.js';
import { SMALL } from './chunks.js';
import { buildEvent } from './event.js';
import { buildStation } from './station.js';
import { drawToday } from './today.js';
import { hash, patches } from './woods.js';

const M = 10.17, CELL = 64, ASPHALT = 12, CONCRETE = 7, PAINT = 8, METAL = 10, GRASS = 16, SOIL = 11;
const LIFT = 0.45; // the drawn ground lies a little above the one of the tyres, as everywhere: render/contact.js lifts the wheels onto it
const YELLOW = [0.74, 0.58, 0.17], WHITE = [0.83, 0.83, 0.8], TAR = [0.15, 0.15, 0.155], STEEL = [0.46, 0.47, 0.48], ORANGE = [0.93, 0.36, 0.06];
const bytes = (text, Type) => { const s = atob(text), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return new Type(u.buffer); };
const tint = (c, k) => c.map(v => v * k), mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

/** The rectangle that is drawn here and not by circuit.js: [x0, z0, x1, z1]. */
export const coreOf = T => { const c = T.circuit.core; return c && [c.x, c.z, c.x + c.w, c.z + c.h]; };

/** The corners and triangles from the file, and how high the ground is as it is drawn: C.y(x, z, only): NaN where none of the parts in `only` lies. */
export function unpack({ core }) {
  const v = bytes(core.v, Uint16Array), n = bytes(core.n, Int8Array), count = v.length / 3, at = [], normal = [], parts = {}, cells = new Map();
  for (let i = 0; i < count; i++) { at.push([core.x + v[i * 3] * core.step, v[i * 3 + 2] * core.up + LIFT, core.z + v[i * 3 + 1] * core.step]); const a = n[i * 2] / 127, b = n[i * 2 + 1] / 127; normal.push([a, Math.sqrt(Math.max(0.04, 1 - a * a - b * b)), b]); }
  for (const [name, d] of Object.entries(core.parts)) {
    const t = parts[name] = bytes(d, Uint16Array);
    for (let i = 0; i < t.length; i += 3) { // a triangle lies in one square
      const [a, b, c] = [at[t[i]], at[t[i + 1]], at[t[i + 2]]], k = `${Math.floor((a[0] + b[0] + c[0]) / 3 / CELL)},${Math.floor((a[2] + b[2] + c[2]) / 3 / CELL)}`;
      if (!cells.has(k)) cells.set(k, []);
      cells.get(k).push([name, a, b, c]);
    }
  }
  const y = (x, z, only) => {
    for (const [name, a, b, c] of cells.get(`${Math.floor(x / CELL)},${Math.floor(z / CELL)}`) || []) {
      if (only && !only.includes(name)) continue;
      const d = (b[0] - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (b[2] - a[2]), u = ((x - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (z - a[2])) / d, w = ((b[0] - a[0]) * (z - a[2]) - (x - a[0]) * (b[2] - a[2])) / d;
      if (u > -0.004 && w > -0.004 && u + w < 1.004) return a[1] + (b[1] - a[1]) * u + (c[1] - a[1]) * w;
    }
    return NaN;
  };
  return { at, normal, parts, y };
}

function drawGround(X, C) {
  const { T, main, E } = X, { core } = T.circuit, dry = [0.53, 0.5, 0.31], old = [0.57, 0.565, 0.55], tar = [0.43, 0.43, 0.435];
  const colour = {
    asphalt: (x, z) => [mix(old, tar, clamp(patches(x / 420, z / 420, 21) * 1.7 - 0.5, 0, 1) * 0.55).map(v => v * (0.94 + 0.12 * patches(x / 60, z / 60, 22))), ASPHALT],
    slab: (x, z) => [tint(core.today ? [0.7, 0.685, 0.645] : [0.63, 0.615, 0.575], 0.88 + 0.2 * patches(x / 70, z / 70, 23)), core.today ? PAINT : CONCRETE], // the new walks have joints of their own, see today.js
    grass: (x, z) => [mix(E.runoff, dry, clamp(patches(x / 230, z / 230, 24) * 2 - 0.75, 0, 1) * 0.75).map(v => v * (0.9 + 0.16 * patches(x / 40, z / 40, 25))), GRASS],
    bed: (x, z) => [tint([0.36, 0.295, 0.2], 0.9 + 0.2 * patches(x / 30, z / 30, 26)), SOIL],
    strip: () => [[0.2, 0.15, 0.115], SOIL], curb: (x, z) => [tint([0.61, 0.6, 0.565], 0.86 + 0.22 * patches(x / 50, z / 50, 27)), CONCRETE],
    dirt: (x, z) => [tint([0.44, 0.4, 0.34], 0.9 + 0.2 * patches(x / 60, z / 60, 28)), SOIL],
  };
  const x1 = core.x + core.w, z1 = core.z + core.h, rim = (a, b) => (a[0] === b[0] && (a[0] === core.x || a[0] === x1)) || (a[2] === b[2] && (a[2] === core.z || a[2] === z1));
  for (const [name, t] of Object.entries(C.parts)) {
    const known = new Map(), look = i => { let c = known.get(i); if (!c) known.set(i, c = colour[name](C.at[i][0], C.at[i][2])); return c; };
    for (let i = 0; i < t.length; i += 3) {
      const l = [t[i], t[i + 1], t[i + 2]];
      for (const k of l) main.v(C.at[k], C.normal[k], ...look(k));
      l.forEach((k, q) => { // at the edge of the rectangle a skirt closes the crack to the larger squares around it
        const a = C.at[k], b = C.at[l[(q + 1) % 3]]; if (!rim(a, b)) return;
        const [c, m] = look(k); main.quad(a, b, [b[0], b[1] - 16, b[2]], [a[0], a[1] - 16, a[2]], c, m, [0, 1, 0]);
        const ya = elevAt(T, a[0], a[2]), yb = elevAt(T, b[0], b[2]); if (Math.max(ya - a[1], yb - b[1]) > 0.5) main.quad(a, b, [b[0], Math.max(b[1], yb), b[2]], [a[0], Math.max(a[1], ya), a[2]], ...colour.grass(a[0], a[2]), [0, 1, 0]); // and upward where the larger squares lie on the railway bank
      });
    }
  }
  // the faces of the curbs, their joints every 3 m
  for (const l of core.curbs) for (let i = 4; i < l.length; i += 4) {
    const [ax, az, a0, a1, bx, bz, b0, b1] = l.slice(i - 4, i + 4), s = Math.hypot(bx - ax, bz - az); if (s < 0.05) continue;
    let n = [(bz - az) / s, 0, -(bx - ax) / s]; const m = [(ax + bx) / 2, (az + bz) / 2]; if (edgeAt(T, m[0] + n[0] * 5, m[1] + n[2] * 5) > edgeAt(T, m[0] - n[0] * 5, m[1] - n[2] * 5)) n = n.map(v => -v);
    main.quad([ax, a0 - 1, az], [bx, b0 - 1, bz], [bx, b1 + LIFT, bz], [ax, a1 + LIFT, az], [0.53, 0.52, 0.49], CONCRETE, n);
  }
}

/** Retaining walls: along the railway bank west of Vernor and around the raised ground of the station. */
function drawWalls(X, C) {
  const { T, main, rec } = X, rnd = mulberry(611), spray = [[0.2, 0.24, 0.5], [0.55, 0.12, 0.14], [0.85, 0.85, 0.82], [0.1, 0.1, 0.11], [0.2, 0.45, 0.42], [0.72, 0.55, 0.15]];
  for (const l of T.circuit.core.walls) for (let i = 4; i < l.length; i += 4) {
    const [ax, az, a0, a1, bx, bz, b0, b1] = l.slice(i - 4, i + 4), s = Math.hypot(bx - ax, bz - az); if (s < 0.5) continue;
    let n = [(bz - az) / s, 0, -(bx - ax) / s]; const m = [(ax + bx) / 2, (az + bz) / 2]; if (elevAt(T, m[0] + n[0] * 20, m[1] + n[2] * 20) > elevAt(T, m[0] - n[0] * 20, m[1] - n[2] * 20)) n = n.map(v => -v);
    const c = tint([0.56, 0.53, 0.47], 0.85 + 0.25 * hash(ax, az, 5)), up = 3.5, back = p => [p[0] - n[0] * 5, p[1], p[2] - n[2] * 5], A = [ax, a1 + up, az], B = [bx, b1 + up, bz];
    main.quad([ax, a0 - 6, az], [bx, b0 - 6, bz], B, A, c, CONCRETE, n); main.quad(A, B, back(B), back(A), tint(c, 1.1), CONCRETE, [0, 1, 0]); main.quad([...back(A)], [...back(B)], [back(B)[0], b1 - 4, back(B)[2]], [back(A)[0], a1 - 4, back(A)[2]], c, CONCRETE, n.map(v => -v));
    rec.concrete.push(rec.b.length); rec.b.push([m[0] + n[0] * 4.1, m[1] + n[2] * 4.1, s / 2 + 0.5, 6.9, -Math.atan2(bz - az, bx - ax)]); // a car stops 1 m before the wall: there the heights, 1 m apart, begin to rise, and a car would be thrown up
    // tags, no words: blocks of colour with a dark outline
    const tall = Math.min(a1 - a0, b1 - b0); if (T.circuit.core.today || tall < 16 || rnd() < 0.35) continue;
    for (let u = 4 + rnd() * 10; u < s - 14; u += 14 + rnd() * 26) {
      const w = 8 + rnd() * 12, h = Math.min(tall * 0.6, 7 + rnd() * 9), y = a0 + (b0 - a0) * u / s + 3, col = spray[Math.floor(rnd() * 6)], P = (v, t, o) => [ax + (bx - ax) * v / s + n[0] * o, y + t, az + (bz - az) * v / s + n[2] * o];
      for (let k = 0, v = u; v < u + w - 2 && v < s - 4; k++) { const d = 2.4 + rnd() * 2, q = h * (0.75 + rnd() * 0.35), lean = rnd() * 2 - 1; main.quad(P(v - 0.4, -0.4, 0.15), P(v + d + 0.4, -0.4, 0.15), P(v + d + 0.4 + lean, q + 0.4, 0.15), P(v - 0.4 + lean, q + 0.4, 0.15), [0.07, 0.07, 0.08], 6, n); main.quad(P(v, 0, 0.3), P(v + d, 0, 0.3), P(v + d + lean, q, 0.3), P(v + lean, q, 0.3), col, 6, n); v += d + 0.7; }
    }
  }
}

/** Something thin on the ground: paint, tar, rubber. line: points, wide: in units, or a function of the way along it, up: how far above the ground. */
export function pen(X, C) {
  const { main } = X, on = ['asphalt', 'slab'];
  const laid = (q, up, c, m, only = on) => { const p = q.map(([x, z]) => [x, C.y(x, z, only) + up, z]); if (p.some(v => Number.isNaN(v[1]))) return false; const turned = (p[1][0] - p[0][0]) * (p[2][2] - p[0][2]) - (p[1][2] - p[0][2]) * (p[2][0] - p[0][0]) > 0; main.quad(...(turned ? [p[3], p[2], p[1], p[0]] : p), c, m, [0, 1, 0]); return true; };
  const line = (l, wide, c, m = PAINT, up = 0.3, step = 14, only) => {
    const p = [l[0]]; for (let i = 1; i < l.length; i++) { const a = l[i - 1], b = l[i], k = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step)); for (let q = 1; q <= k; q++) p.push([a[0] + (b[0] - a[0]) * q / k, a[1] + (b[1] - a[1]) * q / k]); }
    let was = null;
    p.forEach((a, i) => { const u = p[Math.max(0, i - 1)], v = p[Math.min(p.length - 1, i + 1)], s = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1, w = (typeof wide === 'function' ? wide(i / (p.length - 1)) : wide) / 2, n = [-(v[1] - u[1]) / s * w, (v[0] - u[0]) / s * w], now = [[a[0] + n[0], a[1] + n[1]], [a[0] - n[0], a[1] - n[1]]]; if (was) laid([was[0], now[0], now[1], was[1]], up, c, m, only); was = now; });
  };
  return { laid, line };
}

/** Cracks filled with tar, and where somebody dug and closed it again. */
function crack(X, C, { laid, line }, rnd, many, holes) {
  const { T, n } = X, road = ['asphalt'];
  // tar: long seams along the way of the paver and short cracks across it
  const dirAt = (x, z) => { let best = Infinity, i = 0; for (let k = 0; k < n; k += 4) { const d = (T.pts[k][0] - x) ** 2 + (T.pts[k][1] - z) ** 2; if (d < best) { best = d; i = k; } } return [Math.atan2(T.tan[i][1], T.tan[i][0]), Math.sqrt(best)]; };
  const { core } = T.circuit;
  for (let k = 0, put = 0; k < 4000 && put < many; k++) {
    let x = core.x + rnd() * core.w, z = core.z + rnd() * core.h; if (Number.isNaN(C.y(x, z, road))) continue;
    const [a, d] = dirAt(x, z); if (d > 420 && rnd() < 0.55) continue;
    put++; let turn = a + (rnd() < 0.42 ? 0 : Math.PI / 2) + (rnd() - 0.5) * 0.5; const l = [[x, z]], m = 4 + Math.floor(rnd() * 9), w = 0.28 + rnd() * 0.36;
    for (let i = 0; i < m; i++) { turn += (rnd() - 0.5) * 0.42; x += Math.cos(turn) * 13; z += Math.sin(turn) * 13; l.push([x, z]); }
    line(l, t => w * (0.6 + 0.8 * Math.sin(Math.PI * clamp(t, 0.05, 0.95))), tint(TAR, 1.75 + rnd() * 0.5), ASPHALT, 0.2 + put * 0.00015, 13, road);
  }
  for (let k = 0, put = 0; k < 500 && put < holes; k++) { // where somebody dug and closed it again
    const x = core.x + rnd() * core.w, z = core.z + rnd() * core.h, [a] = dirAt(x, z), t = a + (rnd() < 0.5 ? 0 : Math.PI / 2), u = 9 + rnd() * 26, v = 5 + rnd() * 7, c = Math.cos(t), s = Math.sin(t), q = [[-u, -v], [u, -v], [u, v], [-u, v]].map(([p, r]) => [x + p * c - r * s, z + p * s + r * c]);
    put += laid(q, 0.12, rnd() < 0.6 ? [0.42, 0.42, 0.425] : [0.63, 0.62, 0.6], ASPHALT, road);
  }
}
/** The black marks of the tyres. */
function rubber(X, { line }, rnd, passes) {
  const { T, at, n, hw } = X, road = ['asphalt'];
  // rubber: a pair of marks for each pass, the rear wheels wide of the front ones where the course bends
  for (let k = 0; k < passes; k++) {
    const s0 = Math.floor(rnd() * n), m = 18 + Math.floor(rnd() * 46), o = (rnd() - 0.5) * hw * 1.1, bend = 6 + rnd() * 16, dark = 0.35 + rnd() * 0.1;
    for (const w of [-7.2, 7.2]) line(Array.from({ length: m }, (_, i) => { const j = s0 + i, t = i / (m - 1); return at(j, 0, clamp(o + w + bend * Math.sin(Math.PI * t) * clamp((T.kap[(j + n) % n] || 0) * 500, -1, 1) * -0.6, -hw * 1.05, hw * 1.05)); }), t => 1.5 * Math.sin(Math.PI * clamp(t, 0.04, 0.96)) ** 0.5, [dark, dark, dark * 1.02], ASPHALT, 0.13 + k * 0.0007, 12, road);
  }
}

/** Lines, cracks filled with tar, patches and the black marks of the tyres. */
function drawMarks(X, C, L, P1) {
  const { laid, line } = P1;
  const { T, at, hw } = X, rnd = mulberry(90210), road = ['asphalt'];
  // the yellow island painted beside the bend around the garden: its inner line keeps 10.7 m from the curb
  const rim = pairs(T.circuit.core.garden).slice(0, 16), soft = [], way = [0]; rim.forEach((p, i) => i && way.push(way[i - 1] + Math.hypot(p[0] - rim[i - 1][0], p[1] - rim[i - 1][1])));
  const onRim = s => { let i = 1; while (i < rim.length - 1 && way[i] < s) i++; const k = (s - way[i - 1]) / (way[i] - way[i - 1]); return [rim[i - 1][0] + (rim[i][0] - rim[i - 1][0]) * k, rim[i - 1][1] + (rim[i][1] - rim[i - 1][1]) * k]; };
  const from = way[1], to = way[11], N = 40; for (let i = 0; i <= N; i++) { const s = from + (to - from) * i / N, a = onRim(Math.max(0, s - 70)), b = onRim(Math.min(way.at(-1), s + 70)), p = onRim(s), l = Math.hypot(b[0] - a[0], b[1] - a[1]); soft.push([p, [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]]); }
  const off = (i, d) => { const k = clamp(i, 0, N), a = Math.floor(Math.min(k, N - 1)), f = k - a, [p, q] = soft[a], [r, s] = soft[a + 1]; return [p[0] + (r[0] - p[0]) * f + (q[0] + (s[0] - q[0]) * f) * d * M, p[1] + (r[1] - p[1]) * f + (q[1] + (s[1] - q[1]) * f) * d * M]; }, wideAt = i => 6.4 * Math.sin(Math.PI * clamp(i / N, 0, 1)) ** 0.8;
  for (const f of [i => 10.7, i => 10.7 + wideAt(i)]) line(Array.from({ length: N + 1 }, (_, i) => off(i, f(i))), 1.15, YELLOW, PAINT, 0.3, 14, road);
  for (let i = 1.5; i < N - 4; i += 1.75) { const j = i + 1.4 * wideAt(i) / 6; line([off(i, 10.8), off(j, 10.7 + wideAt(j))], 2, tint(YELLOW, 0.9 + 0.15 * rnd()), PAINT, 0.31, 14, road); }
  // crossings for people: two white lines each, and the stop lines beside them
  const cross = (a, b, d) => { for (const o of [0, d]) line([L(a[0] + o * (b[1] - a[1]) / Math.hypot(b[0] - a[0], b[1] - a[1]), a[1] - o * (b[0] - a[0]) / Math.hypot(b[0] - a[0], b[1] - a[1])), L(b[0] + o * (b[1] - a[1]) / Math.hypot(b[0] - a[0], b[1] - a[1]), b[1] - o * (b[0] - a[0]) / Math.hypot(b[0] - a[0], b[1] - a[1]))], 1.5, WHITE, PAINT, 0.3, 14, road); };
  cross([-65.5, 56], [-54, 58.5], 3); cross([-84.8, 68], [-79.6, 82], -3); cross([-79, 83.5], [-60, 73], 3); cross([-91, 4], [-101.5, 5], -3); cross([47.5, 32], [31.5, 30], 0.6); cross([-106.5, 187], [-118, 187], 3); cross([78, 188], [101, 187], -3);
  // two double yellow lines, faded: Vernor and 16th Street beyond the course
  const double = (l, up) => { for (const o of [-1.3, 1.3]) line(l.map(([x, y]) => { const p = L(x, y); return [p[0] + o * 0.93, p[1] + o * 0.36]; }), 0.9, tint(YELLOW, 0.92), PAINT, up, 14, road); };
  double([[-92, 88], [-104, 120], [-116, 154], [-126, 184]], 0.3); double([[-101, -40], [-110, -70], [-122, -100]], 0.3); double([[90, 172], [80, 192]], 0.3);
  crack(X, C, P1, rnd, 330, 34);
  for (const [x, y] of [[-3, 44.5], [22, 40], [-41, 31], [-57, 46], [-73, 66], [-83, 40], [-92, 6], [-68, -9], [-34, 14], [12, 1.5], [52, 6], [44, 27], [-88, 74], [-70, 88], [92, 172], [62, -8]]) { const p = L(x, y), h = C.y(...p, road); if (!Number.isNaN(h)) X.main.lathe([[3.3, 0.06], [0, 0.06]], 12, [0.2, 0.19, 0.185], METAL, p[0], h + 0.25, p[1]); } // manholes
  rubber(X, P1, rnd, 64);
  // the start: one white line across the lane between garden and median
  for (let c = 0; c < 12; c++) for (let r = 0; r < 2; r++) laid([[r * 5 - 5, c], [r * 5, c], [r * 5, c + 1], [r * 5 - 5, c + 1]].map(([u, o]) => at(0, u, (o / 12 - 0.5) * hw * 1.62)), 0.36, (r + c) % 2 ? WHITE : [0.09, 0.09, 0.09], PAINT, road);
}

/** The garden: tall golden grasses in rows, blocks to sit on. The old sidewalks of the park, slab by slab. */
function drawGarden(X, C, L) {
  const { T, main, rec } = X, { core } = T.circuit, rnd = mulberry(7331), soil = ['bed'];
  const xs = pairs(core.garden).map(p => p[0]), zs = pairs(core.garden).map(p => p[1]), turn = Math.atan2(zs[14] - zs[1], xs[14] - xs[1]), c = Math.cos(turn), s = Math.sin(turn), mid = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...zs) + Math.max(...zs)) / 2];
  for (let u = -420; u < 420; u += 11.4) for (let v = -220; v < 220; v += 7.4) {
    const a = u + (rnd() - 0.5) * 2, b = v + (rnd() - 0.5) * 2.4, x = mid[0] + a * c - b * s, z = mid[1] + a * s + b * c, y = C.y(x, z, soil), f = rnd(); if (Number.isNaN(y) || f < 0.07) continue;
    const tall = 6.6 + 4.4 * patches(x / 90, z / 90, 41) + rnd() * 1.6, gold = mix([0.7, 0.58, 0.37], [0.54, 0.42, 0.27], rnd()), low = mix([0.34, 0.35, 0.2], gold, 0.3 + 0.3 * rnd());
    for (let k = 0; k < 11; k++) { const t = (k + rnd() * 0.8) / 11 * 6.283, lean = 1.6 + rnd() * 3.6, dx = Math.cos(t), dz = Math.sin(t), w = 0.36 + rnd() * 0.3, h = tall * (0.7 + rnd() * 0.42), n = [dx * 0.25, 0.94, dz * 0.25], r = 0.3 + rnd() * 0.9, A = [x + dx * r - dz * w, y - 0.4, z + dz * r + dx * w], B = [x + dx * r + dz * w, y - 0.4, z + dz * r - dx * w], P = [x + dx * lean, y + h, z + dz * lean]; main.v(A, n, low, 0); main.v(B, n, low, 0); main.v(P, n, gold, 0); }
  }
  for (const flat of core.seats) {
    const p = pairs(flat), h = p.map(q => C.y(...q)).filter(v => !Number.isNaN(v)), top = Math.max(...h, 0) + 4.6, area = p.reduce((v, a, i) => v + a[0] * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * a[1], 0), o = area > 0 ? 1 : -1;
    p.forEach((a, i) => { const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.5) return; main.quad([a[0], top - 9, a[1]], [b[0], top - 9, b[1]], [b[0], top, b[1]], [a[0], top, a[1]], [0.66, 0.65, 0.61], CONCRETE, [(b[1] - a[1]) / l * o, 0, -(b[0] - a[0]) / l * o]); rec.b.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, l / 2, 1.4, -Math.atan2(b[1] - a[1], b[0] - a[0])]); });
    X.flat(p, top, [0.68, 0.67, 0.63], CONCRETE);
  }
  for (const [w10, flat] of core.broken) {
    const p = pairs(flat), w = w10 / 10;
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
      for (let u = 0; u < l; u += w * 0.88) {
        if (rnd() < 0.1) continue;
        const m = [a[0] + t[0] * (u + w * 0.42), a[1] + t[1] * (u + w * 0.42)], r = (rnd() - 0.5) * 0.14, c0 = t[0] * Math.cos(r) - t[1] * Math.sin(r), s0 = t[0] * Math.sin(r) + t[1] * Math.cos(r), g = tint([0.6, 0.585, 0.545], 0.82 + rnd() * 0.26), half = w * 0.4 * (0.85 + rnd() * 0.15);
        const q = [[-half, -half], [half, -half * (0.8 + rnd() * 0.25)], [half * (0.7 + rnd() * 0.32), half], [-half, half]].map(([e, f]) => { const x = m[0] + e * c0 - f * s0, z = m[1] + e * s0 + f * c0; return [x, C.y(x, z, ['grass']) + 0.35 + rnd() * 0.35, z]; });
        if (q.every(v => !Number.isNaN(v[1]))) main.quad(q[3], q[2], q[1], q[0], g, CONCRETE, [0, 1, 0]);
      }
    }
  }
}

const POST = [0.4, 0.41, 0.4];
/** What stands around the course, on photos and films of the events: lamps, signs, drums, barricades, fences, a flag. Built flat, for chunks.add() to lift. */
function drawThings(X, C, L) {
  const { T, main, rec } = X, dir = (a, b) => -Math.atan2(b[1] - a[1], b[0] - a[0]), rnd = mulberry(1509);
  const lamp = (e, n, to, tall = 9.4) => { // one arm over the street
    const [x, z] = L(e, n), q = L(...to), l = Math.hypot(q[0] - x, q[1] - z), d = [(q[0] - x) / l, (q[1] - z) / l], yaw = -Math.atan2(d[1], d[0]), h = tall * M; X.lamps.push([x, z]);
    const c = capBeg(X); main.lathe([[2.6, 0], [2.6, 4], [1.25, 5], [0.75, h], [0, h]], 7, STEEL, METAL, x, 0, z); main.box(x + d[0] * 1.1 * M, h + 1.2, z + d[1] * 1.1 * M, 2.3 * M, 0.9, 0.9, STEEL, METAL, yaw); main.box(x + d[0] * 2.5 * M, h + 1.3, z + d[1] * 2.5 * M, 7.4, 1.7, 3.1, [0.6, 0.61, 0.62], METAL, yaw); main.box(x + d[0] * 2.5 * M, h + 0.3, z + d[1] * 2.5 * M, 4.6, 0.5, 2.4, [0.95, 0.9, 0.78], 2, yaw);
    capEnd(X, c, x, z, 'light', yaw);
  };
  lamp(8, 36.2, [9, 46]); lamp(-49.5, -5.4, [-58, 4]); lamp(-47, 40, [-55, 40]); lamp(-83, 71, [-76, 72]) ; lamp(46.8, 34, [38, 32]); lamp(-87.5, 47, [-80, 46]); lamp(-99.5, 9, [-92, 8]); lamp(-86, 100, [-92, 103]); lamp(-102, 143, [-109, 146]); lamp(-76, 20, [-86, 22]); lamp(64, 78, [56, 81]); lamp(79, 122, [71, 125]); lamp(90, 158, [83, 170]); lamp(82, -16, [78, -25]); lamp(112, -5, [116, -14]); lamp(143, 7.5, [146, -1]); lamp(-124, 53, [-121, 45]); lamp(-103, -14, [-96, -15]);
  const sign = (e, n, look, draw, tall = 2.1) => { const [x, z] = L(e, n), q = L(...look), yaw = -Math.atan2(q[1] - z, q[0] - x), c = capBeg(X); main.box(x, tall * M / 2 + 4, z, 0.6, tall * M + 8, 0.6, POST, METAL, yaw); draw((w, h, y, col, o = 0.5) => main.box(x + Math.cos(-yaw) * o, tall * M + y, z + Math.sin(-yaw) * o, 0.25, h, w, col, 0, yaw), x, z, yaw); capEnd(X, c, x, z, 'board', yaw); };
  const stop = p => { p(7.6, 3.4, 4, [0.72, 0.07, 0.08]); p(5.4, 5.4, 4, [0.72, 0.07, 0.08]); p(3.4, 7.6, 4, [0.72, 0.07, 0.08]); p(5.2, 1.5, 4, WHITE, 0.7); }, noEntry = p => { p(7.6, 7.6, 4, WHITE); p(6.6, 4.6, 4, [0.75, 0.08, 0.1], 0.65); p(4.6, 6.6, 4, [0.75, 0.08, 0.1], 0.65); p(5, 1.3, 4, WHITE, 0.85); }, oneWay = p => { p(9.2, 3.1, 4, [0.06, 0.06, 0.07]); p(7.6, 1.6, 4, WHITE, 0.7); }, name = p => { p(8.6, 1.9, 7, [0.04, 0.3, 0.16]); p(6.4, 0.7, 7, WHITE, 0.68); };
  sign(-66.8, 55, [-60, 70], stop); sign(-49.2, 44, [-54, 30], noEntry); sign(-88, 62, [-80, 90], name); sign(47.8, 33, [40, 20], noEntry); sign(-27.5, 8.8, [-45, 14], oneWay); sign(42, -12.8, [60, -18], noEntry); sign(-104.6, 1, [-92, 20], stop); sign(-59, 72.5, [-66, 60], name); sign(46, 42, [40, 30], stop); sign(86, -14.5, [80, -30], name); sign(-36, -7, [-60, 0], oneWay); sign(-46.6, -3, [-60, 10], noEntry);
  // the flag in front of the station
  { const [x, z] = L(1.5, -14.3), c = capBeg(X); main.lathe([[4, 0], [4, 2.4], [0.95, 2.6], [0.55, 15.5 * M], [0, 15.5 * M]], 8, [0.78, 0.79, 0.8], METAL, x, 0, z); main.lathe([[1.1, 0], [1.1, 1.4], [0, 2.2]], 8, [0.8, 0.66, 0.24], METAL, x, 15.5 * M, z);
    const W = 27, H = 14.4, y0 = 15.5 * M - H - 2, wave = u => Math.sin(u * 5.4) * 1.5 * u, P = (u, v, o) => [x + 0.7 + u * W, y0 + v * H - u * u * 1.8, z + wave(u) + o], stripe = [[0.68, 0.09, 0.13], [0.92, 0.92, 0.9]];
    for (let k = 0; k < 13; k++) for (let i = 0; i < 6; i++) main.quad(P(i / 6, k / 13, 0), P((i + 1) / 6, k / 13, 0), P((i + 1) / 6, (k + 1) / 13, 0), P(i / 6, (k + 1) / 13, 0), stripe[k % 2], 6, [0, 0, 1]);
    for (const o of [-0.12, 0.12]) { for (let i = 0; i < 3; i++) main.quad(P(i * 0.133, 6 / 13, o), P((i + 1) * 0.133, 6 / 13, o), P((i + 1) * 0.133, 1, o), P(i * 0.133, 1, o), [0.07, 0.12, 0.3], 6, [0, 0, Math.sign(o)]); for (let r = 0; r < 5; r++) for (let q = 0; q < 6; q++) { const u = 0.035 + q * 0.066, v = 6 / 13 + 0.055 + r * 0.103; main.quad(P(u - 0.01, v - 0.018, o * 2), P(u + 0.01, v - 0.018, o * 2), P(u + 0.01, v + 0.018, o * 2), P(u - 0.01, v + 0.018, o * 2), WHITE, 6, [0, 0, Math.sign(o)]); } }
    capEnd(X, c, x, z, 'light', 0); }
  // wooden barricades close the streets, orange drums and white posts mark the edges
  const barricade = (e, n, yaw) => { const [x, z] = L(e, n), c = Math.cos(yaw), s = Math.sin(yaw), b = capBeg(X), w = 23; for (const u of [-0.4, 0.4]) for (const o of [-1.7, 1.7]) main.box(x + u * w * c + o * s, 5.2, z - u * w * s + o * c, 0.8, 10.4, 0.5, [0.75, 0.68, 0.55], 0, yaw); for (const y of [4.4, 9]) for (let k = 0; k < 8; k++) { const u = ((k + 0.5) / 8 - 0.5) * w; main.box(x + u * c, y, z - u * s, w / 8, 2, 0.7, k % 2 ? ORANGE : [0.9, 0.9, 0.87], 0, yaw); } capEnd(X, b, x, z, 'board', yaw); };
  const row = (a, b, step = 2.55) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.floor(l / step), yaw = dir(L(...a), L(...b)); for (let k = 0; k <= m; k++) barricade(a[0] + (b[0] - a[0]) * (k + (rnd() - 0.5) * 0.12) / m, a[1] + (b[1] - a[1]) * k / m, yaw + (rnd() - 0.5) * 0.12); };
  row([-90, 79], [-74.5, 95]); row([-105.5, -41], [-93.5, -44]); row([46, 47], [36, 47]); row([75, -21], [71, -39]);
  const drum = (e, n) => { const [x, z] = L(e, n), b = capBeg(X); main.lathe([[3.4, 0], [3.4, 0.9], [2.9, 1], [2.75, 3]], 10, ORANGE, 0, x, 0, z); main.lathe([[2.75, 3], [2.65, 4.8]], 10, WHITE, 0, x, 0, z); main.lathe([[2.65, 4.8], [2.5, 6.6]], 10, ORANGE, 0, x, 0, z); main.lathe([[2.5, 6.6], [2.4, 8.2]], 10, WHITE, 0, x, 0, z); main.lathe([[2.4, 8.2], [2.2, 10.2], [0, 10.4]], 10, ORANGE, 0, x, 0, z); capEnd(X, b, x, z, 'bin', 0); };
  for (const [e, n] of [[-68, 58.8], [-67.2, 59.8], [-71.2, 61.8], [-73.6, 58.2], [58.8, -10.5], [61.3, -5.5], [61.2, 0.5], [59.6, 7.5], [56.8, 14.5], [-90, -16.4], [-86.6, -14.6], [-103.5, -23], [-104.5, -28.8], [-100, -33.5], [-92, -34.4], [-46.4, 37], [-41, 35.6], [-88.2, 70.5], [-85.6, 76]]) drum(e, n);
  const post = (e, n) => { const [x, z] = L(e, n), b = capBeg(X); main.box(x, 0.4, z, 3.6, 0.8, 3.6, [0.12, 0.12, 0.12], 0); main.box(x, 5.6, z, 1.9, 9.6, 0.7, WHITE, 0, rnd()); main.box(x, 7.6, z, 2, 1.6, 0.8, ORANGE, 0, rnd() * 0.1); capEnd(X, b, x, z, 'stake', 0); };
  for (const [e, n] of [[-27, 6], [-14, 3.3], [0, -1], [13, -5.4], [27, -10], [39, -14.8], [-37, 23.6], [-31.5, 26.4], [-21, 31.2], [46, 15.6], [49.4, 8.4]]) post(e, n);
  // orange fence between the course and those who watch, chain link in front of the station
  const net = (l, tall = 11) => { const p = l.map(q => L(...q)); for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], s = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.ceil(s / 26), yaw = dir(a, b), N = [-(b[1] - a[1]) / s, 0, (b[0] - a[0]) / s], P = (k, y) => [a[0] + (b[0] - a[0]) * k / m, y, a[1] + (b[1] - a[1]) * k / m];
    for (let k = 0; k < m; k++) { const q = P(k, 0), panel = capBeg(X); main.box(q[0], 6, q[2], 0.7, 12, 0.7, [0.3, 0.32, 0.3], METAL); for (let r = 0; r < 5; r++) { const y = 1.4 + r * (tall - 2.4) / 4, sag = 0.35; main.quad(P(k, y), P(k + 0.5, y - sag), P(k + 0.5, y + 0.75 - sag), P(k, y + 0.75), ORANGE, 6, N); main.quad(P(k + 0.5, y - sag), P(k + 1, y), P(k + 1, y + 0.75), P(k + 0.5, y + 0.75 - sag), ORANGE, 6, N); } for (let c = 0; c < 9; c++) { const u = k + (c + 0.5) / 9; main.quad(P(u, 1.4), P(u + 0.022, 1.4), P(u + 0.022, tall - 0.4), P(u, tall - 0.4), ORANGE, 6, N); } const h = P(k + 0.5, 0); capEnd(X, panel, h[0], h[2], 'fence', yaw); }
    } };
  net([[-38, 41.5], [-26, 46.5], [-15, 54.5], [-10, 58.5]]); net([[13, 55.8], [21, 54], [31, 54.5], [37, 58.5], [41.5, 66]]); net([[-53, 63], [-60, 76], [-66, 92]]); net([[-88, 68], [-90.5, 55], [-95, 36], [-99.8, 18]]); net([[-67, 47], [-65, 40]]);
  X.map.walls.push([2, [[-56, -19], [-49.5, -20.5], [-41, -27.6], [-12, -36], [15, -43.8], [31.4, -48.6], [38, -49.4], [50, -48.4], [60, -44.5]].flatMap(p => L(...p))]);
}

/** Old trees around the garden, as tall as the tree heights say; the two large ones near 16th Street are on the films. */
function plantTrees(X, L) {
  const { T, grove } = X; if (!X.groves) { for (const [x, z, tall] of T.circuit.core.trees) X.trunks.push([x, z, clamp(tall / 40 * M / 10, 2, 5)]); return; } // without grown trees only what a car can hit
  const kinds = [...grove.kinds].sort((a, b) => b[3] - a[3]);
  for (const [x, z, tall10] of T.circuit.core.trees) {
    const tall = tall10 / 10 * M, u = hash(x, z, 11), g = 0.82 + 0.3 * hash(x, z, 2), y = elevAt(T, x, z), fit = kinds.filter(k => k[3] >= tall10 / 10 * 0.8), [kind] = (fit.length ? fit : kinds)[Math.floor(u * Math.min(3, fit.length || kinds.length))];
    X.trees.push({ x, y: y - 1.5, z, kind, tall, turn: hash(x, z, 4) * 6.283, tint: [1.2 * g, 1.2 * g, 1.1 * g, 0] }); X.trunks.push([x, z, clamp(tall10 / 40 * M / 10, 2, 5)]);
  }
  // the belt of trees on the railway bank west of Vernor and behind the yard of the station, on every film of the events
  const broad = kinds.filter(k => k[3] > 9);
  for (const [l, wide] of [[[[-152, -4], [-141, -14], [-137, -40], [-131, -62], [-137, -92], [-148, -124]], 15], [[[-190, 6], [-152, -4]], 14], [[[-104, -124], [-60, -136], [-20, -150], [30, -166]], 9]]) for (let i = 1; i < l.length; i++) {
    const [a, b] = [l[i - 1], l[i]], s = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (let u = 0; u < s; u += 1.9) { const h = k => hash(a[0] + u, a[1], k), v = h(61) * wide, [x, z] = L(a[0] + (b[0] - a[0]) * u / s - Math.abs(b[1] - a[1]) / s * v, a[1] + (b[1] - a[1]) * u / s - Math.abs(b[0] - a[0]) / s * v), tall = (4.5 + 7 * h(62)) * M, g = 0.74 + 0.3 * h(63); if (edgeAt(T, x, z) < 25) continue; X.trees.push({ x, y: elevAt(T, x, z) - 2, z, kind: broad[Math.floor(h(64) * broad.length)][0], tall, turn: h(65) * 6.283, tint: [1.15 * g, 1.2 * g, 1.05 * g, 0] }); }
  }
}

/** X: from scene.js, called where circuit.js draws the road of other circuits. flush(layer): takes what stands in X.main at its own height. */
export function buildCentral(X, flush) {
  const { T, main } = X, { origin: [ox, oz] } = T.circuit.core, C = unpack(T.circuit), P = (e, n) => [ox + e * M, oz - n * M], L = (e, n) => P(e - 0.29, n + 0.57); // L: as traced on the shaded laser heights, P: as on the map
  X.lamps = []; X.ground = C;
  X.onGround = a => { for (let i = 0; i < a.length; i += 12) { const y = C.y(a[i], a[i + 2]); a[i + 1] += (Number.isNaN(y) ? elevAt(T, a[i], a[i + 2]) + LIFT : y) - 0.3; } }; // what was built flat, for the ground as it is drawn
  X.flat = (p, y, c, m) => { const t = X.triangles(p); for (const l of t) { const q = l.map(i => [p[i][0], y, p[i][1]]); main.tri(...q, c, m, [0, 1, 0]); } };
  drawGround(X, C); drawWalls(X, C); flush();
  if (T.circuit.core.today) { const P1 = pen(X, C), rnd = mulberry(90211); drawToday(X, C, L, P, { ...P1, flush, station: () => buildStation(X, C, P), rubber: passes => rubber(X, P1, rnd, passes), cracks: (many, holes) => crack(X, C, P1, rnd, many, holes) }); plantTrees(X, L); return; }
  const P1 = pen(X, C); drawMarks(X, C, L, P1); drawGarden(X, C, L); flush();
  buildStation(X, C, P); flush();
  X.byHand = true; drawThings(X, C, L); buildEvent(X, L); X.byHand = false; X.chunks.add(main.a, T, () => SMALL); main.a.length = 0;
  plantTrees(X, L);
}
