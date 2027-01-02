// No new wheel goes through arms, struts, axles or the inner wheel well of a car, at full steering and at both ends of the springs: docs/best-practices.md, "Wheels". Brakes: brake-room.test.js.
import test from 'node:test';
import assert from 'node:assert/strict';
import { STOCK } from '../src/physics/tyre-size.js';
import { load, touches } from './wheel-room.js';

/** What did so when this test was written (Jan 2, 2027), in mm. Take a line out when it is solved, and put none in for a new wheel or car: give that one another offset or width. */
const KNOWN = {
  'toyota_ae86_trueno_coupe_beams front te37g': 33, 'toyota_ae86_trueno_coupe_beams front rpf1': 17, 'toyota_ae86_trueno_coupe_beams front bbsrs': 11, 'toyota_ae86_trueno_coupe_beams front meister': 8, 'toyota_ae86_trueno_coupe_beams back te37g': 17,
  'toyota_ae86_trueno front te37g': 22, 'toyota_ae86_trueno front rpf1': 9, 'ford_gt40_1968 front rpf1': 14, 'ford_gt40_1968 front te37g': 13, 'bmw_525i_e34_1990 front te37g': 12, 'bmw_525i_e34_1990 front rpf1': 12,
};

for (const id of Object.keys(STOCK)) test(`wheels clear the suspension of ${id}`, () => {
  const model = load(id), found = ['front', 'back'].flatMap(axle => touches(model, axle).given.map(t => ({ ...t, key: `${id} ${axle} ${t.style}` }))), now = Object.fromEntries(found.map(t => [t.key, t.by]));
  assert.deepEqual(found.filter(t => t.by > (KNOWN[t.key] || 0) + 2).map(t => `${t.key} ${t.name}: ${t.by} mm of its ${t.what} in something the car's own wheel clears, at ${t.turn} degrees with the wheel ${t.lift} mm up`), []);
  assert.deepEqual(Object.keys(KNOWN).filter(k => k.startsWith(`${id} `) && !(now[k] >= KNOWN[k] - 2)), [], 'better than it was: change or take out the line in KNOWN');
});
