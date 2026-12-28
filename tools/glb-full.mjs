// Reads a .glb with everything a detailed car needs (tools/porsche-turbo.mjs, tools/bmw-525i.mjs): shapes, places in pictures, and the pictures themselves.
import fs from 'node:fs';
import { Matrix4, Quaternion, Vector3 } from 'three';

const SIZE = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }, KIND = { 5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array };

/** { pieces: [{ node, above: names of the nodes it hangs on, material, pos, nor, uv: [first set, second set], idx }], picture(index): its bytes, materials }. Points are flat arrays, in the scene's place, y up. */
export function readGlb(path) {
  const data = fs.readFileSync(path), head = data.readUInt32LE(12), gltf = JSON.parse(data.subarray(20, 20 + head)), bin = data.subarray(28 + head), pieces = [];
  const numbers = index => {
    const a = gltf.accessors[index], view = gltf.bufferViews[a.bufferView], n = SIZE[a.type], Type = KIND[a.componentType], from = (view.byteOffset || 0) + (a.byteOffset || 0), wide = n * Type.BYTES_PER_ELEMENT, step = view.byteStride || wide;
    const out = new Uint8Array(a.count * wide);
    for (let i = 0; i < a.count; i++) out.set(bin.subarray(from + i * step, from + i * step + wide), i * wide);
    return new Type(out.buffer);
  };
  const visit = (i, up, above) => {
    const node = gltf.nodes[i], own = node.matrix ? new Matrix4().fromArray(node.matrix) : new Matrix4().compose(new Vector3(...node.translation || [0, 0, 0]), new Quaternion(...node.rotation || [0, 0, 0, 1]), new Vector3(...node.scale || [1, 1, 1]));
    const here = own.premultiply(up), v = new Vector3();
    for (const p of node.mesh === undefined ? [] : gltf.meshes[node.mesh].primitives) {
      const { POSITION, NORMAL, TEXCOORD_0, TEXCOORD_1 } = p.attributes, pos = numbers(POSITION), nor = numbers(NORMAL);
      for (let k = 0; k < pos.length; k += 3) {
        v.fromArray(pos, k).applyMatrix4(here).toArray(pos, k);
        v.fromArray(nor, k).transformDirection(here).toArray(nor, k);
      }
      pieces.push({ node: node.name, above, material: gltf.materials[p.material].name, idx: Uint32Array.from(numbers(p.indices)), pos, nor, uv: [TEXCOORD_0, TEXCOORD_1].map(k => (k === undefined ? undefined : numbers(k))) });
    }
    for (const k of node.children || []) visit(k, here, [...above, node.name]);
  };
  for (const i of gltf.scenes[gltf.scene || 0].nodes) visit(i, new Matrix4(), []);
  const picture = i => { const view = gltf.bufferViews[gltf.images[gltf.textures[i].source].bufferView]; return bin.subarray(view.byteOffset || 0, (view.byteOffset || 0) + view.byteLength); };
  return { pieces, picture, materials: gltf.materials };
}

/** Which triangles hang together: a number for each triangle. Points closer than near are one point. */
export function shellsOf({ pos, idx }, near = 1e-4) {
  const ids = new Map(), n = pos.length / 3, at = new Int32Array(n);
  for (let i = 0; i < n; i++) { const k = `${Math.round(pos[i * 3] / near)},${Math.round(pos[i * 3 + 1] / near)},${Math.round(pos[i * 3 + 2] / near)}`; if (!ids.has(k)) ids.set(k, ids.size); at[i] = ids.get(k); }
  const up = Int32Array.from({ length: ids.size }, (_, i) => i), root = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; };
  for (let k = 0; k < idx.length; k += 3) for (const j of [1, 2]) { const a = root(at[idx[k + j - 1]]), b = root(at[idx[k + j]]); if (a !== b) up[a] = b; }
  return Int32Array.from({ length: idx.length / 3 }, (_, t) => root(at[idx[t * 3]]));
}
