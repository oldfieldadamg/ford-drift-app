// Wheel sizes as they are written on a real tyre, how rim and tyre go together on every car, and the shapes of the wheel styles (app/test/live/wheels.json, written by tools/golden.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import { data, live } from './load.js';
import { LOOK_DEF } from '../src/physics/car-data.js';
import { lookOf, sanitizeLook } from '../src/physics/cars.js';
import { STOCK, changed, fits, limits, measuring, mounted, onRim, rimName, sidewall, sizeName, sizesOf, stretches, tall } from '../src/physics/tyre-size.js';
import { outline } from '../src/render/tyre.js';
import { wheelLayout, wheelShape } from '../src/render/wheels.js';

const wheelsOf = id => (id === 'mustang' ? data.models.mustang.wheels : data.cars[id].mesh.wheels), look = more => ({ ...LOOK_DEF, ...more }), near = (a, b, by, name) => assert.ok(Math.abs(a - b) <= by, `${name}: ${a}, not ${b}`);

test('a size says how tall and wide a tyre is, as in Michelin\'s data book', () => {
  assert.equal(sizeName([245, 45, 17, 8]), '245/45R17');
  near(tall([245, 45, 17, 8]), 652.3, 0.1, '245/45R17');
  for (const [w, ratio, d, rim] of [[205, 55, 16, 6.5], [245, 45, 17, 8], [255, 40, 19, 9], [305, 30, 20, 11], [195, 60, 14, 6]]) assert.equal(measuring([w, ratio, d]), rim, `${w}/${ratio}R${d}`);
  near(mounted([245, 45, 17, 9]) - mounted([245, 45, 17, 8]), 10.2, 0.1, 'an inch more rim makes a tyre 10 mm wider');
});

test('each number changes only what it does on a real tyre', () => {
  const at = [245, 45, 17, 8], [w, ratio, d, j] = [changed(at, 0, 265), changed(at, 1, 40), changed(at, 2, 18), changed(at, 3, 8.5)];
  assert.deepEqual([w, ratio, d, j], [[265, 45, 17, 8], [245, 40, 17, 8], [245, 45, 18, 8], [245, 45, 17, 8.5]]);
  assert.equal(sidewall(d), sidewall(at)); // a larger rim leaves the sidewall alone
  near(tall(d) - tall(at), 25.4, 1e-9, 'one inch more rim');
  assert.equal(tall(j), tall(at));
  for (const size of [[125, 40, 12, 4], [405, 25, 24, 15], [245, 45, 17, 8]]) for (let i = 0; i < 4; i++) { const [from, to] = limits(size, i); assert.ok(from <= size[i] && to >= size[i], `${size} ${i}`); }
});

test('a narrow tyre is pulled onto a wide rim, as far as people do that', () => {
  const at = [205, 45, 17, 9.5];
  assert.deepEqual(changed([215, 45, 17, 9.5], 0, 205), at);
  assert.equal(changed(at, 3, 12)[3], stretches(at)[1]);
  assert.deepEqual(changed(at, 0, 155), [155, 45, 17, stretches([155, 45, 17, 9])[1]], 'the rim follows once the tyre would come off');
  const on = j => outline('road', { r: 308, rim: 216, half: j * 12.7, bead: j * 12.7, own: 102.5, usual: 7 * 12.7 }).list, wide = list => Math.max(...list.map(p => p.z));
  near(wide(on(7.5)) - wide(on(7)), 2.54, 1.4, 'half an inch more rim: 5 mm more tyre in all, as the industry counts'); // Tire Rack: 2/10 of an inch
  assert.ok(wide(on(5.5)) > 5.5 * 12.7 + 12, 'on a narrow rim it bulges out over the edge');
  assert.ok(wide(on(9.5)) < 9.5 * 12.7 + 12, 'on a wide one the rim stands out');
  assert.deepEqual(onRim([245, 45, 17, 8], 18, 9), [245, 40, 18, 9]);
  assert.equal(onRim([195, 60, 14, 7], 14, 9)[0], 215, 'too wide for that tyre: a wider one');
  assert.equal(rimName([0, 0, 18, 9.5], 38), '18 x 9.5J +38');
});

/** Adam's coupe has 14 x 8 Watanabes in 195/60R14: the rim is 6 mm wider than the tyre on each side, in the file too, and an inch wider than the tyre's maker allows (5.5 to 7), as such cars often are. */
const STRETCHED = ['toyota_ae86_trueno_coupe_beams'];

test('every car of the game stands on its tyres, and each rim ends where its tyre does', () => {
  for (const id of Object.keys(STOCK)) {
    const wheels = wheelsOf(id), { w, ride } = wheelLayout(wheels, look(), { id }), sizes = sizesOf(id, wheels, look());
    w.forEach((at, i) => {
      const name = `${id} wheel ${i}`;
      assert.equal(at.y, at.r, `${name} touches the ground`);
      near(at.r / wheels[i].r, 1, id === 'toyota_ae86_trueno' ? 0.08 : 0.06, `${name}: size of the model's wheel`); // the AE86's model wears larger wheels than the factory's 185/60R14
      assert.ok(at.lip > at.rim && at.lip < at.r * 0.92, `${name}: the tyre ends behind the edge of the rim`);
      assert.ok(at.out > at.bead && at.out < at.hw * (STRETCHED.includes(id) ? 1.06 : 1.03), `${name}: rim ${at.out}, tyre ${at.hw}`);
    });
    assert.ok(Math.abs(ride) < 0.35, `${id} rides ${ride} higher`);
    if (id !== 'redbull_rb22_2026' && !STRETCHED.includes(id)) for (const size of [sizes.stock.front, sizes.stock.back]) { const [least, most] = fits(size); assert.ok(size[3] >= least && size[3] <= most, `${id}: ${size}, made for ${least} to ${most}`); } // racing tyres have rules of their own
  }
});

test('sizes chosen in the garage are kept, and old choices of rim, sidewall and width become the nearest size', () => {
  const wheels = wheelsOf('mustang'), now = more => sizesOf('mustang', wheels, look(sanitizeLook(more))).now, fit = { front: [245, 45, 17, 8], back: [265, 40, 18, 9.5] };
  assert.deepEqual(now({ fit }), fit);
  assert.deepEqual(now({ fit: { front: [246, 44, 17.2, 8.1], back: ['x', 40, 18, 9] } }), { front: STOCK.mustang.front, back: STOCK.mustang.back });
  for (const old of [{ rim: 18, side: 4.5 }, { side: 6, wWid: 0.8 }, { rim: 22, side: 3, wWid: 1.2 }]) {
    const { front } = now(old);
    assert.equal(front[2], old.rim ?? 20);
    near(sidewall(front), old.side * 25.4, 8, JSON.stringify(old));
    near(front[0], 305 * (old.wWid || 1), 3, JSON.stringify(old));
  }
  const sim = { CARS: { mustang: { id: 'mustang' } }, save: { car: 'mustang', lookBy: { mustang: { fit } } } };
  assert.deepEqual(lookOf(sim).fit, fit);
});

test('a car without published sizes wears the usual size nearest to its model\'s wheels', () => {
  const wheels = [{ x: 14, r: 3.4, width: 2.6 }, { x: -14, r: 4.4, width: 3.2 }], { w } = wheelLayout(wheels, look(), {});
  w.forEach((at, i) => near(at.r, wheels[i].r, 1e-6, `wheel ${i}`));
});

test('the wheel styles have the live game\'s shapes, but for those that were made anew to clear the brakes', () => {
  for (const [style, [count, ...totals]] of Object.entries(live.wheels.shapes)) {
    if (['dish', 'bead'].includes(style)) continue;
    const a = wheelShape(style, 0.7), sums = Array(12).fill(0);
    a.forEach((v, i) => { sums[i % 12] += v * (1 + (i % 7)); });
    assert.equal(a.length / 12, count, style);
    sums.forEach((v, i) => assert.ok(Math.abs(v - totals[i]) < 0.05, `${style} column ${i}: ${v}, not ${totals[i]}`));
  }
});

test('a car without wheels has no ride height to work out', () => {
  assert.deepEqual(wheelLayout([], LOOK_DEF, { ride: 50 }).ride, 0);
});
