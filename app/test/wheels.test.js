// Wheel sizes and styles against the live game's numbers (app/test/live/wheels.json, written by tools/golden.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import { data, live } from './load.js';
import { LOOK_DEF } from '../src/physics/car-data.js';
import { wheelLayout, wheelShape } from '../src/render/wheels.js';

test('rims, sidewalls, width and ride height move the wheels as in the live game', () => {
  assert.equal(live.wheels.layouts.length, 30);
  for (const { car, look, ride, up, wheels } of live.wheels.layouts) {
    const model = car === 'mustang' ? data.models.mustang.wheels : data.cars[car].mesh.wheels;
    const got = wheelLayout(model, { ...LOOK_DEF, ...look }, { builtin: car === 'mustang', ride }), name = `${car} ${JSON.stringify(look)} ${ride}`;
    assert.ok(Math.abs(got.ride - up) < 2e-5, `${name}: ride ${got.ride}, not ${up}`);
    wheels.forEach((w, i) => { for (const [k, v] of Object.entries(w)) assert.ok(Math.abs(got.w[i][k] - v) < 2e-5, `${name} wheel ${i} ${k}: ${got.w[i][k]}, not ${v}`); });
  }
});

test('the wheel styles have the live game\'s shapes', () => {
  for (const [style, [count, ...totals]] of Object.entries(live.wheels.shapes)) {
    const a = wheelShape(style, 0.7), sums = Array(12).fill(0);
    a.forEach((v, i) => { sums[i % 12] += v * (1 + (i % 7)); });
    assert.equal(a.length / 12, count, style);
    sums.forEach((v, i) => assert.ok(Math.abs(v - totals[i]) < 0.05, `${style} column ${i}: ${v}, not ${totals[i]}`));
  }
});

test('a car without wheels has no ride height to work out', () => {
  assert.deepEqual(wheelLayout([], LOOK_DEF, { ride: 50 }), { ride: 0, w: [] });
});
