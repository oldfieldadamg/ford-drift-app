// The colours of the Gulf car that won at Le Mans in 1968 and 1969 (chassis P/1075), cut into the body itself so that every edge stays sharp from close by.
// Light blue is the car's own paint, which the player can change; what is laid on it here has a colour of its own (COAT in render/materials.js) and lies under the same lacquer.
import { cut, finer, parted } from './kit.mjs';

const COAT = 12, ORANGE = [0.94, 0.36, 0.09], BLACK = [0.035, 0.035, 0.04], WHITE = [1, 1, 1];
const HALF = 0.135, PIN = 0.01; // half the stripe's width and its thin black border, m
const between = (table, v) => { if (v <= table[0][0]) return table[0][1]; for (let i = 1; i < table.length; i++) if (v <= table[i][0]) { const [a, b] = [table[i - 1], table[i]]; return a[1] + (b[1] - a[1]) * (v - a[0]) / (b[0] - a[0]); } return table.at(-1)[1]; };
/** Where the orange of the nose begins: beside the middle at z, further out below the headlamps at y. */
const EDGE = [[0.12, 1.5], [0.16, 1.6], [0.21, 1.695], [0.27, 1.77], [0.34, 1.83], [0.42, 1.88], [0.5, 1.92], [0.6, 1.95]], UNDER = [[1.42, 0.325], [1.6, 0.375], [1.75, 0.402], [1.95, 0.41]];
/** The same curve without corners: straight lines between points of the table, softened over a few centimetres. */
const AHEAD = Array.from({ length: 97 }, (_, i) => { const w = 0.12 + i * 0.005, near = [-3, -2, -1, 0, 1, 2, 3].map(k => between(EDGE, w + k * 0.008)); return [w, near.reduce((a, b) => a + b) / 7]; });
function orange([x, y, z]) {
  const w = Math.abs(x), stripe = w - HALF;
  if (z < -1.5) return Math.max(stripe, 0.6 - y); // on the tail it ends above the grilles
  if (z < 1.3) return stripe;
  const t = Math.min(1, Math.max(0, (w - 0.47) / 0.07));
  return Math.min(stripe, (between(AHEAD, w) - z) * (1 - t) + (y - between(UNDER, z)) * t);
}

/** Round stickers: c: the middle, dir: where they face, up: the top of the picture, R: the radius, all in metres. */
const ROUNDELS = [
  { shown: 'six', c: [0, 0.62, 1.36], dir: [0, 1, 0.15], up: [0, 0, -1], R: 0.262 },
  { shown: 'six', c: [0.86, 0.385, 0.055], dir: [1, 0, 0], up: [0, 1, 0], R: 0.268 },
  { shown: 'six', c: [-0.86, 0.385, 0.055], dir: [-1, 0, 0], up: [0, 1, 0], R: 0.268 },
  { shown: 'six', c: [-0.68, 0.75, -1.66], dir: [-0.2, 1, 0], up: [0.6, 0, 0.8], R: 0.2 },
  { shown: 'gulf', c: [0, 0.45, 1.885], dir: [0, 0.75, 0.65], up: [0, 0.65, -0.75], R: 0.105 },
  { shown: 'gulf', c: [0.88, 0.545, 0.655], dir: [1, 0, 0], up: [0, 1, 0], R: 0.082 },
  { shown: 'gulf', c: [-0.88, 0.545, 0.655], dir: [-1, 0, 0], up: [0, 1, 0], R: 0.082 },
].map(d => {
  const unit = v => v.map(a => a / Math.hypot(...v)), dot = (a, b) => a.reduce((s, v, j) => s + v * b[j], 0), dir = unit(d.dir), up = unit(d.up.map((v, j) => v - dir[j] * dot(d.up, dir)));
  const right = [up[1] * dir[2] - up[2] * dir[1], up[2] * dir[0] - up[0] * dir[2], up[0] * dir[1] - up[1] * dir[0]]; // of somebody who looks at it
  return { ...d, dir, at: q => { const v = q.map((a, j) => a - d.c[j]); return [dot(v, right) / d.R, dot(v, up) / d.R, dot(v, dir)]; } };
});

/** A painted piece as pieces of one colour each. */
export function livery(p) {
  const out = [], coat = (q, col, more) => { if (q.idx.length) out.push({ ...q, mat: COAT, col, ...more }); };
  let rest = finer(finer(p, 0.05, q => ROUNDELS.some(d => { const [u, v, deep] = d.at(q); return Math.abs(Math.hypot(u, v) - 1) < 0.12 && Math.abs(deep) < 0.25; })), 0.045, q => q[2] > 1.4 && Math.abs(orange(q)) < 0.03);
  for (const d of ROUNDELS) {
    const [facing, others] = parted(rest, (c, n) => { const [u, v, deep] = d.at(c); return Math.hypot(u, v) < 1.5 && Math.abs(deep) < 0.2 && n.reduce((s, a, j) => s + a * d.dir[j], 0) > -0.25; });
    if (!facing.idx.length) continue;
    const [inside, outside] = cut(facing, q => { const [u, v] = d.at(q); return Math.hypot(u, v) - 1; });
    coat({ ...inside, uv: inside.pos.map(q => { const [u, v] = d.at(q); return [0.5 + u / 2, 0.5 - v / 2]; }) }, WHITE, { shown: d.shown });
    rest = { ...others, pos: [...others.pos, ...outside.pos], nor: [...others.nor, ...outside.nor], uv: undefined, idx: Uint32Array.from([...others.idx, ...outside.idx.map(i => i + others.pos.length)]) };
  }
  const [hot, cold] = cut(rest, orange), [pin, blue] = cut(cold, q => orange(q) - PIN);
  coat(hot, ORANGE); coat(pin, BLACK);
  if (blue.idx.length) out.push(blue);
  return out;
}
