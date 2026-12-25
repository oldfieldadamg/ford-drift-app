// Loose rocks, worked out instead of drawn by hand: a ball that planes cut into, the way stone breaks. Granite is blunt, sandstone lies in layers. The photo of the rock comes from photo-shader.js.
// A few shapes, turned and stretched, serve for all rocks of a track.
import { mulberry } from '../../physics/util.js';

const KINDS = 5, smooth = t => t * t * (3 - 2 * t);
const made = new Map();

/** A ball of triangles. fine: how often each one is split in four. */
function ball(fine) {
  const g = (1 + Math.sqrt(5)) / 2, points = [[-1, g, 0], [1, g, 0], [-1, -g, 0], [1, -g, 0], [0, -1, g], [0, 1, g], [0, -1, -g], [0, 1, -g], [g, 0, -1], [g, 0, 1], [-g, 0, -1], [-g, 0, 1]].map(unit);
  let faces = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  for (let k = 0; k < fine; k++) {
    const between = new Map(), half = (a, b) => { const key = a < b ? a * 65536 + b : b * 65536 + a; if (!between.has(key)) between.set(key, points.push(unit(points[a].map((v, i) => v + points[b][i]))) - 1); return between.get(key); };
    faces = faces.flatMap(([a, b, c]) => { const ab = half(a, b), bc = half(b, c), ca = half(c, a); return [[a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]]; });
  }
  return { points, faces };
}
function unit(v) { const l = Math.hypot(...v); return v.map(c => c / l); }

/** One shape about 1 in radius: { points, normals, faces }. layered: sandstone. */
export function rockShape(seed, layered, fine) {
  const key = `${seed} ${layered} ${fine}`;
  if (made.has(key)) return made.get(key);
  const rnd = mulberry(seed * 77 + (layered ? 5 : 1)), { points, faces } = ball(fine), cuts = [];
  for (let k = 0; k < (layered ? 9 : 13); k++) { const a = rnd() * 6.283, y = layered ? (rnd() - 0.5) * 0.5 : rnd() * 1.7 - 0.8, r = Math.sqrt(1 - Math.min(1, y * y)); cuts.push([[Math.cos(a) * r, y, Math.sin(a) * r], 0.62 + rnd() * 0.32]); }
  cuts.push([unit([rnd() * 0.3 - 0.15, 1, rnd() * 0.3 - 0.15]), 0.68 + rnd() * 0.2]); // a top that is nearly level
  const bumps = Array.from({ length: 5 }, () => [unit([rnd() - 0.5, rnd() - 0.5, rnd() - 0.5]), 3 + rnd() * 5, rnd() * 6.28]), steps = 4 + Math.floor(rnd() * 2), wide = Array.from({ length: steps * 2 + 2 }, () => 0.86 + rnd() * 0.2);
  for (const p of points) {
    let far = 1.06;
    for (const [n, h] of cuts) { const to = p[0] * n[0] + p[1] * n[1] + p[2] * n[2]; if (to > 0.05) { const d = h / to, k = 0.07, q = Math.max(k - Math.abs(far - d), 0) / k; far = Math.min(far, d) - q * q * k * 0.25; } } // the edges are a little worn
    for (const [n, often, from] of bumps) far += 0.018 * Math.sin((p[0] * n[0] + p[1] * n[1] + p[2] * n[2]) * often + from);
    p[0] *= far; p[1] *= far; p[2] *= far;
    if (layered) { const at = (p[1] + 1) * steps, i = Math.max(0, Math.floor(at)), k = wide[i] + (wide[i + 1] - wide[i]) * smooth(Math.min(1, Math.max(0, (at - i - 0.72) / 0.28))); p[0] *= k; p[2] *= k; } // hard and soft layers
  }
  for (const p of points) if (p[1] < -0.1) { const k = 1 - (p[1] + 0.1) * 0.55; p[0] *= k; p[2] *= k; } // it sits on the ground
  const across = points.reduce((s, p) => s + Math.hypot(p[0], p[2]) * (Math.abs(p[1]) < 0.35 ? 1 : 0), 0) / points.filter(p => Math.abs(p[1]) < 0.35).length; // as wide as what cars bump into
  for (const p of points) { p[0] *= 0.93 / across; p[2] *= 0.93 / across; }
  const normals = points.map(() => [0, 0, 0]);
  for (const f of faces) {
    const [a, b, c] = f.map(i => points[i]), u = b.map((v, i) => v - a[i]), v = c.map((w, i) => w - a[i]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    for (const i of f) for (let k = 0; k < 3; k++) normals[i][k] += n[k];
  }
  const shape = { points, normals: normals.map(unit), faces: faces.filter(f => f.some(i => points[i][1] > -0.6)) }; // nobody sees it from below
  made.set(key, shape);
  return shape;
}

/** Puts a rock into a mesh. luck: 0 to 1, picks shape and turn. Middle, half its size, colour and material as in MeshB.blob. */
export function putRock(mesh, [cx, cy, cz], [rx, ry, rz], colour, material, luck, turn) {
  const layered = colour[0] > colour[2] * 1.45, { points, normals, faces } = rockShape(Math.floor(luck * KINDS), layered, Math.max(rx, rz) < 8 ? 0 : Math.max(rx, rz) < 26 ? 1 : 2), c = Math.cos(turn), s = Math.sin(turn);
  const at = points.map(([x, y, z]) => [cx + (x * c - z * s) * rx, cy + y * ry, cz + (x * s + z * c) * rz]);
  const to = normals.map(([x, y, z]) => unit([(x * c - z * s) / rx, y / ry, (x * s + z * c) / rz]));
  const shade = points.map(([, y]) => { const k = 0.72 + 0.34 * smooth(Math.min(1, Math.max(0, (y + 0.7) / 0.9))); return [colour[0] * k, colour[1] * k, colour[2] * k]; }); // darker where it meets the ground
  for (const f of faces) for (const i of f) mesh.v(at[i], to[i], shade[i], material);
}
