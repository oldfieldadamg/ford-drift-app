// The inside of a car seen through its windows from outside (cockpit/interiors/outside.js), and glass with even reflections.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { insideOf } from '../src/cockpit/interiors/outside.js';
import { furnish } from '../src/cockpit/interiors/index.js';
import { trianglesOf } from '../src/cockpit/interior.js';
import { readPart } from '../src/core/model.js';
import { smoothGlass } from '../src/core/smooth-glass.js';
import { carFromPkg } from '../src/physics/cars.js';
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

test('other cars have no such inside: their models have one, or it is not known where things are', () => {
  for (const id of ['ford_gt_2017', 'toyota_ae86_trueno']) assert.equal(insideOf(carOf(id)), undefined);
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
