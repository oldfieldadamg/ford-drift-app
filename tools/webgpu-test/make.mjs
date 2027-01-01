// Makes the scene of the WebGPU test page from the game's own track, trees and cars: node tools/webgpu-test/make.mjs, 10 s. Into tools/webgpu-test/public/.
// It is a stretch of the infield of MotorLand SP as the game builds it, cut down to what eight cameras behind the car can see. Plain numbers, so that both kinds of renderer get exactly the same.
import fs from 'node:fs';
import { gunzipSync, gzipSync } from 'node:zlib';
import { data } from '../../app/test/load.js';
import { readPart } from '../../app/src/core/model.js';
import { createSim } from '../../app/src/physics/sim.js';
import { elevAt } from '../../app/src/physics/terrain.js';
import { readTrees } from '../../app/src/render/trees.js';
import * as countryside from '../../app/src/world/build/countryside.js';
import { CLOSE, DISTANT, FAR_TREES, HORIZON, ROUGH, TREES } from '../../app/src/world/build/chunks.js';
import { buildWorld } from '../../app/src/world/build/scene.js';
import { joinPoints } from '../../app/src/world/land.js';

const out = new URL('./public/', import.meta.url), app = new URL('../../app/', import.meta.url);
const TRACK = 'motorland', SET = 'japan', CAR = 'mustang', OTHER = 'mustang', VIEWS = 8, FROM = 0.34, STEP = 3; // FROM: share of the lap, in the infield; STEP: points of the lap between two views
const WIDE = Math.cos(62 / 57.3), BEHIND = 60, LEAVES = 26, CARDS = 6000, PARKED = 16; // LEAVES: trees with every leaf, as many as the game draws on a phone
const linear = c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);

const sim = createSim(data); sim.start({ car: CAR, track: TRACK, mode: 'drift' });
const T = sim.track, world = buildWorld({ key: TRACK, track: T, pad: sim.pad, groves: SET, dressed: { country: SET }, countryside });
const first = Math.floor(T.pts.length * FROM), views = Array.from({ length: VIEWS }, (_, k) => {
  const i = first + k * STEP, [x, z] = T.pts[i], [tx, tz] = T.tan[i], y = elevAt(T, x, z);
  return { car: [x, y, z], turn: Math.atan2(tz, tx), eye: [x - tx * 62, y + 21, z - tz * 62], target: [x + tx * 12, y + 7, z + tz * 12], way: [tx, tz] };
});
const seen = (x, z, r = 0) => views.some(({ eye, way }) => { const dx = x - eye[0], dz = z - eye[2], d = Math.hypot(dx, dz); return d < r + BEHIND || (dx * way[0] + dz * way[1]) / d > WIDE - Math.min(0.9, r / d); });
const nearest = (x, z) => Math.min(...views.map(v => Math.hypot(x - v.eye[0], z - v.eye[2])));

const lists = {}, arrays = [];
let size = 0;
const put = (name, array) => { lists[name] = { type: array.constructor.name, at: size, length: array.length }; arrays.push(array); size += Math.ceil(array.byteLength / 4) * 4; };

// the ground and what was built on it, in the blocks of the game
{
  const { position, normal, tint, index, blocks } = joinPoints(world.chunks), pos = [], nor = [], col = [], idx = [], starts = [], place = new Map();
  for (const { name, start, count } of blocks) {
    if ([ROUGH, DISTANT, HORIZON, FAR_TREES, TREES].some(k => name.startsWith(k))) continue;
    const from = idx.length;
    for (let i = start; i < start + count; i += 3) {
      const corners = [0, 1, 2].map(k => index[i + k]), at = k => corners.reduce((s, c) => s + position[c * 3 + k], 0) / 3, r = Math.hypot(position[corners[0] * 3] - at(0), position[corners[0] * 3 + 2] - at(2)) * 2;
      if (!seen(at(0), at(2), r)) continue;
      for (const c of corners) {
        if (!place.has(c)) { place.set(c, pos.length / 3); for (let k = 0; k < 3; k++) { pos.push(position[c * 3 + k]); nor.push(normal[c * 4 + k] / 127); col.push(linear(tint[c * 4 + k] / 255)); } }
        idx.push(place.get(c));
      }
    }
    if (idx.length > from) starts.push(from, idx.length - from);
  }
  put('land.position', Float32Array.from(pos)); put('land.normal', Float32Array.from(nor)); put('land.color', Float32Array.from(col)); put('land.index', Uint32Array.from(idx)); put('land.blocks', Uint32Array.from(starts));
  console.log('land', idx.length / 3, 'triangles,', starts.length / 2, 'blocks', CLOSE);
}
// trees: the nearest with every leaf, the rest as pictures
const bin = f => { const b = fs.readFileSync(new URL(f, app)), plain = b[0] === 0x1f && b[1] === 0x8b ? gunzipSync(b) : b; return plain.buffer.slice(plain.byteOffset, plain.byteOffset + plain.byteLength); };
const meta = JSON.parse(fs.readFileSync(new URL(`data/trees-${SET}.json`, app))), kinds = [], shapes = readTrees({ meta, buffer: bin(`data/trees-${SET}.bin`) });
{
  const list = world.trees.filter(t => seen(t.x, t.z, 30)).sort((a, b) => nearest(a.x, a.z) - nearest(b.x, b.z)), close = list.slice(0, LEAVES), rest = list.slice(LEAVES, LEAVES + CARDS);
  meta.kinds.forEach((k, i) => {
    const g = shapes[i].geometry, get = n => g.getAttribute(n), leaf = get('leaf'), uv = [], col = [];
    for (let p = 0; p < leaf.count; p++) { uv.push(leaf.getX(p), leaf.getY(p)); const wood = leaf.getW(p) > 0.5; col.push(...(wood ? k.bark.map(linear) : [1, 1, 1])); }
    put(`tree${i}.position`, get('position').array); put(`tree${i}.normal`, Float32Array.from({ length: leaf.count * 3 }, (_, q) => get('normal').array[q] / 127)); put(`tree${i}.uv`, Float32Array.from(uv)); put(`tree${i}.color`, Float32Array.from(col));
    put(`tree${i}.index`, Uint32Array.from(g.getIndex().array));
    const rows = ts => Float32Array.from(ts.filter(t => t.kind === k.id).flatMap(t => [t.x, t.y, t.z, t.tall, t.turn, ...t.tint.slice(0, 3)]));
    put(`tree${i}.close`, rows(close)); put(`tree${i}.far`, rows(rest));
    kinds.push({ id: k.id, wide: k.wide, high: k.high, share: k.share });
  });
  console.log('trees', close.length, 'with leaves,', rest.length, 'of', list.length, 'as pictures; leaf', shapes[0].geometry.getAttribute('leaf').array.slice(0, 8));
}
// the player's car, and one simpler one many times over as the full paddock
const colours = {};
const car = (name, folder, id) => {
  const buffer = bin(`data/${folder}/${id}.bin`), { meta: m = JSON.parse(fs.readFileSync(new URL(`data/${folder}/${id}.json`, app))) } = {}, parts = [];
  for (const p of m.parts) {
    const part = readPart(buffer, p), wheel = /^(wheel|cal)(\d)/.exec(p.name), w = wheel && m.wheels[+wheel[2]], off = w ? [w.x, w.y, w.z] : [0, 0, 0];
    const key = `${name}${parts.length}`;
    put(`${key}.position`, Float32Array.from(part.pos, (v, i) => v * part.sc + part.c[i % 3] + off[i % 3])); put(`${key}.normal`, Float32Array.from(part.nor, v => v / 127)); put(`${key}.color`, Float32Array.from(part.col, v => linear(v / 255)));
    const by = new Map(); // by material: lacquer, glass, the rest
    for (let i = 0; i < part.idx.length; i += 3) { const k = part.mat[part.idx[i]]; if (!by.has(k)) by.set(k, []); by.get(k).push(part.idx[i], part.idx[i + 1], part.idx[i + 2]); }
    const index = [], groups = []; for (const [k, l] of by) { groups.push([index.length, l.length, k]); for (const v of l) index.push(v); colours[k] = (colours[k] || 0) + l.length / 3; }
    put(`${key}.index`, Uint32Array.from(index)); parts.push({ key, groups });
  }
  return parts;
};
const mine = car('car', 'models', CAR), other = car('small', 'models-small', OTHER);
console.log('materials of the cars, triangles', colours);
const { car: [mx, , mz], way: [wx, wz], turn } = views[VIEWS >> 1], parked = []; // in two rows across the view, as in the full paddock
for (let i = 0; i < PARKED; i++) { const on = 150 + (i & 1) * 62, side = ((i >> 1) - PARKED / 4 + 0.5) * 30, x = mx + wx * on - wz * side, z = mz + wz * on + wx * side; parked.push(x, elevAt(T, x, z), z, turn + 0.4 + (i % 5) * 0.06); }
put('parked', Float32Array.from(parked));

const bytes = new Uint8Array(size);
let at = 0;
for (const a of arrays) { bytes.set(new Uint8Array(a.buffer, a.byteOffset, a.byteLength), at); at += Math.ceil(a.byteLength / 4) * 4; }
fs.mkdirSync(out, { recursive: true });
const packed = gzipSync(bytes, { level: 9 });
fs.writeFileSync(new URL('scene.bin', out), packed);
fs.writeFileSync(new URL('scene.json', out), JSON.stringify({ views, lists, kinds, cars: { mine, other } }));
fs.copyFileSync(new URL(`data/trees-${SET}.webp`, app), new URL('trees.webp', out));
console.log((packed.length / 1e6).toFixed(2), 'MB');
