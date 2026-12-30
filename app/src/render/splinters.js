// The shapes of a break: the stump and the torn end of a trunk, slivers of wood, tires. As lists of corners, 11 numbers each, like land.take() gives them.
// Green wood breaks partway across, then splits along its grain (greenstick fracture; Ennos and van Casteren 2010): long spikes on the side that was pulled, short ones where it was pressed.
const PALE = [214, 186, 138], HEART = [188, 150, 102];

const corner = (out, p, n, c, m) => out.push(...p, ...n, ...c, m, 0);
function face(out, a, b, c, colour, m = 0) {
  const u = [0, 1, 2].map(i => b[i] - a[i]), w = [0, 1, 2].map(i => c[i] - a[i]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n) || 1;
  for (const p of [a, b, c]) corner(out, p, n.map(v => v / l), colour, m);
}
/** Spikes out of a disc of radius r at height y, up (1) or down (-1). The longest stand on the side `long` (angle on the map) looks to. */
function spikes(out, r, y, up, long, many, most) {
  for (let i = 0; i < many; i++) {
    const s = Math.sin(i * 91.7 + r * 13) * 43758.5453, rnd = s - Math.floor(s), a = i * 2.39996, far = Math.sqrt((i + 0.5) / many) * r * 0.86, x = Math.cos(a) * far, z = Math.sin(a) * far; // spread like the seeds of a sunflower
    const side = r ? (x * Math.cos(long) + z * Math.sin(long)) / r : 0, h = most * (0.18 + 0.5 * rnd + 0.55 * Math.max(0, side + 0.25)), w = r * 0.34 * (0.7 + 0.6 * rnd), tip = [x * 0.96 + (rnd - 0.5) * w * 0.7, y + up * h, z * 0.96 + (0.5 - rnd) * w * 0.7], c = rnd > 0.6 ? HEART : PALE;
    const ring = [0, 1, 2].map(k => [x + Math.cos(a + k * 2.094) * w, y - up * 0.1, z + Math.sin(a + k * 2.094) * w * 0.7]);
    for (let k = 0; k < 3; k++) if (up > 0) face(out, ring[(k + 1) % 3], ring[k], tip, c); else face(out, ring[k], ring[(k + 1) % 3], tip, c);
  }
}
const disc = (out, r, y, up, colour) => { for (let i = 0; i < 9; i++) { const p = k => [Math.cos(k * 0.69813) * r, y, Math.sin(k * 0.69813) * r]; if (up > 0) face(out, [0, y, 0], p(i + 1), p(i), colour); else face(out, [0, y, 0], p(i), p(i + 1), colour); } };
/** What stays in the ground. r: units. dir: where the car went, in the directions of the tree. */
export function stump(r, dir, bark) {
  const out = [], high = Math.min(2.2, 0.7 + r * 0.9), at = (k, y, wide) => { const a = k * 0.69813; return [Math.cos(a) * r * wide, y, Math.sin(a) * r * wide]; };
  for (let k = 0; k < 9; k++) { const rim = i => high * (1 + 0.25 * Math.sin((i % 9) * 2.6)); face(out, at(k, -1, 1.3), at(k, rim(k), 1), at(k + 1, -1, 1.3), bark); face(out, at(k + 1, -1, 1.3), at(k, rim(k), 1), at(k + 1, rim(k + 1), 1), bark); }
  disc(out, r * 0.97, high * 0.86, 1, PALE); spikes(out, r, high * 0.8, 1, dir + Math.PI, 13, Math.min(5, 1 + r * 2.4)); // pulled on the side where the car hit it
  return out;
}
/** The end of the trunk that lies there. */
export function fray(r, dir) { const out = []; disc(out, r * 0.95, 0.05, -1, PALE); spikes(out, r, 0.3, -1, dir, 13, Math.min(6, 1.2 + r * 2.8)); return out; }
/** A sliver of 2 x 2 x 2, for its size to be set. 0: bare wood, 1: with bark on one side. */
export function sliver(kind) {
  const out = [], a = [[-1, -0.5, -1], [1, -0.7, -1], [0.7, -0.6, 1], [-0.8, -0.8, 1]], b = [[-0.8, 0.6, -0.8], [0.7, 0.8, -0.9], [0.9, 0.45, 0.8], [-0.7, 0.5, 0.9]], low = [0.2, -1, 0], top = [-0.3, 1, 0.1];
  for (let k = 0; k < 4; k++) { const n = (k + 1) % 4, c = kind && k === 0 ? [96, 76, 58] : k % 2 ? HEART : PALE; face(out, a[k], b[k], a[n], c); face(out, a[n], b[k], b[n], c); face(out, a[n], low, a[k], PALE); face(out, b[k], top, b[n], PALE); }
  return out;
}
/** A tire lying flat, radius and half its height 1. */
export function tyre(colour) {
  const out = [], n = 14, shape = [[0.56, -0.7], [0.72, -1], [0.93, -0.92], [1, -0.55], [1, 0.55], [0.93, 0.92], [0.72, 1], [0.56, 0.7], [0.56, -0.7]], dark = colour.map(c => c * 0.55);
  const at = (i, [r, y]) => [Math.cos(i / n * 6.28319) * r, y, Math.sin(i / n * 6.28319) * r];
  for (let i = 0; i < n; i++) for (let k = 0; k + 1 < shape.length; k++) { const c = k === 3 || k > 1 && k < 6 ? colour : dark; face(out, at(i, shape[k]), at(i, shape[k + 1]), at(i + 1, shape[k]), c); face(out, at(i + 1, shape[k]), at(i, shape[k + 1]), at(i + 1, shape[k + 1]), c); }
  return out;
}
