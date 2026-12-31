// The tyres' limit outside Drift: every car against its own figure, and Drift left alone.
import test from 'node:test';
import assert from 'node:assert/strict';
import { v4pBrakeU } from '../src/physics/brakes.js';
import { latLimit } from '../src/physics/grip.js';
import { hasAids } from '../src/physics/aids.js';
import { createSim } from '../src/physics/sim.js';
import { data, seeded } from './load.js';

const DT = 1 / 120, G = 9.81, UNIT = 0.22 * 0.44704, MPH = 0.22;
const CARS = ['mustang', ...Object.keys(data.cars)];

/** Holds a speed on an endless road. Returns the average sideways and lengthways g after the first second. */
function hold(car, mph, input, { mode = 'ta', sky = 'clear' } = {}) {
  const sim = createSim({ ...data, save: { opts: { time: 0 }, wx: { sky, tod: 'day' } }, random: seeded(5), onEvent(type, d) { if (type === 'error') throw d.error; } });
  sim.choose({ car, track: 'fair', mode });
  sim.start({ car, track: 'fair', mode });
  const c = sim.state, v = mph / MPH, { x, y } = c, out = { side: 0, long: 0 }, n = 240;
  Object.assign(c, { cd: 0, vx: v * Math.cos(c.a), vy: v * Math.sin(c.a) });
  for (let i = 0; i < n + 120; i++) {
    Object.assign(c, { x, y });
    const [vx, vy] = [c.vx, c.vy];
    sim.step(DT, input);
    const s = Math.hypot(c.vx, c.vy), turn = Math.atan2(vx * c.vy - vy * c.vx, vx * c.vx + vy * c.vy);
    if (i >= 120) { out.side += Math.abs(turn) / DT * s * UNIT / G / n; out.long += (s - v) / DT * UNIT / G / n; }
    c.vx *= v / s; c.vy *= v / s;
  }
  return { ...out, stops: -v4pBrakeU(sim, null, c.car, v, 1) * UNIT / G, limit: latLimit(c.car, sim.params, sim.params.grip, v * UNIT) / G };
}

// The limit is what a whole car holds on a circle with the gas on. Rolling free, its four tyres give up to 6% more; slowly, with the front wheels turned far, less.
for (const car of CARS) test(`${car} corners at its limit and not above it`, () => {
  for (const mph of [40, 70, 100]) {
    const { side, limit } = hold(car, mph, { steer: 1 });
    assert.ok(side < limit * 1.06 && side > limit * (mph === 40 ? 0.6 : 0.9), `${mph} mph: ${side.toFixed(2)} g, limit ${limit.toFixed(2)} g`);
  }
});

test('the limits are the published figures and a quarter', () => {
  for (const [car, g] of [['ford_mustang_gtd_2025', 1.17], ['porsche_911_gt3rs_992_2023', 1.18], ['mustang', 1.11], ['chevrolet_corvette_c8', 1.03]]) {
    const { limit } = hold(car, 45, { steer: 1 });
    assert.ok(Math.abs(limit / g - 1) < 0.06, `${car}: ${limit}`);
  }
});

test('braking and cornering share the grip, and brakes alone keep their distance', () => {
  for (const car of CARS) {
    const both = hold(car, 80, { steer: 1, brake: 1 }), brakes = hold(car, 80, { brake: 1 }), known = brakes.stops; // from its published stopping distance
    if (!hasAids({ id: car })) { // no ABS: full brakes lock the wheels, so it stops later and hardly turns
      assert.ok(brakes.long / known > 0.75 && brakes.long / known < 0.9 && both.side < both.limit * 0.4, `${car}: brakes ${brakes.long}, published ${known}, sideways ${both.side} of ${both.limit}`);
      continue;
    }
    assert.ok(Math.abs(brakes.long / known - 1) < 0.12, // ABS keeps each tyre near its best, not at it
       `${car}: brakes ${brakes.long}, published ${known}`);
    assert.ok(both.side < both.limit * 0.95 && both.side > both.limit * 0.4, `${car}: ${both.side} of ${both.limit}`);
  }
});

test('rain takes grip away', () => {
  const [dry, wet] = ['clear', 'rain'].map(sky => hold('mustang', 70, { steer: 1 }, { sky }).side);
  assert.ok(wet < dry * 0.88 && wet > dry * 0.7, `${wet} against ${dry}`);
});

test('more downforce at speed', () => {
  const [slow, fast] = [50, 150].map(mph => hold('porsche_911_gt3rs_992_2023', mph, {}).limit);
  assert.ok(fast > slow * 1.3);
});
