// The cabins that are files of their own (911 Turbo S, BMW 525i, GT40, Silvia S13, GTD, Mach 1, Bronco, AE86 BEAMS, Ford GT): their parts, their fine materials, and that doors and lids are pieces of the body.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { createCabins } from '../src/cockpit/cabin-model.js';
import { faceOf } from '../src/cockpit/gauge-faces.js';
import { hasScreen } from '../src/cockpit/gauge-places.js';
import { CLOTH_FROM, CLOTH_TO, RACE, RACE_FROM, RACE_TO } from '../src/core/cloth-kinds.js';
import { GLASS, carMaterials } from '../src/render/materials.js';
import { raceSlopes, slopes } from '../src/render/cloth-slopes.js';
import { data } from './load.js';

const at = p => new URL(`../data/${p}`, import.meta.url), open = p => { const b = gunzipSync(fs.readFileSync(at(p))); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); };
const IDS = fs.readdirSync(at('cabins/')).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5));
const PANELS = { ford_gt_2017: [], ford_mustang_gtd_2025: ['door_l', 'door_r', 'hood', 'trunk'], ford_mustang_mach1_2021: ['door_l', 'door_r', 'hood'], ford_bronco_4dr_2022: ['door_l', 'door_r', 'door_rl', 'door_rr', 'hood', 'trunk'], porsche_911_turbo_s_2021: ['door_l', 'door_r', 'hood', 'trunk'], bmw_525i_e34_1990: ['door_l', 'door_r', 'door_rl', 'door_rr', 'hood', 'trunk'], ford_gt40_1968: ['door_l', 'door_r', 'nose', 'tail'], nissan_silvia_s13_1992: ['door_l', 'door_r', 'hood', 'trunk'], toyota_ae86_trueno_coupe_beams: ['door_l', 'door_r', 'hood', 'pop_l', 'pop_r', 'trunk'] };
/** Their dials stand in a row across the dash. */
const ACROSS = ['ford_gt40_1968'];

test('the cars with such a cabin', () => {
  assert.deepEqual(IDS.sort(), Object.keys(PANELS).sort());
  for (const id of IDS) assert.ok(data.cars[id] && hasScreen(id) && faceOf(id), id);
});

for (const id of IDS) {
  const meta = JSON.parse(fs.readFileSync(at(`cabins/${id}.json`))), buffer = open(`cabins/${id}.bin`), of = name => meta.parts.find(p => p.name === name);

  test(`${id}: seat, wheel, gauges and mirrors are where a driver needs them`, () => {
    for (const name of ['cabin', 'steer', 'gauges', 'mirror_rear', 'mirror_l', 'mirror_r']) assert.ok(of(name), name);
    const triangles = shade => meta.parts.filter(p => p.name.startsWith('shade') === shade).reduce((sum, p) => sum + p.t, 0);
    assert.ok(triangles(false) < 105000 && triangles(true) < 22000, 'triangles, and those that are only there for their shadow');
    const kinds = carMaterials(null), cabins = createCabins(kinds, { hasCabin: () => true, loadCabin: () => {} }), made = cabins.build({ id, meta, buffer }, kinds[GLASS]), [ex, ey, ez] = meta.eye;
    const p = made.gauges.getAttribute('position'), mean = k => Array.from({ length: p.count }, (_, i) => p.getComponent(i, k)).reduce((a, b) => a + b) / p.count;
    assert.ok(mean(0) > ex + 4 && mean(0) < ex + 10.5 && Math.abs(mean(2) - ez) < (ACROSS.includes(id) ? 4 : 0.5) && mean(1) < ey, 'the gauges in front of the driver');
    const [wx, wy, wz] = meta.wheel.at;
    assert.ok(wx > ex + 2 && wx < mean(0) && wy < ey && Math.abs(wz - ez) < 0.5, 'the wheel before them');
    assert.equal(made.mirrors.list.length, 3);
    made.dispose();
  });

  test(`${id}: its fine surfaces are known ones, and at least leather and carpet, or a race car's`, () => {
    const body = of('cabin'), mats = new Set(new Uint8Array(buffer, body.mat, body.v)), fine = [...mats].filter(m => m >= CLOTH_FROM);
    if (meta.race) assert.ok(fine.every(m => m >= RACE_FROM && m <= RACE_TO) && ['nylon', 'pucker', 'satin', 'grit', 'brushed', 'wood', 'webbing'].every(n => fine.includes(RACE[n])), fine.join());
    else assert.ok(fine.every(m => m <= CLOTH_TO) && fine.includes(CLOTH_FROM) && fine.length >= 2, fine.join());
    assert.ok(new Uint32Array(buffer, body.idx, body.t * 3).every(i => i < body.v));
  });

  test(`${id}: doors and lids are pieces of their own in the body`, () => {
    const car = data.models[id], body = car.parts.find(p => p.name === 'body');
    assert.deepEqual((car.panels || []).map(p => p.name).sort(), PANELS[id]);
    let last = 0;
    for (const p of [...car.panels || []].sort((a, b) => a.from - b.from)) { assert.ok(p.from >= last && p.to > p.from + 500 && p.to <= body.t, p.name); last = p.to; assert.equal(p.hinge.length, 2); assert.ok(Math.abs(p.open) > 0.5 && Math.abs(p.open) < 1.6, p.name); }
  });
}

test('a pattern without heights has no slopes, and a step leans to both sides', () => {
  const grey = new Uint8Array(8 * 4).fill(100);
  assert.ok(slopes(grey, [1], 4).every((v, i) => v === [128, 128, 100, 255][i % 4]));
  grey[1] = 255;
  const out = slopes(grey, [1], 4);
  assert.ok(out[0] < 128 && out[8] > 128);
});

test('the GT40\u2019s cabin knows its windows: light comes from ahead, not from the floor, and what stands there throws shadows', () => {
  const meta = JSON.parse(fs.readFileSync(at('cabins/ford_gt40_1968.json'))), { map, wide, high, half } = meta.open, sky = Buffer.from(map, 'base64');
  assert.equal(sky.length, wide * high);
  assert.ok(half.every(v => v > 1));
  const seen = (x, y, z) => { const l = Math.hypot(x, y, z), u = Math.floor((Math.atan2(z, x) / (2 * Math.PI) + 0.5) * wide) % wide, v = Math.min(high - 1, Math.floor(Math.acos(y / l) / Math.PI * high)); return sky[v * wide + u]; };
  assert.ok(seen(1, 0.45, 0) > 128, 'the windshield');
  assert.ok(seen(0.1, -1, 0.1) < 40, 'the floor');
  assert.ok(seen(0.05, 1, 0) < 40, 'the roof');
  for (const name of ['lens', 'shade', 'shade_steer']) assert.ok(meta.parts.some(p => p.name === name && p.t > 100), name);
});

test('the fine surfaces of a race car: flat ones have no slopes, brightness and roughness stay as they are', () => {
  const grey = new Uint8Array(8 * 8 * 3).fill(100), out = raceSlopes(grey, 0, 2, 0, 8);
  assert.equal(out.length, 8 * 8 * 4);
  assert.ok(out.every((v, i) => v === [128, 128, 100, 100][i % 4]));
});

test('the Silvia\u2019s steering wheel is even on both sides and whole all around, also where the driver only looks once it is turned', () => {
  const meta = JSON.parse(fs.readFileSync(at('cabins/nissan_silvia_s13_1992.json'))), buffer = open('cabins/nissan_silvia_s13_1992.bin'), p = meta.parts.find(q => q.name === 'steer'), METRE = 1 / 0.22 / 0.44704, [ax, ay] = meta.wheel.axis;
  const pos = new Int16Array(buffer, p.pos, p.v * 3), idx = new Uint32Array(buffer, p.idx, p.t * 3);
  const spot = i => { const [x, y, z] = [0, 1, 2].map(j => pos[i * 3 + j] * p.sc / METRE * 1000); return [z, ay < 0 ? -ay * x + ax * y : ay * x - ax * y, x * ax + y * ay]; }; // millimetres in the wheel's plane: across, up, out of it
  const all = Array.from({ length: p.v }, (_, i) => spot(i)), pad = all.filter(([x, y]) => Math.hypot(x, y) < 140), side = s => Math.max(...pad.filter(([, y]) => Math.abs(y) < 40).map(([x]) => x * s));
  assert.ok(Math.abs(side(1) - side(-1)) < 2, `left ${side(-1)}, right ${side(1)}`);
  const far = Math.max(...all.map(([x, y]) => Math.hypot(x, y))); assert.ok(far > 186 && far < 194, `${far} mm`);
  const seen = Array.from({ length: 24 }, () => ({ out: 0, in: 0 }));
  for (let t = 0; t < idx.length; t += 3) {
    const [a, b, c] = [0, 1, 2].map(j => all[idx[t + j]]), e = b.map((v, j) => v - a[j]), f = c.map((v, j) => v - a[j]), m = a.map((v, j) => (v + b[j] + c[j]) / 3), r = Math.hypot(m[0], m[1]);
    if (r < 158) continue;
    const n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2]], away = Math.abs(n[0] * m[0] + n[1] * m[1]) / r / 2;
    seen[Math.floor((Math.atan2(m[1], m[0]) / (2 * Math.PI) + 1) * 24) % 24][r > 175 ? 'out' : 'in'] += away;
  }
  const outs = seen.map(s => s.out); assert.ok(Math.min(...outs) > Math.max(...outs) * 0.6, `the outside of the rim: ${outs.map(Math.round)}`);
  const free = seen.filter((_, i) => [3, 4, 5, 6, 7, 8].includes(i) || [15, 16, 19, 20].includes(i)).map(s => s.in); assert.ok(Math.min(...free) > Math.max(...free) * 0.5, `its inside: ${seen.map(s => Math.round(s.in))}`);
});
