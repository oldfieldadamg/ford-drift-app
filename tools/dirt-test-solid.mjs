// Writes app/data/colliders/dirttest.json, proving.json, rocktrail.json and river.json: what a car can hit on the Dirt Test Track, the Truck Proving Ground, the Sandstone Trail and the River Crossing. v4.8 does not have these tracks, so tools/golden.mjs cannot.
//   node tools/dirt-test-solid.mjs   after a change to physics/dirt-test.js, proving.js, rock-trail.js or river.js; then node tools/track-cards.mjs
import fs from 'node:fs';
import { createState } from '../app/src/physics/state.js';
import { prepTrack } from '../app/src/physics/track.js';
import * as surveyed from '../app/src/world/build/surveyed.js';
import { openSurveyed } from '../app/src/world/build/door.js';
import { buildWorld } from '../app/src/world/build/scene.js';
import { solidOf } from '../app/src/world/solid.js';

openSurveyed(surveyed);
const sim = createState({ save: undefined, colliders: {}, real: {}, touge: { areas: {}, tracks: {} }, random: () => 0.5, now: () => 0, input: () => ({}), ghost: () => null, emit() {} });
for (const key of ['dirttest', 'proving', 'rocktrail', 'river']) {
  const solid = solidOf(buildWorld({ key, track: prepTrack(sim, key), pad: sim.SKID, zones: true }));
  fs.writeFileSync(new URL(`../app/data/colliders/${key}.json`, import.meta.url), `${JSON.stringify(solid)}\n`);
  console.log(`${key}: ${solid.b.length} boxes, ${solid.c.length} round things, ${solid.props.length} loose ones`);
}
