// How large the cars are as they are drawn, seen from above and without their mirrors: what they hit with in the traffic of a town (app/src/physics/boxes.js). Writes app/src/modes/traffic-bodies.js.
//   node tools/traffic/bodies.mjs      after a new or changed car in app/data/traffic/ or app/data/models-small/, 1 s; --check compares
import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { readPart } from '../../app/src/core/model.js';
import { CARS } from './cars.mjs';

const root = new URL('../../app/', import.meta.url), read = f => fs.readFileSync(new URL(f, root)), real = JSON.parse(read('data/real-cars.json')).cars, one = v => +v.toFixed(1);
const ids = dir => fs.readdirSync(new URL(`data/${dir}/`, root)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)), driving = ids('traffic');
const list = [...driving.filter(id => CARS[id]).map(id => ['traffic', id]), ...ids('models-small').map(id => [driving.includes(id) ? 'traffic' : 'models-small', id])]; // the everyday cars first: modes/traffic.js counts on it
const lines = list.map(([dir, id]) => {
  const { dims, parts } = JSON.parse(read(`data/${dir}/${id}.json`)), raw = read(`data/${dir}/${id}.bin`), file = Uint8Array.from(raw[0] === 0x1f && raw[1] === 0x8b ? gunzipSync(raw) : raw), far = parts.find(p => p.name === 'far') || parts.find(p => p.name === 'body');
  const { pos: whole, c, sc } = readPart(file.buffer, far), pos = Array.from(whole, (v, i) => v * sc + c[i % 3]);
  let front = 0, back = 0; const sides = [];
  for (let i = 0; i < pos.length; i += 3) { front = Math.max(front, pos[i]); back = Math.max(back, -pos[i]); if (pos[i + 1] < dims.h * 0.5) sides.push(Math.abs(pos[i + 2])); } // mirrors sit higher than half of the car
  const side = Math.min(dims.wid / 2, sides.reduce((a, b) => Math.max(a, b), 0));
  return `  ${id}: { front: ${one(front)}, back: ${one(back)}, side: ${one(side)}, mass: ${CARS[id]?.mass ?? real[id]?.real.mass ?? real[id]?.real.dry ?? 2710} },`;
});
const text = `// Made by tools/traffic/bodies.mjs, not by hand: how far each car reaches from the point it turns about, in units, and what it weighs in kg.\nexport const BODIES = {\n${lines.join('\n')}\n};\n`, out = new URL('src/modes/traffic-bodies.js', root);
if (process.argv.includes('--check')) { if (fs.readFileSync(out, 'utf8') !== text) { console.log('traffic-bodies.js is not what the models say: node tools/traffic/bodies.mjs'); process.exit(1); } console.log('The same.'); } else { fs.writeFileSync(out, text); console.log(text); }
