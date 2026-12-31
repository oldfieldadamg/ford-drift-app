// Writes app/data/colliders/<track>.json, what a car can hit there, for the tracks that are drawn from formulas: the Dirt Test Track, the Truck Proving Ground, Dearborn Depot, Badlands, the Skid Pad, the Drag Strip and the mountain roads. Measured tracks and circuits have a solid.mjs of their own.
//   node tools/dirt-test-solid.mjs [track ...]   after a change to them, without names the first two; then node tools/loose.mjs and node tools/track-cards.mjs
import fs from 'node:fs';
import { data } from '../app/test/load.js';
import { createState } from '../app/src/physics/state.js';
import { prepTrack } from '../app/src/physics/track.js';
import { buildWorld } from '../app/src/world/build/scene.js';
import { solidOf } from '../app/src/world/solid.js';

const sim = createState({ save: undefined, colliders: {}, real: data.tracks.real, touge: data.tracks.touge, random: () => 0.5, now: () => 0, input: () => ({}), ghost: () => null, emit() {} }), names = process.argv.slice(2);
for (const key of names.length ? names : ['dirttest', 'proving']) {
  const solid = solidOf(buildWorld({ key, track: prepTrack(sim, key), pad: sim.SKID }));
  fs.writeFileSync(new URL(`../app/data/colliders/${key}.json`, import.meta.url), `${JSON.stringify(solid)}\n`);
  console.log(`${key}: ${solid.b.length} boxes, ${solid.c.length} round things, ${solid.props.length} loose ones`);
}
