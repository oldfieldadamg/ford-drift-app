// Reads .glb and .gltf models. Pictures become the colours of the points, as in v4.8, because the car files hold no pictures.
import { createSource, isWheelName, toScreen } from './source.js';

const PACKED = 'This model is compressed (Draco or Meshopt), which the game cannot read. Export it again without compression, for example with Blender: File, Export, glTF 2.0.';
const NUMBERS = { 5120: [1, 'getInt8', 127], 5121: [1, 'getUint8', 255], 5122: [2, 'getInt16', 32767], 5123: [2, 'getUint16', 65535], 5125: [4, 'getUint32', 1], 5126: [4, 'getFloat32', 1] };
const PARTS = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT2: 4, MAT3: 9, MAT4: 16 };
const SAME = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);

/** data: ArrayBuffer of the file. find(name): the ArrayBuffer of a file that was picked with it, or nothing. picture(Blob): { w, h, d: rgba }. */
export async function readGltf(data, find, picture) {
  const bytes = new Uint8Array(data);
  let G, bin;
  try {
    if (new TextDecoder().decode(bytes.subarray(0, 4)) === 'glTF') {
      const view = new DataView(data);
      for (let at = 12; at + 8 <= data.byteLength;) {
        const size = view.getUint32(at, true), kind = view.getUint32(at + 4, true), from = at + 8;
        if (kind === 0x4E4F534A) G = JSON.parse(new TextDecoder().decode(bytes.subarray(from, from + size))); else if (kind === 0x004E4942) bin = data.slice(from, from + size);
        at = Math.ceil((from + size) / 4) * 4;
      }
    } else G = JSON.parse(new TextDecoder().decode(bytes));
  } catch { G = null; }
  if (!G || typeof G !== 'object') throw new Error('That is not a 3D model the game can read, or the file is damaged.');
  if ([...(G.extensionsRequired || []), ...(G.extensionsUsed || [])].some(e => /draco|meshopt/i.test(e))) throw new Error(PACKED);

  const load = async uri => {
    if (/^data:/i.test(uri)) return (await fetch(uri)).arrayBuffer();
    const name = decodeURIComponent(String(uri).split(/[\\/]/).pop().split('?')[0]), found = await find(name);
    if (!found) throw new Error(`The file \u201c${name}\u201d belongs to this model. Pick both files together.`);
    return found;
  };
  const buffers = [];
  for (const b of G.buffers || []) { const got = b.uri ? await load(b.uri) : bin; if (!got) throw new Error('The model is damaged: its data is missing.'); buffers.push(got); }

  const pictures = new Map();
  const pictureOf = i => {
    if (!pictures.has(i)) pictures.set(i, (async () => {
      const im = G.images?.[i], v = G.bufferViews?.[im?.bufferView];
      try {
        if (v) return await picture(new Blob([new Uint8Array(buffers[v.buffer], v.byteOffset || 0, v.byteLength)], { type: im.mimeType || 'image/png' }));
        if (im?.uri) return await picture(new Blob([await load(im.uri)]));
      } catch (e) { console.info('A picture of the model could not be read', e); }
      return null;
    })());
    return pictures.get(i);
  };
  const mats = [];
  for (const [i, m] of (G.materials || []).entries()) {
    const own = m.pbrMetallicRoughness || {}, gloss = m.extensions?.KHR_materials_pbrSpecularGlossiness, tint = (gloss ? gloss.diffuseFactor : own.baseColorFactor) || [1, 1, 1, 1], tex = gloss ? gloss.diffuseTexture : own.baseColorTexture;
    const t = G.textures?.[tex?.index], from = t?.source ?? t?.extensions?.EXT_texture_webp?.source;
    mats.push({
      name: String(m.name || `Material ${i + 1}`).slice(0, 60), color: [0, 1, 2].map(j => toScreen(tint[j])), alpha: m.alphaMode === 'BLEND' || tint[3] < 0.9 || !!m.extensions?.KHR_materials_transmission,
      metal: own.metallicFactor ?? 1, rough: own.roughnessFactor ?? 1, emis: m.emissiveFactor || [0, 0, 0], textured: !!tex, uv: tex?.texCoord || 0, picture: from === undefined ? null : await pictureOf(from),
    });
  }

  const source = createSource(mats);
  let bare = -1;
  const withoutMaterial = () => { if (bare < 0) bare = mats.push({ name: 'Default', color: [0.75, 0.75, 0.78], metal: 0, rough: 1 }) - 1; return bare; };
  function read(i, whole) {
    const a = G.accessors?.[i], kind = NUMBERS[a?.componentType], size = PARTS[a?.type] || 1;
    if (!kind || !(a.count >= 0)) throw new Error('The model is damaged.');
    const out = whole ? new Uint32Array(a.count * size) : new Float32Array(a.count * size), v = G.bufferViews?.[a.bufferView];
    if (a.bufferView === undefined) return out;
    if (!buffers[v?.buffer]) throw new Error('The model is damaged.');
    const [bytesEach, get, most] = kind, view = new DataView(buffers[v.buffer]), step = v.byteStride || bytesEach * size, from = (v.byteOffset || 0) + (a.byteOffset || 0), share = !whole && a.normalized ? 1 / most : 1;
    if (from + (a.count - 1) * step + bytesEach * size > view.byteLength) throw new Error('The model is cut off. Download or export it again.');
    for (let k = 0; k < a.count; k++) for (let j = 0; j < size; j++) out[k * size + j] = view[get](from + k * step + j * bytesEach, true) * share;
    return out;
  }
  function add(mesh, M, wheel) {
    const named = wheel || isWheelName(mesh.name);
    for (const p of mesh.primitives || []) {
      const at = p.attributes || {}, kind = p.mode ?? 4;
      if (kind < 4 || at.POSITION === undefined) continue; // points and lines
      const local = read(at.POSITION), n = local.length / 3, mat = mats[p.material] ? p.material : withoutMaterial(), m = mats[mat];
      const turned = at.NORMAL !== undefined && read(at.NORMAL), uv = m.picture && at[`TEXCOORD_${m.uv}`] !== undefined && read(at[`TEXCOORD_${m.uv}`]), shade = at.COLOR_0 !== undefined && read(at.COLOR_0), each = shade ? Math.round(shade.length / n) : 0;
      const pos = new Float32Array(n * 3), nor = turned && new Float32Array(n * 3), col = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        const [x, y, z] = local.subarray(i * 3, i * 3 + 3);
        for (let j = 0; j < 3; j++) pos[i * 3 + j] = M[j] * x + M[4 + j] * y + M[8 + j] * z + M[12 + j];
        if (nor) {
          const [a, b, c] = turned.subarray(i * 3, i * 3 + 3), d = [0, 1, 2].map(j => M[j] * a + M[4 + j] * b + M[8 + j] * c), l = Math.hypot(...d) || 1;
          for (let j = 0; j < 3; j++) nor[i * 3 + j] = d[j] / l;
        }
        const t = uv ? spot(m.picture, uv[i * 2], uv[i * 2 + 1]) : -1;
        for (let j = 0; j < 3; j++) col[i * 3 + j] = m.color[j] * (t >= 0 ? m.picture.d[t + j] / 255 : 1) * (each >= 3 ? toScreen(shade[i * each + j]) : 1);
      }
      source.add({ pos, nor, col, mat, wheel: named || isWheelName(m.name), idx: triangles(kind, p.indices === undefined ? Uint32Array.from({ length: n }, (_, i) => i) : read(p.indices, true)) });
    }
  }
  const nodes = G.nodes || [], meshes = G.meshes || [], inside = new Set(nodes.flatMap(n => n.children || []));
  const visit = (i, parent, wheel, depth) => {
    const n = nodes[i];
    if (!n || depth > 64) return;
    const M = times(parent, place(n)), named = wheel || isWheelName(n.name);
    if (meshes[n.mesh]) add(meshes[n.mesh], M, named);
    for (const c of n.children || []) visit(c, M, named, depth + 1);
  };
  const scene = G.scenes?.[G.scene || 0] || G.scenes?.[0];
  for (const i of scene ? scene.nodes || [] : nodes.map((_, k) => k).filter(k => !inside.has(k))) visit(i, SAME, false, 0);
  if (!nodes.length) for (const m of meshes) add(m, SAME, false);
  return source.finish();
}

/** Where a place in a picture is in its data. */
function spot({ w, h }, u, v) {
  const x = Math.min(w - 1, Math.floor((u - Math.floor(u)) * w)), y = Math.min(h - 1, Math.floor((v - Math.floor(v)) * h));
  return (y * w + x) * 4 || 0;
}
/** Strips and fans as single triangles. */
function triangles(kind, list) {
  if (kind === 4) return list.length % 3 ? list.subarray(0, list.length - list.length % 3) : list;
  const out = [];
  for (let i = kind === 5 ? 0 : 1; i + (kind === 5 ? 2 : 1) < list.length; i++) { if (kind === 6) out.push(list[0], list[i], list[i + 1]); else if (i % 2) out.push(list[i + 1], list[i], list[i + 2]); else out.push(list[i], list[i + 1], list[i + 2]); }
  return Uint32Array.from(out);
}
function times(a, b) {
  const out = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) out[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k];
  return out;
}
/** A node's place, turn and size as a matrix. */
function place({ matrix, translation: t = [0, 0, 0], rotation: [x, y, z, w] = [0, 0, 0, 1], scale: s = [1, 1, 1] }) {
  if (matrix?.length === 16) return new Float32Array(matrix);
  return new Float32Array([
    (1 - 2 * (y * y + z * z)) * s[0], 2 * (x * y + z * w) * s[0], 2 * (x * z - y * w) * s[0], 0, 2 * (x * y - z * w) * s[1], (1 - 2 * (x * x + z * z)) * s[1], 2 * (y * z + x * w) * s[1], 0,
    2 * (x * z + y * w) * s[2], 2 * (y * z - x * w) * s[2], (1 - 2 * (x * x + y * y)) * s[2], 0, ...t, 1,
  ]);
}
