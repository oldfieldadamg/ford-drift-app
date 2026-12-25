// The automatic gearbox must not jump up and down between two gears at full gas.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createSim } from '../src/physics/sim.js';
import { data } from './load.js';

const DT = 1 / 60, CARS = createSim(data).garage.cars().map(c => c.id);

/** Times that a gear goes in and out again within half a second. Once there and back may happen where spinning wheels find their grip; it was up to 267 times. */
function hunts({ car, mode, steer, seconds = 15 }) {
  const sim = createSim({ ...data, save: { padLayout: 'open', opts: { time: 0 } }, onEvent(type, d) { if (type === 'error') throw d.error; } });
  sim.start({ car, track: 'skid', mode });
  const c = sim.state;
  let last, before, at = -9, n = 0;
  c.cd = 0;
  for (let t = 0; t < seconds; t += DT) {
    Object.assign(c, { x: 2800, y: 1500 }); // a pad that never ends
    sim.step(DT, { throttle: 1, brake: 0, steer: t > 2 ? steer : 0 });
    const g = c.v4pS.g;
    if (g === last) continue;
    if (t > 2 && g === before && t - at < 0.5) n++; // the start with spinning wheels is something else
    before = last;
    last = g;
    at = t;
  }
  return n;
}

for (const mode of ['drift', 'ta', 'race']) test(`full gas in ${mode}: no gear goes in and straight out again`, () => {
  const bad = [];
  for (const car of CARS) for (const steer of [0, 0.3, 0.7, 1]) { const n = hunts({ car, mode, steer }); if (n > 2) bad.push(`${car} at steering ${steer}: ${n}`); }
  assert.deepEqual(bad, []);
});
