// Makes what a car needs to be damaged while driving (app/src/damage/) from the game's own model: cut into panels as for the crash lab (tools/crash-lab/cuts.mjs), with its materials, colors and shade, its lamps, an engine and a bay, into app/data/damage/<id>.bin
//   node tools/damage.mjs [id ...]       after any change to a car's model or its shade; 10 s a car. docs/crash.md
import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { furnish } from '../app/src/cockpit/interiors/index.js';
import { make } from './crash-lab/cars.mjs';
import { CUTS } from './crash-lab/cuts.mjs';

/** How much longer the edges of the triangles may be than in the crash lab: they are bent on the processor here. */
const GRAIN = { mustang: 2.2, ford_mustang_dark_horse_2024: 2.2, ford_gt_2017: 2.2, f150_raptor_r: 2.9 };

for (const id of process.argv[2] ? process.argv.slice(2) : Object.keys(GRAIN)) {
  const zip = fs.readFileSync(new URL(`../app/data/models-shade/${id}.shade`, import.meta.url));
  await furnish(id);
  make(id, CUTS[id], { grain: GRAIN[id], shade: zip[0] === 0x1f ? gunzipSync(zip) : zip });
}
