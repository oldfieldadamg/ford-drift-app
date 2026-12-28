// The GT40's cabin, which the model does not have, after the photos of the Gulf car P/1074 (docs/gt40.md): right-hand drive, hammock seats of black nylon with brass eyelets, the gear lever on the sill by the driver's right hand.
// In metres, x to the left, y up, z forward. The driver sits at x = -0.25.
import { CircleGeometry, Matrix4, Vector3 } from 'three';
import { DIALS, SIZE } from '../../app/src/cockpit/gt40-dials.js';
import { ball, box, circle, joined, mirrored, moved, pad, piece, pipe, plate, ring, round, rounded, sheet, stand } from './kit.mjs';

const PLAIN = 0, METAL = 10, PICTURE = 11;
const SATIN = [METAL, [0.02, 0.02, 0.022]], BLACK = [PLAIN, [0.03, 0.03, 0.032]], DEEP = [PLAIN, [0.014, 0.014, 0.015]], RUBBER = [PLAIN, [0.045, 0.045, 0.047]], PADDED = [PLAIN, [0.038, 0.038, 0.04]];
const CHROME = [METAL, [0.82, 0.83, 0.84]], BRUSHED = [METAL, [0.62, 0.63, 0.63]], BRASS = [METAL, [0.62, 0.45, 0.17]], SILVER = [METAL, [0.8, 0.8, 0.82]];
const RED = [PLAIN, [0.72, 0.09, 0.05]], AMBER = [PLAIN, [0.9, 0.36, 0.05]], BLUE = [PLAIN, [0.05, 0.1, 0.42]], YELLOW = [PLAIN, [0.85, 0.6, 0.12]], BELT = [PLAIN, [0.055, 0.055, 0.058]], DRIVERS = [PLAIN, [0.03, 0.14, 0.5]];
const show = (name, col = [1, 1, 1]) => [PICTURE, col, name];
const NYLON = show('seat', [0.03, 0.03, 0.033]), LEATHER = show('leather', [0.02, 0.02, 0.022]), WOOD = show('wood', [0.35, 0.18, 0.07]), ALU = show('alu', [0.6, 0.62, 0.6]), OLIVE = show('switches', [0.09, 0.11, 0.09]);
export const both = list => list.flatMap(p => [p, mirrored(p)]), soft = t => { const v = Math.min(1, Math.max(0, t)); return v * v * (3 - 2 * v); };
export const along = (from, to, n) => Array.from({ length: n + 1 }, (_, i) => from + (to - from) * i / n);
/** The same surface of a stand's own plane: [x, y, z] in it. */
export const on = (m, q) => new Vector3(...q).applyMatrix4(m).toArray();
/** Away from the edge of a picture, where its neighbour would show through from far off. */
const clear = v => 0.06 + 0.88 * v;
/** A flat band through points. way: across it. */
const band = (node, look, points, half, way = [1, 0, 0]) => sheet(node, look, points.map(q => [-1, 1].map(s => q.map((v, j) => v + way[j] * half * s))));

// ---- Tub: floor, sills with the fuel tanks, bulkheads
export const FLOOR = 0.15, SILL = 0.384, BACK = -0.54, FRONT = 1;
function tub() {
  const across = [[0.47, FLOOR], [0.47, 0.35], [0.476, 0.372], [0.492, SILL], [0.64, SILL + 0.002], [0.8, SILL - 0.004], [0.815, 0.36]];
  const sill = sheet('sill', SATIN, along(BACK, 0.72, 5).map(z => across.map(([x, y]) => [x, y, z])), { crease: { cols: [1, 3] } });
  const deep = sheet('floor', DEEP, [[0.47, 0.72], [0.47, FRONT]].map(([x, z]) => [[x, FLOOR, z], [x, 0.7, z]]));
  const kick = sheet('floor', BLACK, [[0.47, 0.7], [0.47, 0.37]].map(([x, y]) => [[x, y, 0.72], [0.8, y, 0.72 - 0.05]]));
  const plateOf = stand([0.665, SILL + 0.004, -0.14], [0, 1, 0], [0, 0, 1]);
  const filler = [plate('sill', BRUSHED, plateOf, circle(0.078, 28), 0.007, { bevel: 0.0015 }), ...circle(0.066, 10).map(([x, y]) => round('sill', CHROME, plateOf.clone().multiply(new Matrix4().makeTranslation(x, y, 0.003)), [[0, 0.004], [0.004, 0.0035], [0.0052, 0]].reverse(), 6))];
  const rear = [
    sheet('bulkhead', SATIN, [[FLOOR, BACK + 0.02], [0.45, BACK], [0.79, BACK]].map(([y, z]) => along(-0.73, 0.73, 4).map(x => [x, y, z]))),
    pipe('bulkhead', PADDED, [[-0.6, 0.795, BACK], [-0.3, 0.797, BACK], [0, 0.798, BACK], [0.3, 0.797, BACK], [0.6, 0.795, BACK]], 0.016, { seg: 8, smooth: 1 }),
    ...both([sheet('bulkhead', SATIN, [[0.79, 0.5, 0.735], [0.88, 0.49, 0.655], [0.975, 0.45, 0.52]].map(([y, a, b]) => [[a, y, BACK], [b, y, BACK]]))]),
  ];
  return [
    sheet('floor', DEEP, along(BACK, FRONT, 4).map(z => [-0.47, 0, 0.47].map(x => [x, FLOOR, z]))),
    sheet('floor', DEEP, [[-0.47, FLOOR], [0.47, FLOOR]].map(([x, y]) => [[x, y, FRONT], [x, 0.7, FRONT]])),
    ...both([sill, deep, kick, ...filler]), ...rear.flat(2),
  ];
}

// ---- Seats
export const SEAT = [[0.215, 0.165], [0.2, 0.235], [0.17, 0.268], [0.1, 0.243], [0.02, 0.216], [-0.06, 0.2], [-0.13, 0.198], [-0.19, 0.212], [-0.245, 0.25], [-0.295, 0.318], [-0.345, 0.4], [-0.395, 0.49], [-0.445, 0.58], [-0.49, 0.665], [-0.525, 0.74]]; // z and y along its middle
export const reach = SEAT.reduce((l, q, i) => [...l, i ? l[i - 1] + Math.hypot(q[0] - SEAT[i - 1][0], q[1] - SEAT[i - 1][1]) : 0], []);
/** A point on the seat: s metres from its front edge, u across, h above the cloth. */
export function lying(s, u, h) {
  s = Math.min(s, reach.at(-1));
  let i = reach.findIndex(v => v >= s); i = i < 1 ? 1 : i;
  const [a, b] = [SEAT[i - 1], SEAT[i]], t = (s - reach[i - 1]) / (reach[i] - reach[i - 1]), l = Math.hypot(b[0] - a[0], b[1] - a[1]), up = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
  return [u, a[1] + (b[1] - a[1]) * t + up[1] * h, a[0] + (b[0] - a[0]) * t + up[0] * h];
}
function seat(x0, straps) {
  const long = reach.at(-1), out = [], cross = [[0, -0.022], [0.018, 0.022], [0.055, 0.046], [0.1, 0.044], [0.138, 0.022], [0.16, 0.004], [0.3, -0.003], [0.5, -0.007], [0.7, -0.003], [0.84, 0.004], [0.862, 0.022], [0.9, 0.044], [0.945, 0.046], [0.982, 0.022], [1, -0.022]], half = 0.212;
  const rows = SEAT.map((_, i) => { const w = half * (1 - 0.05 * soft((reach[i] - 0.7) / 0.4)), roll = 0.55 + 0.45 * soft(reach[i] / 0.2), wrinkle = i % 2 ? 0.0025 : -0.0015; return cross.map(([u, h]) => lying(reach[i], x0 + (0.5 - u) * 2 * w, h * roll + (u > 0.17 && u < 0.83 ? wrinkle : 0))); });
  out.push(sheet('seat', NYLON, rows, { uv: (r, c) => [cross[Math.round(c * (cross.length - 1))][0], reach[Math.round(r * (rows.length - 1))] / long] }));
  for (let r = 0; r < 7; r++) for (let c = 0; c < 6; c++) {
    const s = 0.3 + r * 0.062, u = x0 + (c - 2.5) * 0.041, [a, b] = [lying(s, u, 0), lying(s, u, 1)], way = b.map((v, j) => v - a[j]);
    out.push(round('eyelet', BRASS, stand(a, way), [[0.0055, -0.002], [0.0085, 0.0035], [0.012, 0]], 9));
  }
  // Belts: over the shoulders, round the hips, into one buckle
  const [belt, clasp] = straps, over = s => [[long, 0.02], [0.95, 0.018], [0.8, 0.022], [0.65, 0.03], [0.5, 0.034], [0.4, 0.03]].map(([d, h], i, l) => lying(d, x0 + s * (0.075 - 0.055 * i / (l.length - 1)), h));
  for (const s of [-1, 1]) {
    out.push(band('belt', belt, over(s), 0.024));
    out.push(band('belt', belt, [[x0 + s * 0.21, 0.24, -0.2], [x0 + s * 0.17, 0.29, -0.16], [x0 + s * 0.09, 0.262, -0.115], [x0 + s * 0.02, 0.246, -0.09]], 0.024, [0, 0.45, 0.9]));
    out.push(...[0.86, 0.6].map(d => { const [a, b] = [lying(d, x0 + s * 0.06, 0.03), lying(d, x0 + s * 0.06, 1)]; return pad('belt', clasp, stand(a, b.map((v, j) => v - a[j]), [0, 1, 0]), [0.054, 0.022, 0.005], 0.002, 1); }));
  }
  out.push(round('belt', CHROME, stand(lying(0.385, x0, 0.034), [0, 0.9, -0.42]), [[0, 0.014], [0.012, 0.014], [0.014, 0.011], [0.027, 0.01], [0.03, 0.006], [0.03, 0]].reverse(), 20));
  return out;
}

// ---- Dash
export const base = x => 0.862 - 0.415 * (Math.abs(x) / 0.79) ** 2.4, lip = x => 0.445 - 0.045 * soft((Math.abs(x) - 0.5) / 0.28);
/** How far the panel with the dials lies behind the edge above it. */
export const sunk = x => 0.006 + 0.024 * soft((0.262 - x) / 0.05) * soft((x + 0.53) / 0.05);
export const face = (x, y) => lip(x) + sunk(x) + (0.72 - y) * 0.09;
function dash() {
  const xs = [-0.775, -0.74, -0.68, -0.6, -0.55, -0.53, -0.51, -0.49, -0.47, -0.4, -0.3, -0.2, -0.1, 0, 0.1, 0.2, 0.215, 0.23, 0.245, 0.262, 0.32, 0.4, 0.5, 0.6, 0.68, 0.74, 0.775];
  const skin = xs.map(x => {
    const b = Math.max(base(x), lip(x) + 0.05), l = lip(x), low = 0.6 - 0.035 * soft((x - 0.24) / 0.08);
    return [[b, 0.718], [b * 0.6 + l * 0.4, 0.746], [l + 0.045, 0.752], [l + 0.016, 0.75], [l + 0.004, 0.744], [l, 0.734], [l + 0.003, 0.725], [l + 0.01, 0.72], [l + 0.004 + sunk(x), 0.717], [face(x, 0.7), 0.7], [face(x, low), low], [face(x, low) + 0.012, low - 0.012], [face(x, low) + 0.12, low - 0.02]].map(([z, y]) => [x, y, z]);
  });
  const out = [sheet('dash', SATIN, skin, { crease: { cols: [8, 10] } })];
  // The switch box under the dials: a sloped plate, painted olive, in a black housing whose left end is round
  const LEFT = 0.212, RIGHT = -0.162, top = [0.606, 0.475], low = [0.552, 0.418], under = [[0.545, 0.4165], [0.538, 0.422], [0.52, 0.53]];
  out.push(sheet('switches', OLIVE, [top, low].map(([y, z]) => [[LEFT, y, z], [RIGHT, y, z]])));
  out.push(sheet('dash', SATIN, [LEFT + 0.002, RIGHT].map(x => [low, ...under].map(([y, z]) => [x, y, z])), { crease: { cols: [2] } }));
  out.push(sheet('dash', SATIN, [[RIGHT, ...top], [RIGHT, ...low], [RIGHT, 0.538, 0.422]].map(([x, y, z]) => [[x, y, z], [x, 0.52, 0.53]])));
  out.push(pipe('dash', SATIN, [[RIGHT, ...top], [RIGHT, ...low]], 0.0035, { seg: 6, smooth: 1 }));
  const bow = along(0, Math.PI / 2, 7).map(a => { const x = LEFT + 0.095 * Math.sin(a), k = Math.cos(a), back = face(x, 0.6) - 0.001; return [[top[0] + 0.02 * (1 - k), Math.min(back, top[1])], low, ...under.slice(0, 2)].map(([y, z], i) => [x, i ? y + (0.585 - y) * (1 - k) * 0.8 : y, i ? z + (back - z) * (1 - k) : z]).concat([[x, 0.52 + 0.045 * (1 - k), 0.53]]); });
  out.push(sheet('dash', SATIN, bow));
  const plane = stand([(LEFT + RIGHT) / 2, (top[0] + low[0]) / 2, (top[1] + low[1]) / 2], [0, top[1] - low[1], low[0] - top[0]], [0, 1, 0]);
  const wide = LEFT - RIGHT, spot = (u, v, h = 0) => plane.clone().multiply(new Matrix4().makeTranslation((u - 0.5) * wide, v, h)), nut = m => [round('toggle', CHROME, m, [[0.0105, 0], [0.0105, 0.0035], [0.0075, 0.005], [0.0065, 0.009], [0.003, 0.0105]], 10)];
  const paddle = (m, lean) => [...nut(m), pad('toggle', RUBBER, m.clone().multiply(new Matrix4().makeRotationX(lean)).multiply(new Matrix4().makeTranslation(0, 0, 0.024)), [0.0125, 0.006, 0.032], 0.0024, 1)];
  const lever = (m, lean) => [...nut(m), round('toggle', CHROME, m.clone().multiply(new Matrix4().makeRotationX(lean)), [[0.0022, 0.006], [0.0036, 0.022], [0.0032, 0.0255], [0, 0.0265]], 8)];
  [0.1, 0.265, 0.43].forEach(u => out.push(...paddle(spot(u, 0.008), -0.35)));
  out.push(...lever(spot(0.595, 0.008), -0.3), ...paddle(spot(0.76, 0.008), -0.35), ...paddle(spot(0.92, 0.008), -0.35));
  // Dials: a black tube with a rounded edge, the face a little inside it
  const dial = (name, x, y, r, tube) => {
    const m = stand([x, y, face(x, y)], [0, 0.1, -1]), [cx, cy, cr] = DIALS[name], R = r * 1.1, disc = piece('dial', show('dials', [0.03, 0.03, 0.03]), new CircleGeometry(r, 36), m.clone().multiply(new Matrix4().makeTranslation(0, 0, tube - 0.007)));
    disc.uv = disc.uv.map(([u, v]) => [(cx + (u * 2 - 1) * cr) / SIZE[0], (cy + (v * 2 - 1) * cr) / SIZE[1]]);
    return [round('bezel', RUBBER, m, [[R + 0.0015, -0.004], [R, tube - 0.004], [R - 0.001, tube - 0.001], [R - 0.003, tube], [r + 0.0008, tube - 0.001], [r, tube - 0.007]], 36), disc];
  };
  const Y = 0.664;
  out.push(...dial('amps', 0.165, Y, 0.0262, 0.024), ...dial('fuel', 0.09, Y, 0.0262, 0.026), ...dial('oil', 0.012, Y, 0.0262, 0.024), ...dial('water', -0.118, Y + 0.002, 0.0262, 0.024), ...dial('revs', -0.206, Y - 0.002, 0.0445, 0.026), ...dial('pressure', -0.3, Y + 0.002, 0.0262, 0.022));
  const at = (x, y, h = 0) => stand([x, y, face(x, y) - h], [0, 0.1, -1]);
  out.push(round('dash', SATIN, at(0.262, Y, 0.004), [[0.052, -0.012], [0.052, 0.001], [0.0505, 0.0022], [0, 0.0022]], 30)); // the hole of the speedometer, blanked: a race car needs none
  out.push(round('knob', RED, at(-0.054, 0.676), [[0.0195, 0], [0.0215, 0.02], [0.0225, 0.024], [0.0205, 0.0245], [0.0165, 0.006], [0.01, 0.0055], [0.0095, 0.013], [0.006, 0.0165], [0, 0.0175]], 24));
  const flat = (node, look, m, w, h) => sheet(node, look, [[[-w / 2, h / 2, 0], [w / 2, h / 2, 0]], [[-w / 2, -h / 2, 0], [w / 2, -h / 2, 0]]].map(r => r.map(q => on(m, q))));
  const sticker = piece('dash', show('exit', [0.9, 0.6, 0.55]), new CircleGeometry(0.0165, 20), at(-0.026, 0.633, 0.001)); out.push(sticker);
  const lamp = (x, y, look, r = 0.0062) => [round('lamp', CHROME, at(x, y), [[r + 0.003, 0], [r + 0.003, 0.004], [r, 0.006]], 14), round('lamp', look, at(x, y), [[r, 0.005], [r * 0.7, 0.0085], [0, 0.0095]], 12)];
  out.push(...lamp(-0.142, 0.626, AMBER), ...lamp(-0.262, 0.627, BLUE));
  // WASH, a lamp, HORN; START below them
  const button = (x, y, look) => [round('button', CHROME, at(x, y), [[0.0115, 0], [0.0115, 0.006], [0.0085, 0.009], [0.0085, 0.013], [0.006, 0.013]], 14), round('button', look, at(x, y), [[0.0065, 0.012], [0.0065, 0.016], [0.005, 0.018], [0, 0.0182]], 12)];
  out.push(...button(-0.375, 0.69, BLACK), ...button(-0.412, 0.695, RED), ...button(-0.448, 0.7, [PLAIN, [0.75, 0.74, 0.7]]), flat('dash', show('tape', [0.05, 0.05, 0.05]), at(-0.412, 0.668, 0.001), 0.098, 0.0165), ...button(-0.468, 0.618, BLACK), flat('dash', show('start', [0.05, 0.05, 0.05]), at(-0.468, 0.599, 0.001), 0.036, 0.012));
  // The plate with the ignition switches beside the column
  const ign = stand([-0.385, 0.583, 0.436], [0, 0.38, -0.92]), corner = Array.from({ length: 8 }, (_, i) => { const a = i / 7 * Math.PI / 2; return [0.012 + 0.066 * Math.sin(a), -0.022 + 0.066 * Math.cos(a)]; });
  out.push(plate('switches', ALU, ign, [[-0.078, 0.044], [-0.078, -0.044], [0.078, -0.044], ...corner.reverse()], 0.004, { bevel: 0.0008 }));
  out.push(sheet('dash', SATIN, [[-0.085, 0.05], [0.085, 0.05], [0.085, -0.05], [-0.085, -0.05], [-0.085, 0.05]].map(([x, y]) => [[x, y, -0.003], [x * 1.05, y * 1.05 + 0.01, -0.06]].map(q => on(ign, q)))));
  for (const x of [-0.036, -0.012, 0.018]) out.push(...lever(ign.clone().multiply(new Matrix4().makeTranslation(x, 0.006, 0.002)), 0.45));
  // Air: a ball in a ring at each end
  for (const x of [0.655, -0.6]) {
    const m = stand([x, 0.645, lip(x) + sunk(x) - 0.004], [-Math.sign(x) * 0.25, 0.05, -1]);
    out.push(ring('vent', SATIN, m, 0.036, 0.0065, [6, 22]), moved(ball('vent', RUBBER, undefined, 0.0335, [16, 8]), m), round('vent', DEEP, m, [[0.02, 0.0275], [0.0185, 0.0205], [0, 0.0205]], 16), round('vent', YELLOW, m, [[0.007, 0.02], [0.0075, 0.031], [0.005, 0.034], [0, 0.0345]], 10));
  }
  // The passenger's hatch
  const lid = stand([0.46, 0.648, lip(0.46) + sunk(0.46) + 0.0035], [0, 0.09, -1]);
  out.push(plate('dash', SATIN, lid, rounded(0.21, 0.098, 0.006, 2), 0.004, { bevel: 0.0012 }), ...[-1, 1].map(s => round('dash', CHROME, lid.clone().multiply(new Matrix4().makeTranslation(s * 0.07, 0.034, 0.002)), [[0.0065, 0], [0.0055, 0.002], [0, 0.0025]], 10)));
  return out.flat();
}

// ---- Steering wheel, column, stalk, gear lever, handbrake, pedals
export const WHEEL = { at: [-0.265, 0.612, 0.215], way: [0, 0.3, -0.954], R: 0.165 };
function controls() {
  const m = stand(WHEEL.at, WHEEL.way), out = [], r = WHEEL.R, rim = ring('steering', LEATHER, m, r, 0.0142, [10, 48]);
  rim.uv = rim.uv.map(([u, v]) => [Math.abs((u * 4) % 2 - 1), v].map(clear));
  out.push(rim);
  for (const a of [0.12, Math.PI - 0.12, -Math.PI / 2]) {
    const turn = m.clone().multiply(new Matrix4().makeRotationZ(a));
    out.push(moved(plate('steering', BRUSHED, undefined, [[0.02, 0.021], [0.02, -0.021], [0.06, -0.0165], [0.118, -0.0125], [r - 0.006, -0.012], [r - 0.006, 0.012], [0.118, 0.0125], [0.06, 0.0165]], 0.0045, { bevel: 0.0008 }), turn.clone().multiply(new Matrix4().makeTranslation(0, 0, -0.012))));
    out.push(moved(sheet('steering', LEATHER, [[0.122, 0.0132, 0.004], [0.138, 0.0145, 0.0065], [r - 0.004, 0.021, 0.0125]].map(([x, w, h]) => along(0, 2 * Math.PI, 10).map(t => [x, w * Math.cos(t), h * Math.sin(t) - 0.0105 * (1 - soft((x - 0.13) / 0.03))]))), turn)); // leather drawn over the end of the spoke
  }
  out.push(round('steering', BRUSHED, m, [[0.044, -0.022], [0.044, -0.006], [0.042, -0.0045], [0.029, -0.0045], [0.0285, -0.001], [0.026, 0.0005], [0.012, -0.001], [0, -0.0018]], 30));
  for (const [x, y] of circle(0.0365, 6)) out.push(round('steering', CHROME, m.clone().multiply(new Matrix4().makeTranslation(x, y, -0.0055)), [[0.0046, 0], [0.0046, 0.004], [0.0036, 0.005], [0, 0.005]], 6));
  const behind = d => on(m, [0, 0, -d]);
  out.push(...pipe('column', BLACK, [behind(0.045), behind(0.24)], 0.0215, { seg: 14, smooth: 1, ends: true }), ...pipe('column', BRUSHED, [behind(0.0235), behind(0.05)], 0.014, { seg: 10, smooth: 1 }), pad('column', BLACK, m.clone().multiply(new Matrix4().makeTranslation(0.012, -0.004, -0.085)), [0.062, 0.052, 0.06], 0.008, 1));
  const root = on(m, [-0.02, 0, -0.085]);
  out.push(...pipe('stalk', CHROME, [root, [root[0] + 0.06, root[1] - 0.004, root[2] - 0.004], [root[0] + 0.15, root[1] - 0.014, root[2] - 0.02]], 0.0028, { seg: 7, smooth: 2 }), ...pipe('stalk', BLACK, [[root[0] + 0.14, root[1] - 0.0129, root[2] - 0.0182], [root[0] + 0.168, root[1] - 0.016, root[2] - 0.0236]], 0.0048, { seg: 8, smooth: 1, ends: true }));
  // Gear lever, right of the driver, in an open gate
  const gate = stand([-0.555, SILL + 0.004, 0.09], [0, 1, 0], [0, 0, 1]), slot = (x, y, w, h) => [[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]].reverse();
  out.push(plate('gate', CHROME, gate, rounded(0.082, 0.128, 0.006, 2), 0.004, { holes: [slot(-0.022, 0, 0.012, 0.096), slot(0, 0, 0.012, 0.096), slot(0.022, 0, 0.012, 0.096)], bevel: 0.0008 }), sheet('gate', DEEP, [[-1, 1], [1, 1]].map(([x]) => [-1, 1].map(y => on(gate, [x * 0.036, y * 0.055, -0.0025])))), box('gate', CHROME, gate.clone().multiply(new Matrix4().makeTranslation(0, 0, 0.0005)), [0.05, 0.012, 0.003]));
  const foot = [-0.555, SILL, 0.085], head = [-0.54, SILL + 0.122, 0.066], up = head.map((v, j) => v - foot[j]);
  out.push(...pipe('lever', CHROME, [foot, head], 0.0055, { seg: 10, smooth: 1 }));
  const knob = round('lever', WOOD, stand(head, up), [[0.007, -0.004], [0.0105, 0.002], [0.016, 0.014], [0.0195, 0.028], [0.0198, 0.038], [0.0165, 0.047], [0.009, 0.052], [0, 0.053]], 18);
  out.push({ ...knob, uv: knob.uv.map(q => q.map(clear)) });
  // Handbrake under the middle of the dash, its grip wrapped in tape
  const hinge = [0.02, 0.5, 0.5], end = [0.062, 0.335, 0.25], mix = t => hinge.map((v, j) => v + (end[j] - v) * t);
  out.push(...pipe('handbrake', BLACK, [hinge, mix(0.55)], 0.0105, { seg: 8, smooth: 1 }), pad('handbrake', BLACK, stand(mix(0.02), [0, 0, 1]), [0.04, 0.07, 0.05], 0.006, 1));
  out.push(round('handbrake', RUBBER, stand(mix(0.5), end.map((v, j) => v - hinge[j])), along(0, 0.14, 14).map((h, i) => [i % 2 ? 0.0165 : 0.0148, h]), 12), round('handbrake', CHROME, stand(mix(0.965), end.map((v, j) => v - hinge[j])), [[0.013, 0], [0.013, 0.006], [0.0075, 0.012], [0.0065, 0.018], [0, 0.0195]], 12));
  // The folded bracket between the seats, seat belts bolted to it
  out.push(sheet('bracket', BLACK, [[0.232, 0.152], [0.205, 0.33], [0.196, 0.345], [0.16, 0.35], [0.045, 0.235], [-0.04, 0.2], [-0.2, 0.215]].map(([z, y]) => [-0.036, 0.036].map(x => [x, y, z])), { crease: { rows: [1, 3] } }), ...both([sheet('bracket', BLACK, [[0.205, 0.33], [0.16, 0.35], [0.045, 0.235]].map(([z, y]) => [[0.036, y, z], [0.036, y - 0.028, z - 0.002]]))]));
  // Pedals: hinged at the floor, drilled
  const pedal = (x, w, h, lean) => { const p = stand([x, 0.17 + h / 2, 0.815 - lean / 2], [0, lean, -h]); return [plate('pedal', BRUSHED, p, rounded(w, 0.075, 0.008, 2, [0, h / 2 - 0.037]), 0.006, { bevel: 0.001, holes: [-1, 0, 1].flatMap(i => [-1, 1].map(j => circle(0.0055, 7, [i * w * 0.3, h / 2 - 0.037 + j * 0.016]).reverse())) }), box('pedal', BLACK, p.clone().multiply(new Matrix4().makeTranslation(0, -0.02, -0.006)), [0.016, h, 0.008])]; };
  out.push(...pedal(-0.15, 0.058, 0.2, 0.05), ...pedal(-0.245, 0.062, 0.2, 0.05), ...pedal(-0.345, 0.045, 0.17, 0.06), ...pipe('pedal', BRUSHED, [[-0.42, 0.172, 0.825], [-0.09, 0.172, 0.825]], 0.009, { seg: 8, smooth: 1 }));
  out.push(...both([]), ...pipe('pedal', BRUSHED, [[0.1, 0.24, 0.84], [0.42, 0.24, 0.84]], 0.011, { seg: 8, smooth: 1 }), ...[0.12, 0.4].map(x => box('pedal', BLACK, [x, 0.2, 0.85], [0.02, 0.1, 0.012])));
  return out.flat();
}

// ---- Roll cage, mirror, fire extinguisher
function fixed() {
  const tube = (points, o = {}) => pipe('cage', PADDED, points, 0.0195, { seg: 9, smooth: 3, tension: 0.35, ...o });
  const box3 = [0.52, 0.42, 0.63];
  return [
    ...tube([[0.7, 0.385, -0.47], [0.665, 0.6, -0.47], [0.585, 0.82, -0.465], [0.5, 0.93, -0.46], [0.38, 0.963, -0.46], [0, 0.968, -0.46], [-0.38, 0.963, -0.46], [-0.5, 0.93, -0.46], [-0.585, 0.82, -0.465], [-0.665, 0.6, -0.47], [-0.7, 0.385, -0.47]]),
    ...both([...tube([[0.49, 0.935, -0.45], [0.497, 0.95, -0.1], [0.5, 0.935, 0.12], [0.555, 0.85, 0.3], [0.645, 0.74, 0.475]]), ...[-0.02, 0.1].map(z => round('cage', RUBBER, stand([0.498, 0.948 - (z > 0 ? 0.004 : 0), z], [0, z > 0 ? -0.05 : 0, 1]), [[0.0197, -0.012], [0.0207, -0.011], [0.0207, 0.011], [0.0197, 0.012]], 10))]),
    // Mirror over the windscreen, turned to the driver
    ...[stand([-0.02, 0.897, 0.27], [-0.1, -0.02, -1])].flatMap(m => [plate('mirror', BLACK, m, rounded(0.262, 0.07, 0.02, 4), 0.018, { bevel: 0.004 }), plate('mirror glass', SILVER, m.clone().multiply(new Matrix4().makeTranslation(0, 0, 0.0095)), rounded(0.248, 0.058, 0.016, 4), 0.001)]),
    ...pipe('mirror', BLACK, [[-0.02, 0.905, 0.283], [-0.01, 0.945, 0.3]], 0.006, { seg: 7, smooth: 1 }),
    round('extinguisher', RED, stand(box3, [0.1, 0.94, 0.25]), [[0, -0.075], [0.022, -0.075], [0.026, -0.068], [0.026, 0.055], [0.018, 0.072], [0.009, 0.078]], 18), round('extinguisher', BLACK, stand([0.528, 0.495, 0.65], [0.1, 0.94, 0.25]), [[0.009, 0], [0.012, 0.004], [0.012, 0.018], [0, 0.02]], 10),
    band('extinguisher', CHROME, [[0.55, 0.42, 0.6], [0.52, 0.42, 0.597], [0.49, 0.42, 0.61]], 0.006, [0, 1, 0]),
  ].flat();
}

/** The inner side of the left door: a black moulding with a deep pocket. */
function door() {
  const zs = [-0.515, -0.49, -0.4, -0.36, -0.33, -0.3, -0.15, 0, 0.15, 0.27, 0.3, 0.33, 0.36, 0.44, 0.49, 0.515], ys = [0.392, 0.42, 0.445, 0.462, 0.485, 0.52, 0.56, 0.6, 0.622, 0.642, 0.665, 0.69, 0.706, 0.714];
  const skin = y => (y < 0.55 ? 0.812 + (y - 0.39) * 0.09 : 0.8264 - (y - 0.55) * 0.23), inside = (z, y) => { const px = Math.max(0, Math.abs(z + 0.015) - 0.285) / 0.06, py = Math.max(0, Math.abs(y - 0.553) - 0.045) / 0.06; return 1 - soft(Math.hypot(px, py)); };
  const card = sheet('door card', SATIN, zs.map(z => ys.map(y => { const edge = Math.min(1, (0.515 - Math.abs(z)) / 0.025), top = soft((y - 0.69) / 0.024); return [skin(y) - 0.045 * edge * (1 - top * 0.9) + 0.038 * inside(z, y), y, z]; })));
  return [card, ...pipe('door card', CHROME, [[0.762, 0.655, 0.2], [0.748, 0.657, 0.215], [0.748, 0.657, 0.29], [0.762, 0.655, 0.305]], 0.0035, { seg: 7, smooth: 1 })].flat();
}

export const cabin = () => [
  ['body', [...tub(), ...seat(0.245, [BELT, CHROME]), ...seat(-0.25, [DRIVERS, BRASS]), ...dash(), ...controls(), ...fixed()]],
  ['door_l', door()], ['door_r', door().map(mirrored)],
];
