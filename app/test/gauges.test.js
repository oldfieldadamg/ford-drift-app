// The working dials in the cars' own interiors, and pictures on car models. Without a graphics card: numbers and geometry only.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { angleOf, createGauges, discs, reading } from '../src/cockpit/gauges.js';
import { gaugePlaces } from '../src/cockpit/gauge-places.js';
import { findInterior } from '../src/cockpit/interior.js';
import { seatFor, sideOf } from '../src/cockpit/seat.js';
import { packParts } from '../src/core/model.js';
import { carFromPkg } from '../src/physics/cars.js';
import { createCar } from '../src/render/car.js';
import { materialsFor } from '../src/render/car-pictures.js';
import { GLASS, PICTURE, PLAIN, carMaterials } from '../src/render/materials.js';
import { data } from './load.js';

const OWN = ['ford_mustang_gtd_2025', 'ford_mustang_mach1_2021', 'ford_gt_2017', 'ford_bronco_4dr_2022', 'porsche_911_gt3rs_992_2023', 'cartoon_sports_car_orig'];
const model = id => { const b = gunzipSync(fs.readFileSync(new URL(`../data/models/${id}.bin`, import.meta.url))); return { meta: data.models[id], buffer: b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) }; };

test('the dials show revs, speed and gear', () => {
  const now = reading({ rpm: 4000, red: 7000 }, 61.6, '3');
  assert.deepEqual(now, { rpm: 0.5, max: 8, red: 7000, mph: 62, gear: '3', late: false });
  assert.equal(reading({ rpm: 6900, red: 7000 }, 0, 'N').late, true);
  assert.ok(Math.abs(angleOf(0.5)) < 1e-9, 'half way is straight up');
  assert.ok(angleOf(0) < 0 && angleOf(1) > 0 && angleOf(9) === angleOf(1));
});

test('they are drawn again only when something changed, and not at every picture', () => {
  let drawn = 0;
  const ctx = new Proxy({}, { get: (o, k) => (k in o ? o[k] : k === 'drawImage' ? () => { drawn++; } : () => {}), set: (o, k, v) => { o[k] = v; return true; } });
  const g = createGauges(() => ({ getContext: () => ctx })), at = rpm => reading({ rpm, red: 7000 }, 50, '2');
  assert.equal(g.show(at(3000), 1 / 60), true);
  assert.equal(g.show(at(3000), 1), false, 'nothing new');
  for (let i = 1; i <= 60; i++) g.show(at(3000 + i * 50), 1 / 60);
  assert.ok(drawn > 15 && drawn <= 32, `${drawn} pictures in a second`);
});

for (const id of OWN) test(`${id}: both dials can be seen from the driver's seat`, () => {
  const car = carFromPkg(data.cars[id]), m = model(id), inside = findInterior(m, seatFor(car), sideOf(car) === 'right'), { eye, wheel } = inside;
  for (const places of [gaugePlaces(id, m, inside), gaugePlaces('a copy', m, inside)]) for (const [x, y, z, r] of [places.rpm, places.mph]) {
    assert.ok(x > wheel.at[0] && x - eye[0] < 12, 'behind the wheel, on the dash');
    assert.ok(Math.abs(z - eye[2]) < 2.5 && y < eye[1], 'in front of the driver, below the eyes');
    assert.ok(r / (x - eye[0]) > 0.035 && r < 0.9, 'large enough to read');
  }
  const { rpm, mph } = gaugePlaces(id, m, inside);
  assert.ok(Math.hypot(rpm[1] - mph[1], rpm[2] - mph[2]) > rpm[3] + mph[3], 'side by side');
});

test('the faces look back at the driver', () => {
  const g = discs({ rpm: [5, 1, -1, 0.5], mph: [5, 1, 1, 0.5] }), p = g.getAttribute('position'), [a, b, c] = [0, 1, 2].map(i => g.getIndex().getX(i)), at = i => [p.getX(i), p.getY(i), p.getZ(i)];
  const u = at(b).map((v, i) => v - at(a)[i]), w = at(c).map((v, i) => v - at(a)[i]);
  assert.ok(u[1] * w[2] - u[2] * w[1] < 0);
});

test('a model with a picture: its points find their place in it, other models are drawn as before', () => {
  const square = { name: 'body', c: [0, 0, 0], sc: 0.01, pos: Int16Array.from([0, 0, 0, 100, 0, 0, 100, 100, 0]), nor: Int8Array.from([0, 0, 127, 0, 0, 127, 0, 0, 127]), col: new Uint8Array(9).fill(200), mat: new Uint8Array(3).fill(PICTURE), idx: Uint32Array.from([0, 1, 2]) };
  const pack = p => { const { parts, buffer } = packParts([p]); return { meta: { dims: { len: 50, wid: 20, h: 14 }, wheels: [], parts }, buffer }; };
  const withOne = { ...pack({ ...square, uv: Uint16Array.from([0, 0, 65535, 0, 65535, 65535]) }), picture: { width: 4, height: 4 } }, kinds = carMaterials(null), car = createCar(withOne, kinds);
  car.dress({ look: { wStyle: 'stock', stripe: 'none', sW: 1, sCol: '#ffffff' }, paint: '#ff0000' });
  const shell = car.group.getObjectsByProperty('isMesh', true).find(m => m.geometry.getAttribute('uv'));
  assert.deepEqual([shell.geometry.getAttribute('uv').getX(1), shell.geometry.getAttribute('uv').getY(1)], [1, 0]);
  assert.ok(shell.material[0].map && !shell.material[0].vertexColors);
  kinds.setEnv('sky');
  assert.equal(shell.material[0].envMap, 'sky', 'it mirrors the sky of now');
  car.dispose();

  const without = materialsFor(pack(square), kinds);
  assert.equal(without.of(PICTURE), kinds[PLAIN], 'no picture: its own colours');
  assert.equal(without.of(GLASS), kinds[GLASS]);
  assert.equal('uv' in pack(square).meta.parts[0], false);
});
