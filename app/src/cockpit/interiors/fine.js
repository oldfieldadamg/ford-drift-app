// Leather, suede, carbon and carpet of the interiors drawn by hand: what a shape marks with a number from core/cloth-kinds.js is drawn with render/cloth.js, everything else as before.
import { BufferAttribute, BufferGeometry, Mesh } from 'three';
import { CLOTHS, CLOTH_FROM, TILES } from '../../core/cloth-kinds.js';

/** How many units one picture of each surface covers. */
const REPEAT = { [CLOTHS.leather]: 1.0, [CLOTHS.holes]: 1.3, [CLOTHS.rug]: 0.87, [CLOTHS.suede]: 0.97, [CLOTHS.carbon]: 0.34, [CLOTHS.belt]: 0.48, [CLOTHS.mesh]: 0.54 }, STRIDE = 12;

/** a: 12 numbers a point. Returns { rest: what is not cloth, cloth: arrays for the geometry, or undefined }. Points without a place in the pattern get one, by the side that their triangle faces most. */
export function sorted(a) {
  const rest = [], own = []; for (let i = 0; i < a.length; i += STRIDE * 3) (a[i + 11] >= CLOTH_FROM ? own : rest).push(i);
  if (!own.length) return { rest: a };
  const n = own.length * 3, position = new Float32Array(n * 3), normal = new Float32Array(n * 3), color = new Float32Array(n * 3), uv = new Float32Array(n * 2), kind = new Float32Array(n);
  own.forEach((from, t) => {
    const at = q => from + q * STRIDE, wide = REPEAT[Math.floor(a[from + 11])] || 1, placed = [0, 1, 2].some(q => a[at(q) + 9] || a[at(q) + 10]), face = [0, 1, 2].map(j => Math.abs(a[at(0) + 3 + j] + a[at(1) + 3 + j] + a[at(2) + 3 + j])), most = face.indexOf(Math.max(...face)), [u, v] = [[2, 1], [2, 0], [0, 1]][most];
    for (let q = 0; q < 3; q++) {
      const i = t * 3 + q, p = at(q);
      for (let j = 0; j < 3; j++) { position[i * 3 + j] = a[p + j]; normal[i * 3 + j] = a[p + 3 + j]; color[i * 3 + j] = Math.max(0, a[p + 6 + j]) ** 2.2 * 1.6; }
      uv[i * 2] = (placed ? a[p + 9] : a[p + u] / wide) / TILES; uv[i * 2 + 1] = (placed ? a[p + 10] : a[p + v] / wide) / TILES;
      kind[i] = a[p + 11];
    }
  });
  return { rest: rest.flatMap(i => a.slice(i, i + STRIDE * 3)), cloth: { position, normal, color, uv, kind } };
}

/** The mesh for it. plain: the material until the patterns are here, and without a connection. ready: () => promise of the fine one. */
export function clothMesh(cloth, plain, ready) {
  const g = new BufferGeometry(), m = new Mesh(g, plain);
  for (const [name, list] of Object.entries(cloth)) g.setAttribute(name, new BufferAttribute(list, name === 'uv' ? 2 : name === 'kind' ? 1 : 3));
  m.frustumCulled = false;
  ready().then(fine => { if (fine) m.material = fine; });
  return m;
}
