// Makes the Mustang Dark Horse SC out of the Dark Horse's model (tools/export-cars.mjs), with its own nose, hood, tail, wing, sills and carbon wheels: docs/dark-horse.md.
//   node tools/dark-horse-sc.mjs        3 s; then node tools/car-shade.mjs mustang and python3 tools/squeeze.py mustang
// `mustang` is the SC: the game had that car under this name before it had the regular one, and saves, tunes and best times know it.
import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshoptSimplifier } from 'three/addons/libs/meshopt_simplifier.module.js';
import { isLamps } from '../app/src/core/lamp-jobs.js';
import { LIMITS, lighter } from '../app/src/core/lighter.js';
import { readPart } from '../app/src/core/model.js';
import { darkHorseSC } from './dark-horse/body.mjs';
import { carbonWheel, greenCaliper } from './dark-horse/wheels.mjs';
import { evenPaint } from './even-paint.mjs';
import { writeCar } from './write-car.mjs';

const FROM = 'ford_mustang_dark_horse_2024', at = f => new URL(`../app/data/models/${f}`, import.meta.url), DISC = [2.27, 2]; // 420 and 370 mm across
await MeshoptSimplifier.ready;
const meta = JSON.parse(fs.readFileSync(at(`${FROM}.json`), 'utf8')), file = gunzipSync(fs.readFileSync(at(`${FROM}.bin`))), buffer = file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength);
const parts = meta.parts.filter(p => !isLamps(p.name)).map(p => readPart(buffer, p)).map(p => {
  const number = +p.name.slice(-1), wheel = meta.wheels[number];
  if (p.name === 'body') return darkHorseSC(p);
  const front = wheel.x > 0, size = { half: wheel.width / 2, side: Math.sign(wheel.z), disc: DISC[front ? 0 : 1], front, rim: (front ? 0.77 : 0.755) * wheel.r };
  return (p.name.startsWith('cal') ? greenCaliper : carbonWheel)(p, size);
});
const WHEEL = { triangles: 8400, error: 0.004 }; // the edges of the spokes and the round of the rim go soft with fewer
writeCar('mustang', { dims: meta.dims, wheels: meta.wheels, parts: parts.map(p => lighter(p, LIMITS[p.name] || (p.name.startsWith('wheel') ? WHEEL : LIMITS.other), MeshoptSimplifier)).map(p => (p.name === 'body' ? evenPaint(p, { reach: 0.8, near: 10, rounds: 3, fine: (x, y) => x < -18 && y > 10 }) : p)) });
