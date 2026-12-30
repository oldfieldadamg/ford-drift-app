// The inside of the Mustang Dark Horse and of the Dark Horse SC, drawn after photos of the real cars (docs/interiors.md). Distances from the driver's eye: f forward, h up; z from the middle of the car.
import { Kit, LIT, METAL, SOFT, along, curve, frame, oval, rounded, softened } from './kit.js';

const EYE = [-3.2, 11.65, -3.7], WHEEL = [EYE[0] + 4.9, EYE[1] - 3.35, EYE[2]];
const SOFTBLACK = [0.118, 0.118, 0.126], DARK = [0.07, 0.07, 0.077], TRIM = [0.155, 0.155, 0.165], CARBON = [0.088, 0.09, 0.098], SILVER = [0.27, 0.275, 0.29], BLACK = [0.02, 0.02, 0.024];
const BLUE = [0.11, 0.25, 0.62], INDIGO = [0.085, 0.09, 0.2], TITANIUM = [0.12, 0.26, 0.68];
const RED = [0.42, 0.05, 0.045], TEAL = [0.2, 0.52, 0.45];
const HORSE = { thread: BLUE, sides: INDIGO }, SC = { thread: RED, sides: SOFTBLACK, sc: true }; // the SC has red seams, a turning knob for its gearbox instead of a shifter, an electric handbrake, and Recaros with two green lines
const WIDE = 8.75;

const at = (f, h, z) => [EYE[0] + f, EYE[1] + h, z], face = (f, h, z, more) => frame(at(f, h, z), more);
const LIP = [[-WIDE, -2.3], [-6.6, -2.02], [-3.7, -1.86], [0, -1.9], [3.4, -1.98], [6.6, -2.05], [WIDE, -2.3]]; // the front edge of the dash
const lip = z => along(LIP, z), steps = (from, to, n) => Array.from({ length: n + 1 }, (_, i) => from + (to - from) * i / n);
const SCREEN = { lean: 0.12, turn: 0.2 }; // the middle screen looks at the driver

function dash(k, trim) {
  const across = steps(-WIDE, WIDE, 44), bend = z => 0.45 * (z / WIDE) ** 4, side = z => (z / WIDE) ** 2;
  // from the windscreen over the long soft top to the front edge, the recessed face, the shelf with the vents, the knees
  const row = z => { const h = lip(z), b = bend(z), s = side(z); return [[11.9 - 1.6 * s, -1.42 - 0.35 * s], [10.6 - 0.9 * s, -1.4 - 0.25 * s], [8.6, h + 0.2 - 0.05 * s], [7.4 - b, h + 0.02], [7.0 - b, h - 0.08], [6.86 - b, h - 0.24], [7.05 - b, h - 0.4], [7.5 - b, h - 0.55], [7.5 - b, -3.92], [6.85 - b, -4.02], [6.74 - b, -4.16], [6.86 - b, -4.32], [7.2 - b, -4.5], [7.35, -6], [8.4, -7]].map(([f, y]) => at(f, y, z)); };
  const shade = [SOFTBLACK, SOFTBLACK, SOFTBLACK, TRIM, TRIM, TRIM, DARK, DARK, DARK, TRIM, TRIM, TRIM, DARK, DARK, [0.03, 0.03, 0.035]];
  k.loft(across.map(row), (i, j) => shade[j], SOFT, [6, 8, 12]);
  k.stitches(across.map(z => at(7.75 - bend(z), along([[7.4, lip(z) + 0.02], [8.6, lip(z) + 0.2]], 7.75) + 0.012, z)), [0, 1, 0], trim.thread);
}

function screens(k) { // one dark panel: gauges in front of the driver, the big screen beside them
  const g = face(6.98, -3.02, EYE[2], { lean: 0.12 }), c = face(6.62, -3.0, -0.05, SCREEN);
  k.panel(g.moved(0.1, 0, 0), softened([[2.15, 0.78], [-1.85, 0.72], [-1.8, -0.72], [2.15, -0.78]], 0.18), BLACK, { deep: 0.4, soft: 0.04 });
  k.panel(c, softened([[1.72, 0.86], [-1.7, 0.86], [-1.7, -0.86], [1.66, -0.86]], 0.18), BLACK, { deep: 0.55, soft: 0.04 });
  k.tube([c.at(-1.66, -0.89, -0.06), c.at(1.6, -0.89, -0.06)], 0.035, SILVER, SOFT);
}

function stack(k) { // vents, switches and the start button under the screen
  const v = face(6.6, -4.28, -0.1, { lean: 0.16, turn: 0.06 });
  k.panel(v, softened([[1.78, 0.36], [-1.78, 0.36], [-1.7, -0.36], [1.7, -0.36]], 0.12), CARBON, { deep: 0.5, soft: 0.05 });
  for (const s of [-1, 1]) k.vent(v.moved(s * 0.86, 0, 0.02), 1.4, 0.42, { blades: 3, edge: SILVER, r: 0.1, tab: [0.5, 0.5, 0.53], deep: 0.16 });
  const t = face(6.42, -4.98, -0.1, { lean: 0.5, turn: 0.04 });
  k.panel(t, softened([[1.7, 0.36], [-1.7, 0.36], [-1.6, -0.36], [1.6, -0.36]], 0.1), DARK, { deep: 0.6, soft: 0.05 });
  k.knob(t.moved(-1.34, 0, 0.01), 0.23, 0.09, [0.34, 0.03, 0.03], { ring: SILVER }); // start
  k.quad(...[[-0.07, -0.02], [0.07, -0.02], [0.07, 0.02], [-0.07, 0.02]].map(([x, y]) => t.at(-1.34 + x, y, 0.105)), [0.95, 0.9, 0.9], LIT, t.out);
  for (let i = 0; i < 5; i++) { // toggles
    const b = t.moved(-0.72 + i * 0.36, 0, 0.02);
    k.panel(b, rounded(0.28, 0.46, 0.05), BLACK, { deep: 0.05, soft: 0.02 });
    k.panel(b.moved(0, 0.03, 0.13, { lean: 0.35 }), rounded(0.17, 0.24, 0.04), SILVER, { deep: 0.16, soft: 0.03 });
  }
  k.knob(t.moved(1.3, 0, 0.01), 0.23, 0.2, [0.05, 0.05, 0.055], { ring: SILVER }); // volume
}

function sides(k, trim) {
  const left = face(6.78, -3.0, -7.15, { lean: 0.1, turn: -0.2 }); // the driver's outer vent and the lights
  k.panel(left, softened([[0.95, 0.68], [-0.85, 0.56], [-0.85, -0.62], [0.95, -0.7]], 0.2), TRIM, { deep: 0.8, soft: 0.08 });
  k.vent(left.moved(0.05, 0.02, 0.03), 1.35, 0.72, { blades: 4, edge: SILVER, r: 0.16, tab: [0.5, 0.5, 0.53] });
  k.buttons(face(6.72, -4.17, -6.7, { lean: 0.14 }), 3, 0.34, 0.17);
  // in front of the passenger: carbon weave, one long thin vent, and the plate
  const p = face(6.9, -2.98, 4.95, { lean: 0.1, turn: 0.02 });
  k.panel(p, softened([[3.05, 0.58], [-3.05, 0.66], [-3.05, -0.66], [3.05, -0.6]], 0.14), CARBON, { deep: 0.6, soft: 0.06 });
  for (let i = 0; i < 40; i++) for (let j = 0; j < 7; j++) { const x = -2.9 + i * 0.146, y = -0.5 + j * 0.146; if ((i + j) % 2 && (y < 0.02 || y > 0.42)) k.quad(...[[0, 0], [0.13, 0], [0.13, 0.13], [0, 0.13]].map(([a, b]) => p.at(x + a, y + b, 0.004)), [0.125, 0.127, 0.137], SOFT, p.out); }
  k.vent(p.moved(-0.1, 0.24, 0), 5.5, 0.24, { blades: 2, edge: SILVER, r: 0.08, deep: 0.1 });
  const plate = p.moved(1.95, -0.26, 0.03);
  k.panel(plate, rounded(1.5, 0.26, 0.05), [0.2, 0.205, 0.22], { deep: 0.05, soft: 0.02 });
  letters(k, plate, 'DARK HORSE', 0.1, 0.13, [0.75, 0.77, 0.82]);
  k.panel(p.moved(0, -1.0, 0.02), rounded(5.6, 0.12, 0.05), SOFTBLACK, { deep: 0.2, soft: 0.03 });
  k.stitches([p.at(-2.9, -0.86, 0.02), p.at(2.9, -0.86, 0.02)], p.out, trim.thread);
  k.panel(face(6.78, -5.1, 4.6, { lean: 0.22 }), rounded(4.6, 1.1, 0.18), SOFTBLACK, { deep: 0.4, soft: 0.06 }); // glove box
  k.vent(face(6.6, -3.0, 8.15, { lean: 0.1, turn: 0.3 }), 0.62, 0.66, { blades: 4, edge: SILVER, r: 0.14 });
}

// Strokes of the letters that the plate needs, in a box of 1 by 1.
const STROKES = { D: [[0, 0, 0, 1], [0, 1, 0.6, 1], [0.6, 1, 1, 0.6], [1, 0.6, 1, 0.4], [1, 0.4, 0.6, 0], [0.6, 0, 0, 0]], A: [[0, 0, 0.5, 1], [0.5, 1, 1, 0], [0.2, 0.35, 0.8, 0.35]], R: [[0, 0, 0, 1], [0, 1, 0.9, 1], [0.9, 1, 0.9, 0.5], [0.9, 0.5, 0, 0.5], [0.4, 0.5, 1, 0]], K: [[0, 0, 0, 1], [0, 0.4, 1, 1], [0.3, 0.6, 1, 0]], H: [[0, 0, 0, 1], [1, 0, 1, 1], [0, 0.5, 1, 0.5]], O: [[0, 0, 0, 1], [0, 1, 1, 1], [1, 1, 1, 0], [1, 0, 0, 0]], S: [[1, 1, 0, 1], [0, 1, 0, 0.5], [0, 0.5, 1, 0.5], [1, 0.5, 1, 0], [1, 0, 0, 0]], E: [[0, 0, 0, 1], [0, 1, 1, 1], [0, 0.5, 0.8, 0.5], [0, 0, 1, 0]] };
function letters(k, f, words, w, h, col) {
  const step = w * 1.4, from = -(words.length * step - (step - w)) / 2, thin = 0.011;
  [...words].forEach((l, i) => { for (const [a, b, c, d] of STROKES[l] || []) {
    const x = from + i * step, p = [x + a * w, (b - 0.5) * h], q = [x + c * w, (d - 0.5) * h], len = Math.hypot(q[0] - p[0], q[1] - p[1]), n = [-(q[1] - p[1]) / len * thin, (q[0] - p[0]) / len * thin];
    k.quad(f.at(p[0] - n[0], p[1] - n[1], 0.008), f.at(q[0] - n[0], q[1] - n[1], 0.008), f.at(q[0] + n[0], q[1] + n[1], 0.008), f.at(p[0] + n[0], p[1] + n[1], 0.008), col, SOFT, f.out);
  } });
}

function doors(k, trim) {
  for (const s of [-1, 1]) {
    const z = v => s * v, along0 = steps(9.4, -7, 13), arm = f => 0.5 * Math.min(1, Math.max(0, 4.4 - f) / 2);
    k.loft(along0.map(f => { const top = f > 6 ? -0.25 * (f - 6) : 0; return [[9.15, -1.5 + top], [8.72, -1.42 + top], [8.5, -1.6 + top], [8.55, -2.6], [8.75, -3.5], [8.7 - arm(f), -4.0], [8.3 - arm(f), -4.12], [8.2 - arm(f), -4.45], [8.75, -5], [8.85, -8.6]].map(([x, h]) => at(f, h, z(x))); }), (i, j) => (j < 3 ? SOFTBLACK : j < 5 ? DARK : j < 8 ? TRIM : [0.05, 0.05, 0.055]), SOFT, [6]);
    k.stitches(along0.filter(f => f < 7).map(f => at(f, -4.105, z(8.42 - arm(f)))), [0, 1, 0], trim.thread);
    const plate = { at: (r, u, o = 0) => at(3.7 + r, -2.7 + u, z(8.52 - o)), way: (r, u, o) => [r, u, -s * o], out: [0, 0, -s] };
    k.panel(plate, softened([[2.6, 0.26], [-2.8, 0.2], [-2.8, -0.2], [2.6, -0.28]], 0.1), CARBON, { deep: 0.1, soft: 0.04 });
    k.tube(curve([[4.9, -2.45], [4.6, -2.36], [4.0, -2.36], [3.7, -2.45]].map(([f, h], i) => at(f, h, z(i % 3 ? 8.3 : 8.48))), 4), 0.05, SILVER, METAL); // handle
    k.knob({ ...plate, moved: () => plate, at: (r, u, o = 0) => at(4.5 + r, -5.6 + u, z(8.75 - o)) }, 0.62, 0.02, [0.04, 0.04, 0.045], { steps: 24 }); // loudspeaker
    for (let i = 0; i < 2; i++) k.box(EYE[0] + 4.2 - i * 0.4, EYE[1] - 4.08, z(8.05), 0.3, 0.08, 0.26, [0.05, 0.05, 0.055], SOFT);
  }
}

// The edges of the windscreen and of the door's window on the left, from the dash to the back: x, y, z as in the 3D model.
const FRONT = [[8.6, 10.2, 6.95], [7.3, 10.85, 6.75], [5.9, 11.6, 6.4], [4.4, 12.4, 6.1], [3.3, 13.0, 5.85], [2.3, 13.55, 5.6], [0.4, 14.0, 5.5], [-3, 14.15, 5.5], [-7, 14.0, 5.5]];
const DOOR = [[7.2, 10.1, 8.4], [5.5, 11.0, 8.0], [4.2, 11.75, 7.75], [2.9, 12.42, 7.5], [1.7, 12.9, 7.35], [0.6, 13.2, 7.25], [-1.2, 13.52, 7.08], [-3.6, 13.6, 6.98], [-7, 13.3, 7.0]];
function pillars(k) {
  const a = curve(FRONT, 5), b = curve(DOOR, 5);
  for (const s of [-1, 1]) k.loft(a.map((p, i) => [0, 0.12, 0.35, 0.65, 0.88, 1].map(t => { const q = p.map((v, j) => v + (b[i][j] - v) * t), round = 0.24 * Math.sin(t * Math.PI) ** 0.6; return [q[0] - round * 0.45, q[1] - round * 0.4, s * (q[2] - round * 0.7)]; })), [0.14, 0.14, 0.15]);
}

function above(k) {
  const visor = s => curve([[2.75, 13.0], [2.0, 13.38], [0.9, 13.66]].map(([x, h]) => [x, h, s])), across = [1.05, 1.2, 3.4, 5.4, 5.55];
  for (const s of [-1, 1]) k.loft(across.map((z, i) => visor(s * z).map(([x, h, w]) => [x, h + (i === 0 || i === 4 ? 0.07 : 0), w])), [0.17, 0.17, 0.18]);
  k.loft([-6.7, -6.2, -5.4, -2.7, 0, 2.7, 5.4, 6.2, 6.7].map(z => { const d = (z / 5.8) ** 2; return [[0.6, 14.3], [1.7, 13.75], [3.0 - 0.3 * d, 13.12 - 0.02 * d], [3.3 - 0.3 * d, 13.1], [3.5 - 0.3 * d, 13.5]].map(([x, h]) => [x, h, z]); }), [0.15, 0.15, 0.16]); // the edge of the roof
  k.panel(frame([1.7, 13.55, 0], { lean: -1.15 }), rounded(1.3, 1.1, 0.2), DARK, { deep: 0.3, soft: 0.06 });
  k.buttons(frame([1.72, 13.52, 0], { lean: -1.15 }), 3, 0.28, 0.3);
}

/** A ball of blued titanium on a silver collar, in a stitched boot, and the handbrake's lever. */
function shifter(k, z) {
  const s = [4.15, z - 0.15], ring = (h, r, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const a = i / n * Math.PI * 2; return at(s[0] + r * Math.cos(a) + (h + 6) * 0.06, h, s[1] + r * Math.sin(a)); });
  k.rim(frame(at(s[0], -5.93, s[1]), { lean: Math.PI / 2 }), oval(1.16, 1.3), oval(1.0, 1.14), SILVER, { deep: 0.06 });
  k.loft([ring(-5.95, 0.54), ring(-5.7, 0.42), ring(-5.5, 0.24), ring(-5.3, 0.13)], [0.065, 0.065, 0.07]);
  k.loft([ring(-5.32, 0.13), ring(-5.3, 0.15), ring(-5.02, 0.12), ring(-4.98, 0.09)], SILVER, METAL);
  k.loft(steps(0, 1, 9).map(t => { const a = (0.12 + t * 0.88) * Math.PI; return ring(-4.74 - 0.27 * Math.cos(a), Math.max(0.002, 0.27 * Math.sin(a))); }), TITANIUM);
  k.tube([at(2.0, -5.95, z - 0.85), at(2.7, -5.62, z - 0.85), at(3.5, -5.3, z - 0.85)], t => 0.12 + 0.03 * Math.min(1, t * 2), [0.09, 0.09, 0.095]); // handbrake
  k.tube([at(3.46, -5.316, z - 0.85), at(3.56, -5.276, z - 0.85)], 0.1, SILVER, METAL);
}
/** Of the SC: a knob to turn, on a plate of carbon weave that rises towards the dash. */
function knob(k, z) {
  const plate = frame(at(4.15, -5.72, z), { lean: Math.PI / 2 - 0.2 }), w = 1.02;
  k.panel(plate, softened([[w, 0.95], [-w, 0.95], [-w * 0.72, -0.95], [w * 0.72, -0.95]], 0.14), CARBON, { deep: 0.3, soft: 0.06 });
  for (let i = 0; i < 13; i++) for (let j = 0; j < 12; j++) { const x = -0.88 + i * 0.138, y = -0.84 + j * 0.138; if ((i + j) % 2 && Math.abs(x + 0.06) < w * (0.84 + 0.12 * y) - 0.12) k.quad(...[[0, 0], [0.124, 0], [0.124, 0.124], [0, 0.124]].map(([a, b]) => plate.at(x + a, y + b, 0.004)), [0.125, 0.127, 0.137], SOFT, plate.out); }
  k.rim(plate.moved(0, 0.08, 0.02), oval(1.02, 1.02), oval(0.9, 0.9), SILVER, { deep: 0.06 });
  k.knob(plate.moved(0, 0.08, 0.01), 0.4, 0.3, [0.05, 0.05, 0.055], { ring: SILVER });
  k.stitches([at(5.1, -5.62, z - 1.36), at(3.2, -5.92, z - 1.36), at(1.5, -5.96, z - 1.36)], [0, 1, 0], RED);
  k.panel(frame(at(2.0, -5.97, z - 1.05), { lean: Math.PI / 2 }), rounded(0.3, 0.42, 0.06), BLACK, { deep: 0.05, soft: 0.02 }); // electric handbrake
}

function middle(k, trim) { // the console with the shifter and the handbrake, and the floor
  const z = -0.05, row = (f, h, w) => [[-w - 0.08, -8.8], [-w, h - 0.45], [-w + 0.1, h - 0.06], [-w + 0.26, h], [w - 0.26, h], [w - 0.1, h - 0.06], [w, h - 0.45], [w + 0.08, -8.8]].map(([x, y]) => at(f, y, z + x));
  k.loft([row(7.0, -5.1, 1.66), row(6.2, -5.32, 1.62), row(5.2, -5.75, 1.55), row(3.6, -6.0, 1.5), row(1.4, -6.05, 1.5), row(1.15, -5.4, 1.45), row(-2.4, -5.35, 1.45)], (i, j) => (j > 2 && j < 5 && i < 5 ? DARK : TRIM));
  k.stitches([at(1.0, -5.38, z - 1.1), at(-2.3, -5.33, z - 1.1)], [0, 1, 0], trim.thread);
  const top = frame(at(3.3, -5.99, z), { lean: Math.PI / 2 });
  k.panel(top, rounded(2.45, 3.7, 0.2), CARBON, { deep: 0.1, soft: 0.05 });
  for (const u of [-1.15, -0.3]) k.rim(top.moved(0.6, u, 0.04), oval(0.84, 0.84), oval(0.72, 0.72), SILVER, { deep: 0.4 }); // cup holders
  (trim.sc ? knob : shifter)(k, z);
  k.quad(at(9, -8.7, -9), at(9, -8.7, 9), at(-6, -8.7, 9), at(-6, -8.7, -9), [0.04, 0.04, 0.045], SOFT, [0, 1, 0]);
  k.quad(at(8.8, -8.8, -9), at(8.8, -8.8, 9), at(8.3, -6.4, 9), at(8.3, -6.4, -9), [0.03, 0.03, 0.035], SOFT, [-1, 0, 0]);
  for (const [dz, w] of [[-0.95, 0.42], [-0.1, 0.5], [0.85, 0.34]].slice(trim.sc ? 1 : 0)) k.panel(frame(at(7.7, -7.3, EYE[2] + dz), { lean: 0.5 }), rounded(w, 0.75, 0.08), SILVER, { deep: 0.08, soft: 0.03 }); // pedals, with a clutch for the six-speed
}

function seat(k, trim) { // the passenger's, black with dark blue sides
  const z = 3.75, bolster = j => (j < 2 || j > 4 ? trim.sides : DARK), shape = (w, b) => [[-w - 0.2, b * 0.8], [-w * 0.8, b], [-w * 0.58, 0.06], [0, 0], [w * 0.58, 0.06], [w * 0.8, b], [w + 0.2, b * 0.8]];
  k.loft([[3.4, -7.1, 2.1, 0.15], [3.1, -6.6, 2.1, 0.45], [0.8, -6.75, 2.15, 0.75], [-0.9, -6.6, 2.1, 0.95]].map(([f, h, w, b]) => shape(w, b).map(([x, y]) => at(f, h + y, z + x))), (i, j) => bolster(j));
  k.loft([[-0.8, -6.6, 2.15, 1.0], [-1.3, -4.8, 2.25, 1.1], [-1.85, -2.6, 2.1, 0.75], [-2.1, -1.5, 1.35, 0.2], [-2.2, -0.45, 1.1, 0.12]].map(([f, h, w, b]) => shape(w, b).map(([x, o]) => at(f + o, h, z + x))), (i, j) => (i > 2 ? DARK : bolster(j)));
  if (trim.sc) for (const x of [-0.16, 0.16]) k.tube([[3.1, -6.58], [1.9, -6.69], [0.8, -6.73], [-0.7, -6.58], [-0.8, -6.5], [-1.3, -4.8], [-1.85, -2.6], [-2.05, -1.7]].map(([f, h]) => at(f + 0.02, h + 0.02, z + x)), 0.022, TEAL, SOFT);
  if (trim.sc) k.quad(at(-2.3, -1.2, 6.0), at(-2.2, -1.2, 6.55), at(-1.2, -7, 6.55), at(-1.3, -7, 6.0), TEAL, SOFT, [1, 0, 0]); // the belts are green too
}

/** In its own coordinates: the middle at 0, the driver on the side of -x. */
function wheel(trim) {
  const k = new Kit(), R = 1.85, r = 0.18, f = frame([0, 0, 0]), flat = -0.84;
  const rim = (n, by = R) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, y = Math.cos(a), low = y < flat + 0.1 ? flat + 0.1 - 0.1 * Math.tanh((flat + 0.1 - y) / 0.1) : y; return [0, by * low, by * Math.sin(a)]; }); // flat at the bottom
  const seam = t => { const a = Math.min(t, 1 - t) * 360; return a < 3.4 ? trim.thread : a > 58 && a < 122 ? [0.145, 0.145, 0.152] : [0.1, 0.1, 0.107]; };
  k.tube(rim(96), r, seam, SOFT, { sides: 12, closed: true, up: [1, 0, 0] });
  const inside = rim(96, R - r * 0.72).map(p => [-r * 0.7, p[1], p[2]]);
  k.stitches([...inside, inside[0]], p => [-0.7, -p[1] / R * 0.7, -p[2] / R * 0.7], trim.thread, { long: 0.07, gap: 0.05, wide: 0.02 });
  for (const s of [-1, 1]) {
    k.panel(f.moved(s * 1.12, 0.02, 0.02), softened([[0.58, 0.27], [-0.58, 0.36], [-0.58, -0.34], [0.58, -0.18]], 0.1), [0.1, 0.1, 0.107], { deep: 0.18, soft: 0.04 });
    const pod = f.moved(s * 1.02, 0.05, 0.12), shape = softened([[s * 0.4 + 0.02, 0.24], [-0.36, 0.3], [-0.4, -0.3], [0.36, -0.26]].map(([x, y], i) => (i ? [x, y] : [0.4, 0.24])), 0.1);
    k.panel(pod.moved(0, 0, -0.02), shape.map(([x, y]) => [x * 1.09, y * 1.12]), SILVER, { deep: 0.1, soft: 0.03 });
    k.panel(pod, shape, [0.03, 0.03, 0.034], { deep: 0.06, soft: 0.02 });
    for (const row of [-0.14, 0.02, 0.17]) k.buttons(pod.moved(0, row, 0.012), 3, 0.19, 0.11, { mark: [0.6, 0.63, 0.68] });
    if (trim.sc) k.panel(f.moved(s * 1.3, 0.34, -0.4, { turn: s * 0.25 }), softened([[0.15, 0.4], [-0.15, 0.4], [-0.12, -0.34], [0.12, -0.34]], 0.08), SILVER, { deep: 0.05, soft: 0.02 }); // paddles
  }
  k.tube(curve([[-0.42, -0.5], [-0.5, -0.95], [-0.42, -1.36], [0, -1.48], [0.42, -1.36], [0.5, -0.95], [0.42, -0.5]].map(([z, y]) => [-0.02, y, z]), 5), 0.075, trim.sc ? CARBON : SILVER, SOFT, { up: [1, 0, 0] }); // the lower spoke is a loop
  k.panel(f.moved(0, -0.02, 0.4), softened([[0.7, 0.18], [0.46, 0.6], [-0.46, 0.6], [-0.7, 0.18], [-0.6, -0.4], [-0.32, -0.64], [0.32, -0.64], [0.6, -0.4]], 0.14), [0.125, 0.125, 0.133], { deep: 0.42, soft: 0.12, bulge: 0.07 });
  k.panel(f.moved(0, 0.08, 0.485), rounded(0.62, 0.22, 0.1), [0.045, 0.047, 0.055], { deep: 0.04, soft: 0.02 });
  return k.a;
}

const inside = trim => ({
  seat: { ex: EYE[0], ey: EYE[1], ez: EYE[2], wheel: WHEEL, tilt: -0.34, lock: 4.2, anchor: [2.9, 12.85, 0] },
  shell: { cowl: 8.7, sill: 10.3, back: -8, mirror: [2.4, 5, 8.6, 11.6], clear: [1.2, 4.6, 6.6, 14] },
  colours: { roof: { from: 13.2, col: [0.155, 0.155, 0.165] }, trim: [0.13, 0.13, 0.14] },
  mirrors: { rear: { p: [2.9, 12.55, 0], w: 2.3, h: 0.6 }, side: { p: [2.95, 10.87, 9.88], w: 1.2, h: 0.8 } },
  gauges: { at: face(6.98, -3.02, EYE[2], { lean: 0.12 }).at(0, 0, 0.03), w: 3.0, lean: 0.12 },
  centre: { frame: face(6.62, -3.0, -0.05, SCREEN).moved(0, 0.02, 0.012), w: 3.05, h: 1.38 },
  cab() { const k = new Kit(); for (const part of [dash, screens, stack, sides, doors, pillars, above, middle, seat]) part(k, trim); return k.a; },
  dash() { const k = new Kit(); for (const part of [dash, screens, stack, sides, middle]) part(k, trim); return k.a; }, // what outside.js needs of it
  wheel: () => wheel(trim),
});
export const darkHorse = inside(HORSE), darkHorseSC = inside(SC);
