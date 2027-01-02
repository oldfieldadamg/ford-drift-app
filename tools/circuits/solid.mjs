// Writes app/data/colliders/<track>.json of the real circuits: what a car can hit there.
//   node tools/circuits/solid.mjs [track ...]   after circuits.py or a change to world/build/circuit.js; then node tools/venues.mjs and node tools/track-cards.mjs
import fs from 'node:fs';
import { courseOf, placeOf, tracksIn } from '../../app/src/core/layouts.js';
import { createState } from '../../app/src/physics/state.js';
import { prepTrack } from '../../app/src/physics/track.js';
import * as countryside from '../../app/src/world/build/countryside.js';
import { buildWorld } from '../../app/src/world/build/scene.js';
import { solidOf } from '../../app/src/world/solid.js';
import { REGION } from '../../app/src/world/region.js';

const data = new URL('../../app/data/', import.meta.url), names = process.argv.slice(2).filter(a => !a.startsWith('-')), wanted = key => !names.length || names.includes(key);
for (const file of fs.readdirSync(new URL('tracks/', data)).filter(n => n.startsWith('survey-') && wanted(placeOf(n.slice(7, -5))))) for (const [key, spec] of Object.entries(tracksIn(file.slice(7, -5), JSON.parse(fs.readFileSync(new URL(`tracks/${file}`, data), 'utf8'))))) {
  if (!spec.circuit || courseOf(key) !== key) continue; // one file for both directions
  const venue = JSON.parse(fs.readFileSync(new URL(`venues/${placeOf(key)}.json`, data), 'utf8'));
  const sim = createState({ save: undefined, colliders: {}, real: { [key]: spec }, touge: { areas: {}, tracks: {} }, random: () => 0.5, now: () => 0, input: () => ({}), ghost: () => null, emit() {} });
  const t0 = performance.now(), world = buildWorld({ key, track: prepTrack(sim, key), pad: sim.SKID, groves: REGION[placeOf(key)] || 'michigan', dressed: { country: venue.country }, countryside }), t1 = performance.now(), solid = solidOf(world);
  if (!process.argv.includes('--dry')) fs.writeFileSync(new URL(`colliders/${key}.json`, data), `${JSON.stringify(solid)}\n`);
  const size = {};
  for (const [name, c] of Object.entries(world.chunks)) { const kind = name.replace(/ ?[-\d,]+$/, '') || 'ground'; size[kind] = Math.round((size[kind] || 0) + c.position.length / 9); }
  console.log(`${key}: ${Math.round(t1 - t0)} ms, ${solid.b.length} boxes, ${solid.c.length} round things, ${solid.trunks?.length || 0} trunks, ${solid.props.length} loose ones, ${world.people.length} people, ${world.trees?.length} trees; triangles`, size);
}
