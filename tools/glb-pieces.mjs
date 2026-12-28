// Reads a .glb by hand, for the tools that make one of the game's cars out of somebody's own model (gt500.mjs).
import fs from 'node:fs';
import { Matrix4, Quaternion, Vector3 } from 'three';

const SIZE = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }, READ = { 5121: [1, 'readUInt8'], 5123: [2, 'readUInt16LE'], 5125: [4, 'readUInt32LE'], 5126: [4, 'readFloatLE'] };

/** Every mesh of the file where it stands in the scene, y up: [{ node, material, pos: [[x, y, z]], nor: [[x, y, z]], idx: Uint32Array }]. */
export function readPieces(path) {
  const data = fs.readFileSync(path), head = data.readUInt32LE(12), gltf = JSON.parse(data.subarray(20, 20 + head)), bin = data.subarray(28 + head), list = [];
  const numbers = index => {
    const a = gltf.accessors[index], view = gltf.bufferViews[a.bufferView], size = SIZE[a.type], [bytes, read] = READ[a.componentType], from = (view.byteOffset || 0) + (a.byteOffset || 0), step = view.byteStride || size * bytes;
    return Array.from({ length: a.count }, (_, i) => Array.from({ length: size }, (_, j) => bin[read](from + i * step + j * bytes)));
  };
  const visit = (i, above) => {
    const node = gltf.nodes[i], own = node.matrix ? new Matrix4().fromArray(node.matrix) : new Matrix4().compose(new Vector3(...node.translation || [0, 0, 0]), new Quaternion(...node.rotation || [0, 0, 0, 1]), new Vector3(...node.scale || [1, 1, 1]));
    const here = own.premultiply(above), v = new Vector3();
    for (const p of node.mesh === undefined ? [] : gltf.meshes[node.mesh].primitives) {
      list.push({
        node: node.name, material: gltf.materials[p.material].name, idx: Uint32Array.from(numbers(p.indices).flat()),
        pos: numbers(p.attributes.POSITION).map(q => v.set(...q).applyMatrix4(here).toArray()), nor: numbers(p.attributes.NORMAL).map(q => v.set(...q).transformDirection(here).toArray()),
      });
    }
    for (const k of node.children || []) visit(k, here);
  };
  for (const i of gltf.scenes[gltf.scene || 0].nodes) visit(i, new Matrix4());
  return list;
}

/** Which triangles hang together: a number for each triangle. Points at the same place, to a tenth of a millimetre in a file in metres, are one point. */
export function shells({ pos, idx }) {
  const ids = new Map(), at = pos.map(p => { const k = p.map(v => Math.round(v * 1e4)).join(); if (!ids.has(k)) ids.set(k, ids.size); return ids.get(k); });
  const up = Int32Array.from({ length: ids.size }, (_, i) => i), root = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; };
  for (let k = 0; k < idx.length; k += 3) for (const j of [1, 2]) { const a = root(at[idx[k + j - 1]]), b = root(at[idx[k + j]]); if (a !== b) up[a] = b; }
  return Int32Array.from({ length: idx.length / 3 }, (_, t) => root(at[idx[t * 3]]));
}
