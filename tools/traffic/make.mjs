// The everyday cars of Woodward's traffic, from their makers' own files (not in the repo; docs/woodward.md says where they are from) into app/data/traffic/<id>.bin and .json: light copies like those in models-small/.
//   node --max-old-space-size=6000 tools/traffic/make.mjs <folder with the .glb files> [id ...]
// Sizes: the wheelbase is the real one, so everything else is as good as the file. What the traffic hits with (dims) is measured on the finished car without its mirrors, so nothing sticks out of it.
import fs from 'node:fs';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import { MeshoptSimplifier } from 'three/addons/libs/meshopt_simplifier.module.js';
import { packParts } from '../../app/src/core/model.js';
import { far, outside } from '../../app/src/core/simple-model.js';
import { lightOf } from '../car-light.mjs';
import { GLASS, K, LIGHT, METAL, PAINT, PLAIN, TAIL, assemble, moved, only } from '../detailed-car.mjs';
import { readGlb } from '../glb-full.mjs';
import { CARS } from './cars.mjs';
import { less } from './less.mjs';

const DENSE = 45000, KINDS = { paint: PAINT, metal: METAL, glass: GLASS, plain: PLAIN, light: LIGHT, tail: TAIL }, MOST = { body: 6500, wheel: 480, farBody: 2000, tinyBody: 450 }, MM = K / 1000;
const TURN = { '+z': (x, y, z) => [z, y, -x], '-z': (x, y, z) => [-z, y, x], '+x': (x, y, z) => [x, y, z] };
const srgb = v => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055), BLACK = [0.05, 0.05, 0.053];
const range = (list, f) => { let a = 1e9, b = -1e9; for (const q of list) { const v = f(q); if (v < a) a = v; if (v > b) b = v; } return { low: a, high: b, mid: (a + b) / 2, size: b - a }; };

/** What a piece of the file is in the game: { mat, col }, or nothing to leave it out. x: where it is, 1 is the front end, -1 the rear. */
function lookOf(piece, car, materials, x) {
  for (const [name, kind, col = [1, 1, 1], end = 0] of car.is) if ((name.test(piece.material) || name.test(piece.node)) && x * end >= 0) return kind === 'none' ? undefined : { mat: KINDS[kind], col };
  const m = materials.find(q => q.name === piece.material) || {}, { baseColorFactor: c = [0.12, 0.12, 0.12, 1] } = m.pbrMetallicRoughness || {};
  if (m.alphaMode === 'BLEND' && c[3] < 0.05) return undefined;
  return m.alphaMode === 'BLEND' ? { mat: GLASS, col: [0, 0, 0] } : { mat: PLAIN, col: c.slice(0, 3).map(srgb) };
}

/** A plain tyre: two walls and a tread. r, rim: its radii, half: half its width. */
function tyre(r, rim, half, ROUND = 22) {
  const across = [[-0.8, rim], [-1, (rim + r) / 2], [-0.78, r], [0.78, r], [1, (rim + r) / 2], [0.8, rim]], pos = [], nor = [], idx = [];
  for (let i = 0; i <= ROUND; i++) across.forEach(([u, d], k) => {
    const a = i / ROUND * 2 * Math.PI, side = k < 2 ? -1 : k > 3 ? 1 : 0, n = side ? [0, 0, side] : [Math.sin(a) * 0.9, Math.cos(a) * 0.9, u * 0.5], at = i * across.length + k;
    pos.push(d * Math.sin(a), d * Math.cos(a), u * half);
    nor.push(...n);
    if (i && k) { const m = at - across.length; idx.push(m - 1, at, m, m - 1, at - 1, at); }
  });
  return { mat: PLAIN, col: BLACK, pos: Float32Array.from(pos), nor: Float32Array.from(nor), idx: Uint32Array.from(idx) };
}

/** A plain alloy wheel, for files that only have a picture of theirs. n: how many spokes, side: where its face looks. */
function spoked(n, r, half, side) {
  const bit = (col, mat) => ({ mat, col, pos: [], nor: [], idx: [] }), back = bit([0.04, 0.04, 0.045], PLAIN), face = bit([0.62, 0.63, 0.65], METAL), z = side * half;
  const quad = (b, corners) => { const at = b.pos.length / 3; for (const [d, a, deep] of corners) { b.pos.push(d * Math.sin(a), d * Math.cos(a), z * deep); b.nor.push(0, 0, side); } b.idx.push(at, at + 1, at + 2, at, at + 2, at + 3); };
  const ROUND = 24;
  for (let i = 0; i < ROUND; i++) {
    const [a, b] = [i, i + 1].map(v => v / ROUND * 2 * Math.PI);
    quad(back, [[0.01 * r, a, 0.45], [r, a, 0.45], [r, b, 0.45], [0.01 * r, b, 0.45]]);
    quad(face, [[r * 0.9, a, 0.8], [r * 1.01, a, 0.86], [r * 1.01, b, 0.86], [r * 0.9, b, 0.8]]);
    if (i % 2 === 0) quad(face, [[0.01 * r, a, 0.74], [r * 0.22, a, 0.7], [r * 0.22, a + Math.PI / 6, 0.7], [0.01 * r, a + Math.PI / 6, 0.74]]);
  }
  for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI, w = 0.9 / n; quad(face, [[r * 0.2, a - w * 1.6, 0.7], [r * 0.92, a - w, 0.8], [r * 0.92, a + w, 0.8], [r * 0.2, a + w * 1.6, 0.7]]); }
  return [back, face].map(b => ({ ...b, pos: Float32Array.from(b.pos), nor: Float32Array.from(b.nor), idx: Uint32Array.from(b.idx) }));
}

/** The face of a wheel from far away. */
function disc(r, half, side) {
  const n = 12, pos = [0, 0, side * half * 0.6], idx = [];
  for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI; pos.push(r * Math.sin(a), r * Math.cos(a), side * half * 0.75); idx.push(0, i + 1, (i + 1) % n + 1); }
  return { mat: METAL, col: [0.4, 0.41, 0.43], pos: Float32Array.from(pos), nor: Float32Array.from(pos, (_, i) => (i % 3 === 2 ? side : 0)), idx: Uint32Array.from(idx) };
}

/** What can be seen of a part from outside. Very dense files first get fewer triangles: those too small for the picture that finds them would leave holes. */
const seen = part => outside(part.idx.length / 3 > DENSE ? less(part, DENSE).part : part);

function make(id, folder) {
  const car = CARS[id], file = readGlb(path.join(folder, car.file)), turn = TURN[car.front], isTyre = p => car.tires.test(p.node) || car.tires.test(p.material);
  const pieces = file.pieces.map(p => ({ ...moved(p, turn, turn), uv: undefined, node: p.node, material: p.material, idx: p.idx }));
  // where the wheels stand: the lowest points of the tyres
  const points = []; for (const p of pieces) if (isTyre(p)) for (let i = 0; i < p.pos.length; i += 3) points.push([p.pos[i], p.pos[i + 1], p.pos[i + 2]]);
  const all = range(points, q => q[0]), ground = range(points, q => q[1]).low, foot = points.filter(q => q[1] < ground + all.size * 0.007), half = range(foot, q => q[0]).mid;
  const front = range(foot.filter(q => q[0] > half), q => q[0]).mid, rear = range(foot.filter(q => q[0] <= half), q => q[0]).mid, k = car.base * MM / (front - rear), middle = range(foot, q => q[2]).mid;
  const place = [], wheels = [];
  for (const [x, isFront] of [[front, 1], [rear, 0]]) for (const side of [-1, 1]) {
    const own = points.filter(q => (q[2] - middle) * side > 0 && Math.abs(q[0] - x) < car.tire * MM * 0.52 / k), top = range(own, q => q[1]).high, r = (Math.min(top - ground, car.tire * MM * 1.07 / k)) / 2;
    // some makers left the front wheels turned: the angle at which the tyre is narrowest is straight ahead
    const zs = range(own, q => q[2]).mid, straight = a => { const [c, s] = [Math.cos(a), Math.sin(a)]; return q => [x + (q[0] - x) * c + (q[2] - zs) * s, q[1], zs - (q[0] - x) * s + (q[2] - zs) * c]; };
    let turned = 0, least = 1e9; for (let a = -45; a <= 45; a++) { const f = straight(a * Math.PI / 180), n = range(own, q => f(q)[2]).size; if (n < least * 0.998) { least = n; turned = a; } }
    const back = straight(Math.abs(turned) > 2 ? turned * Math.PI / 180 : 0), mine = own.map(back).filter(q => Math.hypot(q[0] - x, q[1] - ground - r) < r * 1.02), z = range(mine, q => q[2]), outer = mine.filter(q => (q[2] - z.mid) * side > z.size * 0.2);
    place.push({ x, back, turned, y: ground + r, z: z.mid, r, half: z.size / 2, rim: Math.min(0.78, Math.max(0.56, range(outer, q => Math.hypot(q[0] - x, q[1] - ground - r)).low / r)) * r });
    wheels.push({ front: isFront, x: 0, y: r * k, z: (z.mid - middle) * k, r: r * k, width: z.size * k });
  }
  // every triangle to a wheel or to the body
  const body = [], rims = place.map(() => []);
  const centre = (front + rear) / 2, badges = (car.without || []).map(box => box.map(ends => ends.map(v => v * MM / k))), hidden = (p, v) => badges.some(badge => v.every(i => { const at = [p.pos[i] - centre, p.pos[i + 1] - ground, p.pos[i + 2] - middle]; return at.every((q, j) => q > badge[j][0] && q < badge[j][1]); }));
  for (const p of pieces) for (const end of [1, -1]) {
    const look = isTyre(p) ? undefined : lookOf(p, car, file.materials, end);
    if (!look) continue;
    const lists = [[], [], [], [], []], corner = i => [p.pos[i], p.pos[i + 1], p.pos[i + 2]];
    for (let t = 0; t < p.idx.length; t += 3) {
      const v = [0, 1, 2].map(j => p.idx[t + j] * 3);
      if ((p.pos[v[0]] < centre) === (end > 0) || hidden(p, v)) continue;
      const near = look.mat === PAINT ? [] : place.filter(w => Math.hypot(p.pos[v[0]] - w.x, p.pos[v[0] + 1] - w.y, p.pos[v[0] + 2] - w.z) < w.r * 1.3);
      const n = place.indexOf(near.find(w => v.map(i => w.back(corner(i))).every(q => Math.abs(q[2] - w.z) < w.half * (look.mat === METAL ? 1.9 : 1.3) && Math.hypot(q[0] - w.x, q[1] - w.y) < (look.mat === METAL ? w.r * 0.97 : w.rim * 1.12))));
      lists[n + 1].push(...v.map(i => i / 3));
    }
    lists.forEach((l, n) => { if (l.length) (n ? rims[n - 1] : body).push({ ...only(p, l), ...look }); });
  }
  const list = body, long = range(list.flatMap(b => { const r = range(Array.from({ length: b.pos.length / 3 }, (_, i) => b.pos[i * 3]), v => v); return [r.low, r.high]; }), v => v), at = (x, y, z) => [(x - long.mid) * k, (y - ground) * k, (z - middle) * k];
  wheels.forEach((w, i) => { w.x = (place[i].x - long.mid) * k; });
  const deeper = (b, by = car.inset || 0) => (b.mat === PLAIN && by ? { ...b, pos: b.pos.map((v, i) => (i % 3 === 0 ? v : i % 3 === 1 ? v - (v > ground + car.high * MM / k * 0.5 ? by * MM / k : 0) : v - Math.sign(v - middle) * by * MM / k)) } : b);
  const whole = seen(assemble('body', list.map(b => deeper(b)), at, [0, 0, 0]).part), discs = rims.map((bits, i) => {
    const w = place[i], own = car.spokes ? spoked(car.spokes, w.rim, w.half, i % 2 ? 1 : -1) : bits.map(b => ({ ...b, ...moved(b, (...q) => { const [x, y, z] = w.back(q); return [x - w.x, y - w.y, z - w.z]; }, (...n) => n) }));
    return seen(assemble(`wheel${i}`, [...own, tyre(w.r, w.rim, w.half)], (x, y, z) => [x * k, y * k, z * k], [0, 0, 0]).part);
  });
  const near = less(whole, MOST.body), parts = [near.part, ...discs.map(p => less(p, MOST.wheel).part)], simple = [less(near.part, car.far || MOST.farBody).part, ...place.map((w, i) => assemble(`wheel${i}`, [tyre(w.r, w.rim, w.half, 12), disc(w.rim, w.half, i % 2 ? 1 : -1)], (x, y, z) => [x * k, y * k, z * k], [0, 0, 0]).part)];
  const least = [less(simple[0], MOST.tinyBody).part, ...place.map((w, i) => assemble(`wheel${i}`, [tyre(w.r, w.rim, w.half, 6)], (x, y, z) => [x * k, y * k, z * k], [0, 0, 0]).part)]; // for more than 200 m: a dozen pixels
  // its size without the mirrors: at the height of the doors
  const p = parts[0], up = range(Array.from({ length: p.mat.length }, (_, i) => p.pos[i * 3 + 1] * p.sc), v => v).high, wide = Math.max(...Array.from({ length: p.mat.length }, (_, i) => (p.pos[i * 3 + 1] * p.sc < up * 0.42 ? Math.abs(p.pos[i * 3 + 2] * p.sc) : 0)), ...wheels.map(w => Math.abs(w.z) + w.width / 2));
  const dims = { len: long.size * k, wid: wide * 2, h: up }, packed = packParts([...parts, far(simple, wheels), { ...far(least, wheels), name: 'tiny' }]), small = { meta: { dims, wheels, parts: packed.parts }, buffer: packed.buffer }, light = lightOf(small);
  let end = small.buffer.byteLength;
  small.meta.parts.forEach((q, i) => { q.shade = end; end += light[i].length; });
  const out = new URL('../../app/data/traffic/', import.meta.url), zip = gzipSync(Buffer.concat([Buffer.from(small.buffer), ...light]), { level: 9 });
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(new URL(`${id}.bin`, out), zip);
  fs.writeFileSync(new URL(`${id}.json`, out), JSON.stringify(small.meta, (_, v) => (typeof v === 'number' && !Number.isInteger(v) && Math.abs(v) > 0.01 ? +v.toFixed(4) : v)) + '\n');
  const mm = v => Math.round(v / MM);
  console.log(`${id}: ${small.meta.parts.map(q => `${q.name} ${q.t}`).join(', ')}; ${mm(dims.len)} x ${mm(dims.wid)} x ${mm(dims.h)} mm (real ${car.long} x ${car.wide} x ${car.high}), tyre ${mm(wheels[0].r * 2)} (${car.tire}), ${(zip.length / 1000).toFixed(0)} KB, moved by up to ${(near.error / MM).toFixed(0)} mm`);
}

await MeshoptSimplifier.ready;
const [folder, ...names] = process.argv.slice(2);
for (const id of names.length ? names : Object.keys(CARS)) make(id, folder);
