// The TE37: which face RAYS makes at which size and offset, and a sound shape for every size the garage offers (docs/te37.md).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { Matrix4, Vector3 } from 'three';
import { data } from './load.js';
import { LOOK_DEF } from '../src/physics/car-data.js';
import { sanitizeLook } from '../src/physics/cars.js';
import { STOCK } from '../src/physics/tyre-size.js';
import { HUBS, inside, mounting, offsets, shapeOf } from '../src/physics/wheel-offset.js';
import { carMaterials } from '../src/render/materials.js';
import { createCar } from '../src/render/car.js';
import { readPose } from '../src/render/pose.js';
import { LIP, OUT, te37 } from '../src/render/wheels/te37.js';

// From RAYS' tables: rim width, offset, and the face (TE37 SAGA S-plus) or the rim type (TE37V).
const FACES = {
  17: [[7, 45, 1], [7.5, 38, 1], [7.5, 44, 1], [7.5, 48, 1], [8, 38, 2], [8.5, 40, 2], [8.5, 45, 2], [9, 42, 3], [9, 22, 4]],
  18: [[7.5, 48, 1], [8, 45, 1], [8.5, 45, 2], [8.5, 50, 1], [8.5, 42, 2], [8.5, 35, 2], [9, 45, 2], [9, 35, 3], [9.5, 43, 3], [9.5, 45, 3], [9.5, 38, 3], [9.5, 30, 4], [9.5, 22, 4], [10, 35, 4], [10.5, 24, 4], [10.5, 15, 4], [11, 45, 5], [11, 13, 5]],
  19: [[9.5, 34, 3], [9.5, 28, 4]], 20: [[10.5, 30, 4]],
};
const RIMS = {
  14: [[7, 18, 'S'], [7.5, 25, 'S'], [7.5, 6, 'M'], [8, 0, 'M'], [8.5, -5, 'M'], [9, -15, 'L'], [9.5, -20, 'L'], [10, -25, 'LL']],
  15: [[7, 18, 'S'], [7.5, 6, 'M'], [8, 0, 'M'], [9, -15, 'L'], [9.5, -20, 'L'], [10, -25, 'LL']],
  16: [[8, 0, 'M'], [8.5, -6, 'M'], [9, -20, 'L'], [9.5, -25, 'LL'], [10, -30, 'LL']], 17: [[8, 0, 'M'], [9, -10, 'L'], [9.5, -15, 'L'], [10, -20, 'LL']],
};

test('width and offset give the face, or the deep rim, that RAYS makes in that size', () => {
  for (const d in FACES) for (const [j, et, face] of FACES[d]) assert.equal(shapeOf(+d, j, et).face, face, `${d}x${j} ET${et}`);
  for (const d in RIMS) for (const [j, et, rim] of RIMS[d]) assert.equal(shapeOf(+d, j, et, 'te37v').rim, rim, `${d}x${j} ET${et}`);
});

test('in 14 and 15 inches the TE37 is the concave one, and the TE37V stays a choice', () => {
  const { floor, hub, rim } = shapeOf(14, 7, 0);
  assert.ok(Math.abs(floor - 81) < 2 && Math.abs(hub - 20) < 2 && !rim, `14x7 +0: floor ${floor}, hub ${hub}`); // measured in photos
  for (const [d, j] of [[14, 6], [15, 8]]) for (let [et, max] = offsets(d, j), last = 999; et <= max; et++) { const w = shapeOf(d, j, et); assert.ok(w.floor > 9 && w.floor <= last && w.hub >= 20, `${d}x${j} ET${et}`); last = w.floor; }
  assert.equal(shapeOf(14, 7, 18, 'te37v').rim, 'S');
  assert.equal(shapeOf(17, 9, -10).rim, 'L', 'larger ones become a TE37V by themselves');
  const own = te37({ d: 14, j: 7, et: 0, lugs: 4, pcd: 114.3, fine: 1 }), deep = te37({ style: 'te37v', d: 14, j: 7, et: 18, lugs: 4, pcd: 114.3 });
  assert.ok(own.stickers.i.length && !own.lip.i.length && !own.letters.i.length);
  assert.ok(deep.lip.i.length && !deep.stickers.i.length);
});

test('every size and offset gives a sound wheel that ends where its tyre begins', () => {
  const skins = ['paint', 'lip', 'dark', 'steel', 'letters', 'stickers'];
  for (const style of ['te37', 'te37v']) for (const [d, j] of [[12, 4], [14, 7], [15, 10], [17, 8.5], [18, 9.5], [20, 11], [21, 13], [24, 15]]) for (const [lugs, pcd] of [[4, 100], [5, 130], [6, 139.7]]) {
    const [min, max] = offsets(d, j, style), name = `${style} ${d}x${j}, ${lugs} nuts`;
    assert.ok(max - min >= 20 || (style === 'te37v' && j < 5), `${name}: ET${min} to ${max}`);
    for (const et of [min, Math.round((min + max) / 2), max]) {
      const w = te37({ style, d, j, et, lugs, pcd, fine: 0.5 }), at = `${name} ET${et}`;
      let most = 0, tris = 0;
      for (const k of skins) {
        assert.ok(w[k].p.every(Number.isFinite) && w[k].n.every(Number.isFinite), `${at}: ${k} has numbers`);
        assert.ok(w[k].i.every(i => i * 3 < w[k].p.length), `${at}: ${k}`);
        for (let i = 0; i < w[k].p.length; i += 3) { most = Math.max(most, Math.hypot(w[k].p[i], w[k].p[i + 1])); assert.ok(Math.abs(w[k].p[i + 2]) < j * 12.7 + OUT + 1, `${at}: ${k} at ${w[k].p[i + 2]}`); }
        tris += w[k].i.length / 3;
      }
      assert.ok(Math.abs(most - (d * 12.7 + LIP)) < 0.5, `${at}: edge at ${most}`);
      assert.ok(tris < 17500, `${at}: ${tris} triangles`);
      assert.equal(!!w.shape.face, w.letters.i.length > 0, `${at}: words only on the S-plus`);
    }
  }
});

test('an offset is a whole number for both axles, and moves the wheel by as much', () => {
  assert.deepEqual(sanitizeLook({ wStyle: 'te37', et: { front: 12.4, back: '9' } }), { wStyle: 'te37' });
  assert.deepEqual(sanitizeLook({ et: { front: 12.4, back: -500 } }).et, { front: 12, back: -60 });
  assert.deepEqual(Object.keys(HUBS).sort(), Object.keys(STOCK).sort());
  for (const [id, { front, back }] of Object.entries(STOCK)) for (const [axle, size] of [['front', front], ['back', back]]) assert.equal(mounting(id, axle, size, null, 'te37').et, size[2] < 16 ? Math.min(0, inside(id, axle, size)) : mounting(id, axle, size, null, 'te37').own, `${id} ${axle}: TE37s stand where its own wheels do, small ones have offset 0`);
  const [low, high] = [0, 30].map(front => mounting('mustang', 'front', STOCK.mustang.front, { front, back: 50 }));
  assert.equal(low.out - high.out, 30);
});

test('on the car they stand on the hubs, with their front out and their words the right way round', async () => {
  const canvas = { getContext: () => new Proxy({}, { get: () => () => {}, set: () => true }) };
  globalThis.document ||= { createElement: () => canvas };
  await import('../src/render/wheels/volk.js');
  const id = 'mustang', file = gunzipSync(fs.readFileSync(new URL(`../data/models/${id}.bin`, import.meta.url)));
  const car = createCar({ id, meta: data.models[id], buffer: file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength) }, carMaterials(null)), look = { ...LOOK_DEF, wStyle: 'te37', et: { front: 15, back: 50 } }, state = { lock: 1, hand: false, braking: false, cgHeight: 5 };
  car.dress({ look, paint: '#ff0000' });
  await new Promise(done => setTimeout(done, 20)); // the wheel's own file comes a moment later
  car.update(readPose({ x: 0, y: 0, a: 0 }), state);
  const wheels = car.group.children[0].children.filter(m => m.isInstancedMesh && m.userData.real), m = new Matrix4();
  assert.equal(wheels.reduce((n, w) => n + w.count, 0), 4);
  for (const w of wheels) w.userData.on.forEach((i, n) => {
    const own = data.models[id].wheels[i];
    w.getMatrixAt(n, m);
    const at = new Vector3().setFromMatrixPosition(m), out = (Math.abs(at.z) - Math.abs(own.z)) / 0.01081;
    assert.ok(Math.abs(out - (own.x > 0 ? HUBS[id].et[0] - 15 : HUBS[id].et[1] - 50)) < 1.5, `wheel ${i} stands ${out} mm out`);
    assert.equal(Math.sign(new Vector3(0, 0, 1).transformDirection(m).z), Math.sign(own.z));
    assert.ok(m.determinant() > 0, 'turned, not mirrored');
  });
  car.dispose();
});
