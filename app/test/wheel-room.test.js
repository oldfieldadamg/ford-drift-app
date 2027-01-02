// No wheel that the garage offers goes through arms, struts, axles or the inner wheel well of a car, at full steering and at both ends of the springs: docs/best-practices.md, "Wheels". Brakes: brake-room.test.js.
import test from 'node:test';
import assert from 'node:assert/strict';
import { REAL_WHEELS } from '../src/physics/car-data.js';
import { STOCK, mounted, onRim } from '../src/physics/tyre-size.js';
import { dressedAt, fitting, sizesMade } from '../src/physics/wheel-catalog.js';
import { HUBS, inside, mounting, spacer } from '../src/physics/wheel-offset.js';
import { load, touches } from './wheel-room.js';

for (const id of Object.keys(STOCK)) test(`wheels clear the suspension of ${id}`, () => {
  const model = load(id);
  for (const [n, axle] of ['front', 'back'].entries()) {
    const { given, listed, sizes, inner } = touches(model, axle), tell = t => `${axle} ${t.style} ${t.name}: ${t.by} mm of its ${t.what} in something the car's own wheel clears, at ${t.turn} degrees with the wheel ${t.lift} mm up`;
    assert.ok(Math.abs(HUBS[id].inner[n] - inner) <= 2, `${axle}: HUBS in wheel-offset.js says ${HUBS[id].inner[n]} mm of room beside its own tire, the model ${inner}`);
    assert.deepEqual([...given, ...listed].map(tell), [], `${sizes} sizes`);
  }
});

test('what a maker has no clear size for comes with a spacer, and nothing else does', () => {
  const ae86 = 'toyota_ae86_trueno', own = STOCK[ae86];
  for (const style of ['te37g', 'rpf1']) for (const s of fitting(style, ae86, 'front', own)) { assert.ok(s.spacer > 0 && s.spacer <= 35, `${style} ${s.d}x${s.j} ${s.spacer}`); assert.ok(sizesMade(style).some(m => m.d === s.d && m.j === s.j && m.et === s.et + s.spacer)); }
  for (const id of Object.keys(STOCK)) for (const axle of ['front', 'back']) for (const style of REAL_WHEELS) { const list = fitting(style, id, axle, STOCK[id]); assert.ok(list.every(s => s.spacer) || list.every(s => !s.spacer), `${id} ${axle} ${style}`); }
});

test('a wheel from an older save stays on, moved out to where it fits', () => {
  const id = 'toyota_ae86_trueno', size = onRim(STOCK[id].front, 15, 8), wanted = { front: 35, back: 35 }, at = mounting(id, 'front', size, wanted, 'te37');
  assert.equal(at.et, inside(id, 'front', size));
  assert.ok(at.et < 35 && at.out === at.own - at.et);
  assert.deepEqual(wanted, { front: 35, back: 35 }, 'its save is not changed');
  for (const car of Object.keys(STOCK)) for (const axle of ['front', 'back']) assert.equal(mounting(car, axle, STOCK[car][axle], null, 'watanabe').et <= inside(car, axle, STOCK[car][axle]), true, car);
});

test('a wider tire goes outwards where there is no room further in', () => {
  const id = 'toyota_ae86_trueno', own = STOCK[id].front, wide = [245, 45, 14, 8], more = (mounted(wide) - mounted(own)) / 2;
  assert.equal(spacer(id, 'front', own), 0);
  assert.ok(Math.abs(spacer(id, 'front', wide) - more) <= 1, 'by what it is wider on its inner side');
  assert.equal(spacer('nissan_silvia_s13_1992', 'back', [245, 45, 15, 8]), 0, 'there is room');
  assert.equal(spacer('a car of the player', 'front', wide), 0, 'nobody measured it');
  const on = dressedAt('te37v', id, 'front', wide, STOCK[id]);
  assert.ok(on.et <= inside(id, 'front', on.fit), 'and a tire that is too wide for a made wheel is changed');
});
