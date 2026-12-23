// Makes the AE86 for the game from Martin Trafas's own file, with its interior: app/data/models/toyota_ae86_trueno.* and the small copy.
//   node tools/ae86.mjs toyota_ae86_sprinter_trueno_zenki.glb
// The file (43 MB) is not in the repo. "Toyota AE86 Sprinter Trueno Zenki" by Martin Trafas, CC BY 4.0:
// https://sketchfab.com/3d-models/toyota-ae86-sprinter-trueno-zenki-a5737bf3cc9b4179a6e5ebe173ff70d9
// v4.8 and the recordings go on using cars/Toyota_AE86_Sprinter_Trueno.drcar.json, which has the same size and wheels.
import fs from 'node:fs';
import { chromium } from 'playwright';
import { MeshoptSimplifier } from 'three/addons/libs/meshopt_simplifier.module.js';
import { withPoints } from '../app/src/core/lighter.js';
import { writeCar } from './write-car.mjs';

const ID = 'toyota_ae86_trueno', PLAIN = 0, PAINT = 1, LIGHT = 2, TAIL = 3, GLASS = 4, METAL = 10, PICTURE = 11;
const data = fs.readFileSync(process.argv[2]), head = data.readUInt32LE(12), gltf = JSON.parse(data.subarray(20, 20 + head)), bin = data.subarray(28 + head);
const { dims, wheels } = JSON.parse(fs.readFileSync(new URL(`../app/data/models/${ID}.json`, import.meta.url), 'utf8'));

// The file has centimetres, y up, the front at +z and the left at +x.
const K = (wheels[0].x - wheels[2].x) / 238.9, DOWN = 0.0617, place = ([x, y, z]) => [z * K, y * K - DOWN, -x * K];

/** What becomes of each material. keep: about how many triangles stay. col: a colour instead of the file's picture. slack: how far a surface may move for that, as a share of the part's size (0.01). shown: keeps its picture, in this place of the car's: x, y, size (in 1/1536 and 1/1024). */
const RULES = {
  Primary: { kind: PAINT, col: [0.93, 0.93, 0.91], keep: 14500 },
  Secondary: { kind: PLAIN, col: [0.045, 0.045, 0.05], keep: 5200 },
  Trim1: { kind: PLAIN, col: [0.055, 0.055, 0.06], keep: 11500 },
  Trim2: { kind: PLAIN, keep: 5500 },
  Trueno: { kind: PLAIN, col: [0.85, 0.85, 0.86] },
  TailightFrame: { kind: PLAIN, col: [0.03, 0.03, 0.03], keep: 900 },
  Mirror: { kind: METAL, col: [0.8, 0.8, 0.82] },
  Shadow: { kind: PLAIN, col: [0.02, 0.02, 0.02] },
  Reflector: null, // behind the lamps, which cannot be looked through in the game
  LampCovers: { lamps: true, keep: 4200 },
  Windows: { kind: GLASS, col: [0.08, 0.09, 0.1], keep: 3000 },
  LicensePlate: { kind: PICTURE, shown: [1024, 512, 512, 256] },
  Interior: { kind: PICTURE, shown: [0, 0, 1024, 1024], keep: 13500 },
  SteeringWheel: { kind: PICTURE, shown: [1024, 0, 512, 512], keep: 4200 },
  Seatbelt: { kind: PICTURE, shown: [1024, 768, 256, 256], keep: 1700 },
  InteriorPlastic: { kind: PLAIN, col: [0.115, 0.115, 0.122], keep: 9500 },
  InteriorPlastic2: { kind: PLAIN, col: [0.16, 0.16, 0.168], keep: 3000 },
  Brake_Disc: { kind: METAL, col: [0.45, 0.45, 0.46], keep: 300, slack: 0.03 },
  BrakeCaliper: { kind: PLAIN, keep: 400, slack: 0.05 },
  TireMaterial: { kind: PLAIN, col: [0.05, 0.05, 0.053], keep: 2300, slack: 0.02 },
  RimMaterial: { kind: PLAIN, keep: 3000, slack: 0.02 },
};
const WIDE = 1536, HIGH = 1024;

function numbers(index) {
  const a = gltf.accessors[index], view = gltf.bufferViews[a.bufferView], size = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[a.type], [bytes, read] = { 5123: [2, 'readUInt16LE'], 5125: [4, 'readUInt32LE'], 5126: [4, 'readFloatLE'] }[a.componentType];
  const from = (view.byteOffset || 0) + (a.byteOffset || 0), step = view.byteStride || size * bytes;
  return Array.from({ length: a.count }, (_, i) => Array.from({ length: size }, (_, j) => bin[read](from + i * step + j * bytes)));
}
const times = (a, b) => Array.from({ length: 16 }, (_, i) => [0, 1, 2, 3].reduce((s, k) => s + a[k * 4 + i % 4] * b[(i >> 2) * 4 + k], 0)); // columns first
const on = (m, [x, y, z], w) => [0, 1, 2].map(i => m[i] * x + m[4 + i] * y + m[8 + i] * z + m[12 + i] * w);

/** The pictures as points, and the one that the game gets. */
async function pictures() {
  const browser = await chromium.launch(), page = await browser.newPage(), files = {};
  for (const m of gltf.materials) {
    const t = m.pbrMetallicRoughness?.baseColorTexture;
    if (!t) continue;
    const image = gltf.images[gltf.textures[t.index].source], view = gltf.bufferViews[image.bufferView];
    files[m.name.replace(' ', '_')] = `data:${image.mimeType};base64,${bin.subarray(view.byteOffset || 0, (view.byteOffset || 0) + view.byteLength).toString('base64')}`;
  }
  const made = await page.evaluate(async ([files, places, w, h]) => {
    const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h }), all = canvas(w, h), c = all.getContext('2d'), points = {};
    for (const [name, src] of Object.entries(files)) {
      const image = Object.assign(new Image(), { src });
      await image.decode();
      const small = canvas(512, 512).getContext('2d', { willReadFrequently: true });
      small.drawImage(image, 0, 0, 512, 512);
      const d = small.getImageData(0, 0, 512, 512).data;
      let s = '';
      for (let i = 0; i < d.length; i += 4) s += String.fromCharCode(d[i], d[i + 1], d[i + 2]);
      points[name] = btoa(s);
      if (places[name]) c.drawImage(image, ...places[name]);
    }
    return { points, webp: all.toDataURL('image/webp', 0.86).split(',')[1] };
  }, [files, Object.fromEntries(Object.entries(RULES).filter(([, r]) => r?.shown).map(([n, r]) => [n, r.shown])), WIDE, HIGH]);
  await browser.close();
  return { points: Object.fromEntries(Object.entries(made.points).map(([n, s]) => [n, Buffer.from(s, 'base64')])), webp: Buffer.from(made.webp, 'base64') };
}

/** Red covers are tail lamps, the two in the pop-up lids are headlights, the rest is coloured plastic. */
function lampKind([r, g, b], node) {
  if (/^Headlights/.test(node)) return [LIGHT, [1, 0.97, 0.88]];
  if (r > 0.3 && g < 0.12) return [TAIL, [r > 0.6 ? 0.85 : 0.6, 0.04, 0.03]];
  return [PLAIN, r > 0.3 && b < 0.15 ? [0.85, 0.33, 0.03] : [r, g, b].map(v => Math.min(0.8, v))];
}

function pieces(points) {
  const list = [];
  const visit = (i, m) => {
    const node = gltf.nodes[i], here = node.matrix ? times(m, node.matrix) : m;
    if (node.translation || node.rotation || node.scale) throw new Error('only matrices are read');
    for (const p of node.mesh === undefined ? [] : gltf.meshes[node.mesh].primitives) {
      const name = gltf.materials[p.material].name.replace(' ', '_'), rule = RULES[name];
      if (rule === undefined) throw new Error(`no rule for ${name}`);
      if (!rule) continue;
      const uv = numbers(p.attributes.TEXCOORD_0), pic = points[name];
      const seen = uv.map(([u, v]) => { const at = f => Math.min(511, Math.floor((f - Math.floor(f)) * 512)), k = pic && (at(v) * 512 + at(u)) * 3; return pic ? [pic[k] / 255, pic[k + 1] / 255, pic[k + 2] / 255] : rule.col; });
      const pos = numbers(p.attributes.POSITION).map(q => place(on(here, q, 1))), nor = numbers(p.attributes.NORMAL).map(q => { const [x, y, z] = on(here, q, 0), l = Math.hypot(x, y, z) || 1; return [z / l, y / l, -x / l]; });
      const glass = ([r], q) => name === 'Interior' && r > 0.4 && q[0] > 1.2 && q[0] < 2.1 && q[1] > 11.8 && q[1] < 12.7 && Math.abs(q[2]) < 1.1; // of the mirror inside
      const looks = seen.map((c, i) => (rule.lamps ? lampKind(c, node.name) : glass(c, pos[i]) ? [METAL, RULES.Mirror.col] : [rule.kind, rule.col || c]));
      list.push({ node: node.name, name, rule, idx: Uint32Array.from(numbers(p.indices).flat()), pos, nor, uv, looks });
    }
    for (const k of node.children || []) visit(k, here);
  };
  for (const i of gltf.scenes[gltf.scene || 0].nodes) visit(i, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  return list;
}

/** Fewer triangles, without moving a surface by more than a few millimetres. */
function fewer(p) {
  const n = p.pos.length, looks = Float32Array.from(p.pos.flatMap((_, i) => [...p.nor[i], ...p.looks[i][1], ...(p.rule.shown ? p.uv[i] : [0, 0])]));
  const lamp = i => p.looks[p.idx[i]][0]; // a triangle has one material: that of its first point
  for (let i = 0; p.rule.lamps && i < p.idx.length; i += 3) if (lamp(i) !== lamp(i + 1) || lamp(i) !== lamp(i + 2)) p.mixed = (p.mixed || 0) + 1;
  if (!p.rule.keep || p.idx.length / 3 <= p.rule.keep) return p.idx;
  const [less, error] = MeshoptSimplifier.simplifyWithAttributes(p.idx, Float32Array.from(p.pos.flat()), 3, looks, 8, [0.5, 0.5, 0.5, 1, 1, 1, 2, 2], null, Math.round(p.share * p.rule.keep) * 3, p.rule.slack || 0.01, []);
  console.log(`  ${p.node}: ${p.idx.length / 3} to ${less.length / 3}, ${n} points, moved by up to ${(error * 100).toFixed(2)}%`);
  return less;
}

function part(name, list, [cx, cy, cz]) {
  const all = { pos: [], nor: [], col: [], mat: [], uv: [], idx: [] };
  for (const p of list) {
    const from = all.mat.length, [sx, sy, sw, sh] = p.rule.shown || [0, 0, 0, 0];
    p.pos.forEach((q, i) => {
      all.pos.push(q[0] - cx, q[1] - cy, q[2] - cz);
      all.nor.push(...p.nor[i].map(v => Math.round(v * 127)));
      all.col.push(...p.looks[i][1].map(v => Math.round(v * 255)));
      all.mat.push(p.looks[i][0]);
      all.uv.push(...(p.rule.shown ? [(sx + p.uv[i][0] * sw) / WIDE, (sy + p.uv[i][1] * sh) / HIGH] : [0, 0]).map(v => Math.round(Math.min(1, Math.max(0, v)) * 65535)));
    });
    for (const i of fewer(p)) all.idx.push(from + i);
  }
  const most = all.pos.reduce((m, v) => Math.max(m, Math.abs(v)), 0), sc = most / 32000;
  return withPoints({ name, c: name === 'body' ? [cx, cy, cz] : [0, 0, 0], sc, pos: Int16Array.from(all.pos, v => Math.round(v / sc)), nor: Int8Array.from(all.nor), col: Uint8Array.from(all.col), mat: Uint8Array.from(all.mat), uv: Uint16Array.from(all.uv), idx: Uint32Array.from(all.idx) }, Uint32Array.from(all.idx));
}

await MeshoptSimplifier.ready;
const { points, webp } = await pictures(), list = pieces(points), whole = {};
const group = p => (/Wheel_/.test(p.node) && !/^Steering/.test(p.node) ? p.node.slice(0, 2) : 'body');
for (const p of list) whole[group(p) + p.name] = (whole[group(p) + p.name] || 0) + p.idx.length;
for (const p of list) p.share = p.idx.length / whole[group(p) + p.name];
const parts = [part('body', list.filter(p => group(p) === 'body'), [0, 7.6, 0]), ...['FL', 'FR', 'RL', 'RR'].map((w, i) => part(`wheel${i}`, list.filter(p => group(p) === w), [wheels[i].x, wheels[i].y, wheels[i].z]))];
writeCar(ID, { dims, wheels, parts, picture: webp });
