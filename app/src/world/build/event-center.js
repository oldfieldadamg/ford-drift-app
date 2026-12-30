// M1 Concourse: the Event Center and the fuel station, volume by volume from the outline of the map and the photos (docs/m1-concourse.md). Banners and signs carry our own words. Called by concourse.js.
import { BLOCK, FRAME, GLASS, METAL, NIGHT, PANE, PLAIN, RIBBED, framed } from './garages.js';
import { hash } from './woods.js';

const GREYS = [[0.33, 0.35, 0.355], [0.27, 0.29, 0.295], [0.4, 0.42, 0.425], [0.33, 0.35, 0.355], [0.3, 0.32, 0.325]], NAVY = [0.045, 0.055, 0.085], ORANGE = [0.86, 0.34, 0.08], WHITE = [0.88, 0.89, 0.9], BRONZE = [0.36, 0.33, 0.31], SILVER = [0.6, 0.62, 0.64], TOWER = [0.115, 0.11, 0.115], GREEN = [0.17, 0.27, 0.27];

/** Panels of the hall in grays and black, in two rows, with thin orange lines between some of them. b: which wall, side: way it looks. */
function panels(F, a0, a1, b, side, y0, y1, dark) {
  const rows = [[y0, (y0 + y1) / 2 + 0.4], [(y0 + y1) / 2 + 0.4, y1]];
  F.wall([a0, b], [a1, b], y0, y1, dark ? NAVY : GREYS[0], PLAIN, [0, side]);
  rows.forEach(([l, h], r) => {
    let a = a0; for (let k = 0; a < a1 - 0.1; k++) {
      const u = hash(k * 13 + r * 71, b * 9, 211), w = Math.min(a1 - a, u < 0.35 ? 1 : u < 0.7 ? 1.6 : 3.4), end = Math.min(a - a0, a1 - a) < 14, black = u * 7 % 1 < (dark ? 0.55 : end ? 0.26 : 0.03);
      F.wall([a + 0.02, b], [a + w - 0.02, b], l + 0.02, h - 0.02, black ? NAVY : GREYS[Math.floor(u * 97) % 5], PLAIN, [0, side], 0.05);
      if ((u * 31) % 1 < (end || dark ? 0.24 : 0.07)) F.wall([a - 0.07, b], [a + 0.07, b], l, h, ORANGE, PLAIN, [0, side], 0.09);
      a += w;
    }
  });
}
/** Rows of metal shingles on a wall that leans outward: [a, b] to [a, b], from y0 to y1. */
function shingles(F, p, q, n, y0, y1, lean, colours, seed) {
  const rows = Math.round((y1 - y0) / 0.5), l = Math.hypot(q[0] - p[0], q[1] - p[1]);
  for (let r = 0; r < rows; r++) {
    const l0 = y0 + (y1 - y0) * r / rows, l1 = y0 + (y1 - y0) * (r + 1) / rows, out = lean * r / rows; let s = 0;
    for (let k = 0; s < l - 0.05; k++) { const u = hash(k * 17 + r * 5, seed, 212), w = Math.min(l - s, 1.6 + u * 2.4), P = t => [p[0] + (q[0] - p[0]) * t / l, p[1] + (q[1] - p[1]) * t / l], c = colours[Math.floor(u * 53) % colours.length], tip = 0.05 + (u * 29 % 1) * 0.16; F.wall(P(s), P(s + w), l0, l1, c, METAL, n, out + tip, -tip * 0.7); s += w; }
  }
}
/** Panes from the floor up with bars between them. */
function glass(X, F, p, q, n, y0, y1, bars, out = 0.03) {
  F.wall(p, q, y0, y1, PANE, GLASS, n, out); const l = Math.hypot(q[0] - p[0], q[1] - p[1]), m = Math.max(1, Math.round(l / bars));
  for (let k = 0; k <= m; k++) { const t = Math.min(l - 0.09, l * k / m), P = v => [p[0] + (q[0] - p[0]) * v / l, p[1] + (q[1] - p[1]) * v / l], g = P(t), h = P(t + 0.09), o = out + 0.05; F.face([[g[0] + n[0] * o, g[1] + n[1] * o, y0], [h[0] + n[0] * o, h[1] + n[1] * o, y0], [h[0] + n[0] * o, h[1] + n[1] * o, y1], [g[0] + n[0] * o, g[1] + n[1] * o, y1]], FRAME, PLAIN, [n[0], 0, n[1]], X.near); }
}
function unit(F, a, b, y, l = 4, w = 2) { F.box(a - l / 2, a + l / 2, b - w / 2, b + w / 2, y, y + 1.7, [0.45, 0.47, 0.46], RIBBED); F.box(a - l / 2 + 0.3, a - l / 2 + 1.5, b - w / 2 + 0.2, b + w / 2 - 0.2, y + 1.7, y + 1.95, [0.1, 0.1, 0.11], PLAIN); }

/** o: the middle of its outline in units. sign: puts words on a board, see concourse.js. */
export function drawEventCenter(X, o, sign) {
  const F = framed(X, o, [0.546, -0.838], 81, 33), low = -F.floor - 0.5, H = 9.8, T = 10.4, FLOOR = 4.8;
  // the hall, its roof with a white rim and the machines on it
  panels(F, -40.8, 4.8, -15.5, -1, low, H, false); panels(F, -40.8, 8, 5.7, 1, FLOOR - 0.4, H, true); F.wall([-40.8, -15.5], [-40.8, 5.7], low, H, GREYS[1], PLAIN, [-1, 0]);
  for (let k = 0; k < 7; k++) F.wall([-40.8, -15.4 + k * 3], [-40.8, -12.6 + k * 3], 0.2, H - 0.2, GREYS[k % 5], PLAIN, [-1, 0], 0.05);
  F.top(-40.8, -15.5, 8, 5.7, H, WHITE, PLAIN); F.block(4.8, 36, -16.6, -4, T - 1, T, WHITE, PLAIN, WHITE); F.top(26, -4, 36, 8.3, T, WHITE, PLAIN);
  for (const [a, b] of [[-31, -1], [-21, -1], [-8, -1.5], [2.5, -8]]) unit(F, a, b, H); unit(F, 12, 1, FLOOR + 0.3, 3.4); unit(F, 24, 1.6, FLOOR + 0.3, 5.4);
  // toward the track: a tower of dark brick, and beside it the terrace between two bands of metal
  F.block(4.8, 12.2, -17, -8, low, T + 0.4, TOWER, BLOCK, WHITE); F.wall([5.9, -17], [7, -17], low, 2.4, NIGHT, PLAIN, [0, -1], 0.05);
  F.wall([12.2, -13], [36, -13], FLOOR, 7.4, BRONZE, PLAIN, [0, -1]); glass(X, F, [12.4, -13], [34, -13], [0, -1], FLOOR, 7.3, 1.35); F.top(12.2, -16.8, 36, -13, FLOOR, [0.6, 0.59, 0.57], BLOCK);
  F.wall([12.2, -16.6], [36, -16.6], low, 3, BRONZE, PLAIN, [0, -1]); glass(X, F, [13, -16.6], [34.6, -16.6], [0, -1], 0.05, 2.95, 1.1); F.face([[12.2, -17.1, 7.3], [36, -17.1, 7.3], [36, -13, 7.3], [12.2, -13, 7.3]], [0.5, 0.5, 0.5], PLAIN, [0, -1, 0]);
  shingles(F, [12.2, -16.7], [36.4, -16.7], [0, -1], 7.3, T, 0.35, [SILVER, [0.5, 0.52, 0.53], [0.43, 0.46, 0.48], [0.38, 0.4, 0.42]], 3); shingles(F, [12.2, -16.7], [36.4, -16.7], [0, -1], 3, FLOOR, 0.2, [BRONZE, [0.3, 0.27, 0.25], [0.42, 0.4, 0.38]], 5);
  for (const y of [0.5, 0.8, 1.1]) F.face([[12.2, -16.75, FLOOR + y], [36, -16.75, FLOOR + y], [36, -16.75, FLOOR + y + 0.04], [12.2, -16.75, FLOOR + y + 0.04]], [0.2, 0.2, 0.21], PLAIN, [0, 0, -1], X.near);
  // the narrow end toward the bridge
  F.wall([36, -16.6], [36, 8.3], low, T, BRONZE, PLAIN, [1, 0]); glass(X, F, [36, -15], [36, -5], [1, 0], FLOOR, 7.2, 1.3); shingles(F, [36, -16.6], [36, 8.3], [1, 0], 7.3, T, 0.5, [SILVER, [0.42, 0.42, 0.43], [0.5, 0.52, 0.53]], 7); shingles(F, [36, -4], [36, 8.3], [1, 0], 2.6, 7.3, 0.3, [SILVER, BRONZE, [0.5, 0.5, 0.51]], 8);
  // the workshops below the banners, the glass of the stair beside the tower
  glass(X, F, [2, -15.5], [4.7, -15.5], [0, -1], 0, 7.4, 1.35, 0.1); for (const a of [-0.9, 0.9 - 2.9]) F.wall([a - 0.6, -15.5], [a + 0.6, -15.5], 4.2, 7.4, GREEN, GLASS, [0, -1], 0.08);
  [-6.4, -15.4, -19.6, -31.2].forEach(a => { F.wall([a - 1.7, -15.5], [a + 1.7, -15.5], low, 3.3, [0.7, 0.74, 0.76], GLASS, [0, -1], 0.08); for (let k = 0; k <= 6; k++) F.wall([a - 1.7, -15.5], [a + 1.7, -15.5], k * 0.54, k * 0.54 + 0.07, FRAME, PLAIN, [0, -1], 0.12); for (let k = 0; k <= 3; k++) F.wall([a - 1.7 + k * 1.1, -15.5], [a - 1.63 + k * 1.1, -15.5], 0, 3.3, FRAME, PLAIN, [0, -1], 0.12); });
  for (const a of [-9.2, -12.6, -24, -27.6]) { F.wall([a - 0.55, -15.5], [a + 0.55, -15.5], low, 3.2, GREEN, GLASS, [0, -1], 0.08); F.wall([a - 0.4, -15.5], [a + 0.4, -15.5], 0, 2.2, [0.12, 0.13, 0.14], PLAIN, [0, -1], 0.1); }
  [[-5.2, 3.1, 2.9, 'IT IS A CAR GAME', 'cream'], [-8.3, 2.4, 2.3, 'DRIFT', 'black'], [-12, 2.3, 3.2, 'ARENA', 'red'], [-16, 3.8, 2, 'WOODWARD AVE', 'green'], [-20.4, 3.8, 3.7, 'TANDEM', 'black'], [-26, 5.4, 2.3, 'PONTIAC MICHIGAN', 'cream'], [-31.4, 3.4, 3, 'PADDOCK', 'blue']].forEach(([a, w, h, text, style]) => {
    F.wall([a - w / 2 - 0.12, -15.5], [a + w / 2 + 0.12, -15.5], 3.7, 3.7 + h + 0.24, [0.05, 0.05, 0.06], PLAIN, [0, -1], 0.35, 0.3); const c = { red: [0.72, 0.1, 0.12], green: [0.3, 0.5, 0.12], black: [0.05, 0.05, 0.055], cream: [0.9, 0.9, 0.88], blue: [0.13, 0.27, 0.42] }[style];
    F.wall([a - w / 2, -15.5], [a + w / 2, -15.5], 3.82, 3.82 + h, c, PLAIN, [0, -1], 0.42, 0.28); sign(text, F.at(a, -16.12, 3.82 + h / 2 - w / 8 * 0.86), w * 0.86, [-F.v[0], -F.v[1]], style);
  });
  // toward the plaza: the entrance below shingles, the low hall with a band of windows, a dark court, the large corner
  F.block(-36.7, 7.4, 5.7, 10.4, 3, FLOOR, BRONZE, PLAIN, WHITE); F.wall([-17.7, 10.2], [7.4, 10.4], low, 3, [0.42, 0.42, 0.42], PLAIN, [0, 1]); glass(X, F, [-15, 10.3], [5.6, 10.4], [0, 1], 0.7, 3.1, 1.5); F.wall([-17.7, 10.4], [7.4, 10.4], 3, FLOOR, [0.5, 0.5, 0.5], PLAIN, [0, 1], 0.06);
  F.block(-36.8, -17.7, 5.7, 12.6, 3.3, FLOOR + 0.5, BRONZE, PLAIN, WHITE); F.wall([-36.4, 12], [-18, 10.6], low, 3.3, [0.3, 0.3, 0.3], PLAIN, [0, 1]); glass(X, F, [-35.8, 12], [-24, 12], [0, 1], 0.05, 3.2, 1.3, 0.1); shingles(F, [-36.8, 12.6], [-20, 12.6], [0, 1], 3, FLOOR + 0.5, 0.5, [SILVER, [0.7, 0.72, 0.73], BRONZE], 11); F.wall([-36.8, 5.7], [-36.8, 12.6], low, FLOOR + 0.5, BRONZE, PLAIN, [-1, 0], 0.03);
  F.top(4.8, -4, 28, 9, FLOOR + 0.3, [0.52, 0.51, 0.48], BLOCK); F.wall([4.8, -4], [28, -4], FLOOR, T, NAVY, RIBBED, [0, 1]); F.wall([26, -4], [26, 8.3], FLOOR, T, NAVY, RIBBED, [-1, 0]); F.wall([8, -4], [8, 5.7], FLOOR, H, NAVY, RIBBED, [1, 0]);
  F.block(7.4, 16.3, 5, 12.6, low, FLOOR + 0.3, NAVY, RIBBED, [0.5, 0.5, 0.48]);
  F.block(16.3, 35.6, 8.3, 15.4, 3, T - 0.8, BRONZE, PLAIN, WHITE); F.block(16.3, 35.6, 8.3, 14.6, low, 3, [0.4, 0.4, 0.4], PLAIN); glass(X, F, [21.5, 14.6], [35, 14.6], [0, 1], 0.05, 3, 1.6, 0.1); shingles(F, [16.3, 15.5], [36, 15.5], [0, 1], 3, T - 0.8, 1.1, [SILVER, [0.66, 0.68, 0.7], [0.5, 0.5, 0.5], [0.44, 0.42, 0.41]], 13);
  F.solid(-40.8, 5, -15.5, 11); F.solid(4.8, 36, -17, 15.4); F.solid(-36.7, -18, 11, 12.6);
  return F;
}

/** The fuel station in the northeast corner: dark brick, a silver canopy on two posts with a red line around it, the sign tower, two white tanks. */
export function drawStation(X, o, sign) {
  const F = framed(X, o, [0.827, -0.562], 25, 22), low = -F.floor - 0.4, RED = [0.7, 0.1, 0.09], BRICK = [0.16, 0.14, 0.13], CLAY = [0.45, 0.15, 0.09], fascia = [0.62, 0.65, 0.67];
  F.block(-5.3, 12.9, -11.4, 1, low, 4.1, BRICK, 18, WHITE); F.wall([-5.3, 1], [-0.6, 1], low, 4.1, CLAY, 18, [0, 1], 0.06); F.block(-5.6, 13.2, -11.7, 1.3, 3.5, 4.5, fascia, METAL); F.top(-5.6, -11.7, 13.2, 1.3, 4.5, WHITE, PLAIN);
  glass(X, F, [-5.3, -9], [-5.3, 0.6], [-1, 0], 0.1, 3.2, 1.2, 0.08); for (const a of [3, 7.2, 11]) { F.wall([a - 1.5, 1], [a + 1.5, 1], low, 3.2, NIGHT, PLAIN, [0, 1], 0.08); }
  // canopy: rounded toward the plaza
  const ring = [[-12.6, 10.6], [-8.9, -4.6], [-5.3, -4.6], [-5.3, 10.9], [-6.2, 11.3], [-12, 11.3]], n = ring.length;
  ring.forEach((p, i) => { const q = ring[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]), m = [-(q[1] - p[1]) / l, (q[0] - p[0]) / l], out = m[0] * ((p[0] + q[0]) / 2 + 8.4) + m[1] * ((p[1] + q[1]) / 2 - 3) > 0 ? m : m.map(v => -v); F.wall(p, q, 4.3, 5.5, fascia, METAL, out); F.wall(p, q, 5.08, 5.24, RED, PLAIN, out, 0.03); });
  for (let i = 1; i < n - 1; i++) for (const [y, s, c] of [[5.5, 1, WHITE], [4.32, -1, [0.8, 0.81, 0.82]]]) F.face([[...ring[0], y], [...ring[i], y], [...ring[i + 1], y]], c, PLAIN, [0, s, 0]);
  for (const [a, b] of [[-10.2, 8], [-8.6, 1.6]]) { F.box(a - 0.14, a + 0.14, b - 0.14, b + 0.14, low, 4.3, [0.7, 0.72, 0.74], METAL); F.box(a - 0.9, a + 0.9, b + 0.6, b + 1.3, -0.1, 0.12, [0.62, 0.61, 0.58], BLOCK); for (const k of [-0.5, 0.5]) { F.box(a + k - 0.3, a + k + 0.3, b + 0.7, b + 1.2, 0.1, 1.9, [0.09, 0.17, 0.33], PLAIN); F.box(a + k - 0.24, a + k + 0.24, b + 0.68, b + 1.22, 1.1, 1.6, [0.8, 0.81, 0.8], PLAIN); } for (const k of [-1.5, 1.5]) F.box(a + k - 0.08, a + k + 0.08, b + 0.85, b + 1.01, -0.1, 1.05, RED, PLAIN); }
  F.box(-4.6, -1.2, -1.6, 0.6, 4, 5.8, CLAY, 18); F.box(-4.6, -1.2, -1.6, 0.6, 5.8, 10.2, [0.45, 0.47, 0.49], METAL); F.box(-4.8, -1, -1.8, 0.8, 10.2, 10.5, [0.35, 0.37, 0.39], METAL);
  for (const s of [1, -1]) for (const [y, text, style] of [[8.8, 'RACE FUEL', 'cream'], [7.6, 'TIRES', 'red'], [6.4, 'GARAGE', 'blue']]) sign(text, F.at(-2.9, s > 0 ? 0.64 : -1.64, y), 3, [F.v[0] * s, F.v[1] * s], style);
  for (const b of [-17.4, -21.2]) { // the tanks, lying behind the store
    const seg = 14; for (let k = 0; k < seg; k++) { const p = t => [b + Math.cos(t) * 1.5, 1.85 + Math.sin(t) * 1.5], t0 = k / seg * 6.2832, t1 = (k + 1) / seg * 6.2832, [x0, y0] = p(t0), [x1, y1] = p(t1), c = Math.cos((t0 + t1) / 2), s = Math.sin((t0 + t1) / 2); F.face([[-9, x0, y0], [-1, x0, y0], [-1, x1, y1], [-9, x1, y1]], [0.86, 0.87, 0.87], METAL, [0, s, c]); for (const [a, w] of [[-9, -1], [-1, 1]]) F.face([[a, b, 1.85], [a, x0, y0], [a, x1, y1]], [0.8, 0.81, 0.81], METAL, [w, 0, 0]); }
    for (const a of [-7.6, -2.4]) F.box(a - 0.2, a + 0.2, b - 1.1, b + 1.1, -0.6, 0.75, [0.6, 0.6, 0.58], BLOCK); F.solid(-9, -1, b - 1.5, b + 1.5);
  }
  for (let k = 0; k < 8; k++) F.box(-9.6 + k * 1.3, -9.4 + k * 1.3, -15, -14.8, -0.5, 1.05, RED, PLAIN);
  F.solid(-5.3, 12.9, -11.4, 1); X.rec.c.push([...F.flat(-10.2, 8), 2.5], [...F.flat(-8.6, 1.6), 2.5]);
  return F;
}
