// What the BMW 525i's model leaves out inside: vents, radio, switches, levers, shifter, pedals, door panels, belts. Built by us after photos of a 1990 car with tan leather and five gears (docs/bmw-525i.md).
// In the file's metres, x to the left, y up, z forward; sizes in millimetres of the real car, which is 1.078 times as large as the file.
import { Matrix4 } from 'three';
import { CLOTH, GLASS, LIGHT, METAL, PICTURE, PLAIN } from '../detailed-car.mjs';
import { ball, box, circle, joined, mirrored, pad, pipe, plate, ring, round, rounded, sheet, stand } from '../gt40/kit.mjs';
import { CONSOLE } from './picture.mjs';

/** The real car against the file: wheelbase 2.761 m and 2.561 m. */
export const REAL = 2.761 / 2.561;
const MM = 1 / 1000 / REAL, g = v => [v, v, v];
export const TAN = [0.7, 0.555, 0.415], INK = [0.088, 0.09, 0.094];
const BLACK = [PLAIN, g(0.075)], DARK = [PLAIN, g(0.022)], SATIN = [PLAIN, g(0.11)], GRAIN = [CLOTH.leather, INK], TRIM = [CLOTH.leather, TAN], HIDE = [CLOTH.leather, [0.62, 0.5, 0.39]], GAP = [PLAIN, [0.13, 0.1, 0.075]], STEEL = [METAL, g(0.55)], SHAFT = [METAL, g(0.09)], WHITE = [PLAIN, g(0.82)], MAT = [CLOTH.rug, [0.66, 0.57, 0.42]], WEB = [CLOTH.belt, g(0.1)];
const print = name => [PICTURE, g(0.08), name];

const move = (m, x, y, z = 0, turn = 0, tip = 0, lean = 0) => { const t = new Matrix4().makeTranslation(x * MM, y * MM, z * MM); if (turn) t.multiply(new Matrix4().makeRotationZ(turn)); if (tip) t.multiply(new Matrix4().makeRotationX(tip)); if (lean) t.multiply(new Matrix4().makeRotationY(lean)); return m.clone().multiply(t); };
const apply = (m, [x, y, z]) => { const e = m.elements; return [0, 1, 2].map(j => e[j] * x + e[4 + j] * y + e[8 + j] * z + e[12 + j]); };
const mm = (...l) => l.map(v => v * MM), outline = (w, h, r, n = 3, mid = [0, 0]) => rounded(w * MM, h * MM, r * MM, n, mm(...mid));
/** A block with soft edges; at: its frame. */
const soft = (node, look, at, size, r = 1.5, steps = 2) => pad(node, look, at, mm(...size), r * MM, steps);
const block = (node, look, at, size) => box(node, look, at, mm(...size));
/** The print of a panel on a piece: seen straight from the front of `frame`, w x h millimetres around its middle. */
const printed = (p, frame, w, h) => { const back = frame.clone().invert(); return { ...p, uv: p.pos.map(q => { const [x, y] = apply(back, q); return [0.5 + x / MM / w, 0.5 - y / MM / h]; }) }; };
/** A skin through closed outlines, each a list of points; caps: closed at both ends. */
function loft(node, look, rings, { caps = true, uv } = {}) {
  const rows = rings.map(r => [...r, r[0]]), out = [sheet(node, look, rows, { uv })];
  if (caps) for (const [r, back] of [[rings[0], false], [rings.at(-1), true]]) { const mid = [0, 1, 2].map(j => r.reduce((s, q) => s + q[j], 0) / r.length), loop = [...r, r[0]]; out.push(sheet(node, look, back ? [loop, loop.map(() => mid)] : [loop.map(() => mid), loop], {})); }
  return joined(out);
}
const oval = (m, a, b, n = 14, square = 1) => Array.from({ length: n }, (_, i) => { const t = -i / n * 2 * Math.PI, c = Math.cos(t), s = Math.sin(t), k = v => Math.sign(v) * Math.abs(v) ** square; return apply(m, [a * MM * k(c), b * MM * k(s), 0]); });

/** hit: from surface(). It says where the dash, the console and the doors of the model are. Returns { [part]: pieces }: body, steer (in front of the wheel) and gauges. */
export function fittings(hit) {
  const dash = i => i === 0 || i === 10, ahead = (x, y, which = dash) => hit([x, y, 1.5], [0, 0, 1], which)?.at, below = (x, z, which = i => i === 0) => hit([x, 1.05, z], [0, -1, 0], which)?.at, wall = (z, y) => hit([0.3, y, z], [1, 0, 0], i => i === 2)?.at;
  /** A frame on the surface seen from the driver: x to the right, y up, z out of it. From three places around (x, y). */
  const face = (x, y, w = 0.03, h = 0.012, which) => { const [a, b, c, d] = [ahead(x + w, y, which), ahead(x - w, y, which), ahead(x, y + h, which), ahead(x, y - h, which)], mid = [x, y, (a[2] + b[2]) / 2], u = b.map((v, j) => v - a[j]), v = c.map((q, j) => q - d[j]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; return stand(mid, n); };
  /** The same on something seen from above: y points forward. */
  const top = (x, z, w = 0.02, d = 0.02) => { const [a, b, c, e] = [below(x + w, z), below(x - w, z), below(x, z + d), below(x, z - d)], u = b.map((q, j) => q - a[j]), v = c.map((q, j) => q - e[j]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; return stand([x, (c[1] + e[1]) / 2, z], n, [0, 0, 1]); };
  /** A shut line: a dark thread along places on a surface. */
  const thread = (node, places, look = GAP, r = 0.9) => pipe(node, look, places, r * MM, { seg: 5, smooth: 2 });

  // The vents in the middle: two openings with slats, three thumbwheels.
  const V = face(-0.035, 0.785, 0.1, 0.02), W = 252, H = 62, vents = [];
  const holes = [-1, 1].map(s => outline(92, 45, 3, 2, [s * 54, 0]));
  vents.push(plate('vents', BLACK, move(V, 0, 0, 7), outline(W, H, 5), 18 * MM, { holes: [...holes, ...[-1, 0, 1].map(s => outline(9, 40, 1.5, 2, [s * 111, 0]))], bevel: 1.6 * MM, steps: 2 }));
  vents.push(block('vents', DARK, move(V, 0, 0, 3.4), [W - 6, H - 6, 1]));
  for (const s of [-1, 1]) {
    for (let i = 0; i < 7; i++) vents.push(soft('vents', SATIN, move(V, s * 54, (i - 3) * 6.6, 10, 0, 0.42), [91, 1.5, 9], 0.7, 1));
    for (let i = 0; i < 8; i++) vents.push(block('vents', BLACK, move(V, s * 54 + (i - 3.5) * 11.5, 0, 5.4, 0, 0, s * 0.15), [1, 44, 3.4]));
    vents.push(soft('vents', SATIN, move(V, s * 54 + 6, -6.6, 15.5), [15, 8, 5], 1.2));
  }
  const wheelLike = (node, at, r, wide, n = 22) => joined([round(node, BLACK, move(at, 0, 0, 0, 0, 0, Math.PI / 2), [[0, -wide / 2 * MM], [r * MM, -wide / 2 * MM], [r * MM, wide / 2 * MM], [0, wide / 2 * MM]], n), ...Array.from({ length: n }, (_, i) => { const a = i / n * 2 * Math.PI; return block(node, SATIN, move(at, 0, Math.sin(a) * r, Math.cos(a) * r, 0, -a), [wide * 0.92, 1.6, 1.4]); })]);
  for (const s of [-1, 0, 1]) { vents.push(wheelLike('vents', move(V, s * 111, 0, -3), 18, 8)); vents.push(block('vents', WHITE, move(V, s * 111, 0, 16), [6, 2.4, 1])); }
  vents.push(block('vents', [PLAIN, [0.75, 0.22, 0.08]], move(V, 0, 26, 16.2), [5, 2.4, 0.6]), block('vents', [PLAIN, [0.2, 0.5, 0.8]], move(V, 0, -26, 16.2), [5, 2.4, 0.6]));

  // Radio, on-board computer and heating on one black panel.
  const C = move(face(-0.012, 0.683, 0.09, 0.035), 0, 0, 3.5), radio = [], flat = (look, x, y, w, h, z, deep, r = 1) => printed(soft('radio', look, move(C, x - CONSOLE.w / 2 + w / 2, CONSOLE.h / 2 - y - h / 2, z), [w, h, deep], r, 1), C, CONSOLE.w, CONSOLE.h), PRINT = print('console');
  radio.push(printed(plate('radio', PRINT, C, outline(CONSOLE.w, CONSOLE.h, 3), 7 * MM, { bevel: 0.8 * MM }), C, CONSOLE.w, CONSOLE.h));
  radio.push(flat(PRINT, 16, 8, 182, 54, 3.5, 4), flat(PRINT, 203, 8, 79, 54, 3.5, 4));
  const key = (x, y, w, h, out = 6.6) => radio.push(flat(PRINT, x, y, w, h, out, 4, 0.9));
  for (const y of [34, 44.8]) for (const x of [90, 110, 129.6, 149.2]) key(x, y, 16.5, 7.4);
  key(168, 32.5, 17, 20);
  const cols = [13.5, 27, 40, 53, 66.5];
  for (const c of cols) { key(203 + c - 4, 31, 8, 3.8); key(203 + c - 5.6, 40.6, 11.2, 4.4); key(203 + c - 5.6, 51.2, 11.2, 4.4); }
  key(209, 16.6, 7, 4);
  for (let i = 0; i < 3; i++) { key(33, 72.5 + i * 15.6, 16, 13, 5); radio.push(soft('radio', SATIN, move(C, 131 - 150, 63.5 - 78.5 - i * 15.5, 6), [13, 12, 8], 1.4), block('radio', WHITE, move(C, 131 - 150, 63.5 - 78.5 - i * 15.5, 10.2), [1.7, 8, 0.4])); }
  const spot = (x, y, z = 3.5) => move(C, x - CONSOLE.w / 2, CONSOLE.h / 2 - y, z);
  radio.push(round('radio', SATIN, spot(45, 48, 4), [[12.4, 0], [12.4, 9], [11, 11.4], [9.6, 11.8], [8.8, 11], [0, 10.6]].map(p => mm(...p)), 28)); // volume
  radio.push(soft('radio', SATIN, spot(74, 43.5, 6), [10, 5, 7], 1), soft('radio', SATIN, spot(74, 37, 5), [10, 3, 4], 0.8));
  [[172, 2.35], [212, 2.45], [252, 2.35]].forEach(([x, a]) => { const f = spot(x, 92.5, 3.5); radio.push(round('radio', BLACK, f, [[14.4, 0], [13.8, 4.5], [12.8, 5.6], [0, 5.6]].map(p => mm(...p)), 32), soft('radio', SATIN, move(f, 0, 0, 10, -a), [8, 27, 13], 2.2), block('radio', WHITE, move(move(f, 0, 0, 16.6, -a), 0, 8.5), [1.5, 9, 0.5])); });

  // Beside the gauges: lights and dimmer on the left, fog lamps on the right.
  const switches = [], hood = i => i === 10 || i === 0;
  const board = (x, y, w, list) => {
    const f = face(x, y, 0.02, 0.014, hood);
    switches.push(plate('switches', BLACK, move(f, 0, 0, 1.5), outline(w, 58, 4), 7 * MM, { bevel: 1.4 * MM, steps: 2 }), plate('switches', SATIN, move(f, 0, 0, 5.2), outline(w - 7, 51, 3), 1.6 * MM, { bevel: 0.5 * MM }));
    for (const [at, kind] of list) {
      if (kind === 'dim') { switches.push(block('switches', DARK, move(f, at, -6, 6), [11, 26, 0.6]), wheelLike('switches', move(f, at, -6, -4), 13, 8, 26), printed(block('switches', print('dim'), move(f, at, 15, 6), [11, 11, 0.7]), move(f, at, 15), 12, 12)); continue; }
      switches.push(block('switches', DARK, move(f, at, 0, 6), [19, 46, 0.6]), printed(soft('switches', print(kind), move(f, at, 10, 6.4), [16.5, 22, 2.4], 1), move(f, at, 10), 19, 24), soft('switches', SATIN, move(f, at, -10.5, 8, 0, 0.35), [16.5, 17, 8], 2.4));
    }
  };
  board(0.541, 0.792, 82, [[-24, 'light'], [22, 'dim']]);
  board(0.158, 0.792, 76, [[20, 'fog']]);

  // The grille over the speaker on top of the dash, and those at its ends, one rib after the other.
  const grille = [], lay = (x, z, up) => { const p = hit([x, 1.0, z], [0, -1, 0], i => i === 0).at; return [p[0], p[1] + up * MM, p[2]]; };
  const grid = (corners, count) => { // corners: left front, right front, right back, left back
    const [a, b, c, d] = corners, mix = (p, q, t) => p.map((v, j) => v + (q[j] - v) * t), deep = Math.abs(a[1] - d[1]);
    grille.push(sheet('grille', DARK, [0, 0.5, 1].map(t => Array.from({ length: 5 }, (_, i) => lay(...mix(mix(a, d, t), mix(b, c, t), i / 4), 0.5)))));
    for (let k = 0; k < count; k++) {
      const t = (k + 0.5) / count, p = mix(a, d, t), q = mix(b, c, t), row = (dz, up) => Array.from({ length: 5 }, (_, i) => { const [x, z] = mix(p, q, i / 4); return lay(x, z + dz, up); }), half = deep / count * 0.29;
      grille.push(sheet('grille', SATIN, [row(half, 0.4), row(half * 0.8, 2.6), row(-half * 0.8, 2.6), row(-half, 0.4)], { crease: { rows: [1, 2] } }));
    }
  };
  grid([[0.17, 1.944], [-0.149, 1.944], [-0.155, 1.814], [0.09, 1.832]], 19);
  grid([[0.625, 1.874], [0.55, 1.889], [0.601, 1.816], [0.629, 1.813]], 9);
  grid([[-0.547, 1.889], [-0.63, 1.874], [-0.634, 1.814], [-0.543, 1.813]], 9);

  // Glove box: its lid, its handle, and the two lines of the shelf in front of the shifter.
  const lid = [], onDash = (x, y) => { const p = ahead(x, y, i => i === 0); return [p[0], p[1], p[2] - 0.0002]; }, line = (pts, n = 5) => thread('lines', pts.slice(1).flatMap((b, i) => Array.from({ length: n }, (_, k) => onDash(...pts[i].map((v, j) => v + (b[j] - v) * k / n)))).concat([onDash(...pts.at(-1))]));
  lid.push(line([[-0.186, 0.738], [-0.186, 0.565]]), line([[-0.186, 0.565], [-0.6, 0.565]]), line([[-0.6, 0.565], [-0.6, 0.738]]));
  const grip = face(-0.375, 0.7, 0.02, 0.01, i => i === 0);
  lid.push(plate('handle', BLACK, move(grip, 0, 0, 1), outline(64, 24, 5), 5 * MM, { holes: [outline(54, 15, 3)], bevel: 1 * MM }), block('handle', DARK, move(grip, 0, 0, 0.6), [54, 15, 0.6]), soft('handle', SATIN, move(grip, 0, 3.4, 3, 0, 0.4), [52, 9, 3], 1.2));
  const shelf = face(-0.005, 0.604, 0.06, 0.008, i => i === 0);
  lid.push(soft('shelf', TRIM, move(shelf, 0, -2, 3), [172, 24, 16], 6, 3));
  lid.push(line([[0.152, 0.612], [0.082, 0.612]], 3), line([[-0.092, 0.612], [-0.155, 0.612]], 3));

  // The shifter: a frame, a leather boot in folds, a knob with the gears on it.
  const shift = [], S = top(-0.004, 1.572, 0.03, 0.03), stick = new Matrix4().makeRotationX(0.2), way = z => move(S, 0, 0, 0).multiply(stick).multiply(new Matrix4().makeTranslation(0, 0, z * MM));
  shift.push(plate('shifter', TRIM, move(S, 0, 0, 1.5), outline(128, 132, 24, 5), 9 * MM, { holes: [outline(104, 108, 18, 5)], bevel: 3 * MM, steps: 3 }));
  const N = 40, fold = [];
  for (let k = 0; k <= 12; k++) {
    const t = k / 12, m = way(2 + 66 * t ** 1.25), size = 52 * (1 - t) ** 1.15 + 11, square = 0.55 + 0.45 * Math.min(1, t * 1.6), wrinkle = Math.sin(Math.PI * Math.min(1, t * 1.05)) * 5.2;
    fold.push(Array.from({ length: N }, (_, i) => { const a = -i / N * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a), r = 1 + wrinkle / size * (0.6 * Math.sin(5 * a + 7 * t) + 0.45 * Math.sin(8 * a - 11 * t + 1) + 0.3 * Math.sin(3 * a + 16 * t)), q = v => Math.sign(v) * Math.abs(v) ** square; return apply(m, [size * MM * r * q(c), size * MM * r * q(s) * 1.03, 0]); }));
  }
  shift.push(loft('shifter', HIDE, fold, { caps: false }), round('shifter', SHAFT, way(60), [[7, 0], [6.4, 26]].map(p => mm(...p)), 14));
  const knob = way(82), shape = [[7, 0], [11, 1.5], [17, 8], [21.5, 18], [23.5, 28], [23, 36], [20.6, 42]];
  shift.push(round('shifter', GRAIN, knob, shape.map(p => mm(...p)), 28), round('shifter', STEEL, move(knob, 0, 0, 41.6), [[20.6, 0], [20, 1.2], [19, 1.4]].map(p => mm(...p)), 28));
  shift.push(printed(round('shifter', print('knob'), move(knob, 0, 0, 42.6), [[19.2, 0], [12, 2], [0, 2.7]].map(p => mm(...p)), 28), move(knob, 0, 0, 42.6), 46, 46));
  // Hazard lights and window switches on the ledge beside the tray.
  const Z = top(-0.052, 1.485, 0.02, 0.006), P = top(-0.052, 1.431, 0.02, 0.015);
  shift.push(soft('buttons', BLACK, move(Z, 0, 0, 0.5), [52, 29, 4], 2), printed(soft('buttons', print('hazard'), move(Z, 0, 0, 3), [46, 24, 5], 2.4), Z, 48, 28));
  shift.push(plate('buttons', BLACK, move(P, 0, 0, 1), outline(74, 76, 4), 5 * MM, { bevel: 1.2 * MM }));
  for (const x of [-18, 18]) for (const y of [18, -18]) shift.push(printed(soft('buttons', print('windows'), move(P, x, y, 5.5), [27, 32, 7], 2.6), P, 70, 72));
  shift.push(round('buttons', SATIN, move(P, 0, 0, 3), [[5.6, 0], [5, 4], [0, 4.4]].map(p => mm(...p)), 14));

  // Levers at the steering column. Their heads look at the driver.
  const levers = [], lever = (s, y, name, tip = 0) => {
    const from = [0.355 + s * 0.028, 0.735 + y * 0.3, 1.725], to = [0.355 + s * 0.108, 0.752 + y, 1.69], end = [0.355 + s * 0.178, 0.757 + y + tip, 1.672], along = end.map((v, j) => v - to[j]), l = Math.hypot(...along);
    const f = stand(to, along.map(v => v / l), [0, 1, 0]), at = k => f.clone().multiply(new Matrix4().makeTranslation(0, 0, l * k));
    levers.push(pipe('levers', BLACK, [from, from.map((v, j) => (v + to[j]) / 2 + (j === 2 ? 0.006 : 0)), to], 4.4 * MM, { seg: 10 }));
    const heads = [[0, 7, 7], [0.06, 9, 9], [0.42, 12, 16], [0.45, 11.4, 15.4], [0.47, 12.2, 16.6], [0.94, 12.6, 17], [1, 11, 15]].map(([k, a, b]) => oval(at(k), a, b, 20, 0.42));
    levers.push(loft('levers', BLACK, heads));
    const mid = to.map((v, j) => v + along[j] * 0.62), side = stand(mid, [0.02 * s, 0.16, -1]);
    levers.push(printed(plate('levers', print(name), move(side, 0, 1, 12.6), outline(48, 25, 2), 0.7 * MM), move(side, 0, 1), 50, 27));
  };
  lever(1, 0.004, 'turn', 0.004); lever(-1, 0.004, 'wipe', 0.004); lever(-1, -0.043, 'cruise');
  // The ignition lock.
  levers.push(round('levers', SHAFT, stand([0.296, 0.712, 1.7], [-0.6, 0, -0.8]), [[13, 0], [13, 10], [11, 12], [0, 12]].map(p => mm(...p)), 20));

  // Pedals, hanging from behind the dash, and the ribbed rest for the left foot.
  const pedals = [], tread = (x, y, z, w, h, arm) => {
    const f = stand([x, y, z], [0, 0.42, -1]);
    pedals.push(loft('pedals', SHAFT, [oval(move(f, 0, 0, -4), w / 2, h / 2, 20, 0.5), oval(move(f, 0, 0, 1), w / 2 + 1.5, h / 2 + 1.5, 20, 0.5)]), loft('pedals', BLACK, [oval(move(f, 0, 0, 1), w / 2 + 2, h / 2 + 2, 20, 0.5), oval(move(f, 0, 0, 6), w / 2, h / 2, 20, 0.5)]));
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) pedals.push(round('pedals', SATIN, move(f, (j - 1.5 + (i % 2) * 0.5 - 0.25) * w / 4.6, (i - 2.5) * h / 6.8, 5.6), [[4.4, 0], [2.4, 2], [0, 2.1]].map(p => mm(...p)), 3));
    pedals.push(pipe('pedals', SHAFT, [[x, y, z + 0.004], [x + arm * 0.4, y + 0.05, z + 0.03], [x + arm, y + 0.17, z + 0.035], [x + arm, y + 0.26, z + 0.02]], 5.5 * MM, { seg: 8 }));
  };
  tread(0.44, 0.4, 1.875, 48, 58, 0.012); tread(0.335, 0.41, 1.87, 50, 56, 0.01);
  const gas = stand([0.225, 0.37, 1.93], [0.05, 0.5, -1]);
  pedals.push(soft('pedals', BLACK, gas, [48, 150, 10], 3)); for (let i = 0; i < 6; i++) pedals.push(soft('pedals', SATIN, move(gas, (i - 2.5) * 7.4, 0, 5.5), [3, 142, 3], 1.2, 1));
  const rest = stand([0.585, 0.37, 1.93], [-0.25, 0.55, -1]);
  pedals.push(soft('pedals', TRIM, rest, [74, 260, 14], 4)); for (let i = 0; i < 6; i++) pedals.push(soft('pedals', TRIM, move(rest, (i - 2.5) * 11.4, 0, 7), [6, 246, 5], 2, 1));
  // Mats.
  for (const s of [1, -1]) { const f = stand([s * 0.385, 0.243, 1.69], [0, 1, 0], [0, 0, 1]); pedals.push(plate('mats', MAT, f, outline(450, 560, 45, 5), 12 * MM, { bevel: 4 * MM, steps: 2 })); }

  return { body: [vents, radio, switches, grille, lid, shift, levers, pedals, doors(wall), above(hit)].flat(2), steer: wheel(hit) };
}

/** Door panels, laid onto the flat lining of the model: black top, vent, opener, handle, arm rest, a leather field and a pocket. */
function doors(wall) {
  const flat = new Map(), x = (z, y) => { const k = `${z.toFixed(4)},${y.toFixed(4)}`; if (!flat.has(k)) flat.set(k, Math.max(0.632, wall(z, y)?.[0] ?? 0.64)); return flat.get(k); }, on = (z, y, out = 0) => [x(z, y) - out * MM, y, z], mix = (a, b, t) => a.map((v, j) => v + (b[j] - v) * t);
  /** A cushion between four corners [z, y]: front top, back top, back bottom, front bottom. */
  const cushion = (node, look, [a, b, c, d], high, { nu = 12, nv = 8, edge = 0.12 } = {}) => {
    const puff = t => 1 - (1 - Math.min(1, Math.min(t, 1 - t) / edge)) ** 2.4;
    return sheet(node, look, Array.from({ length: nv + 1 }, (_, r) => Array.from({ length: nu + 1 }, (_, q) => { const ease = t => (t < 0.5 ? 2 * t * t * 0.5 + t * 0.5 : 1 - (2 * (1 - t) ** 2 * 0.5 + (1 - t) * 0.5)), u = ease(q / nu), v = ease(r / nv), [z, y] = mix(mix(a, b, u), mix(d, c, u), v); return on(z, y, high * Math.min(puff(u), puff(v)) - 0.6); })));
  };
  const line = (...pts) => pipe('door lines', GAP, pts.map(([z, y]) => on(z, y, 0.2)), 0.9 * MM, { seg: 5, smooth: 3, tension: 0.2 });
  /** A handle that sweeps down into an arm rest. path: [z, y, how far out, half its depth, half its height]. */
  const sweep = (node, look, path) => {
    const rings = [], steps = 6, P = i => path[Math.max(0, Math.min(path.length - 1, i))];
    for (let i = 0; i < path.length - 1; i++) for (let k = 0; k < steps + (i === path.length - 2 ? 1 : 0); k++) {
      const t = k / steps, q = P(i).map((_, j) => { const [p0, p1, p2, p3] = [P(i - 1)[j], P(i)[j], P(i + 1)[j], P(i + 2)[j]]; return 0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3); });
      rings.push(q);
    }
    return loft(node, look, rings.map(([z, y, out, deep, high], i) => { const a = rings[Math.max(0, i - 1)], b = rings[Math.min(rings.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return oval(stand([x(z, y) - out * MM, y, z], [0, (b[1] - a[1]) / l, (b[0] - a[0]) / l], [1, 0, 0]), high, deep, 18, 0.72); }));
  };
  const facing = (z, y, out = 0) => stand(on(z, y, out), [-1, 0.04, 0]), out = [];
  const vent = (z, y) => {
    const f = facing(z, y, 15); out.push(plate('door vent', BLACK, f, outline(92, 56, 4), 14 * MM, { holes: [outline(80, 44, 2)], bevel: 1.6 * MM, steps: 2 }), block('door vent', DARK, move(f, 0, 0, -5), [82, 46, 1]));
    for (let i = 0; i < 5; i++) out.push(soft('door vent', SATIN, move(f, 0, (i - 2) * 8.6, 1.5, 0, 0.4), [80, 1.8, 10], 0.8, 1));
    out.push(soft('door vent', SATIN, move(f, -6, 0, 8), [20, 10, 5], 1.4));
    const o = facing(z + 0.077, y - 0.004, 11); out.push(round('door vent', BLACK, o, [[29, 0], [28, 7], [25, 9], [22, 6], [20, -1]].map(p => mm(...p)), 28), round('door vent', DARK, o, [[21, 0], [0, 0]].map(p => mm(...p)), 20));
    for (let i = 0; i < 4; i++) out.push(soft('door vent', SATIN, move(o, 0, (i - 1.5) * 9, 1.5, 0, 0.35), [40 - Math.abs(i - 1.5) * 8, 1.6, 8], 0.7, 1));
  };
  const opener = (z, y, w = 150) => { const f = facing(z, y, 9); out.push(plate('opener', BLACK, f, outline(w, 58, 9, 4), 9 * MM, { holes: [outline(w * 0.62, 38, 7, 4, [-w * 0.1, 0])], bevel: 2 * MM, steps: 2 }), block('opener', DARK, move(f, -w * 0.1, 0, -3), [w * 0.64, 40, 1]), soft('opener', SATIN, move(f, -w * 0.1, -3, 3, 0, -0.18), [w * 0.52, 20, 6], 2.6, 3)); };
  // Front door, from the end of the dash to the pillar in the middle.
  out.push(cushion('door top', GRAIN, [[1.8, 0.822], [0.97, 0.822], [0.97, 0.722], [1.8, 0.7]], 15, { nu: 20, nv: 10, edge: 0.22 }));
  vent(1.605, 0.752); opener(1.43, 0.7);
  out.push(sweep('handle', TRIM, [[1.548, 0.722, 12, 12, 16], [1.538, 0.7, 28, 14, 21], [1.512, 0.63, 38, 13, 18], [1.468, 0.55, 40, 15, 18], [1.42, 0.505, 32, 28, 20], [1.36, 0.487, 25, 32, 20], [1.33, 0.484, 24, 32, 20]]), sweep('arm rest', HIDE, [[1.327, 0.484, 24, 32, 21], [1.25, 0.484, 24, 32, 22], [1.12, 0.486, 23, 31, 21], [1.03, 0.488, 20, 27, 18], [1.0, 0.489, 10, 14, 10]]));
  out.push(cushion('door field', HIDE, [[1.47, 0.658], [1.0, 0.664], [1.02, 0.532], [1.415, 0.532]], 11), cushion('door pocket', HIDE, [[1.7, 0.63], [1.545, 0.65], [1.47, 0.385], [1.775, 0.375]], 9, { edge: 0.08 }));
  out.push(cushion('door shelf', TRIM, [[1.79, 0.362], [0.99, 0.372], [1.0, 0.262], [1.78, 0.262]], 26, { edge: 0.2, nu: 16 }), line([1.8, 0.695], [1.4, 0.668], [0.97, 0.678]), line([1.785, 0.37], [1.4, 0.378], [0.98, 0.384]), line([0.975, 0.82], [0.975, 0.6], [0.985, 0.27]));
  // Rear door.
  out.push(cushion('door top', GRAIN, [[0.9, 0.822], [0.42, 0.822], [0.42, 0.735], [0.9, 0.728]], 14, { edge: 0.22 }));
  opener(0.69, 0.7, 120);
  out.push(sweep('handle', TRIM, [[0.81, 0.722, 12, 12, 16], [0.8, 0.7, 27, 13, 20], [0.765, 0.62, 36, 13, 17], [0.71, 0.55, 36, 18, 18], [0.66, 0.52, 28, 28, 20], [0.62, 0.515, 24, 30, 20]]), sweep('arm rest', HIDE, [[0.617, 0.515, 24, 30, 20], [0.54, 0.515, 23, 30, 20], [0.47, 0.518, 12, 16, 12]]));
  out.push(cushion('door field', HIDE, [[0.72, 0.662], [0.45, 0.665], [0.46, 0.56], [0.67, 0.56]], 10));
  return out.flat().flatMap(p => [p, mirrored(p)]);
}

/** Over the driver's head and beside the seats: visors, reading lamp, belts with their buckles. */
function above(hit) {
  const up = (x, z) => hit([x, 1.0, z], [0, 1, 0], i => i === 2)?.at, out = [], CLOTHED = [CLOTH.suede, [0.72, 0.68, 0.6]];
  for (const s of [1, -1]) {
    const [a, b] = [up(s * 0.36, 1.5), up(s * 0.36, 1.38)];
    if (a && b) out.push(soft('visor', CLOTHED, stand([s * 0.37, Math.min(a[1], b[1]) - 0.012, 1.44], [0, -1, (b[1] - a[1]) / -0.12], [0, 0, 1]), [400, 150, 15], 6, 3));
  }
  const lamp = up(0, 1.36);
  if (lamp) { const f = stand(lamp, [0, -1, 0], [0, 0, 1]); out.push(soft('lamp', [PLAIN, [0.62, 0.55, 0.45]], move(f, 0, 0, 5), [150, 74, 16], 5, 3), soft('lamp', [PLAIN, g(0.85)], move(f, 0, 6, 12), [78, 40, 6], 2), ...[-1, 1].map(s => soft('lamp', BLACK, move(f, s * 55, 0, 13), [18, 26, 5], 2))); }
  for (const s of [1, -1]) {
    const run = [[0.59, 1.07, 0.93], [0.6, 0.93, 0.95], [0.612, 0.7, 0.965], [0.612, 0.5, 0.98], [0.6, 0.3, 1.0]];
    out.push(sheet('belt', WEB, run.map(([x, y, z]) => [[s * x, y, z + 24 * MM], [s * x, y, z - 24 * MM]]), {}));
    out.push(soft('belt', BLACK, stand([s * 0.595, 1.075, 0.93], [-s, 0, 0]), [58, 40, 16], 5), soft('belt', STEEL, stand([s * 0.604, 0.62, 0.968], [-s, 0, 0]), [52, 26, 3], 1), soft('belt', BLACK, stand([s * 0.602, 0.645, 0.967], [-s, 0, 0]), [54, 26, 10], 3));
    const f = stand([s * 0.128, 0.5, 1.02], [-s * 0.3, 0.9, 0.3], [0, 0, 1]);
    out.push(soft('buckle', BLACK, move(f, 0, 0, -28), [30, 24, 66], 4), printed(soft('buckle', print('buckle'), move(f, 0, 0, 6), [24, 17, 3], 1.4), f, 26, 20));
  }
  return out;
}

/** The middle of the steering wheel, and the way it looks: at the driver. */
export const WHEEL = { at: [0.355, 0.764, 1.623], tilt: Math.atan2(0.13, 0.32) };
/** On the pad of the wheel: a pressed ring in the middle and two fields of dots to press for the horn. */
function wheel(hit) {
  const n = [0, Math.sin(WHEEL.tilt), -Math.cos(WHEEL.tilt)], frame = stand(WHEEL.at, n), out = [], on = (x, y) => hit(apply(frame, mm(x, y, 150)), n.map(v => -v), i => i === 3);
  const place = (x, y, out = 0) => { const h = on(x, y); return h && stand(h.at.map((v, j) => v + h.n[j] * out * MM), h.n); }, mid = place(0, 0) || move(frame, 0, 0, 30);
  out.push(ring('badge', GRAIN, mid, 31 * MM, 1.6 * MM, [6, 40]), ring('badge', GRAIN, mid, 24 * MM, 1 * MM, [6, 36]));
  for (const s of [-1, 1]) for (let r = 0; r < 6; r++) for (let c = 0; c < 10 - r; c++) { const f = place(s * (92 - c * 4.4), 34 - r * 4.4); if (f) out.push(round('dots', BLACK, f, [[1.5, 0], [1, 0.8], [0, 0.9]].map(p => mm(...p)), 5)); }
  return out;
}
