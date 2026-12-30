// The tail, wing and sill ends of the Dark Horse SC, measured from four of Ford's photos at once (docs/dark-horse.md). x forward, y up, z right.
import { cage, through } from './cage.mjs';
import { both, curve, dense, line } from './panels.mjs';

/** Where the bumper ends, seen from above, and how it runs forward below the band. */
const PLAN = curve([[0, -26], [2, -25.96], [3.2, -25.86], [4.4, -25.66], [5.5, -25.36], [6.5, -25.02], [7.4, -24.62], [7.9, -24.3], [8.25, -23.95], [8.5, -23.5]]), LEAN = line([[0, 0.38], [5.4, 0.38], [6.6, 0.3], [7.8, 0.12], [8.3, 0.04]]);
const X = (z, y) => PLAN(Math.abs(z)) + Math.max(0, 4.5 - y) * LEAN(Math.abs(z)) + Math.max(0, y - 5.25) * 0.16, on = (z, y, out = 0) => [X(z, y) - out, y, z];

/** Height of the deck lid. The paint behind it leans back as it rises, and the ducktail goes on along the same slope: BASE is where its face leaves the paint, EDGE its sharp upper edge, for each z. */
const lid = (x, z) => { const a = Math.abs(z), k = curve([[0, 0.14], [4, 0.11], [6, 0.1], [7.1, 0.06]])(a); return curve([[0, 10.83], [2, 10.8], [3, 10.77], [4, 10.72], [5, 10.65], [6, 10.56], [7.1, 10.47]])(a) + (x + 22.6) * k; };
const BASE = { x: curve([[0, -24.98], [2, -24.9], [3, -24.78], [4, -24.6], [5, -24.36], [6, -24.03], [6.5, -23.82], [7.1, -23.56]]), y: curve([[0, 10.4], [3, 10.39], [4.5, 10.36], [5.2, 10.3], [6, 10.24], [7.1, 10.2]]) };
const EDGE = { x: curve([[0, -25.76], [2, -25.62], [3.5, -25.36], [4.6, -25.08], [5.6, -24.76], [6.3, -24.4], [6.8, -24.0], [7.1, -23.72]]), y: curve([[0, 11.24], [2.5, 11.22], [4.5, 11.13], [5.4, 11.04], [6, 10.93], [6.6, 10.72], [7.1, 10.44]]) };

export function tail(S, { SKIN, BAND, DARK, BLACK, NET, WALL, TIP, LIP, RED, CHROME, CLEAR }) {
  // The ducktail: the lid sweeps up to one sharp edge, and the paint of the back runs up to it from below without a step.
  const top = [], back = [], rim = [], step = [];
  for (const z of [-7.1, -6.95, ...Array.from({ length: 45 }, (_, i) => -6.75 + 13.5 * i / 44), 6.95, 7.1]) {
    const a = Math.abs(z), e = [EDGE.x(a), EDGE.y(a)], b = [BASE.x(a), BASE.y(a)], from = -22.1, rise = e[1] - lid(e[0], z), up = t => { const x = from + (e[0] - from) * t; return [x, lid(x, z) + rise * t ** 2.3 + 0.012 * (1 - t), z]; };
    top.push([0, 0.2, 0.38, 0.54, 0.68, 0.8, 0.9, 0.97, 1].map(up));
    const under = [e[0] + 0.015, e[1] - 0.05], face = t => [under[0] + (b[0] - under[0]) * t + 0.1 * t * (1 - t) * 4 * (rise > 0.4 ? 1 : rise / 0.4) - 0.012 * t, under[1] + (b[1] - under[1]) * t, z];
    back.push([0, 0.15, 0.32, 0.5, 0.68, 0.85, 1].map(face)); rim.push([up(1), [e[0] - 0.012, e[1] - 0.022, z], face(0)]); step.push([[b[0] - 0.012, b[1], z], [b[0] + 0.03, b[1] - 0.02, z]]);
  }
  S.loft(top, SKIN, { closed: false }); S.loft(back, SKIN, { closed: false }); S.loft(rim, SKIN, { closed: false }); S.loft(step, SKIN, { closed: false });

  // The band: its upper edge on the paint, a slope to a crease, below it the dark panel; it runs down the corners and ends in a lip up to the wheel.
  const AT = { T0: [-25.22, 5.5, 0], T1: [-25.18, 5.52, 3.4], T2: [-25.1, 6.02, 4.45], T3: [-24.36, 6.32, 7.0], T4: [-24.0, 6.28, 7.72], T5: [-23.36, 5.72, 8.46], K: [-21.66, 3.36, 9.02], R5: [-18.22, 2.8, 9.68], R6: [-18.14, 2.22, 9.7],
    B0: on(0, 5.22), B1: on(3.95, 5.24), B2: on(4.72, 5.62), B3: on(7.1, 5.92), B4: on(7.62, 5.75), B5: on(7.92, 5.3), B7: [-23.36, 2.5, 8.52], C0: on(0, 4.48), C1: on(4.62, 4.44), H2: on(5.12, 4.72), H3: on(7.2, 4.74), H4: on(7.62, 4.42), H5: on(8.16, 2.52) };
  for (const s of [1, -1]) {
    const c = cage(S.add, AT, s, [-15, 5, 0]), via = (a, b, n = 3) => c.edge(a, b, ...Array.from({ length: n }, (_, i) => { const t = (i + 1) / (n + 1), p = AT[a].map((v, j) => v + (AT[b][j] - v) * t); return on(p[2], p[1]); }));
    c.edge('T0', 'T1', [-25.21, 5.5, 1.7]); c.edge('T2', 'T3', [-24.98, 6.16, 5.3], [-24.68, 6.26, 6.2]); c.edge('T5', 'K', [-22.76, 5.0, 8.73], [-22.24, 4.2, 8.86]); c.edge('K', 'R5', [-20.4, 3.12, 9.34]); c.edge('B7', 'R6', [-21.4, 2.32, 9.12]);
    for (const e of [['B0', 'B1'], ['B1', 'B2', 1], ['B2', 'B3'], ['B3', 'B4', 1], ['B4', 'B5', 1], ['C0', 'C1'], ['C1', 'H2', 1], ['H2', 'H3'], ['H3', 'H4', 1], ['H4', 'H5', 2]]) via(...e); c.edge('B5', 'B7', [-24.02, 4.3, 8.14], [-23.65, 3.3, 8.36]);
    const o = { round: [0.09, 0.14] };
    c.face(['T0', 'T1', 'B1', 'B0'], BAND, o); c.face(['T1', 'T2', 'B2', 'B1'], BAND, o); c.face(['T2', 'T3', 'B3', 'B2'], BAND, o); c.face(['T3', 'T4', 'B4', 'B3'], BAND, { round: 0.2 }); c.face(['T4', 'T5', 'B5', 'B4'], BAND, { round: 0.2 }); c.face(['T5', 'K', 'B7', 'B5'], BAND, { round: [0.09, 0.16] }); c.face(['K', 'R5', 'R6', 'B7'], BAND, { round: 0.12 });
    c.face(['B0', 'B1', 'C1', 'C0'], BAND, o); c.face(['B1', 'B2', 'H2', 'C1'], BAND, o); c.face(['B2', 'B3', 'H3', 'H2'], BAND, o); c.face(['B3', 'B4', 'H4', 'H3'], BAND, { round: 0.1 }); c.face(['B4', 'B5', 'H4'], BAND, { round: 0.1 }); c.face(['B5', 'B7', 'H5', 'H4'], BAND, { round: 0.1 });
    c.build();
    const f = (z, y, d = 0) => { const p = on(z, y, d); return [p[0], p[1], s * p[2]]; };
    S.band([AT.B7, [-21.4, 2.32, 9.12], AT.R6].map(([x, y, z]) => [x, y, s * z]), [AT.B7, [-21.4, 2.32, 9.12], AT.R6].map(([x, y, z]) => [x + 0.1, y + 0.03, s * (z - 0.7)]), DARK, { open: true });
    // The reflector.
    const red = dense([[4.4, 5.36], [4.72, 5.5], [7.42, 5.8], [7.5, 5.72], [7.2, 5.46]], 0.5); S.sheet(red, [], (z, y) => f(z, y, 0.015), RED, { step: 0.7, towards: [-1, 0, 0] }); S.band(red.map(([z, y]) => f(z, y, 0.015)), red.map(([z, y]) => f(5.95 + (z - 5.95) * 1.015, 5.55 + (y - 5.55) * 1.12, -0.01)), DARK);
    // The recess of the two pipes, black inside, with a thin raised edge.
    const hole = [[5.12, 4.72], [7.2, 4.74], [7.62, 4.42], [8.16, 2.52], [5.02, 2.5], [4.62, 4.44]], fine = dense(hole, 0.45), bigger = fine.map(([z, y]) => [6.4 + (z - 6.4) * 0.965, 3.55 + (y - 3.55) * 0.955]);
    S.band(fine.map(([z, y]) => f(z, y, 0)), bigger.map(([z, y]) => f(z, y, -0.06)), DARK, { soft: true }); S.band(bigger.map(([z, y]) => f(z, y, -0.06)), bigger.map(([z, y]) => f(z, y, -1.7)), BLACK); S.sheet(bigger, [], (z, y) => f(z, y, -1.7), BLACK, { step: 2, towards: [-1, 0, 0] });
    // The pipes: leaning squares with round corners and thick lips, cut off at the slant of the bumper.
    for (const four of [[[5.2, 4.14], [6.17, 4.13], [6.6, 2.46], [5.62, 2.46]], [[6.42, 4.12], [7.37, 4.1], [7.78, 2.46], [6.83, 2.46]]]) {
      const ring = (k, out) => Array.from({ length: 28 }, (_, i) => { const a = i / 28 * Math.PI * 2, r = (Math.abs(Math.cos(a)) ** 5 + Math.abs(Math.sin(a)) ** 5) ** -0.2, u = 0.5 + 0.5 * Math.cos(a) * r * k, v = 0.5 - 0.5 * Math.sin(a) * r * (1 - (1 - k) * 0.48), z = (four[0][0] * (1 - u) + four[1][0] * u) * (1 - v) + (four[3][0] * (1 - u) + four[2][0] * u) * v, y = (four[0][1] * (1 - u) + four[1][1] * u) * (1 - v) + (four[3][1] * (1 - u) + four[2][1] * u) * v; return f(z, y, out); });
      S.band(ring(0.99, -1.6), ring(1, 0.12), TIP, { soft: true }); S.band(ring(1, 0.12), ring(0.96, 0.17), LIP, { soft: true }); S.band(ring(0.96, 0.17), ring(0.88, 0.15), LIP, { soft: true }); S.band(ring(0.88, 0.15), ring(0.84, 0.05), LIP, { soft: true }); S.band(ring(0.84, 0.05), ring(0.8, -1.2), BLACK, { soft: true }); S.band(ring(0.8, -1.2), ring(0.02, -1.25), BLACK, { soft: true });
    }
    // The painted middle runs down beside them; its edge and what lies in it.
    const strip = [[0, 4.48], [4.62, 4.44], [5.02, 2.5], [4.48, 2.5], [3.86, 4.0], [3.7, 4.1], [0, 4.1]], side = z => z.map(([a, y, d = 0]) => f(a, y, d));
    S.sheet(dense(strip, 0.5), [], (z, y) => f(z, y, 0.01), SKIN, { step: 0.5, towards: [-1, 0, 0] });
    S.band(side([[0, 4.1, 0.01], [3.7, 4.1, 0.01], [3.86, 4.0, 0.01], [4.48, 2.5, 0.01]]), side([[0, 4.08, -0.7], [3.66, 4.06, -0.7], [3.8, 3.98, -0.7], [4.4, 2.5, -0.7]]), SKIN, { open: true });
    S.band(side([[0, 4.48, 0.01], [4.62, 4.44, 0.01]]), side([[0, 4.52, -0.05], [4.62, 4.48, -0.05]]), DARK, { open: true });
    // Outer mesh and the fin between it and the middle.
    S.mesh([[2.85, 3.92], [3.72, 3.92], [4.18, 2.82], [2.85, 2.82]], (z, y, d) => { const p = on(z, y, d - 0.2); return [p[0], y, s * z]; }, NET, { cell: [0.27, 0.13], bar: 0.07, deep: 0.16, walls: WALL });
    const fin = [2.62, 2.8]; S.loft([[4.1, 0.02], [3.4, 0.22], [2.75, 0.3], [2.35, 0.05]].map(([y, d]) => [f(fin[0], y, d), f(fin[1], y, d), f(fin[1], y, -1), f(fin[0], y, -1)]), DARK, { soft: false });
    // Its lower edge, a thin blade that turns up at the sides.
    S.loft([[0, 2.74], [2.5, 2.74], [4.2, 2.72], [4.5, 2.62]].map(([z, y]) => [f(z, y + 0.05, -0.6), f(z, y + 0.03, 0.06), f(z, y - 0.05, 0.08), f(z, y - 0.09, -0.6)]), DARK, { soft: false });
    // The sill's front end: a blade below the door with its tip turned up.
    const sill = [[11.32, 1.5, 2.62, 10.04], [11.1, 1.48, 2.7, 10.06], [9.75, 1.5, 2.74, 10.08], [8.6, 1.52, 2.14, 10.1], [6.6, 1.55, 1.95, 10.08], [4, 1.6, 1.86, 10.03], [1.6, 1.74, 1.84, 9.9]];
    S.loft(sill.map(([x, low, high, z]) => [[x, low, s * 9.1], [x, low, s * (z - 0.06)], [x, low + 0.05, s * z], [x, Math.min(high - 0.02, low + 0.2), s * z], [x, high, s * (z - 0.22)], [x - 0.05, high - 0.06, s * (z - 0.34)], [x - 0.05, Math.max(low + 0.15, high - 0.5), s * 9.3]]), BAND, { soft: false });
  }
  for (const z of [-2.59, 2.59]) { const ring = (r, d) => Array.from({ length: 14 }, (_, i) => on(z + r * Math.cos(i * Math.PI / 7), 4.86 + r * Math.sin(i * Math.PI / 7), d)); S.band(ring(0.14, 0.004), ring(0.115, 0.02), DARK, { soft: true }); S.band(ring(0.115, 0.02), ring(0.1, 0.004), BLACK, { soft: true }); S.band(ring(0.1, 0.004), ring(0.005, 0.012), BAND, { soft: true }); } // sensors
  // The middle of the diffuser: the reversing light in a bright frame, mesh, black behind.
  const mid = z => (a, y, d = 0) => on(a, y, d + z), at = mid(0), frame = both([[0, 4.08], [2.5, 4.08], [1.95, 3.66], [0, 3.66]]), lens = both([[0, 4.02], [1.86, 4.02], [1.66, 3.74], [0, 3.74]]);
  S.sheet(frame, [lens], (z, y) => at(z, y, 0), DARK, { step: 0.8, towards: [-1, 0, 0] }); S.band(lens.map(([z, y]) => at(z, y, 0)), lens.map(([z, y]) => at(z * 0.96, 3.88 + (y - 3.88) * 0.86, -0.08)), CHROME); S.sheet(lens.map(([z, y]) => [z * 0.96, 3.88 + (y - 3.88) * 0.86]), [], (z, y) => at(z, y, -0.08), CLEAR, { step: 0.8, towards: [-1, 0, 0] });
  S.band(frame.map(([z, y]) => at(z, y, 0)), frame.map(([z, y]) => at(z, y, -0.8)), DARK);
  S.mesh(both([[0, 3.6], [2.5, 3.6], [2.5, 2.82], [0, 2.82]]), (z, y, d) => at(z, y, d - 0.16), NET, { cell: [0.27, 0.13], bar: 0.07, deep: 0.16, walls: WALL });
  S.sheet(dense(both([[0, 4.1], [3.9, 4.1], [4.5, 2.3], [0, 2.3]]), 0.8), [], (z, y) => at(z, y, -0.85), BLACK, { step: 1.2, towards: [-1, 0, 0] });
}

/** What the recess below takes out of the regular car's bumper, seen from behind, a little less than it covers: [z, y]. */
export const CUT = [[-4.7, 5.2], [4.7, 5.2], [4.7, 7.17], [3.48, 7.42], [-3.48, 7.42], [-4.7, 7.17]];
/** The recess of the number plate: a clean trapezoid in the bumper, with the plate standing in it. seen(y, z): x of the regular car's paint from behind. */
export function recess(S, seen, { SKIN, PLATE, FRAME }) {
  const plan = curve([[0, -25.71], [1, -25.69], [2, -25.63], [3, -25.53], [4, -25.385], [5, -25.19]]), lean = line([[5.4, 0.45], [6, 0.3], [6.4, 0.19], [6.7, 0.115], [7, 0.055], [7.4, 0], [7.8, 0.13]]), plain = (z, y) => plan(Math.abs(z)) + lean(y) - 0.03, skin = (z, y) => { const t = Math.min(1, Math.max(0, Math.min(4.75 - Math.abs(z), 7.46 - y, 0.55 * (7.2 - y) + 0.45 * (4.75 - Math.abs(z)) + 0.05)) / 0.5), s = t < 1 ? seen(y, z) : 0; return [(s > -27 && s < -24.5 ? s - 0.006 : plain(z, y)) * (1 - t) + plain(z, y) * t, y, z]; }, floor = (z, y) => [plan(Math.abs(z)) + Math.max(0.36 + (y - 5.45) * 0.27, lean(y) + 0.02), y, z];
  S.sheet([[-4.75, 5.45], [-3.86, 5.45], [-3.16, 7.28], [3.16, 7.28], [3.86, 5.45], [4.75, 5.45], [4.75, 7.2], [3.5, 7.46], [-3.5, 7.46], [-4.75, 7.2]], [], skin, SKIN, { step: 0.5, towards: [-1, 0, 0] });
  const rim = [[-3.86, 5.45], [-3.16, 7.28], [3.16, 7.28], [3.86, 5.45]], open = rim.slice(1).flatMap(([z, y], i) => Array.from({ length: 6 }, (_, k) => [rim[i][0] + (z - rim[i][0]) * k / 5, rim[i][1] + (y - rim[i][1]) * k / 5]));
  for (let i = 0; i + 1 < open.length; i++) { const [p, q] = [open[i], open[i + 1]], low = ([z, y]) => floor(z * 0.93, Math.min(y, 7.2)), way = Math.abs(p[1] - q[1]) < 0.01 ? [-0.3, -0.954, 0] : [-0.42, -0.26, p[0] < 0 ? 0.87 : -0.87]; S.quad(skin(...p), skin(...q), low(q), low(p), SKIN, [way, way, way, way]); }
  S.sheet([[-3.63, 5.45], [-2.97, 7.22], [2.97, 7.22], [3.63, 5.45]], [], floor, SKIN, { step: 0.8, towards: [-1, 0, 0] });
  const ring = (k, d) => [[1, 1], [-1, 1], [-1, -1], [1, -1]].flatMap(([a, b], q) => [0, 0.5, 1].map(t => { const w = (q + t) * Math.PI / 2, z = (a * 1.52 + Math.cos(w) * 0.08) * k, y = 6.36 + (b * 0.74 + Math.sin(w) * 0.08) * (1 - (1 - k) * 1.9); return [-25.47 + (y - 5.55) * 0.19 - d, y, z]; }));
  S.band(ring(1, -0.25), ring(1, 0), FRAME); S.band(ring(1, 0), ring(0.97, 0.02), FRAME); S.band(ring(0.97, 0.02), ring(0.955, 0), PLATE); S.sheet(ring(0.955, 0).map(([, y, z]) => [z, y]), [], (z, y) => [-25.47 + (y - 5.55) * 0.19, y, z], PLATE, { step: 2, towards: [-1, 0, 0] });
}

/** The Track Pack's wing: a blade whose ends sweep forward, hung on two posts, with plates at its ends. */
export function wing(S, { CARBON, DARK, BOLT }) {
  const half = 8.56, at = (z, d) => { const a = (z / half) ** 2; return -22.15 + 1.9 * a - d * (0.92 + 0.13 * a); }, Y = z => 12.6 - 0.08 * (z / half) ** 2;
  const TOP = [[0, -0.34], [0.05, -0.23], [0.17, -0.15], [0.4, -0.125], [0.8, -0.14], [1.3, -0.15], [1.9, -0.125], [2.5, -0.06], [3.05, 0.02], [3.46, 0.1]], UNDER = [[3.49, 0.06], [3.44, 0.01], [3.0, -0.1], [2.5, -0.24], [1.95, -0.39], [1.4, -0.51], [0.9, -0.57], [0.5, -0.56], [0.2, -0.5], [0.05, -0.42]];
  const blade = []; for (let i = 0; i <= 32; i++) { const z = -half + 2 * half * i / 32; blade.push([...TOP, ...UNDER].map(([d, h]) => [at(z, d), Y(z) + h, z])); }
  S.loft(blade, CARBON);
  for (const s of [1, -1]) {
    // The end plates: they lean forward to their lower edge, with round corners.
    const corners = [[-20.2, 12.5], [-23.92, 12.7], [-22.92, 11.05], [-19.2, 11.08]], radius = [0.24, 0.3, 0.42, 0.34], plate = corners.flatMap((p, i) => { const to = q => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); return p.map((v, j) => v + (q[j] - v) * radius[i] / d); }, a = to(corners[(i + 3) % 4]), b = to(corners[(i + 1) % 4]); return [0, 0.17, 0.33, 0.5, 0.67, 0.83, 1].map(t => p.map((v, j) => a[j] * (1 - t) ** 2 + 2 * v * t * (1 - t) + b[j] * t * t)); });
    const small = k => plate.map(([x, y]) => [-21.56 + (x + 21.56) * k, 11.83 + (y - 11.83) * k]), face = (z, k = 1) => small(k).map(([x, y]) => [x, y, s * z]);
    S.band(face(half - 0.02), face(half + 0.05), CARBON); S.band(face(half + 0.05), face(half + 0.08, 0.982), CARBON, { soft: true }); S.sheet(small(0.982), [], (x, y) => [x, y, s * (half + 0.08)], CARBON, { step: 3, towards: [0, 0, s] }); S.sheet(plate, [], (x, y) => [x, y, s * (half - 0.02)], CARBON, { step: 3, towards: [0, 0, -s] });
    // The posts: a leg that leans back from a long foot, an arm forward to the blade, a thin brace down to the toe.
    const z0 = 6.95, base = x => lid(x, z0) - 0.04, post = [[-20.62, base(-20.62)], [-20.68, base(-20.68) + 0.3], [-20.95, base(-20.95) + 0.48], [-22.3, 11.46], [-22.5, 11.64], [-22.55, 12.1], [-22.95, 12.15], [-24.0, 12.24], [-24.03, 11.82], [-23.96, 11.74], [-23.72, 11.72], [-23.36, 11.0], [-23.3, base(-23.3) + 0.2], [-23.62, base(-23.62)]], gaps = [[[-22.66, 11.52], [-22.78, 11.98], [-23.5, 12.02], [-23.42, 11.76]], [[-21.4, base(-21.4) + 0.5], [-22.34, 11.33], [-22.3, 11.18], [-21.98, base(-21.98) + 0.5]]], thick = 0.07;
    for (const t of [1, -1]) S.sheet(post, gaps, (x, y) => [x, y, s * (z0 + t * thick)], DARK, { step: 3, towards: [0, 0, s * t] });
    for (const edge of [post, ...gaps]) S.band(edge.map(([x, y]) => [x, y, s * (z0 - thick)]), edge.map(([x, y]) => [x, y, s * (z0 + thick)]), DARK);
    S.loft([[-20.5, 0.05], [-20.75, 0.24], [-21.6, 0.27], [-22.8, 0.26], [-23.7, 0.2], [-24.0, 0.05]].map(([x, w]) => { const y = base(x) + (x < -23 ? (x + 23) ** 2 * 0.12 : 0); return [[x, y, s * (z0 - w)], [x, y + 0.09, s * (z0 - w * 0.75)], [x, y + 0.14, s * (z0 - w * 0.3)], [x, y + 0.14, s * (z0 + w * 0.3)], [x, y + 0.09, s * (z0 + w * 0.75)], [x, y, s * (z0 + w)]]; }), DARK);
    // The lug under the blade with its three bolts.
    const lug = [[-23.36, 12.2], [-23.94, 12.32], [-23.98, 11.8], [-23.9, 11.72], [-23.6, 11.74], [-23.44, 11.92]]; for (const t of [1, -1]) S.sheet(lug, [], (x, y) => [x, y, s * (z0 + t * 0.1)], DARK, { step: 3, towards: [0, 0, s * t] }); S.band(lug.map(([x, y]) => [x, y, s * (z0 - 0.1)]), lug.map(([x, y]) => [x, y, s * (z0 + 0.1)]), DARK);
    for (const [x, y] of [[-23.62, 12.14], [-23.78, 11.98], [-23.62, 11.84]]) for (const t of [1, -1]) { const ring = (r, d) => Array.from({ length: 6 }, (_, i) => [x + r * Math.cos(i * Math.PI / 3), y + r * Math.sin(i * Math.PI / 3), s * z0 + t * (0.1 + d)]); S.band(ring(0.06, 0), ring(0.06, 0.05), BOLT); const r = ring(0.06, 0.05); for (let i = 1; i < 5; i++) S.add(r[0], r[i], r[i + 1], BOLT); }
  }
}

/** The letters on the front fenders, where the regular car has its emblem. seen(x, y, side): where the paint is, looking from the side. */
export function letters(S, seen, look) {
  const LETTERS = [[[0.94, 0.86], [0.8, 1], [0.12, 1], [0, 0.88], [0, 0.63], [0.12, 0.52], [0.84, 0.48], [0.96, 0.37], [0.96, 0.12], [0.84, 0], [0.14, 0], [0, 0.14]], [[0.94, 0.8], [0.94, 0.88], [0.82, 1], [0.12, 1], [0, 0.88], [0, 0.12], [0.12, 0], [0.82, 0], [0.94, 0.12], [0.94, 0.2]]], [w, h, thick] = [0.5, 0.37, 0.052];
  for (const s of [1, -1]) LETTERS.forEach((way, n) => {
    const line = way.map(([a, b]) => [(a - 0.5) * w + (n - 0.5) * w * 1.32 + b * 0.1, b * h]), side = (i, k) => { const p = line[Math.max(0, i - 1)], q = line[Math.min(line.length - 1, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [line[i][0] - (q[1] - p[1]) / l * k, line[i][1] + (q[0] - p[0]) / l * k]; };
    const at = ([a, b], d) => { const x = 9.0 + s * a, y = 7.5 + b; return [x, y, s * (seen(x, y, s) + d)]; }, row = (k, d) => line.map((_, i) => at(side(i, k), d));
    S.band(row(-thick, 0), row(-thick, 0.05), look, { open: true }); S.band(row(-thick, 0.05), row(thick, 0.05), look, { open: true }); S.band(row(thick, 0.05), row(thick, 0), look, { open: true });
  });
}

/** Which triangles of the regular car the new tail takes the place of: its middle, whether it is dark trim. */
export const wasTail = ([x, y, z], plain) => { const w = Math.abs(z); return (plain && x < -24.6 && y > 5.3 && y < 7.5 && w < 4.7) || (x < -20.6 && y < 5.6 && w < 8.3) || (plain && x < -23.4 && y < 6.15 && w < 8.7) || (plain && x < -18.15 && y < 6.1 && w > 7.9 && y > 1.9); };
