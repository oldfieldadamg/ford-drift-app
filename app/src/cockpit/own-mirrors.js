// Working mirrors for a car's own interior: the picture lies on the model's own mirror glass, just in front of it.
import { BufferAttribute, BufferGeometry } from 'three';
import { METAL } from '../render/materials.js';
import { trianglesOf } from './interior.js';

/** By the car's id. from and to: a box around the glass of each mirror, x forward, y up, z right. */
const MIRRORS = {
  toyota_ae86_trueno: {
    rear: { from: [1.2, 11.8, -1.1], to: [2.1, 12.7, 1.1] },
    l: { from: [3.9, 9, -10.5], to: [4.9, 10.4, -8.3] },
    r: { from: [3.9, 9, 8.3], to: [4.9, 10.4, 10.5] },
  },
  ford_shelby_gt500_2020: {
    rear: { from: [1.3, 11.7, -1.7], to: [2.6, 12.9, 1.4] },
    l: { from: [2.4, 9.6, -10.7], to: [3.6, 11, -8.5] },
    r: { from: [2.4, 9.6, 8.5], to: [3.6, 11, 10.7] },
  },
  ford_gt40_1968: {
    rear: { from: [2.5, 8.5, -1.6], to: [3.2, 9.6, 1.9] },
    l: { from: [2.2, 7.1, -9.7], to: [2.8, 8.1, -8.3] },
    r: { from: [2.2, 7.1, 8.3], to: [2.8, 8.1, 9.7] },
  },
};
const LOOK = { rear: { dir: [-1, -0.02, 0], fov: 15, wide: 512 }, l: { dir: [-1, 0, -0.28], fov: 22, wide: 256 }, r: { dir: [-1, 0, 0.28], fov: 22, wide: 256 } };

/** One mirror on the glass that points (three for each triangle) say. Returns { geometry, view: as from mirrorsOf() in seat.js }. */
export function mirrorFrom(name, points, eye) {
  const low = [0, 1, 2].map(j => Math.min(...points.map(p => p[j]))), high = [0, 1, 2].map(j => Math.max(...points.map(p => p[j]))), size = high.map((v, j) => v - low[j]);
  const look = LOOK[name], w = Math.hypot(size[0], size[2]), h = size[1], g = new BufferGeometry();
  const back = points.flatMap(([x, y, z]) => { const d = [eye[0] - x, eye[1] - y, eye[2] - z], l = Math.hypot(...d) / 0.03; return [x + d[0] / l, y + d[1] / l, z + d[2] / l]; }); // a little towards the driver
  g.setAttribute('position', new BufferAttribute(Float32Array.from(back), 3));
  g.setAttribute('uv', new BufferAttribute(Float32Array.from(points.flatMap(p => [1 - (p[2] - low[2]) / size[2], (p[1] - low[1]) / h])), 2)); // the wrong way round, as in a mirror
  const p = low.map((v, j) => (v + high[j]) / 2);
  return { geometry: g, view: { id: name, p, w, h, dir: look.dir, fov: look.fov, res: [look.wide, Math.round(look.wide * h / w / 2) * 2], cam: name === 'rear' ? [eye[0], eye[1] + 0.6, 0] : [p[0], p[1], p[2] + Math.sign(p[2]) * 0.4] } };
}

/** Like mirrorsIn() in interiors/, with a geometry for each: { list, geometry: { [id]: … } }, or undefined. eye: the driver's. */
export function ownMirrors(id, model, eye) {
  if (!Object.hasOwn(MIRRORS, id)) return undefined;
  const { at, kind, n } = trianglesOf(model), list = [], geometry = {};
  for (const [name, { from, to }] of Object.entries(MIRRORS[id])) {
    const points = [];
    for (let t = 0; t < n; t++) {
      if (kind[t] !== METAL) continue;
      const p = [0, 3, 6].map(j => Array.from(at.subarray(t * 9 + j, t * 9 + j + 3)));
      if (p.every(q => q.every((v, j) => v > from[j] && v < to[j]))) points.push(...p);
    }
    if (!points.length) continue;
    const m = mirrorFrom(name, points, eye);
    geometry[name] = m.geometry;
    list.push(m.view);
  }
  return { list, geometry };
}
