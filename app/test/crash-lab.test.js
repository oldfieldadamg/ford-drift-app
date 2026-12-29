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

test('the engine never bends, and the wall pushes it back', () => {
  for (const id of ['wall', 'krail', 'flip']) {
    const f = film(id), e = f.group.flatMap((g, i) => (g === 'engine' ? [i] : [])), far = (p, i, j) => Math.hypot(...[0, 1, 2].map(a => p[i * 3 + a] - p[j * 3 + a]));
    for (const p of [f.frames[60], f.frames.at(-1)]) for (const i of e) assert.ok(Math.abs(far(p, e[0], i) - far(f.rest, e[0], i)) < 1e-4, `${id}: the engine bends`);
  }
  const f = film('wall'), gap = p => p[f.names.indexOf('engine2L') * 3 + 2] - p[f.names.indexOf('floor2L') * 3 + 2]; assert.ok(gap(f.rest) - gap(f.frames.at(-1)) > 0.12, 'it stayed where it was');
});

test('panels come to rest after the crash', () => {
  const f = film('wall'), sill = f.names.indexOf('sill2L') * 3, from = f.times.findIndex(t => t > 0.4), to = f.times.findIndex(t => t > 0.8), hood = f.names.flatMap((n, i) => (/^hood/.test(n) ? [i * 3] : []));
  const high = hood.map(i => f.frames.slice(from, to).map((p, k, all) => (k && k < all.length - 1 ? Math.abs(p[i + 1] - p[sill + 1] - (all[k - 1][i + 1] - all[k - 1][sill + 1] + all[k + 1][i + 1] - all[k + 1][sill + 1]) / 2) : 0)).reduce((a, b) => Math.max(a, b), 0));
  assert.ok(Math.max(...high) < 0.002, `the hood still shakes by ${Math.max(...high)} m from one picture to the next`);
});
