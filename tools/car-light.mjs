// How much light from all around reaches each point of a car's parts. For tools/car-shade.mjs and tools/traffic/make.mjs.
import { readPart } from '../app/src/core/model.js';
import { rayTree } from './ray-tree.mjs';

const RAYS = 128, REACH = 20, OFF = 0.04, GLASS = 4; // directions; how far something still takes light away, in game units (9 cm each); how far in front of the surface a ray starts
const LARGE = 0.1, INTO = 1.2, SHUT = 0.05; // which triangles count as large (8 cm²), how far into them to look, and what is so dark that something lies on it
const SIDES = Array.from({ length: RAYS }, (_, k) => { const y = 1 - 2 * (k + 0.5) / RAYS, r = Math.sqrt(1 - y * y), a = k * 2.399963; return [r * Math.cos(a), y, r * Math.sin(a)]; }); // evenly around

/** Triangles of parts as one list of corners. Windows let light in. */
export function corners(parts, move = () => [0, 0, 0]) {
  const out = [];
  for (const p of parts) {
    const by = move(p);
    for (let k = 0; k < p.idx.length; k += 3) {
      if (p.mat[p.idx[k]] === GLASS) continue;
      for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) out.push(p.pos[p.idx[k + j] * 3 + i] * p.sc + p.c[i] + by[i]);
    }
  }
  return Float32Array.from(out);
}

/**
 * Light on every point of a part, both sides in one byte. ground: { len, wid }, the shaded road under the car; without it the part is on its own.
 * Between the corners of a triangle the light changes evenly. So on a large one a corner that lies under a badge or a wing's foot would darken half a panel:
 * there it counts how light it is a little way into the triangle, and where something lies on it does not count at all: nobody sees that.
 */
export function lightOn(part, tree, ground) {
  const { pos, nor, idx, sc, c } = part, n = part.mat.length, out = new Uint8Array(n).fill(255), sum = new Float32Array(n * 2), weight = new Float32Array(n), at = i => [0, 1, 2].map(j => pos[i * 3 + j] * sc + c[j]);
  const light = ([x, y, z], i) => {
    let [nx, ny, nz] = [nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]];
    const l = Math.hypot(nx, ny, nz) || 1, open = [0, 0], all = [0, 0];
    nx /= l; ny /= l; nz /= l;
    for (const [dx, dy, dz] of SIDES) {
      const dot = dx * nx + dy * ny + dz * nz, side = dot > 0 ? 0 : 1, w = Math.abs(dot), s = dot > 0 ? OFF : -OFF;
      if (w < 0.02) continue;
      const ox = x + nx * s, oy = y + ny * s, oz = z + nz * s;
      let far = tree.hit(ox, oy, oz, dx, dy, dz, REACH);
      if (ground && dy < 0) { const t = Math.max(0, -oy / dy); if (t < far && Math.abs(ox + dx * t) < ground.len / 2 && Math.abs(oz + dz * t) < ground.wid / 2) far = t; }
      open[side] += w * Math.min(1, far / REACH);
      all[side] += w;
    }
    return [open[0] / all[0], open[1] / all[1]];
  };
  const count = (i, [a, b], size) => { if (a < SHUT) size *= 1e-4; sum[i * 2] += a * size; sum[i * 2 + 1] += b * size; weight[i] += size; };
  const small = new Float32Array(n); // the area of the small triangles around each point
  for (let k = 0; k < idx.length; k += 3) {
    const v = [idx[k], idx[k + 1], idx[k + 2]], p = v.map(at), edge = (a, b) => Math.hypot(...p[a].map((x, j) => x - p[b][j])), [e, f, g] = [edge(0, 1), edge(1, 2), edge(2, 0)], h = (e + f + g) / 2;
    const size = Math.sqrt(Math.max(0, h * (h - e) * (h - f) * (h - g))) + 1e-6, mid = [0, 1, 2].map(j => (p[0][j] + p[1][j] + p[2][j]) / 3);
    v.forEach((i, j) => {
      const way = Math.hypot(...mid.map((x, q) => x - p[j][q]));
      if (size < LARGE) small[i] += size;
      else count(i, light(p[j].map((x, q) => x + (mid[q] - x) * Math.min(0.4, INTO / way)), i), size);
    });
  }
  for (let i = 0; i < n; i++) {
    if (small[i]) count(i, light(at(i), i), small[i]);
    if (weight[i]) out[i] = Math.round(sum[i * 2] / weight[i] * 31) << 3 | Math.round(sum[i * 2 + 1] / weight[i] * 7);
  }
  return out;
}

/** The light on each part of a car, in their order. */
export function lightOf({ meta, buffer }) {
  const parts = meta.parts.map(p => readPart(buffer, p)), one = parts.filter(p => p.name !== 'far' && p.name !== 'tiny'); // far: all of a small copy in one piece
  const car = rayTree(corners(one, p => { const w = p.name === 'body' ? null : meta.wheels[+p.name.at(-1)]; return w ? [w.x, w.y, w.z] : [0, 0, 0]; }));
  return parts.map(p => (p.name === 'body' ? lightOn(p, car, meta.dims) : p.name === 'far' || p.name === 'tiny' ? lightOn(p, rayTree(corners([p])), meta.dims) : lightOn(p, rayTree(corners([p]))))); // a wheel turns, so only what turns with it counts
}
