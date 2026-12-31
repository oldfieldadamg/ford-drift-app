// Writes app/data/colliders/<track>.json: what a car can hit on the tracks that were measured from the air. The real circuits have tools/circuits/solid.mjs.
//   node tools/survey/solid.mjs [track]   after ebisu-minami.py or a change to world/build/venue.js; then node tools/track-cards.mjs
import fs from 'node:fs';
import { createState } from '../../app/src/physics/state.js';
import { prepTrack } from '../../app/src/physics/track.js';
import * as ground from '../../app/src/physics/park.js';
import { openGround } from '../../app/src/physics/park-door.js';
import * as park from '../../app/src/world/build/park.js';
import * as surveyed from '../../app/src/world/build/surveyed.js';
import { openPark, openSurveyed } from '../../app/src/world/build/door.js';
import * as countryside from '../../app/src/world/build/countryside.js';
import { buildWorld } from '../../app/src/world/build/scene.js';
import { packBits } from '../../app/src/world/build/squares.js';
import { solidOf } from '../../app/src/world/solid.js';

openPark(park);
openSurveyed(surveyed);
openGround(ground);
const data = new URL('../../app/data/', import.meta.url);
for (const file of fs.readdirSync(new URL('tracks/', data)).filter(n => n.startsWith('survey-'))) {
  const key = file.slice(7, -5), real = { [key]: JSON.parse(fs.readFileSync(new URL(`tracks/${file}`, data), 'utf8')) };
  if (real[key].circuit || process.argv.length > 2 && !process.argv.includes(key)) continue;
  const sim = createState({ save: undefined, colliders: {}, real, touge: { areas: {}, tracks: {} }, random: () => 0.5, now: () => 0, input: () => ({}), ghost: () => null, emit() {} });
  const asked = key === 'park' ? [] : undefined, world = buildWorld({ key, asked, track: prepTrack(sim, key), pad: sim.SKID, zones: true, dressed: ['park', 'motorland'].includes(key) && JSON.parse(fs.readFileSync(new URL(`venues/${key}.json`, data), 'utf8')), countryside }) /* the trees leave room for the mine buildings */, solid = solidOf(world);
  fs.writeFileSync(new URL(`colliders/${key}.json`, data), `${JSON.stringify(solid)}\n`);
  if (asked) fs.writeFileSync(new URL('park-squares.js', data), `// Where the ground of the off-road park has small squares and where large ones, for world/build/measured.js. Made by tools/survey/solid.mjs.\nexport const SQUARES = '${packBits(asked)}';\n`);
  const size = {};
  for (const [name, c] of Object.entries(world.chunks)) { const kind = name.replace(/ ?[-\d,]+$/, '') || 'ground'; size[kind] = (size[kind] || 0) + c.position.length / 9; }
  console.log(`${key}: ${solid.b.length} boxes, ${solid.c.length} round things, ${solid.trunks?.length || 0} trees, ${solid.props.length} loose ones, ${world.people.length} people; triangles`, size);
}
