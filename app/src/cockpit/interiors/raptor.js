// The inside of the F-150 Raptor R, drawn after photos of the real truck (docs/interiors.md). Distances from the driver's eye: f forward, h up; z from the middle of the car.
import { GLOSS, Kit, LIT, METAL, SOFT, along, curve, frame, oval, rounded, softened } from './kit.js';

const EYE = [4.3, 18.9, -4.6], WHEEL = [EYE[0] + 5.1, EYE[1] - 3.55, EYE[2]];
const SOFTBLACK = [0.125, 0.125, 0.135], DARK = [0.08, 0.08, 0.087], TRIM = [0.17, 0.17, 0.18], CARBON = [0.1, 0.102, 0.11], CHROME = [0.3, 0.31, 0.33], ORANGE = [0.93, 0.27, 0.07];
const WIDE = 9.15;

const at = (f, h, z) => [EYE[0] + f, EYE[1] + h, z], face = (f, h, z, more) => frame(at(f, h, z), more);
const LIP = [[-WIDE, -2.5], [-7.2, -2.24], [-4.6, -1.92], [-2.2, -1.98], [0, -1.95], [3.4, -2.02], [WIDE, -2.5]]; // the front edge of the dash: highest over the gauges
const lip = z => along(LIP, z), steps = (from, to, n) => Array.from({ length: n + 1 }, (_, i) => from + (to - from) * i / n);

function dash(k) {
  const across = steps(-WIDE, WIDE, 44), bend = z => 0.35 * (z / WIDE) ** 4; // it comes round to the doors
  // from the windscreen over the soft top to the front edge, the face with the instruments, the ledge under the screen, the knees
  const row = z => { const h = lip(z), b = bend(z); return [[13.6, -2.75], [11, -2.5], [8.6, h - 0.1], [7.5 - b, h], [7.14 - b, h - 0.09], [7.02 - b, h - 0.26], [7.2 - b, h - 0.4], [7.72 - b, h - 0.5], [7.72 - b, -4.32], [6.95 - b, -4.4], [6.85 - b, -4.55], [7.05 - b, -4.72], [7.35 - b, -4.8], [7.5, -6.1], [8.6, -7.2]].map(([f, y]) => at(f, y, z)); };
  const shade = [SOFTBLACK, SOFTBLACK, SOFTBLACK, TRIM, TRIM, TRIM, DARK, DARK, DARK, CARBON, CARBON, CARBON, DARK, DARK, [0.03, 0.03, 0.035]];
  k.loft(across.map(row), (i, j) => shade[j], SOFT, [6, 8, 12]);
  for (const [f, h] of [[7.9, -0.02], [8.25, -0.06]]) k.stitches(across.map(z => at(f - bend(z), lip(z) + h, z)), [0, 1, 0], ORANGE);
}

function cluster(k) { // the hood around the gauges; the screen itself is drawn by gauges.js
  const f = face(7.2, -3.3, EYE[2], { lean: 0.12 }), outer = softened([[2.3, 0.72], [2.05, 0.95], [-2.05, 0.95], [-2.3, 0.72], [-2.3, -0.62], [-1.95, -0.95], [1.95, -0.95], [2.3, -0.62]], 0.3), inner = softened([[1.9, 0.62], [1.75, 0.72], [-1.75, 0.72], [-1.9, 0.62], [-1.9, -0.5], [-1.65, -0.74], [1.65, -0.74], [1.9, -0.5]], 0.2);
  k.rim(f, outer, inner, TRIM, { deep: 0.62, out: -0.12, back: 0.6, inside: [0.035, 0.035, 0.04] });
  k.panel(f.moved(0, 0, -0.55), rounded(3.9, 1.6, 0.1), [0.015, 0.015, 0.018], { deep: 0, soft: 0, mat: GLOSS });
}

function centre(k) {
  const f = face(7.0, -3.36, 0.05, { lean: 0.1, turn: 0.06 });
  k.panel(f, softened([[2.65, 0.98], [-2.65, 0.98], [-2.5, -0.98], [2.5, -0.98]], 0.35), CARBON, { deep: 0.7, soft: 0.1 });
  k.panel(f.moved(0, -0.1, 0.06), rounded(2.98, 1.74, 0.1), [0.035, 0.035, 0.04], { deep: 0.1, soft: 0.03 });
  k.panel(f.moved(0, 0.86, 0.03), rounded(2.5, 0.2, 0.07), [0.035, 0.035, 0.04], { deep: 0.05, soft: 0.02 });
  k.buttons(f.moved(0, 0.86, 0.06), 5, 0.42, 0.13, { colours: { 2: [0.95, 0.15, 0.1] } });
  for (const s of [-1, 1]) k.vent(f.moved(s * 2.03, 0.18, 0.05), 0.62, 1.16, { blades: 9, edge: TRIM, tab: CHROME });
  k.knob(f.moved(-2.03, -0.72, 0.04), 0.23, 0.2, [0.07, 0.07, 0.075], { ring: [0.3, 0.3, 0.32] });
  k.panel(f.moved(2.03, -0.72, 0.05), rounded(0.5, 0.3, 0.05), DARK, { deep: 0.08, soft: 0.03 });
  // under the ledge: sound and climate
  const low = face(6.98, -5.12, 0.05, { lean: 0.3, turn: 0.06 });
  k.panel(low, rounded(3.5, 0.86, 0.14), [0.055, 0.055, 0.06], { deep: 0.5, soft: 0.05 });
  for (const [x, y, r] of [[-1.0, 0.2, 0.17], [1.0, 0.2, 0.17], [-1.42, -0.16, 0.21], [1.42, -0.16, 0.21]]) k.knob(low.moved(x, y), r, 0.22, [0.05, 0.05, 0.055], { ring: CHROME });
  k.buttons(low.moved(0, 0.2, 0.04), 4, 0.36, 0.17);
  k.buttons(low.moved(0, -0.16, 0.04), 6, 0.36, 0.17, { colours: { 1: [0.95, 0.2, 0.1], 4: [0.2, 0.5, 1] } });
  // start button, and the switch for the driven wheels
  const start = face(6.95, -4.15, -2.35, { lean: 0.12, turn: -0.1 });
  k.panel(start, rounded(0.62, 0.56, 0.1), [0.06, 0.06, 0.066], { deep: 0.9, soft: 0.05 });
  k.knob(start.moved(0, 0.02, 0.01), 0.19, 0.06, [0.1, 0.1, 0.11], { ring: CHROME });
  const four = face(6.98, -5.08, -2.2, { lean: 0.3 });
  k.panel(four, rounded(0.66, 0.78, 0.08), DARK, { deep: 0.4, soft: 0.04 });
  k.knob(four.moved(0, -0.08), 0.2, 0.2, [0.05, 0.05, 0.055], { ring: [0.3, 0.3, 0.32] });
}

function sides(k) {
  const left = face(6.95, -3.2, -7.95, { lean: 0.1, turn: -0.28 }); // the driver's outer vent, with the orange clip
  k.panel(left, softened([[0.95, 0.85], [-0.7, 0.72], [-0.75, -0.7], [0.95, -0.85]], 0.3), TRIM, { deep: 0.8, soft: 0.1 });
  k.vent(left.moved(0.12, 0, 0.05), 1.15, 1.05, { blades: 6, edge: DARK, r: 0.2, tab: CHROME });
  k.panel(left.moved(-0.62, 0.05, 0.07), rounded(0.32, 0.36, 0.03), ORANGE, { deep: 0.2, soft: 0.03 });
  k.panel(face(6.98, -4.95, -7.7, { lean: 0.25 }), rounded(1.5, 0.62, 0.08), [0.05, 0.05, 0.055], { deep: 0.3, soft: 0.04 }); // lights
  k.knob(face(6.96, -4.95, -7.55, { lean: 0.25 }), 0.19, 0.14, [0.05, 0.05, 0.055], { ring: CHROME });
  k.buttons(face(6.95, -4.95, -8.1, { lean: 0.25 }), 1, 0.3, 0.2);
  const long = face(7.18, -3.1, 5.35, { lean: 0.1, turn: 0.02 }); // the carbon trim in front of the passenger, and the glove box under it
  k.panel(long, softened([[2.5, 0.42], [-2.5, 0.52], [-2.5, -0.42], [2.5, -0.36]], 0.12), [0.085, 0.087, 0.095], { deep: 0.5, soft: 0.06 });
  k.stitches([long.at(-2.5, -0.5, 0.02), long.at(2.5, -0.44, 0.02)], long.out, ORANGE);
  k.panel(long.moved(0, -0.85, -0.06), rounded(4.9, 0.68, 0.12), SOFTBLACK, { deep: 0.5, soft: 0.05 });
  k.panel(long.moved(-1.9, -0.62, 0.0), rounded(0.5, 0.12, 0.04), [0.3, 0.3, 0.32], { mat: METAL, deep: 0.1, soft: 0.02 });
  k.vent(face(6.95, -3.2, 8.25, { lean: 0.1, turn: 0.28 }), 0.95, 1.0, { blades: 6, edge: TRIM, tab: CHROME });
  k.panel(face(6.92, -5.25, 5.4, { lean: 0.28 }), rounded(5, 0.95, 0.15), DARK, { deep: 0.4, soft: 0.05 });
}

function doors(k) {
  for (const s of [-1, 1]) {
    const z = v => s * v, along0 = steps(8.3, -9, 12);
    k.loft(along0.map(f => { const drop = f > 3 ? 0 : 0.95 * Math.min(1, (3 - f) / 2); return [[9.85, -4.05 + drop], [9.5, -3.98 + drop], [9.28, -4.12 + drop], [9.2, -4.6 + drop * 0.6], [9.25, -5.35], [8.75, -5.45], [8.45, -5.55], [8.4, -5.85], [9.1, -6.2], [9.2, -9.5]].map(([x, h]) => at(f, h, z(x))); }), (i, j) => (j < 3 ? SOFTBLACK : j < 5 ? DARK : j < 7 ? TRIM : [0.05, 0.05, 0.055]), SOFT, [5]);
    k.stitches(along0.map(f => at(f, -5.44, z(8.68))), [0, 1, 0], ORANGE);
    const plate = { at: (r, u, o = 0) => at(3.6 + r, -4.86 + u, z(9.2 - o)), way: (r, u, o) => [r, u, -s * o], out: [0, 0, -s] };
    k.panel(plate, rounded(4.6, 0.34, 0.1), CARBON, { deep: 0.05, soft: 0.04 });
    const handle = steps(0, 1, 8).map(t => at(4.6 - 1.5 * t, -4.5, z(9.12 - 0.22 * Math.sin(t * Math.PI))));
    k.tube(handle, 0.07, CHROME, METAL);
    for (let i = 0; i < 2; i++) k.box(EYE[0] + 5.6 - i * 0.42, EYE[1] - 5.42, z(8.75), 0.32, 0.09, 0.3, [0.05, 0.05, 0.055], SOFT);
  }
}

// The edges of the windscreen and of the door's window on the left, from the dash to the back: x, y, z as in the 3D model.
const FRONT = [[17, 16.4, 9.1], [14, 17.2, 8.75], [12, 18.9, 8.25], [10.7, 20.3, 7.75], [9.4, 21.0, 6.9], [7, 21.25, 6.6], [2, 21.3, 6.6], [-4, 21.2, 6.6]];
const DOOR = [[15.4, 14.9, 9.65], [13.5, 16.4, 9.45], [11.8, 18.05, 9.05], [10.1, 19.55, 8.6], [8.4, 20.45, 8.2], [6, 20.62, 8.1], [2, 20.62, 8.05], [-4, 20.5, 8.1]];
function pillars(k) {
  const a = curve(FRONT, 5), b = curve(DOOR, 5);
  for (const s of [-1, 1]) k.loft(a.map((p, i) => [0, 0.12, 0.35, 0.65, 0.88, 1].map(t => { const q = p.map((v, j) => v + (b[i][j] - v) * t), round = 0.3 * Math.sin(t * Math.PI) ** 0.6; return [q[0] - round * 0.45, q[1] - round * 0.3, s * (q[2] - round * 0.8)]; })), [0.17, 0.17, 0.18]);
}

function above(k) {
  const y = 21.05, visor = s => curve([[9.95, y - 0.62], [9.2, y - 0.12], [8.1, y + 0.12]].map(([x, h]) => [x, h, s])), across = [1.1, 1.3, 4.4, 7.4, 7.6];
  for (const s of [-1, 1]) {
    k.loft(across.map((z, i) => visor(s * z).map(([x, h, w]) => [x, h + (i === 0 || i === 4 ? 0.08 : 0), w])), [0.2, 0.2, 0.21]);
    k.tube(curve([[11.6, 17.4], [10.9, 18.6], [9.9, 19.6]].map(([x, h]) => [x, h, s * (h > 19 ? 7.75 : 8.35 - (h - 17.4) * 0.1)])), t => 0.13 * Math.min(1, 6 * Math.min(t, 1 - t) + 0.4), TRIM); // grab handles on the pillars
  }
  k.loft([-3, -2.7, 0, 2.7, 3].map(z => [[8.6, 21.75], [9.6, 20.9], [10.42, 20.42], [10.55, 20.46], [10.6, 21.5]].map(([x, h]) => [x, h, z])), [0.2, 0.2, 0.21]); // the edge of the roof over the mirror
  k.panel(frame([9.3, 21.1, 0], { lean: -1.2 }), rounded(1.9, 1.5, 0.25), [0.12, 0.12, 0.13], { deep: 0.3, soft: 0.08 }); // roof console with the extra switches
  k.buttons(frame([9.32, 21.06, 0], { lean: -1.2 }), 6, 0.24, 0.42);
}

function middle(k) { // the console between the seats, and the floor
  const z = 0.05, row = (f, h, w) => [[-w - 0.1, -10.5], [-w, h - 0.5], [-w + 0.12, h - 0.06], [-w + 0.3, h], [w - 0.3, h], [w - 0.12, h - 0.06], [w, h - 0.5], [w + 0.1, -10.5]].map(([x, y]) => at(f, y, z + x));
  k.loft([row(7.6, -6.2, 1.9), row(6.2, -6.5, 1.75), row(4.8, -7.0, 1.7), row(1.4, -7.1, 1.7), row(1.2, -6.4, 1.7), row(-2.6, -6.3, 1.7)], (i, j) => (j > 2 && j < 5 ? DARK : TRIM));
  const top = frame(at(4.0, -6.96, z), { lean: 1.5 });
  k.panel(top, rounded(2.7, 2.6, 0.2), [0.05, 0.05, 0.055], { deep: 0.1, soft: 0.05 });
  for (const s of [0.05, 0.95]) k.rim(top.moved(s, -0.5, 0.03), oval(0.86, 0.86), oval(0.74, 0.74), [0.2, 0.2, 0.21], { deep: 0.4 });
  k.tube([at(4.7, -7, z - 0.7), at(4.6, -6.1, z - 0.7)], 0.16, [0.2, 0.2, 0.21]);
  k.loft([-0.3, -0.24, 0, 0.24, 0.3].map(d => [[4.95, -6.1], [4.95, -5.85], [4.6, -5.62], [4.1, -5.62], [3.95, -5.8], [4.05, -6.05]].map(([f, h]) => at(f, h - Math.abs(d) * 0.3, z - 0.7 + d))), SOFTBLACK);
  k.quad(at(9, -10.4, -9.2), at(9, -10.4, 9.2), at(-8, -10.4, 9.2), at(-8, -10.4, -9.2), [0.04, 0.04, 0.045], SOFT, [0, 1, 0]);
  k.quad(at(8.9, -10.5, -9.2), at(8.9, -10.5, 9.2), at(8.6, -6.5, 9.2), at(8.6, -6.5, -9.2), [0.03, 0.03, 0.035], SOFT, [-1, 0, 0]);
}

function seat(k) { // the passenger's
  const z = 4.6, row = (f, h, w, b) => [[-w - 0.25, h + b], [-w * 0.72, h + b * 0.9], [-w * 0.6, h + 0.08], [0, h], [w * 0.6, h + 0.08], [w * 0.72, h + b * 0.9], [w + 0.25, h + b]].map(([x, y]) => at(f, y, z + x));
  k.loft([row(3.6, -7.3, 2.2, 0.1), row(3.2, -6.7, 2.2, 0.3), row(0.5, -6.8, 2.2, 0.5), row(-1.2, -6.6, 2.1, 0.7)], (i, j) => (j < 2 || j > 4 ? SOFTBLACK : DARK));
  k.loft([[-1, -6.6, 2.1, 0.7], [-1.5, -4.5, 2.1, 0.7], [-2.1, -2.3, 1.9, 0.5], [-2.3, -1.4, 1.3, 0.15]].map(([f, h, w, b]) => [[-w - 0.25, b], [-w * 0.72, b * 0.9], [-w * 0.6, 0.08], [0, 0], [w * 0.6, 0.08], [w * 0.72, b * 0.9], [w + 0.25, b]].map(([x, o]) => at(f + o, h, z + x))), (i, j) => (j < 2 || j > 4 ? SOFTBLACK : [0.1, 0.1, 0.11]));
}

/** In its own coordinates: the middle at 0, the driver on the side of -x. */
function wheel() {
  const k = new Kit(), R = 1.95, r = 0.185, f = frame([0, 0, 0]), ring = (n, by = R) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return [0, by * Math.cos(a), by * Math.sin(a)]; });
  const seam = t => { const a = Math.min(t, 1 - t) * 360; return a < 3.2 ? [0.32, 0.32, 0.34] : Math.abs(a - 62) < 1.6 || Math.abs(a - 138) < 1.6 ? [0.04, 0.04, 0.045] : a > 62 && a < 138 ? [0.15, 0.15, 0.158] : [0.105, 0.105, 0.112]; };
  k.tube(ring(96), r, seam, SOFT, { sides: 12, closed: true, up: [1, 0, 0] });
  const inside = ring(96, R - r * 0.72).map(p => [-r * 0.7, p[1], p[2]]);
  k.stitches([...inside, inside[0]], p => [-0.7, -p[1] / R * 0.7, -p[2] / R * 0.7], ORANGE, { long: 0.07, gap: 0.05, wide: 0.02 });
  // arms, then the airbag, the buttons on both sides and the lower spoke
  for (const s of [-1, 1]) {
    k.panel(f.moved(s * 1.18, 0.02, 0.04), softened([[0.56, 0.3], [-0.56, 0.36], [-0.56, -0.3], [0.56, -0.18]], 0.1), [0.13, 0.13, 0.14], { mat: METAL, deep: 0.2, soft: 0.04 });
    const pod = f.moved(s * 1.12, 0.06, 0.12);
    k.panel(pod, rounded(0.78, 0.6, 0.1), [0.03, 0.03, 0.034], { deep: 0.14, soft: 0.03 });
    for (const row of [-0.18, 0, 0.18]) k.buttons(pod.moved(0, row, 0.012), 3, 0.2, 0.13, { mark: [0.6, 0.63, 0.68] });
    k.panel(f.moved(s * 0.52, -1.08, 0.02), softened([[s * 0.17 + 0.1, 0.62], [s * 0.17 - 0.1, 0.62], [-s * 0.15 - 0.1, -0.62], [-s * 0.15 + 0.1, -0.62]], 0.04, 2), [0.24, 0.24, 0.255], { mat: METAL, deep: 0.16, soft: 0.03 });
    k.panel(f.moved(s * 1.34, 0.3, -0.42, { turn: s * 0.25 }), softened([[0.17, 0.5], [-0.17, 0.5], [-0.13, -0.4], [0.13, -0.4]], 0.1), [0.3, 0.3, 0.315], { deep: 0.05, soft: 0.02 }); // paddles
  }
  k.panel(f.moved(0, -1.52, 0.04), softened([[0.62, 0.2], [-0.62, 0.2], [-0.78, -0.2], [0.78, -0.2]], 0.08), [0.24, 0.24, 0.255], { mat: METAL, deep: 0.16, soft: 0.03 });
  k.panel(f.moved(0, 0, 0.42), softened([[0.8, 0.52], [0.52, 0.68], [-0.52, 0.68], [-0.8, 0.52], [-0.78, -0.4], [-0.5, -0.66], [0.5, -0.66], [0.78, -0.4]], 0.18), [0.13, 0.13, 0.138], { deep: 0.44, soft: 0.13, bulge: 0.08 });
  k.panel(f.moved(0, 0.14, 0.515), oval(0.6, 0.25), [0.3, 0.31, 0.33], { mat: METAL, deep: 0.04, soft: 0.02 });
  k.panel(f.moved(0, 0.14, 0.525), oval(0.53, 0.19), [0.03, 0.03, 0.035], { mat: GLOSS, deep: 0, soft: 0.01 });
  // the orange R on the lower spoke
  const o = f.moved(0, -1.5, 0.055), bar = (a, b, c, d) => k.quad(o.at(...a), o.at(...b), o.at(...c), o.at(...d), ORANGE, LIT, o.out);
  bar([-0.1, -0.1], [-0.045, -0.1], [-0.02, 0.1], [-0.075, 0.1]); bar([-0.08, 0.05], [0.09, 0.05], [0.1, 0.1], [-0.075, 0.1]); bar([-0.05, -0.02], [0.08, -0.02], [0.085, 0.025], [-0.045, 0.025]); bar([0.06, 0], [0.1, 0], [0.1, 0.09], [0.07, 0.09]); bar([0.0, -0.02], [0.06, -0.02], [0.11, -0.1], [0.05, -0.1]);
  return k.a;
}

export const raptor = {
  seat: { ex: EYE[0], ey: EYE[1], ez: EYE[2], wheel: WHEEL, tilt: -0.36, lock: 4.2, anchor: [EYE[0] + 6.75, EYE[1] + 0.55, 0] },
  shell: { cowl: 17.2, sill: 14.9, back: -4, mirror: [10.4, 16.5, 9.7, 17.3], clear: [9, 13.5, 2.4, 20.75] },
  colours: { roof: { from: 20.6, col: [0.2, 0.2, 0.21] }, trim: [0.13, 0.13, 0.14] },
  mirrors: { rear: { p: [EYE[0] + 6.6, EYE[1] + 0.95, 0], w: 2.6, h: 0.72 }, side: { p: [11, 15.85, 11.5], w: 2, h: 1.5 } },
  gauges: { at: at(7.62, -3.35, EYE[2]), w: 3.16, lean: 0.12 },
  centre: { frame: face(7.0, -3.36, 0.05, { lean: 0.1, turn: 0.06 }).moved(0, -0.1, 0.075), w: 2.86, h: 1.62 },
  cab() { const k = new Kit(); for (const part of [dash, cluster, centre, sides, doors, pillars, above, middle, seat]) part(k); return k.a; },
  dash() { const k = new Kit(); for (const part of [dash, cluster, centre, sides, middle]) part(k); return k.a; }, // what outside.js needs of it
  wheel,
};
