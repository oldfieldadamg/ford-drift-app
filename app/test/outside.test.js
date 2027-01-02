// The inside of a car seen through its windows from outside (cockpit/interiors/outside.js), and glass with even reflections.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { insideOf } from '../src/cockpit/interiors/outside.js';
import { furnish } from '../src/cockpit/interiors/index.js';
import { trianglesOf } from '../src/cockpit/interior.js';
import { readPart } from '../src/core/model.js';
import { patchHole } from '../src/core/patch-holes.js';
import { outerGlass, smoothGlass } from '../src/core/smooth-glass.js';
import { smoothPanels } from '../src/core/smooth-panels.js';
import { carFromPkg } from '../src/physics/cars.js';
import { rayTree } from '../../tools/ray-tree.mjs';
import { data } from './load.js';

await furnish('f150_raptor_r'); // as when the game loads the car
const MUSTANG = { id: 'mustang', name: 'Mustang', builtin: true, len: 52, wid: 22, h: 14 }, IDS = ['f150_raptor_r', 'mustang', 'chevrolet_corvette_c8'];
const carOf = id => (id === 'mustang' ? MUSTANG : carFromPkg(data.cars[id]));
const model = id => { const b = gunzipSync(fs.readFileSync(new URL(`../data/models/${id}.bin`, import.meta.url))); return { meta: data.models[id], buffer: b.buffer.slice(b.byteOffset, b.byteOffset + b.length) }; };

/** Does the body cover this point on that side? k: the axis to look along, dir: 1 or -1. */
function covered(at, p, k, dir) {
  const u = (k + 1) % 3, v = (k + 2) % 3;
  for (let i = 0; i < at.length; i += 9) {
    const au = at[i + u], av = at[i + v], bu = at[i + 3 + u] - au, bv = at[i + 3 + v] - av, cu = at[i + 6 + u] - au, cv = at[i + 6 + v] - av, d = bu * cv - cu * bv;
    if (Math.abs(d) < 1e-9) continue;
    const s = ((p[u] - au) * cv - cu * (p[v] - av)) / d, t = (bu * (p[v] - av) - (p[u] - au) * bv) / d;
    if (s >= 0 && t >= 0 && s + t <= 1 && (at[i + k] + s * (at[i + 3 + k] - at[i + k]) + t * (at[i + 6 + k] - at[i + k]) - p[k]) * dir > -0.05) return true;
  }
  return false;
}

for (const id of IDS) test(`${id}: seats, dash and wheel are inside the body`, () => {
  const { solid, wheel, room, at: hub } = insideOf(carOf(id)), { at } = trianglesOf(model(id)), out = [];
  for (const a of [solid, wheel, hub, room.space, room.wing]) assert.ok(a.length && a.every(Number.isFinite), 'numbers only');
  assert.ok((solid.length + wheel.length) / 36 < 25000, `${(solid.length + wheel.length) / 36} triangles`);
  const n = solid.length / 12, step = Math.max(1, Math.floor(n / 700));
  for (let i = 0; i < n; i += step) {
    const p = solid.slice(i * 12, i * 12 + 3);
    const under = (k, dir) => [0, 0.25, -0.25].some(d => covered(at, p.map((v, j) => (j === k ? v : v + d)), k, dir)); // the seams between panels are open
    if (!under(1, 1) || !under(2, Math.sign(p[2]) || 1)) out.push(p.map(v => +v.toFixed(1)).join());
  }
  assert.ok(out.length <= 7, `sticks out at ${out.join(' ')}`); // of about 700: the models have small gaps, such as below the windscreen
});

test('the Ford GT only gets its seats: dash, wheel and doors are in its model', () => {
  const { solid, wheel, room } = insideOf(carOf('ford_gt_2017')), ys = solid.filter((_, i) => i % 12 === 1);
  assert.equal(wheel, undefined);
  assert.ok(solid.length / 36 > 500 && solid.length / 36 < 5000 && solid.every(Number.isFinite), `${solid.length / 36} triangles`);
  assert.ok(Math.min(...ys) > 2 && Math.max(...ys) < 10.2, 'between floor and roof');
  for (const a of [room.space, room.wing]) assert.equal(a.length, 4);
});

test('other cars have no such inside: their models have one, or it is not known where things are', () => {
  assert.equal(insideOf(carOf('toyota_ae86_trueno')), undefined);
  assert.equal(insideOf({ id: 'constructor', len: 50, wid: 20, h: 14 }), undefined);
});

test('window glass gets even directions, its edges stay, and paint is left alone', () => {
  const pos = [0, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 5, 0, 0, 6, 0, 0, 6, 0, 1];
  const part = { pos, idx: [0, 2, 1, 0, 3, 2, 0, 1, 2, 4, 6, 5, 7, 9, 8], mat: [4, 4, 4, 4, 4, 4, 4, 1, 1, 1], nor: new Int8Array(30).fill(50) }, { nor } = smoothGlass(part), of = i => [...nor.slice(i * 3, i * 3 + 3)].map(v => v || 0);
  for (const i of [0, 1, 2, 3]) assert.deepEqual(of(i), [0, -127, 0], 'outwards, also where an inner layer shares the points');
  assert.deepEqual(of(4).map(Math.abs), [127, 0, 0]);
  assert.deepEqual(of(8), [50, 50, 50]);
  assert.equal(part.nor[0], 50, 'the part itself is not changed');
});

test('the panes of every car face out as a whole, also the last side windows of a long one', () => {
  for (const id of ['f150_raptor_r', 'ford_bronco_4dr_2022', 'ford_mustang_mach1_2021', 'porsche_911_gt3rs_992_2023', 'ford_mustang_gtd_2025']) {
    const { meta, buffer } = model(id), { pos, nor, mat } = readPart(buffer, meta.parts.find(p => p.name === 'body')), side = [0, 0];
    for (let i = 0; i < mat.length; i++) if (mat[i] === 4 && Math.abs(nor[i * 3 + 2]) > 100) side[nor[i * 3 + 2] * pos[i * 3 + 2] > 0 ? 1 : 0]++;
    assert.ok(side[1] > 100 && side[0] < side[1] * 0.04, `${id}: ${side[0]} of ${side[0] + side[1]} points of the side windows face in`);
  }
});

test('of a pane with two sides only the outer one stays, also where both are in the same place or cut differently', () => {
  // Two panes, left (z = -10) and right (z = 10). The right one's sides lie in the same place, cut along the other diagonal; the left one's are 0.3 apart.
  const square = z => [-5, 5, z, 5, 5, z, 5, 15, z, -5, 15, z], pos = [...square(10), ...square(10), ...square(-10), ...square(-9.7)];
  const idx = [0, 1, 2, 0, 2, 3, 4, 7, 5, 5, 7, 6, 8, 10, 9, 8, 11, 10, 12, 13, 14, 12, 14, 15], n = pos.length / 3;
  const part = { pos: Float32Array.from(pos), idx: Uint32Array.from(idx), mat: new Uint8Array(n).fill(4), nor: new Int8Array(n * 3), col: new Uint8Array(n * 3), sc: 1, c: [0, 0, 0] };
  const of = p => [...p.idx].map(i => p.pos[i * 3 + 2]), left = outerGlass(part, rayTree);
  assert.deepEqual(of(left), [10, 10, 10, 10, 10, 10, -10, -10, -10, -10, -10, -10]);
  const paint = { ...part, mat: new Uint8Array(n).fill(1) };
  assert.equal(outerGlass(paint, rayTree), paint, 'paint is left alone');
});

test('zigzag panel edges become straight, corners and the surface itself stay', () => {
  // A flat sheet of 20 x 4 squares whose long upper edge goes up and down by 0.1.
  const W = 20, H = 4, pos = [], idx = [], at = (x, z) => x * (H + 1) + z;
  for (let x = 0; x <= W; x++) for (let z = 0; z <= H; z++) pos.push(x * 1000, 0, z * 1000 + (z === H && x % W ? (x % 2 ? 100 : -100) : 0));
  for (let x = 0; x < W; x++) for (let z = 0; z < H; z++) idx.push(at(x, z), at(x, z + 1), at(x + 1, z), at(x + 1, z), at(x, z + 1), at(x + 1, z + 1));
  const n = pos.length / 3, part = { pos: Int16Array.from(pos), idx: Uint32Array.from(idx), mat: new Uint8Array(n).fill(1), nor: Int8Array.from({ length: n * 3 }, (_, i) => [40, 110, 30][i % 3]), sc: 0.001 };
  const { pos: out, nor } = smoothPanels(part), z = i => out[i * 3 + 2];
  for (let x = 5; x < W - 4; x++) assert.ok(Math.abs(z(at(x, H)) - H * 1000) < 25, `${x}: ${z(at(x, H))}`);
  for (const [x, zz] of [[0, 0], [W, 0], [0, H], [W, H]]) assert.deepEqual([...out.slice(at(x, zz) * 3, at(x, zz) * 3 + 3)], pos.slice(at(x, zz) * 3, at(x, zz) * 3 + 3), 'a corner');
  assert.equal(z(at(10, 2)), 2000, 'inside nothing moves');
  assert.deepEqual([...nor.slice(at(10, 2) * 3, at(10, 2) * 3 + 3)], [0, 127, 0], 'flat again');
  assert.equal(part.pos[at(1, H) * 3 + 2], 4100, 'the part itself is not changed');
});

test('a hole in the skin gets a sheet just below it, facing out, and an open edge does not', () => {
  // A flat lid of 10 x 10 squares at height 10 without the four in the middle, and one missing at its edge.
  const at = (x, z) => x * 11 + z, pos = [], idx = [], missing = (x, z) => ([4, 5].includes(x) && [4, 5].includes(z)) || (x === 2 && z === 9);
  for (let x = 0; x <= 10; x++) for (let z = 0; z <= 10; z++) pos.push(x * 100, 1000, z * 100);
  for (let x = 0; x < 10; x++) for (let z = 0; z < 10; z++) if (!missing(x, z)) idx.push(at(x, z), at(x, z + 1), at(x + 1, z), at(x + 1, z), at(x, z + 1), at(x + 1, z + 1));
  const n = pos.length / 3, part = { pos: Int16Array.from(pos), idx: Uint32Array.from(idx), mat: new Uint8Array(n).fill(1), nor: new Int8Array(n * 3), col: new Uint8Array(n * 3), sc: 0.01, c: [0, 0, 0] };
  const hole = { axis: 1, way: 1, low: [0, 0], high: [10, 10], level: 9, mat: 1, col: [1, 2, 3] }, out = patchHole(part, hole);
  const sheet = [...out.idx.slice(idx.length)], p = i => [0, 1, 2].map(j => out.pos[i * 3 + j] * out.sc);
  assert.ok(sheet.length > 0 && sheet.length % 3 === 0);
  let area = 0;
  for (let k = 0; k < sheet.length; k += 3) {
    const [a, b, c] = sheet.slice(k, k + 3).map(p), up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
    assert.ok(up > 0, 'its front is above');
    area += up / 2;
    for (const [x, y, z] of [a, b, c]) assert.ok(y < 10 && y > 9.95 && x >= 3.79 && x <= 6.21 && z >= 3.79 && z <= 6.21, `${x},${y},${z}`);
  }
  assert.ok(area >= 4, `covers the whole hole: ${area}`);
  assert.deepEqual([...out.col.slice(-3)], [1, 2, 3]);
  assert.equal(patchHole(part, { ...hole, low: [0, 0], high: [3.8, 3.8] }), Object(part), 'nothing to close there');
});
