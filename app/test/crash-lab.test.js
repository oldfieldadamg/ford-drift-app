// The crash model (src/crash/, tools/crash-lab/): every test runs to its end with sound numbers, and the wall test stays near real cars. docs/crash.md.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { gunzipSync } from 'node:zlib';
import { readCar } from '../src/crash/car-file.js';
import { crash } from '../src/crash/run.js';
import { TESTS } from '../src/crash/tests.js';

const car = readCar(new Uint8Array(gunzipSync(readFileSync(new URL('../../tools/crash-lab/public/coupe.bin', import.meta.url))))), films = {};
const film = id => films[id] ??= crash(car, id);

for (const id of Object.keys(TESTS)) test(`${id}: runs to its end and makes no energy`, () => {
  const f = film(id), { start, end, bent, shaken } = f.energy;
  assert.ok(f.frames.every(p => p.every(Number.isFinite)), 'a point has no place any more');
  assert.ok(end <= start * 1.02, `more moving energy at the end: ${start} to ${end}`);
  assert.ok(bent > 0 && shaken > 0);
  assert.ok(f.told.peak > 5 && f.told.peak < 75, `peak ${f.told.peak} g`);
  assert.ok(f.told.last <= f.told.most + 1e-6);
});

test('wall at 35 mph: crush, bounce and load as in real tests of small cars', () => {
  const d = film('wall').told;
  assert.ok(d.most > 0.66 && d.most < 0.94, `crushed ${d.most} m, real ones 0.71 to 0.94`);
  assert.ok(d.peak > 24 && d.peak < 46, `peak ${d.peak} g, a real van 35`);
  const bounce = d.change / d.start - 1; assert.ok(bounce > 0.05 && bounce < 0.22, `bounce ${bounce}, real vans 0.11 to 0.19`);
});

test('a faster crash crushes more', () => { assert.ok(crash(car, 'wall', { mph: 20, long: 0.3 }).told.most < 0.75 * film('wall').told.most); });

test('the flip goes over at least once, and the door stays on in the side test', () => {
  const f = film('flip'), y = n => f.names.indexOf(n) * 3 + 1, sill = y('sill2L'), roof = f.names.findIndex(n => /^roof/.test(n)) * 3 + 1; let was = false, turned = false;
  for (const p of f.frames) { if (p[roof] < p[sill]) was = true; else if (was && p[roof] > p[sill] + 0.8) turned = true; }
  assert.ok(roof > 0 && sill > 0 && turned, 'it never came back onto its wheels');
  const torn = film('side').torn.filter(q => /doorHinge/.test(q.joint || '')).length; assert.ok(torn < 5, `${torn} of the door's 10 hinge beams tore`);
});
