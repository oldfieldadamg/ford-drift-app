// Makes the F1 car for the game from the original upload, with the livery as a sharp picture: app/data/models/redbull_rb22_2026.* and the small copy.
//   node tools/rb22.mjs 2026_redbull_rb22.glb        then node tools/car-shade.mjs redbull_rb22_2026. Needs Python with Pillow and numpy
// The file (31 MB) is not in the repo. "2026 Redbull RB22" by Dave Love, CC BY 4.0:
// https://sketchfab.com/3d-models/2026-redbull-rb22-0a3d24a58e0549d591a5a48c22eec383
// v4.8 and the recordings go on using cars/Red_Bull_RB22_2026_F1.drcar.json, which has the same size and wheels.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { MeshoptSimplifier } from 'three/addons/libs/meshopt_simplifier.module.js';
import { withPoints } from '../app/src/core/lighter.js';
import { redcow } from './redcow/redcow.mjs';
import { writeCar } from './write-car.mjs';

const ID = 'redbull_rb22_2026', PLAIN = 0, PAINT = 1, TAIL = 3, METAL = 10, PICTURE = 11, LIVERY = 13, LOGO = 14; // as in render/materials.js and livery.js
const data = fs.readFileSync(process.argv[2]), head = data.readUInt32LE(12), gltf = JSON.parse(data.subarray(20, 20 + head)), bin = data.subarray(28 + head);
const { dims, wheels } = JSON.parse(fs.readFileSync(new URL(`../app/data/models/${ID}.json`, import.meta.url), 'utf8'));

// The file has metres, y up, the front at +z and the left at +x.
const K = (wheels[0].x - wheels[2].x) / 3.4038, BACK = 15.79 - 1.7038 * K, UP = 0.0315 * K, place = ([x, y, z]) => [z * K + BACK, y * K + UP, -x * K];

// kind: what each material becomes. col: a colour instead of the file's picture. keep: about how many triangles stay. at: the place of its picture in the car's (x, y, wide, high). slack: how far a surface may move for that, as a share of the car's length.
const WIDE = 4096, HIGH = 2048, RUBBER = [0.045, 0.045, 0.048], CARBON = [0.075, 0.077, 0.085];
const RULES = {
  redbull_paint: { kind: LIVERY, at: [2048, 0, 1536, 1536], as: 'body', keep: 27500, slack: 0.0004 },
  redbull_decals: { kind: LOGO, at: [0, 0, 2048, 2048], as: 'logo', keep: 9000, slack: 0.0003 },
  redbull_number_3: { kind: LOGO, at: [3584, 0, 512, 512], as: 'logo' },
  sw_decals: { kind: LOGO, at: [3584, 1024, 512, 512], as: 'logo' },
  redbull_wheel_hub: { kind: PICTURE, at: [3584, 512, 512, 512], as: 'plain', keep: 9000 },
  redbull_steeringwheel: { kind: PICTURE, at: [3584, 1536, 256, 256], as: 'plain', keep: 4000 },
  gp21_cinture: { kind: PICTURE, at: [3840, 1536, 256, 256], as: 'plain', keep: 2600 },
  rear_light_2: { kind: PICTURE, at: [3584, 1792, 256, 256], as: 'plain' },
  sidewall: { kind: PICTURE, strips: [[1310, 1690, 2048, 1536, 1536, 256], [3590, 3970, 2048, 1792, 1536, 256]], keep: 10000 }, // only the two rows with letters, the rest is rubber
  redbull_carbon1: { kind: PLAIN, col: CARBON, keep: 3000 },
  redbull_carbon2: { kind: PLAIN, col: CARBON, keep: 24500 },
  redbull_carbon3: { kind: PLAIN, col: CARBON, keep: 7000 },
  redbull_detail: { kind: PLAIN, keep: 9000 },
  generics2: { kind: PLAIN, keep: 2600 },
  redbull_mirror_right: { kind: METAL, col: [0.8, 0.8, 0.82] },
  glass: null, // in front of the mirrors
  discs: { kind: METAL, col: [0.3, 0.3, 0.31] },
  chrome: { kind: METAL, col: [0.5, 0.5, 0.52], keep: 1500 },
  redbull_color: { kind: PAINT, col: [1, 1, 1] },
  black_s: { kind: PLAIN, col: [0.02, 0.02, 0.02] },
  kers_blue: { kind: PLAIN, col: [0.02, 0.05, 0.3] },
  gp21_LCD: { kind: PLAIN, col: [0.01, 0.012, 0.015] },
  clearled: { kind: PLAIN, col: [0.05, 0.05, 0.05] },
};
const nameOf = m => gltf.materials[m].name.replace(/\.\d+$/, ''), imageOf = m => gltf.textures[gltf.materials[m].pbrMetallicRoughness.baseColorTexture?.index]?.source;

const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'rb22-')), file = i => String(i).padStart(2, '0'), pictureOf = name => `${file(imageOf(gltf.materials.findIndex((_, m) => nameOf(m) === name)))}.png`;
/** Joins the pictures into the car's, as webp. other: names of files that take the place of others. */
function joined(list, other = {}) {
  fs.writeFileSync(path.join(folder, 'places.json'), JSON.stringify({ size: [WIDE, HIGH], list: list.map(p => ({ ...p, file: other[p.file] || p.file })) }));
  execFileSync('python3', ['-I', new URL('rb22-picture.py', import.meta.url).pathname, folder, path.join(folder, 'car.webp'), path.join(folder, 'places.json')], { stdio: 'inherit' });
  return fs.readFileSync(path.join(folder, 'car.webp'));
}
/** The car's picture, what it is made of, and the pictures of the file as 512 x 512 colours for the points: { webp, list, points: { [material]: bytes } }. */
function pictures() {
  const list = [];
  gltf.images.forEach((im, i) => { const v = gltf.bufferViews[im.bufferView]; fs.writeFileSync(path.join(folder, `${file(i)}.png`), bin.subarray(v.byteOffset || 0, (v.byteOffset || 0) + v.byteLength)); });
  gltf.materials.forEach((_, m) => {
    const r = RULES[nameOf(m)], from = { file: `${file(imageOf(m))}.png` };
    if (r?.at) list.push({ ...from, kind: r.as, at: r.at });
    for (const [a, b, ...at] of r?.strips || []) list.push({ ...from, kind: 'plain', rows: [a, b], at });
  });
  const webp = joined(list), points = Object.fromEntries(gltf.materials.flatMap((_, m) => (imageOf(m) === undefined ? [] : [[nameOf(m), fs.readFileSync(path.join(folder, `${file(imageOf(m))}.rgba`))]])));
  return { webp, list, points };
}

function numbers(index) {
  const a = gltf.accessors[index], view = gltf.bufferViews[a.bufferView], size = { SCALAR: 1, VEC2: 2, VEC3: 3 }[a.type], [bytes, read] = { 5123: [2, 'readUInt16LE'], 5125: [4, 'readUInt32LE'], 5126: [4, 'readFloatLE'] }[a.componentType];
  const from = (view.byteOffset || 0) + (a.byteOffset || 0), step = view.byteStride || size * bytes;
  return Array.from({ length: a.count }, (_, i) => Array.from({ length: size }, (_, j) => bin[read](from + i * step + j * bytes)));
}
const times = (a, b) => Array.from({ length: 16 }, (_, i) => [0, 1, 2, 3].reduce((s, k) => s + a[k * 4 + i % 4] * b[(i >> 2) * 4 + k], 0)); // columns first
const on = (m, [x, y, z], w) => [0, 1, 2].map(i => m[i] * x + m[4 + i] * y + m[8 + i] * z + m[12 + i] * w);
const limit = (v, a, b) => Math.min(b, Math.max(a, v));

/** All pieces: { name, rule, wheel: its number or -1, pos, nor, uv: place in the car's picture (0 to 1), looks: [material, colour], idx }. A point that two triangles use differently becomes two. */
function pieces(points) {
  const list = [];
  const visit = (i, m) => {
    const node = gltf.nodes[i], here = node.matrix ? times(m, node.matrix) : m;
    if (node.translation || node.rotation || node.scale) throw new Error('only matrices are read');
    for (const p of node.mesh === undefined ? [] : gltf.meshes[node.mesh].primitives) add(nameOf(p.material), p, here);
    for (const k of node.children || []) visit(k, here);
  };
  const add = (name, p, here) => {
    const rule = RULES[name];
    if (rule === undefined) throw new Error(`no rule for ${name}`);
    if (!rule) return;
    const idx = numbers(p.indices).flat(), uv = numbers(p.attributes.TEXCOORD_0), pic = points[name];
    const pos = numbers(p.attributes.POSITION).map(q => place(on(here, q, 1))), nor = numbers(p.attributes.NORMAL).map(q => { const [x, y, z] = on(here, q, 0), l = Math.hypot(x, y, z) || 1; return [z / l, y / l, -x / l]; });
    const turns = name === 'sidewall' || name === 'redbull_wheel_hub' || name === 'discs', out = new Map();
    for (let k = 0; k < idx.length; k += 3) {
      const t = [idx[k], idx[k + 1], idx[k + 2]], mid = a => [0, 1, 2].map(j => (a[t[0]][j] + a[t[1]][j] + a[t[2]][j]) / 3), [x, , z] = mid(pos), [u, v] = mid(uv), tile = [Math.floor(u), Math.floor(v)];
      const wheel = turns ? (x > 0 ? 0 : 2) + (z > 0 ? 1 : 0) : -1;
      if (!out.has(wheel)) out.set(wheel, { name, rule, wheel, pos: [], nor: [], uv: [], looks: [], idx: [], known: new Map() });
      const o = out.get(wheel), row = (v - tile[1]) * 4096, strip = (rule.strips || []).findIndex(([a, b]) => row > a - 40 && row < b + 40);
      for (const i of t) {
        const key = rule.at || rule.strips ? `${i},${tile},${strip}` : `${pos[i].map(c => c.toFixed(3))},${nor[i].map(c => c.toFixed(1))},${rule.col ? '' : uv[i]}`; // without a picture its seams don't matter
        if (!o.known.has(key)) {
          o.known.set(key, o.pos.length);
          const at = uv[i].map((c, j) => limit(c - tile[j], 0.0005, 0.9995)), px = (Math.floor(at[1] * 512) * 512 + Math.floor(at[0] * 512)) * 4, seen = pic && [...pic.subarray(px, px + 4)].map(c => c / 255);
          let place = [0, 0], look = [rule.kind, rule.col || seen.slice(0, 3)];
          if (rule.at) { const [X, Y, W, H] = rule.at; place = [(X + at[0] * W) / WIDE, (Y + at[1] * H) / HIGH]; }
          if (rule.strips) {
            if (strip < 0) look = [PLAIN, RUBBER];
            else { const [a, b, X, Y, W, H] = rule.strips[strip]; place = [(X + limit(at[0], 0.001, 0.999) * W) / WIDE, (Y + limit((at[1] * 4096 - a) / (b - a), 0.02, 0.98) * H) / HIGH]; }
          }
          if (name === 'rear_light_2' && pos[i][0] < -18) look = [TAIL, [0.85, 0.04, 0.03]];
          const lift = rule.kind === LOGO ? 0.012 : 0; // 1 mm
          o.pos.push(pos[i].map((c, j) => c + nor[i][j] * lift));
          o.nor.push(nor[i]);
          o.uv.push(place);
          o.looks.push(look);
        }
        o.idx.push(o.known.get(key));
      }
    }
    for (const o of out.values()) list.push({ ...o, idx: Uint32Array.from(o.idx) });
  };
  for (const i of gltf.scenes[gltf.scene || 0].nodes) visit(i, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  return list;
}

/** Fewer triangles, without moving a surface by more than a few millimetres. */
function fewer(p) {
  if (!p.rule.keep) return p.idx;
  const want = Math.round(p.share * p.rule.keep) * 3;
  if (p.idx.length <= want) return p.idx;
  const looks = Float32Array.from(p.pos.flatMap((_, i) => [...p.nor[i], ...p.looks[i][1], ...p.uv[i], p.looks[i][0]])), pos = Float32Array.from(p.pos.flat()), scale = MeshoptSimplifier.getScale(pos, 3);
  const [less, error] = MeshoptSimplifier.simplifyWithAttributes(p.idx, pos, 3, looks, 9, [...(p.rule.at || p.rule.strips ? [0.5, 0.5, 0.5, 0.5, 0.5, 0.5] : [0.12, 0.12, 0.12, 0.25, 0.25, 0.25]), 4, 4, 1], null, want, (p.rule.slack || 0.0006) * dims.len, ['ErrorAbsolute']);
  console.log(`  ${p.name}${p.wheel < 0 ? '' : ` ${p.wheel}`}: ${p.idx.length / 3} to ${less.length / 3}, moved by up to ${(error * 90).toFixed(1)} mm (${scale.toFixed(1)} long)`);
  return less;
}

function part(name, list, [cx, cy, cz]) {
  const all = { pos: [], nor: [], col: [], mat: [], uv: [], idx: [] };
  for (const p of list) {
    const from = all.mat.length;
    p.pos.forEach((q, i) => {
      all.pos.push(q[0] - cx, q[1] - cy, q[2] - cz);
      all.nor.push(...p.nor[i].map(v => Math.round(v * 127)));
      all.col.push(...p.looks[i][1].map(v => Math.round(v * 255)));
      all.mat.push(p.looks[i][0]);
      all.uv.push(...p.uv[i].map(v => Math.round(v * 65535)));
    });
    for (const i of fewer(p)) all.idx.push(from + i);
  }
  const most = all.pos.reduce((m, v) => Math.max(m, Math.abs(v)), 0), sc = most / 32000;
  return withPoints({ name, c: name === 'body' ? [cx, cy, cz] : [0, 0, 0], sc, pos: Int16Array.from(all.pos, v => Math.round(v / sc)), nor: Int8Array.from(all.nor), col: Uint8Array.from(all.col), mat: Uint8Array.from(all.mat), uv: Uint16Array.from(all.uv), idx: Uint32Array.from(all.idx) }, Uint32Array.from(all.idx));
}

/** The triangles of pieces that are larger than this (in game units): no bolts and clips. */
function large({ pos, sc }, idx, least) {
  const root = Int32Array.from(pos.subarray(0, pos.length / 3), (_, i) => i), top = i => { while (root[i] !== i) i = root[i] = root[root[i]]; return i; }, box = new Map();
  for (let k = 0; k < idx.length; k += 3) for (const j of [1, 2]) root[top(idx[k + j])] = top(idx[k]);
  for (const i of idx) {
    const t = top(i), b = box.get(t) || box.set(t, [9e9, 9e9, 9e9, -9e9, -9e9, -9e9]).get(t);
    for (const j of [0, 1, 2]) { b[j] = Math.min(b[j], pos[i * 3 + j]); b[3 + j] = Math.max(b[3 + j], pos[i * 3 + j]); }
  }
  return idx.filter((_, k) => { const b = box.get(top(idx[k - k % 3])); return Math.hypot(b[3] - b[0], b[4] - b[1], b[5] - b[2]) * sc > least; });
}

/** For the small copies: no logos, and the bodywork is the player's paint where it is navy, or a plain colour. Points in one place become one, for without a picture its seams only tear holes when there are fewer triangles.
 * The bodywork comes first: where carbon lies in the same place, simple-model.js keeps what it meets first. */
function plain(p) {
  const of = k => p.mat[p.idx[k - k % 3]], idx = Uint32Array.from([...p.idx.filter((_, k) => of(k) === LIVERY), ...p.idx.filter((_, k) => of(k) !== LIVERY && of(k) !== LOGO)]), known = new Map(), first = new Map(), bodywork = i => p.mat[i] === LIVERY;
  const same = i => {
    if (!first.has(i)) {
      const key = `${p.pos.subarray(i * 3, i * 3 + 3)},${bodywork(i) ? '' : p.col.subarray(i * 3, i * 3 + 3)},${[0, 1, 2].map(j => Math.round(p.nor[i * 3 + j] / 60))},${p.mat[i]}`;
      if (!known.has(key)) known.set(key, i);
      first.set(i, known.get(key));
    }
    return first.get(i);
  };
  const q = withPoints({ ...p, uv: undefined }, p.name === 'body' ? large(p, idx.map(same), 2.5) : idx.map(same)), navy = i => Math.max(q.col[i * 3], q.col[i * 3 + 1]) <= 8, col = q.col.slice();
  const mat = q.mat.map((m, i) => (m === LIVERY ? (navy(i) ? PAINT : PLAIN) : m === PICTURE ? PLAIN : m));
  mat.forEach((m, i) => { if (m === PAINT) col.fill(255, i * 3, i * 3 + 3); }); // its pattern would keep triangles
  const pos = q.pos.map((v, i) => (q.mat[i / 3 | 0] === LIVERY ? v + q.nor[i] / 127 * 0.05 / q.sc : v)); // 4 mm in front of the carbon under it, which would show through
  return { ...q, mat, col, pos };
}

await MeshoptSimplifier.ready;
const { points, webp, list: places } = pictures(), list = pieces(points), whole = {};
for (const p of list) whole[p.name] = (whole[p.name] || 0) + p.idx.length;
for (const p of list) p.share = p.idx.length / whole[p.name];
const parts = [part('body', list.filter(p => p.wheel < 0), [0, 6.7, 0]), ...wheels.map((w, i) => part(`wheel${i}`, list.filter(p => p.wheel === i), [w.x, w.y, w.z]))];
for (const p of parts) for (const j of [0, 1, 2]) { let a = 99, b = -99; for (let i = j; i < p.pos.length; i += 3) { const v = p.pos[i] * p.sc + p.c[j]; a = Math.min(a, v); b = Math.max(b, v); } console.log(p.name, 'xyz'[j], a.toFixed(2), b.toFixed(2)); }
writeCar(ID, { dims, wheels, parts, picture: webp, livery: true, plain, near: 12000 });

// The second livery is another picture for the same model.
const [X, Y, W, H] = RULES.redbull_paint.at, files = { body: pictureOf('redbull_paint'), logos: pictureOf('redbull_decals'), wheel: pictureOf('sw_decals') };
await redcow({ folder, files, pieces: list.filter(p => p.name === 'redbull_paint'), square: ([u, v]) => [(u * WIDE - X) / W, (v * HIGH - Y) / H] });
fs.writeFileSync(new URL(`../app/data/models/${ID}.redcow.webp`, import.meta.url), joined(places, Object.fromEntries(Object.values(files).map(f => [f, f.replace('.png', '-redcow.png')]))));
if (process.argv.includes('--keep')) console.log(folder); else fs.rmSync(folder, { recursive: true });
