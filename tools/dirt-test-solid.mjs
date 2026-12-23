// Writes app/data/colliders/dirttest.json: what a car can hit on the Dirt Test Track. v4.8 does not have this track, so tools/golden.mjs cannot.
//   node tools/dirt-test-solid.mjs   after a change to physics/dirt-test.js; then node tools/track-cards.mjs
import fs from 'node:fs';
import { createState } from '../app/src/physics/state.js';
import { prepTrack } from '../app/src/physics/track.js';
import { buildWorld } from '../app/src/world/build/scene.js';
import { solidOf } from '../app/src/world/solid.js';

const sim = createState({ save: undefined, colliders: {}, real: {}, touge: { areas: {}, tracks: {} }, random: () => 0.5, now: () => 0, input: () => ({}), ghost: () => null, emit() {} });
const solid = solidOf(buildWorld({ key: 'dirttest', track: prepTrack(sim, 'dirttest'), pad: sim.SKID, zones: true }));
fs.writeFileSync(new URL('../app/data/colliders/dirttest.json', import.meta.url), `${JSON.stringify(solid)}\n`);
console.log(`dirttest: ${solid.b.length} boxes, ${solid.c.length} round things, ${solid.props.length} loose ones`);
