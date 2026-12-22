// Turns the packed car files in app/data/models/ into three.js geometry. The layout is described in tools/export-mustang.mjs.
import { BufferAttribute, BufferGeometry } from 'three';
import { GLASS, TAIL } from './materials.js';

const LINEAR = Uint16Array.from({ length: 256 }, (_, i) => Math.round((i / 255) ** 2.2 * 65535)); // colours are stored as screen values

/** One part as indexed geometry with the packed number types kept: one group per material. Place it with place(). */
export function partGeometry(buffer, part, tailBox) {
  const { v, t } = part, position = new Int16Array(buffer, part.pos, v * 3);
  const source = new Uint32Array(buffer, part.idx, t * 3), kind = new Uint8Array(buffer, part.mat, v);
  if (source.some(i => i >= v)) throw new Error(`Corrupt mesh: ${part.name}`);
  const centre = (tri, axis) => (position[source[tri * 3] * 3 + axis] + position[source[tri * 3 + 1] * 3 + axis] + position[source[tri * 3 + 2] * 3 + axis]) / 3 * part.sc + part.c[axis];
  const within = (n, [low, high]) => n > low && n < high;
  const lists = new Map();
  for (let i = 0; i < t; i++) {
    let m = kind[source[i * 3]];
    if (m === GLASS && tailBox && within(centre(i, 0), tailBox.x) && within(centre(i, 1), tailBox.y) && within(Math.abs(centre(i, 2)), tailBox.z)) m = TAIL;
    if (!lists.has(m)) lists.set(m, []);
    lists.get(m).push(i);
  }
  const index = v > 65535 ? new Uint32Array(t * 3) : new Uint16Array(t * 3);
  const geometry = new BufferGeometry(), materials = [];
  let at = 0;
  for (const [m, tris] of lists) {
    geometry.addGroup(at, tris.length * 3, materials.length);
    materials.push(m);
    for (const i of tris) { index.set(source.subarray(i * 3, i * 3 + 3), at); at += 3; }
  }
  geometry.setAttribute('position', new BufferAttribute(position, 3));
  geometry.setAttribute('normal', new BufferAttribute(new Int8Array(buffer, part.nor, v * 3), 3, true));
  geometry.setAttribute('color', new BufferAttribute(Uint16Array.from(new Uint8Array(buffer, part.col, v * 3), c => LINEAR[c]), 3, true));
  geometry.setIndex(new BufferAttribute(index, 1));
  return { geometry, materials };
}

/** The packed positions are whole numbers; the mesh's own scale and position make them game units. */
export function place(mesh, part) {
  mesh.scale.setScalar(part.sc);
  mesh.position.set(...part.c);
  return mesh;
}

/** A coarse copy that only casts the shadow: points in the same small cube become one. */
export function shadowGeometry({ geometry }, part, cube = 1) {
  const p = geometry.getAttribute('position').array, index = geometry.getIndex().array, cell = cube / part.sc;
  const first = new Map(), key = i => (Math.round(p[i * 3] / cell) + 512) * 1048576 + (Math.round(p[i * 3 + 1] / cell) + 512) * 1024 + Math.round(p[i * 3 + 2] / cell) + 512;
  const merged = Array.from({ length: p.length / 3 }, (_, i) => { const k = key(i); if (!first.has(k)) first.set(k, i); return first.get(k); });
  const out = [], seen = new Set();
  for (let i = 0; i < index.length; i += 3) {
    const [a, b, c] = [merged[index[i]], merged[index[i + 1]], merged[index[i + 2]]];
    if (a === b || b === c || a === c) continue;
    const id = [a, b, c].sort((x, y) => x - y).join();
    if (!seen.has(id)) { seen.add(id); out.push(a, b, c); }
  }
  const coarse = new BufferGeometry();
  coarse.setAttribute('position', geometry.getAttribute('position'));
  coarse.setIndex(out);
  return coarse;
}
