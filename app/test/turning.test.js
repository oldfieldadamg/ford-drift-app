// At walking pace full steering turns every car in the circle that its maker publishes: physics/turning.js.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createSim } from '../src/physics/sim.js';
import { CIRCLE } from '../src/physics/turning.js';
import { v46Geo } from '../src/physics/tyres-sim.js';
import { data } from './load.js';
import { cars, createHolder } from './steer-sweep.js';

test('the outer front wheel draws the published turning circle at 5 mph within an eighth, and faster cars never turn tighter', () => {
  const sim = createSim({ ...data, save: { padLayout: 'open', opts: { time: 0 } } }), wrong = [];
  for (const car of cars('road')) {
    const at = createHolder(car, 'road'), radii = [5, 12, 20, 28].map(mph => at(mph, 1).radius);
    if (radii.some((r, i) => i && r < radii[i - 1] * 0.95)) wrong.push(`${car}: ${radii.map(r => r.toFixed(1)).join(', ')} m at 5, 12, 20 and 28 mph`);
    if (!CIRCLE[car]) { if (car !== 'cartoon_sports_car_orig') wrong.push(`${car} has no turning circle in turning.js`); continue; }
    sim.start({ car, track: 'suzuka', mode: 'ta' });
    const { L, b, tw } = v46Geo({ P: sim.params }, sim.state), round = 2 * Math.hypot(Math.sqrt(radii[0] ** 2 - b * b) + tw / 2, L);
    if (Math.abs(round / CIRCLE[car] - 1) > 0.125)  wrong.push(`${car}: ${round.toFixed(1)} m, really ${CIRCLE[car]}`);
  }
  assert.deepEqual(wrong, []);
});
