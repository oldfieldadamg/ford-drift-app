// The button for stock settings on every slider of wheels and suspension, and how low a car can be set.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createSim } from '../src/physics/sim.js';
import { find } from '../src/physics/catalog.js';
import { openShelves, partsFor } from '../src/physics/parts.js';
import { SUSPENSION } from '../src/physics/tuning.js';
import { data, seeded } from './load.js';

openShelves(find);
/** A car with one part of its shop, or as it came. */
const game = (car, part, mode = 'drift', track = 'fair') => {
  const sim = createSim({ ...data, anyPart: false, save: { shop: 1 }, random: seeded(7), onEvent(t, d) { if (t === 'error') throw d.error; } });
  sim.start({ car, track, mode });
  if (part) sim.garage.fit(part);
  return sim;
};
const slider = (sim, k) => sim.tuning.sliders().find(s => s.def.k === k), CARS = ['mustang', ...Object.keys(data.cars)];
const near = (a, b, by, what) => assert.ok(Math.abs(a - b) <= by, `${what}: ${a}, not ${b}`);

test('every suspension part reaches the stock setting, and its button goes there', () => {
  let seen = 0;
  for (const id of CARS) {
    const sim = game(id), road = Object.fromEntries(sim.tuning.sliders().filter(s => s.sold !== undefined).map(s => [s.def.k, s.sold])), here = sim.garage.raw;
    for (const [part, p] of Object.entries(partsFor(here))) {
      if (!p.opens?.some(k => SUSPENSION.includes(k))) continue;
      const fitted = game(id, part);
      for (const k of p.opens.filter(k => SUSPENSION.includes(k))) {
        const s = slider(fitted, k); if (!s) continue;
        const what = `${id}, ${part}, ${k}`;
        assert.ok(s.def.min <= s.sold + 1e-6 && s.def.max >= s.sold - 1e-6, `${what}: ${s.sold} is not within ${s.def.min} and ${s.def.max}`);
        for (const v of [s.def.min, s.def.max]) {
          fitted.tuning.set(k, v); near(slider(fitted, k).value, v, s.def.step, what); // the slider ends on a whole step
          fitted.tuning.toStock(k); const now = slider(fitted, k);
          assert.ok(now.asSold, `${what}: ${now.text}, not ${now.soldText}`); near(now.value, s.sold, 1e-3 * Math.abs(s.sold) + 1e-6, what);
        }
        if (road[k] !== undefined) near(s.sold, road[k], 1e-6, `${what} without the part`);
        seen++;
      }
    }
  }
  assert.ok(seen > 60, `${seen} sliders`);
});

test('stock Ackermann is where the angle kit starts and where its button goes back to', () => {
  for (const car of ['mustang', 'nissan_silvia_s13_1992']) {
    const sim = game(car), first = slider(sim, 'ack');
    near(first.value, sim.tuning.ackermann, 1e-9, car); assert.ok(first.asSold && first.value > 5);
    sim.tuning.set('ack', 0); assert.ok(!slider(sim, 'ack').asSold);
    sim.tuning.toStock('ack'); near(slider(sim, 'ack').value, first.value, 1e-9, car); assert.ok(!('ack' in (car === 'mustang' ? sim.save.tune : sim.save.tuneBy[car])));
  }
});

test('whatever sets the ride height goes to 50 mm below stock or lower, and the car is drawn and driven at that height', () => {
  for (const id of CARS) {
    const parts = Object.entries(partsFor(game(id).garage.raw)).filter(([, p]) => p.opens?.includes('ride'));
    for (const [part, p] of parts) {
      const sim = game(id, part), { min, max } = slider(sim, 'ride').def;
      assert.ok(min <= -50 && max >= 0, `${id}, ${part}: ${min} to ${max}`);
      near(slider(sim, 'ride').value, p.ride || 0, 1e-9, `${id} as the part comes`); assert.equal(sim.car.ride, p.ride || 0);
      const high = sim.params.cgh; sim.tuning.set('ride', -50);
      assert.equal(sim.car.ride, -50); near(sim.params.ride, -50, 1e-9, 'driven'); near(high - sim.params.cgh, (50 + (p.ride || 0)) / 1000, 1e-9, 'its weight');
      sim.tuning.toStock('ride'); assert.equal(sim.car.ride, 0);
      sim.tuning.revert('ride'); assert.equal(sim.car.ride, p.ride || 0);
    }
  }
});

test('a part that only lowers the car shows on the car too', () => {
  assert.equal(game('mustang', 'springs').car.ride, -28);
  assert.equal(game('mustang').car.ride, 0);
});
