// Working dials on a model's own dial faces, for a car whose picture (render/car-pictures.js) shows its instruments: the live picture lies on the same triangles, just in front of them.
// Until its drawing code is there, and from outside, the picture's own dials are seen, with the engine off.
import { BufferAttribute, BufferGeometry } from 'three';
import { PICTURE } from '../render/materials.js';

/** By the car's id. area: where the dials are in the car's picture, x, y, width and height from 0 to 1 from the top left. face: like those in gauge-faces.js, with the size of its canvas. */
const DIALS = {
  ford_gt40_1968: { area: [0, 0.5, 800 / 2048, 320 / 2048], face: () => import('./gt40-dials.js') },
};

/** eye: the driver's. Returns { geometry, face: () => a promise of the face }, or undefined. */
export function liveDials(id, { meta, buffer }, eye) {
  if (!Object.hasOwn(DIALS, id)) return undefined;
  const { area: [x, y, w, h], face } = DIALS[id], { v, t, sc, c, ...at } = meta.parts.find(p => p.name === 'body');
  if (at.uv === undefined) return undefined;
  const pos = new Int16Array(buffer, at.pos, v * 3), uv = new Uint16Array(buffer, at.uv, v * 2), mat = new Uint8Array(buffer, at.mat, v), idx = new Uint32Array(buffer, at.idx, t * 3), points = [], places = [];
  const inside = i => { const a = (uv[i * 2] / 65535 - x) / w, b = (uv[i * 2 + 1] / 65535 - y) / h; return mat[i] === PICTURE && a > 0 && a < 1 && b > 0 && b < 1 && [a, 1 - b]; };
  for (let k = 0; k < t * 3; k += 3) {
    const three = [0, 1, 2].map(j => idx[k + j]), on = three.map(inside);
    if (!on.every(Boolean)) continue;
    three.forEach((i, j) => {
      const p = [0, 1, 2].map(n => pos[i * 3 + n] * sc + c[n]), d = p.map((q, n) => eye[n] - q), l = Math.hypot(...d) / 0.02;
      points.push(...p.map((q, n) => q + d[n] / l)); places.push(...on[j]);
    });
  }
  if (!points.length) return undefined;
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(Float32Array.from(points), 3));
  geometry.setAttribute('uv', new BufferAttribute(Float32Array.from(places), 2));
  return { geometry, face };
}
