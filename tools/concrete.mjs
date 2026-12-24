// Notes in app/data/colliders/<track>.json which of its boxes ("b") are concrete barriers or walls: "concrete" has their numbers. Cars strike sparks on them (physics/scrape.js).
//   node tools/concrete.mjs   after a change to the scenery's walls; the tracks of tools/survey/solid.mjs and dirt-test-solid.mjs get it from there too. About 10 s
import fs from 'node:fs';
import { data } from '../app/test/load.js';
import { createSim } from '../app/src/physics/sim.js';
import { buildWorld } from '../app/src/world/build/scene.js';

const sim = createSim(data);
for (const [key, file] of Object.entries(data.colliders)) {
  const car = ['mustang', 'f150_raptor_r'].find(id => { try { sim.start({ car: id, track: key, mode: key === 'drag' ? 'drag' : 'ta' }); return sim.state.track === key; } catch { return false; } });
  const { solid } = buildWorld({ key, track: sim.track, pad: sim.pad, zones: true });
  if (!car || solid.b.length !== file.b.length || solid.b.some((b, i) => Math.hypot(b[0] - file.b[i][0], b[1] - file.b[i][1]) > 0.5)) throw new Error(`${key}: the boxes are not the ones in the file`);
  const { concrete, ...rest } = file, now = solid.concrete || [];
  console.log(key.padEnd(12), String(now.length).padStart(5), 'of', file.b.length, JSON.stringify(concrete || []) === JSON.stringify(now) ? '' : 'new');
  if (JSON.stringify(concrete || []) !== JSON.stringify(now)) fs.writeFileSync(new URL(`../app/data/colliders/${key}.json`, import.meta.url), `${JSON.stringify({ ...rest, ...(now.length && { concrete: now }) })}\n`);
}
