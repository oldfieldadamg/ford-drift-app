// The inside of the Nissan Silvia S13, which its model does not have: built by us after photos of an untouched right-hand-drive car of 1992 (docs/silvia-s13.md).
// Here: dash, gauges' hood, centre stack, console, steering wheel, controls. tools/silvia/trim.mjs has seats, doors, floor, lining and belts.
// In the file's metres, which are the real car's: x to the left, y up, z forward. The driver sits on the right, so x is below 0 there.
import { cut, joined, mirrored, pipe, plate, ring, round, sheet, stand } from '../gt40/kit.mjs';
import { CLOTH, METAL, PICTURE, PLAIN } from '../detailed-car.mjs';
import { surface } from '../bmw/surface.mjs';
import { CONSOLE } from './picture.mjs';
import { MM, apply, block, clamp, curve, ease, facing, loft, mix, move, outline, oval, pillow, printed, soft, table, vent } from './shapes.mjs';
import { trim } from './trim.mjs';

const g = (r, h = r, b = r) => [r, h, b], mm = (...l) => l.map(v => v * MM);
/** Every look of the inside. The dash is one soft grained skin of dark charcoal; what is worked by hand is smoother and blacker. */
export const LOOK = {
  GRAIN: [CLOTH.leather, g(0.125, 0.127, 0.133)], TRIM: [CLOTH.leather, g(0.1, 0.101, 0.105)], HIDE: [CLOTH.leather, g(0.06)], TWEED: [CLOTH.tweed, g(0.5, 0.5, 0.505)], WEAVE: [CLOTH.tweed, g(0.37, 0.37, 0.374)], RUG: [CLOTH.rug, g(0.25, 0.247, 0.243)], ROOF: [CLOTH.suede, g(0.6, 0.6, 0.59)], WEB: [CLOTH.belt, g(0.12, 0.13, 0.13)],
  SATIN: [PLAIN, g(0.115, 0.116, 0.12)], DULL: [CLOTH.leather, g(0.07)], BLACK: [PLAIN, g(0.06)], DARK: [PLAIN, g(0.022)], GLOSS: [METAL, g(0.035)], STEEL: [METAL, g(0.62)], CHROME: [METAL, g(0.82)], SHAFT: [METAL, g(0.1)], WHITE: [PLAIN, g(0.82)], SEAM: [PLAIN, g(0.05)],
};
const { GRAIN, TRIM, HIDE, TWEED, SATIN, DULL, BLACK, DARK, GLOSS, STEEL, CHROME, SHAFT, SEAM } = LOOK, print = name => [PICTURE, g(0.08), name], VENT = { FRAME: SATIN, SLAT: BLACK, HOLE: DARK };

/** Where the driver sits, how the wheel stands, and the panel of the gauges: its middle, width and height, and how it leans. */
export const DRIVER = -0.355, EYE = [DRIVER, 1.1, -0.285], WHEEL = { at: [DRIVER, 0.782, 0.262], tilt: 0.4 };
export const GAUGES = { x: DRIVER, y: 0.823, z: 0.497, w: 0.412, h: 0.1155, lean: 0.2 };

// ---- The dash: one skin from the windscreen over the edge and down to the knees. Rows go from the left door to the right one; a hump over the gauges.
const REACH = 0.722, glassAt = x => 0.8 - 0.22 * Math.abs(x) ** 2.2, glassUp = table([[0, 0.842], [0.45, 0.828], [0.72, 0.806]]);
const PLAINLY = [[-0.02, -0.006], [-0.1, 0.004], [-0.21, 0.001], [-0.3, -0.022], [-0.352, -0.068], [-0.376, -0.122], [-0.38, -0.17], [-0.362, -0.214], [-0.318, -0.238], [-0.24, -0.244]]; // from the foot of the windscreen: back and up
const HUMP = [[-0.02, -0.004], [-0.11, 0.024], [-0.21, 0.062], [-0.31, 0.088], [-0.38, 0.086], [-0.412, 0.058], [-0.418, -0.03], [-0.412, -0.11], [-0.392, -0.19], [-0.34, -0.232]];
const hump = x => { const d = Math.abs(x - DRIVER); return ease((0.335 - d) / 0.15); };
const wing = x => (x > 0 ? ease((0.31 - x) / 0.17) : ease((x + 0.16) / 0.16)); // towards the console the lower edge sweeps down
function across(x) {
  const k = hump(x), w = wing(x), z = glassAt(x), y = glassUp(Math.abs(x)), side = ease((Math.abs(x) - 0.6) / 0.12), pts = PLAINLY.map((p, i) => { const [a, b] = mix(p, HUMP[i], k), low = clamp((i - 5) / 3); return [z + a * (1 - 0.1 * side) + low * w * 0.02, y + b - low * w * 0.13]; });
  return curve([[z + 0.015, y - 0.012], ...pts], 44, { tension: 0.5 }).map(([a, b]) => [x, b, a]);
}
const rowsOf = (from, to, n) => Array.from({ length: n + 1 }, (_, i) => across(from + (to - from) * i / n));
/** The opening in front of the gauges, from the driver's seat: round above, flat below. [x, y], from its lower left corner over the top. */
const ARCH = curve([[0.243, 0.742], [0.238, 0.79], [0.212, 0.842], [0.15, 0.886], [0.06, 0.9075], [-0.06, 0.9075], [-0.15, 0.886], [-0.212, 0.842], [-0.238, 0.79], [-0.243, 0.742]], 44).map(([a, y]) => [DRIVER + a, y]);
const archTop = x => { for (let i = 1; i < ARCH.length; i++) { const [a, b] = [ARCH[i - 1], ARCH[i]]; if ((a[0] - x) * (b[0] - x) <= 0 && a[0] !== b[0]) return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } return -1; };
/** Left and right end of the driver's lower panel, which is a piece of its own. */
const KNEE = { l: -0.118, r: -0.598, top: 0.742 };

function dash(out) {
  const skin = facing(sheet('dash', GRAIN, rowsOf(REACH, -REACH, 150)), [0, 0.6, -1]);
  // Cut out: what lies in the arch, and the driver's side below it.
  const [rest] = cut(skin, ([x, y, z]) => (z > 0.5 ? -1 : Math.min(x < KNEE.l && x > KNEE.r ? 1 : -Math.min(Math.abs(x - KNEE.l), Math.abs(x - KNEE.r)) * 20, Math.max(archTop(x) - y, KNEE.top - y) * 20)));
  out.push(rest);
  const at = surface({ pos: Float32Array.from(skin.pos.flat()), nor: Float32Array.from(skin.nor.flat()), idx: skin.idx }), on = (x, y) => at.hit([x, y, -0.5], [0, 0, 1])?.at[2] ?? 0.4;
  // The lip of the hood, rolled in, and the dark tunnel behind it.
  const edge = ARCH.map(([x, y]) => [x, y, on(x, y)]), G = GAUGES, back = edge.map(([x, y]) => [G.x + (x - G.x) * 0.93, G.y + (y - G.y) * 0.86 - 0.004, G.z + 0.004 + (y - G.y) * G.lean]);
  out.push(pipe('dash lip', GRAIN, edge.filter((_, i) => i % 2 === 0), 0.0065, { seg: 8, smooth: 2 }));
  const inwards = [0, 0.12, 0.5, 1].map((t, i) => edge.map((p, k) => { const q = mix(p, back[k], t); return [q[0], q[1] - (i ? 0.004 : 0), q[2]]; }));
  out.push(facing(sheet('hood inside', [PLAIN, g(0.045)], inwards), [0, -1, 0]));
  const shelf = [[KNEE.l - 0.004, on(KNEE.l, KNEE.top)], [KNEE.r + 0.004, on(KNEE.r, KNEE.top)]];
  out.push(facing(sheet('hood inside', [PLAIN, g(0.018)], [0, 0.5, 1].map(t => [0, 0.25, 0.5, 0.75, 1].map(u => { const x = shelf[0][0] + (shelf[1][0] - shelf[0][0]) * u; return [G.x + (x - G.x) * (1 - 0.07 * t), KNEE.top + 0.008 * t, 0.396 + (G.z - 0.4) * t]; }))), [0, 1, 0]));
  return { hit: at.hit, on };
}

/** A frame on the skin at (x, y), as the driver sees it: x to the right, y up, z out of it. */
const faceOn = ({ hit }) => Object.assign((x, y, w = 0.03, h = 0.012) => { const q = (a, b) => hit([a, b, -0.5], [0, 0, 1])?.at, [a, b, c, d] = [q(x + w, y), q(x - w, y), q(x, y + h), q(x, y - h)], u = b.map((v, j) => v - a[j]), v = c.map((r, j) => r - d[j]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; return stand(q(x, y), n); }, { hit });

/** Opens the dash's skin where something is set into it: a rounded rectangle of w x h millimetres in the frame `at`, with walls down to its ground. */
function well(out, face, at, w, h, r, { deep = 0, look = GRAIN } = {}) {
  const back = at.clone().invert(), wide = w * MM / 2, high = h * MM / 2, round = r * MM, far = q => { const [x, y, z] = apply(back, q), a = Math.abs(x) - wide + round, b = Math.abs(y) - high + round; return Math.abs(z) > 0.07 ? 1 : (a > 0 && b > 0 ? Math.hypot(a, b) : Math.max(a, b)) - round; };
  out[0] = cut(out[0], far)[1];
  const e = at.elements, way = [-e[8], -e[9], -e[10]], line = curve(outline(w, h, r, 5).map(p => [...p]), 72, { closed: true, tension: 0.01 }), low = line.map(([x, y]) => apply(at, [x, y, deep * MM])), top = low.map(p => face.hit(p.map((v, j) => v - way[j] * 0.09), way)?.at || p);
  out.push({ ...facing(sheet('dash', look, [[...top, top[0]], [...top, top[0]].map((p, i) => mix(p, low[i % 72], 0.12).map((v, j) => v)), [...low, low[0]]]), [0, 1, -1]) });
}

/** Below the gauges: a black panel with two vents beside the steering column, switches at both ends, and the cover over the knees. */
function driverSide(out, face) {
  const { l, r, top } = KNEE, mid = (l + r) / 2, w = l - r, panel = stand([mid, top - 0.052, 0.398], [0, 0.1, -1]), P = (x, y, z = 0) => move(panel, x, y, z);
  out.push(plate('knee panel', DULL, P(0, 0, 0), outline(w * 1000 - 2, 108, 8), 12 * MM, { holes: [outline(94, 46, 5, 3, [-112, 6]), outline(94, 46, 5, 3, [112, 6])], bevel: 2 * MM, steps: 2 }));
  for (const s of [-1, 1]) out.push(...vent(P(s * 112, 6, 1), 92, 44, VENT, { r: 6, rim: 4, slats: 5, vanes: 5 }));
  // The pods stand out towards the driver: hazard lights on the left, rear window and fog lamps on the right.
  const pod = (x, tilt, list, high) => {
    const f = P(x, 6, 16, 0, 0.05, tilt); out.push(soft('switches', SATIN, move(f, 0, 0, -4), [46, high + 14, 34], 7, 3));
    list.forEach(([name, y, h, look]) => { out.push(soft('switches button', look || GLOSS, move(f, 0, y, 12), [36, h, 9], 3, 2)); if (name === 'hazard') out.push(printed(round('switches button', print('hazard'), move(f, 0, y + 6, 16), [[11, 0], [10.4, 5], [9, 6.4], [0, 6.8]].map(p => mm(...p)), 26), move(f, 0, y + 6), 23, 23)); else if (name) out.push(printed(round('switches button', print(name), move(f, 0, y, 15.4), [[9.6, 0], [9, 1.6], [0, 1.9]].map(p => mm(...p)), 24), move(f, 0, y), 20, 20)); });
  };
  pod(-203, 0.35, [['hazard', 20, 44], ['', -26, 40, BLACK]], 92);
  pod(196, -0.12, [['defog', 22, 38], ['fog', -22, 38]], 86);
  // The cover rolls away under the dash.
  const roll = [[-0.053, 0.398], [-0.075, 0.402], [-0.12, 0.42], [-0.16, 0.452], [-0.17, 0.52]], rows = curve(roll, 12).map(([dy, z]) => [0, 0.2, 0.4, 0.6, 0.8, 1].map(t => [l + (r - l) * t, top - 0.052 + dy + 0.002, z]));
  out.push(facing(sheet('knee panel', TRIM, rows), [0, -0.3, -1]));
  // The upright vent at the outer end, set into the dash's own skin.
  well(out, face, face(-0.655, 0.72, 0.018, 0.02), 47, 101, 13, { deep: -4 });
  out.push(...vent(move(face(-0.655, 0.72, 0.018, 0.02), 0, 0, -1), 50, 104, VENT, { r: 14, rim: 6, slats: 3, vanes: 10, upright: true, knob: false }));
  for (let i = 0; i < 9; i++) out.push(soft('vent slats', BLACK, move(face(-0.655, 0.72, 0.018, 0.02), 0, (i - 4) * 9.8, 1, 0, 0.3), [36, 1.6, 7], 0.7, 1));
}

/** On the passenger's side: the oval vent, and the glove box in seat cloth under the edge of the dash. */
function passengerSide(out, face) {
  well(out, face, face(0.508, 0.71, 0.04, 0.012), 154, 64, 20, { deep: -4 });
  out.push(...vent(move(face(0.508, 0.71, 0.04, 0.012), 0, 0, -1), 158, 68, VENT, { r: 21, rim: 7, slats: 6, vanes: 7 }));
  // In the photo its lid is a long soft bag, higher towards the middle of the car.
  const line = curve([[0.2, 0.588], [0.215, 0.545], [0.3, 0.488], [0.45, 0.447], [0.6, 0.428], [0.68, 0.432], [0.702, 0.47], [0.7, 0.53], [0.66, 0.562], [0.5, 0.588], [0.33, 0.61], [0.235, 0.616]], 56, { closed: true });
  const deep = (x, y) => 0.437 + (0.62 - y) * 0.28 - (x - 0.45) ** 2 * 0.12;
  out.push(pillow('glove box', TWEED, line, 0.036, (x, y, h) => [x, y, deep(x, y) - h], { rings: 10, edge: 0.34, under: 0.09, middle: [0.45, 0.525] }));
  const latch = stand([0.392, 0.553, deep(0.392, 0.553) - 0.036], [0, -0.28, -1]);
  out.push(plate('glove latch', SATIN, move(latch, 0, 0, 1, -0.12), outline(58, 34, 5), 5 * MM, { bevel: 1.2 * MM, steps: 2 }), soft('glove latch', [PLAIN, g(0.3)], move(latch, 0, 1, 4, -0.12), [48, 24, 5], 3), round('glove latch', SATIN, move(latch, 48, 5, 1), [[10, 0], [9, 3], [0, 3]].map(p => mm(...p)), 20), block('glove latch', DARK, move(latch, 48, 5, 4.2, 0.4), [9, 2, 0.6]));
}

// ---- The middle: vents, a flat panel with climate and radio, and the console that flows out of it towards the seats.
/** Along its top, from the vents to the arm rest: [z, y, half width]. */
const SPINE = [[0.42, 0.692, 0.128], [0.397, 0.642, 0.1275], [0.374, 0.592, 0.127], [0.351, 0.542, 0.126], [0.328, 0.492, 0.125], [0.275, 0.444, 0.122], [0.19, 0.424, 0.118], [0.07, 0.412, 0.112], [-0.08, 0.408, 0.108], [-0.17, 0.415, 0.105], [-0.225, 0.44, 0.1]];
const FLOOR = 0.205;
function middle(out, face) {
  const V = move(face(0, 0.735, 0.05, 0.012), 0, 0, -1);
  well(out, face, V, 240, 69, 15, { deep: -4 });
  out.push(plate('vent', SATIN, move(V, 0, 0, 0), outline(246, 74, 17, 6), 10 * MM, { holes: [-1, 1].map(s => outline(104, 58, 12, 5, [s * 60, 0])), bevel: 2.4 * MM, steps: 3 }));
  for (const s of [-1, 1]) out.push(...vent(move(V, s * 60, 0, 1), 106, 60, VENT, { r: 13, rim: 5, slats: 5, vanes: 6 }));
  out.push(soft('vent slats', DARK, move(V, 0, 0, 5), [7, 40, 2], 1), soft('vent slats', SATIN, move(V, 0, 9, 7), [6, 9, 5], 1.4));

  // The skin of the console: over the top with a round edge on both sides, then down to the floor.
  const path = curve(SPINE, 46), normal = i => { const a = path[Math.max(0, i - 1)], b = path[Math.min(path.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l].map(v => -v); }; // out of the skin, [z, y]
  const R = 0.012, section = (i, drop) => { const [z, y, w] = path[i], n = normal(i), q = (x, d) => [x, y + n[1] * d, z + n[0] * d], side = s => [[s * w, -R - drop], [s * w, -R - drop * 0.4], [s * w, -R], [s * (w - R * 0.29), -R * 0.29], [s * (w - R), 0]], line = [...side(1), [w * 0.4, 0.001], [0, 0.0012], [-w * 0.4, 0.001], ...side(-1).reverse()]; return line.map(([x, d]) => { const p = q(x, d); return d < -R - 0.001 && p[1] < FLOOR ? [p[0] * 1.04, FLOOR - 0.01, z + n[0] * Math.min(-d, 0.2) * -1] : p; }); };
  out.push(facing(sheet('console', TRIM, path.map((_, i) => section(i, 0.24))), [0, 1, -0.3]));
  // The wall towards the feet, under the dash: closes what is open beside the stack.
  for (const s of [1, -1]) out.push(facing(sheet('console', TRIM, [[[s * 0.127, 0.72, 0.42], [s * 0.127, 0.62, 0.394], [s * 0.127, 0.5, 0.335], [s * 0.125, 0.36, 0.29], [s * 0.125, FLOOR, 0.28]], [[s * 0.127, 0.7, 0.62], [s * 0.127, 0.6, 0.62], [s * 0.127, 0.5, 0.62], [s * 0.125, 0.36, 0.62], [s * 0.125, FLOOR, 0.62]]]), [s, 0, 0]));

  // Climate and radio on the stack.
  const tilt = Math.atan2(0.023, 0.05), up = [0, Math.cos(tilt), Math.sin(tilt)], out_ = [0, Math.sin(tilt), -Math.cos(tilt)], mid = path.reduce((m, p) => (Math.abs(p[1] - 0.59) < Math.abs(m[1] - 0.59) ? p : m)), S = stand([0, mid[1], mid[0]], out_, up);
  out.push(plate('stack', SATIN, move(S, 0, 2, 2), outline(214, 196, 12, 4), 9 * MM, { holes: [outline(184, 56, 6, 3, [0, 60]), outline(187, 107, 4, 3, [0, -30])], bevel: 2.5 * MM, steps: 3 }));
  well(out, face, move(S, 0, 2, 0), 216, 199, 13, { deep: 1, look: SATIN });
  const { w, h } = CONSOLE, C = move(S, 0, 2, 5), flat = (look, x, y, wide, high, z, deep, r = 1) => printed(soft('radio print', look, move(C, x - w / 2 + wide / 2, h / 2 - y - high / 2, z), [wide, high, deep], r, 1), C, w, h), PRINT = print('console');
  out.push(printed(soft('radio', PRINT, move(C, 0, h / 2 - 27, 1), [w - 11, 55, 6], 5, 3), C, w, h)); // climate, one gloss pane
  out.push(printed(soft('radio', PRINT, move(C, 0, h / 2 - 90.5, 0), [184, 52, 6], 1.5, 1), C, w, h), printed(soft('radio', PRINT, move(C, 0, h / 2 - 143.5, 0), [184, 52, 6], 1.5, 1), C, w, h));
  for (const [x, y, wide, high, z] of CONSOLE.keys) out.push(flat(PRINT, x, y, wide, high, z ?? 3.4, 3.4, 0.8));
  for (const [x, y, r, z] of CONSOLE.knobs) out.push(printed(round('radio', PRINT, move(C, x - w / 2, h / 2 - y, 3), [[r, 0], [r * 0.97, z * 0.8], [r * 0.86, z], [0, z]].map(p => mm(...p)), 26), C, w, h));
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) out.push(block('stack', DARK, move(S, 34 + s * 9.5, -106 - i * 5, 1.6), [14, 2, 1]));

  // Behind the shifter: a lid over the ash tray, switches for the mirrors with the lighter, and the arm rest.
  const top = z => { const k = path.findIndex(p => p[0] <= z), p = path[k], n = normal(k); return stand([0, p[1], p[0]], [0, n[1], n[0]], [0, 0, 1]); };
  const T = top(-0.035), M = top(-0.158);
  out.push(plate('console tray', GLOSS, move(T, -14, 0, 0), outline(118, 98, 7), 5 * MM, { bevel: 1.2 * MM }), soft('console tray', SATIN, move(T, -14, 0, 2.4), [108, 88, 4], 3, 2), soft('console tray', SATIN, move(T, -14, 36, 4), [40, 9, 4], 2, 2));
  out.push(plate('console tray', BLACK, move(M, -10, 6, 1), outline(112, 46, 8), 5 * MM, { bevel: 1.2 * MM }), printed(soft('console button', print('mirrors'), move(M, -34, 6, 3), [50, 34, 6], 3), move(M, -34, 6), 52, 36), round('console button', SHAFT, move(M, 24, 6, 2), [[13, 0], [13, 4], [11, 6], [10.6, 5], [0, 5]].map(p => mm(...p)), 24), round('console button', BLACK, move(M, 24, 6, 6), [[9.6, 0], [8, 1.6], [0, 1.6]].map(p => mm(...p)), 20));
  const box = [[-0.2, 0.44, 0.096], [-0.215, 0.476, 0.092], [-0.25, 0.494, 0.09], [-0.36, 0.5, 0.088], [-0.46, 0.494, 0.086], [-0.492, 0.476, 0.086], [-0.5, 0.42, 0.088], [-0.5, FLOOR, 0.09]], lid = curve(box, 30);
  out.push(facing(sheet('arm rest', TRIM, lid.map(([z, y, k], i) => { const q = lid[Math.min(29, i + 1)], low = i < 22 ? 0.055 : 0; return [[k + 0.004, y - low - 0.06, z], [k + 0.002, y - low * 0.5, z], [k, y - 0.012 * (low ? 1 : 0), z], [k - 0.004, y - 0.0035, z], [k - 0.013, y, z], [0, y + (low ? 0.004 : 0), z + 0 * q[0]], [-k + 0.013, y, z], [-k + 0.004, y - 0.0035, z], [-k, y - 0.012 * (low ? 1 : 0), z], [-k - 0.002, y - low * 0.5, z], [-k - 0.004, y - low - 0.06, z]]; })), [0, 1, 0]));
  for (const s of [1, -1]) out.push(facing(sheet('arm rest', TRIM, [[[s * 0.1, 0.44, -0.2], [s * 0.098, 0.44, -0.35], [s * 0.093, 0.43, -0.5]], [[s * 0.108, FLOOR, -0.17], [s * 0.104, FLOOR, -0.35], [s * 0.096, FLOOR, -0.5]]]), [s, 0, 0]), pipe('console lines', SEAM, [[s * 0.0925, 0.449, -0.215], [s * 0.091, 0.452, -0.35], [s * 0.089, 0.449, -0.49]], 0.0011, { seg: 5, smooth: 3 }));

  // The shifter: gloss black frame, leather boot in folds, a knob with a thinner waist.
  const S5 = top(0.095), K = move(S5, 17, 0), stick = new K.constructor().makeRotationX(0.1), way = z => K.clone().multiply(stick).multiply(new K.constructor().makeTranslation(0, 0, z * MM)), N = 44, fold = [];
  out.push(plate('shifter', GLOSS, move(K, 0, 0, 1), outline(134, 152, 28, 6), 7 * MM, { holes: [outline(112, 130, 20, 6)], bevel: 2 * MM, steps: 3 }));
  for (let k = 0; k <= 14; k++) {
    const t = k / 14, m = way(1 + 58 * t ** 1.5), size = 54 * (1 - t) ** 1.45 + 11, square = 0.55 + 0.45 * Math.min(1, t * 1.5), wrinkle = Math.sin(Math.PI * Math.min(1, t * 1.05)) * 6;
    fold.push(Array.from({ length: N }, (_, i) => { const q = -i / N * 2 * Math.PI, c = Math.cos(q), s = Math.sin(q), r = 1 + wrinkle / size * (0.6 * Math.sin(5 * q + 7 * t) + 0.5 * Math.sin(9 * q - 12 * t + 1) + 0.35 * Math.sin(3 * q + 17 * t)), f = v => Math.sign(v) * Math.abs(v) ** square; return apply(m, [size * MM * r * f(c), size * MM * r * f(s) * 1.16, 0]); }));
  }
  out.push(loft('shifter', HIDE, fold, { caps: false }));
  out.push(round('shifter', HIDE, way(48), [[9.5, 0], [10, 20], [11, 44], [13.5, 62], [18, 76], [21.4, 88], [22.6, 98], [21.4, 108], [17, 116], [10, 120.5], [0, 121.6]].map(p => mm(...p)), 32));
  // The handbrake lies beside it, nearer to the driver.
  const from = [-0.083, 0.425, -0.16], to = [-0.079, 0.487, 0.128], along = to.map((v, j) => v - from[j]), f = stand(from, along), long = Math.hypot(...along) * 1000;
  out.push(loft('handbrake', HIDE, [[0, 15, 20], [40, 14, 20], [90, 12.5, 17], [130, 12, 16], [150, 13.4, 16.5], [240, 13.4, 16.5], [long - 6, 12.6, 15.5], [long, 9, 11]].map(([d, p, q]) => oval(move(f, 0, 0, d), p, q, 20, 0.85))), round('handbrake', STEEL, move(f, 0, 0, long - 1), [[7, 0], [7, 9], [5.6, 11], [0, 11.4]].map(p => mm(...p)), 18));
  const slot = move(top(-0.09), 83, 0); out.push(soft('handbrake', SATIN, move(slot, -4, -30, 0), [40, 150, 14], 6, 3));
}

/** Levers, ignition lock and shroud of the steering column. */
function column(out) {
  const { at, tilt } = WHEEL, n = [0, Math.sin(tilt), -Math.cos(tilt)], F = stand(at, n), D = z => move(F, 0, -6, -z);
  out.push(loft('column', DULL, [[34, 40, 44], [40, 52, 52], [90, 58, 56], [165, 60, 60]].map(([z, a, b]) => oval(D(z), a, b, 28, 0.62))), pipe('column lines', SEAM, [[-58.6, -6, -92], [-52, -6, -44]].map(p => apply(F, p.map(v => v * MM))), 0.0009, { seg: 5, smooth: 1 }));
  for (const [s, name] of [[1, 'light'], [-1, 'wipe']]) { // lights and indicators on the right in Japan, wipers on the left
    const base = apply(F, mm(s * 50, 14, -72)), tip = apply(F, mm(s * 152, 24, -64)), way = tip.map((v, j) => v - base[j]), l = Math.hypot(...way) * 1000, L = stand(base, way);
    out.push(loft('lever', BLACK, [[0, 7, 9], [30, 7, 10], [46, 8, 12], [58, 11, 14]].map(([z, a, b]) => oval(move(L, 0, 0, z), a, b, 18, 0.8))), round('lever', BLACK, move(L, 0, 0, 60), [[11, 0], [13, 2], [13.4, 8], [13.4, l - 72], [12, l - 66], [0, l - 65]].map(p => mm(...p)), 26));
    for (let i = 0; i < 26; i++) { const a = i / 26 * 2 * Math.PI; out.push(block('lever ribs', BLACK, move(move(L, Math.cos(a) * 13.4, Math.sin(a) * 13.4, l - 14, a), 0, 0), [1.2, 1.4, 14])); }
    const side = stand(mix(base, tip, 0.62).map((v, j) => v + n[j] * 0.0134), n); out.push(printed(plate('lever print', print(name), side, outline(38, 17, 2), 0.8 * MM), side, 40, 19));
  }
  out.push(round('column', SHAFT, move(F, 62, -34, -98, 0, 0, 0.9), [[15, 0], [15, 8], [12, 11], [0, 11]].map(p => mm(...p)), 24));
}

/** Four spokes, the lower two grown together: everything that turns. */
function wheel() {
  const n = [0, Math.sin(WHEEL.tilt), -Math.cos(WHEEL.tilt)], F = stand(WHEEL.at, n), out = [], RIM = 176, at = (x, y, z) => apply(F, mm(x, y, z)), px = ([a, b]) => [(a - 697) * 0.697, (428 - b) * 0.697]; // traced from a straight photo, whose pixels these are
  const grip = Array.from({ length: 97 }, (_, i) => { const a = i / 96 * 2 * Math.PI; return Array.from({ length: 17 }, (_, k) => { const b = k / 16 * 2 * Math.PI, thumb = Math.exp(-(((Math.abs(Math.atan2(Math.sin(a), Math.cos(a)) - Math.PI / 2) - 1.62) / 0.13) ** 2)) * 1.6, r = 14.2 + thumb; return at(Math.cos(a) * (RIM + Math.cos(b) * r), Math.sin(a) * (RIM + Math.cos(b) * r), Math.sin(b) * (r + 0.8)); }); });
  const rim = sheet('wheel rim', HIDE, grip); out.push(rim.nor[4].reduce((s, v, j) => s + v * n[j], 0) > 0 ? rim : { ...rim, nor: rim.nor.map(q => q.map(v => -v)), idx: rim.idx.map((_, k, a) => a[k - k % 3 + 2 - k % 3]) });
  for (const [a, r] of [[0, 1], [Math.PI, 1]]) out.push(pipe('wheel stitch', SEAM, Array.from({ length: 13 }, (_, k) => { const b = k / 12 * 2 * Math.PI, R = 14.6; return at(Math.cos(a + 0.16 * r) * (RIM + Math.cos(b) * R), Math.sin(a + 0.16 * r) * (RIM + Math.cos(b) * R), Math.sin(b) * R); }), 0.0007, { seg: 4, smooth: 2 }));
  // The pad: its outline in the photo's pixels, high in the middle and falling off towards the spokes.
  const pad = curve([[500, 418], [560, 388], [620, 352], [665, 338], [712, 336], [770, 346], [828, 384], [868, 424], [862, 466], [846, 505], [802, 490], [770, 498], [742, 524], [724, 562], [712, 612], [660, 611], [606, 604], [606, 566], [592, 522], [566, 494], [536, 490], [500, 496], [497, 456]].map(px), 120, { closed: true, tension: 0.35 });
  const dome = (x, y) => 40 - 0.0011 * x * x - 0.0007 * (y - 10) ** 2;
  out.push(pillow('wheel pad', [CLOTH.leather, g(0.105)], pad.map(p => mm(...p)), 1, (x, y, h) => { const [a, b] = [x / MM, y / MM]; return at(a, b, dome(a, b) - 9 + (h < 0 ? h * 24 : h * 9)); }, { rings: 9, edge: 0.13, under: 1, middle: mm(-14, -4), way: n }));
  // The spokes: from under the pad to the rim, wider at both ends.
  const spoke = (inner, outer) => { const rows = curve([...inner], 8), ends = curve([...outer], 8), line = [0, 0.25, 0.5, 0.75, 1].map(t => rows.map((p, i) => { const k = Math.sin(t * Math.PI) * 5, q = mix(p, ends[i], t), e = Math.abs(i / 4 - 1) ** 3; return at(q[0], q[1], mix([dome(...p) - 10], [4], ease(t))[0] - e * 13 - k * 0.4); })); return facing(sheet('wheel spokes', HIDE, line), n); };
  out.push(spoke([[502, 414], [496, 455], [502, 500]].map(px), [[452, 372], [446, 440], [462, 540]].map(px)), spoke([[866, 420], [858, 465], [844, 508]].map(px), [[941, 372], [947, 440], [930, 540]].map(px)), spoke([[604, 600], [660, 607], [714, 608]].map(px), [[528, 610], [668, 680], [812, 640]].map(px)));
  out.push(loft('wheel hub', BLACK, [oval(move(F, 0, -8, 24), 60, 52, 24, 0.8), oval(move(F, 0, -8, -2), 50, 46, 24, 0.8), oval(move(F, 0, -8, -36), 40, 42, 24, 0.8)]));
  // The badge: a chrome ring, higher than wide, with the maker's bar across.
  const B = move(F, (673 - 697) * 0.697, (428 - 422) * 0.697, dome(-17, 4) + 1), OV = Array.from({ length: 41 }, (_, i) => { const a = i / 40 * 2 * Math.PI; return apply(B, mm(Math.cos(a) * 14.4, Math.sin(a) * 15.6, 0.6)); });
  out.push(pipe('wheel badge', CHROME, OV, 0.0021, { seg: 8, smooth: 1 }), printed(plate('wheel badge', print('badge'), B, Array.from({ length: 36 }, (_, i) => { const a = i / 36 * 2 * Math.PI; return mm(Math.cos(a) * 14.4, Math.sin(a) * 15.6); }), 1.4 * MM), B, 30, 32), soft('wheel badge', CHROME, move(B, 0, 0, 1.3), [30, 7.4, 1.6], 0.7), printed(soft('wheel badge', print('name'), move(B, 0, 0, 2), [28.4, 6, 1], 0.4), B, 29, 6.6));
  return out;
}

/** Clutch, brake and gas, and the rest for the left foot. */
function pedals(out) {
  const tread = (x, y, z, w, h, arm) => {
    const f = stand([x, y, z], [0, 0.42, -1]); out.push(loft('pedal', SHAFT, [oval(move(f, 0, 0, -4), w / 2, h / 2, 20, 0.5), oval(move(f, 0, 0, 1), w / 2 + 1.5, h / 2 + 1.5, 20, 0.5)]), loft('pedal', BLACK, [oval(move(f, 0, 0, 1), w / 2 + 2, h / 2 + 2, 20, 0.5), oval(move(f, 0, 0, 6), w / 2, h / 2, 20, 0.5)]));
    for (let i = 0; i < 6; i++) out.push(soft('pedal', SATIN, move(f, 0, (i - 2.5) * h / 6.8, 6), [w - 8, 3.4, 3], 1.2, 1));
    out.push(pipe('pedal', SHAFT, [[x, y, z + 0.004], [x + arm * 0.4, y + 0.05, z + 0.03], [x + arm, y + 0.17, z + 0.035], [x + arm, y + 0.28, z + 0.02]], 0.0055, { seg: 8 }));
  };
  tread(-0.265, 0.36, 0.66, 56, 50, 0.01); tread(-0.372, 0.37, 0.655, 58, 50, 0.0);
  const gas = stand([-0.478, 0.335, 0.69], [0.02, 0.5, -1]); out.push(soft('pedal', BLACK, gas, [50, 158, 10], 4)); for (let i = 0; i < 9; i++) out.push(soft('pedal', SATIN, move(gas, 0, (i - 4) * 15.6, 5.5), [42, 4, 3], 1.2, 1));
  const rest = stand([-0.175, 0.33, 0.7], [0.05, 0.6, -1]); out.push(soft('pedal', BLACK, rest, [62, 190, 12], 5)); for (let i = 0; i < 8; i++) out.push(soft('pedal', SATIN, move(rest, 0, (i - 3.5) * 21, 6), [52, 6, 4], 1.6, 1));
}

/** file: from from-blend.py, for the shape of the body from inside. Returns { body, steer }: pieces as from kit.mjs, `door` marks those that open with it. */
export function cabin(file) {
  const out = [], skin = dash(out), face = faceOn(skin);
  driverSide(out, face); passengerSide(out, face); middle(out, face); column(out); pedals(out);
  return { body: [...out, ...trim(file, LOOK)].flat(2), steer: wheel().flat(2) };
}
export { joined, mirrored, ring };
