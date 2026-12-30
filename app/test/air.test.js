// Mist, shade of the clouds and their settings: world/air.js, render/clouds.js.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { HELP } from '../src/ui/settings-help.js';
import { SETTINGS } from '../src/ui/settings-list.js';
import { AIR, METRE, mistOf, reliefOf, WIDE } from '../src/world/air.js';
import { skyFor } from '../src/world/weather.js';
import { THEMES } from '../src/world/themes.js';

const SKIES = ['clear', 'overcast', 'rain'], TIMES = ['day', 'golden', 'dusk', 'night'], flat = { low: 0, high: 5 * METRE }, valley = { low: 300 * METRE, high: 500 * METRE };
/** Part of the light that is lost on the way through the mist, as in AIR_HEAD. metres: height of both ends above the bottom, length of the way. */
function lost([thick, thin], from, to, long) {
  const [a, b] = [from * METRE * thin, to * METRE * thin], k = b - a, sum = Math.exp(-a) * (Math.abs(k) < 1e-3 ? 1 : (1 - Math.exp(-k)) / k) * long * METRE;
  return 1 - Math.exp(-thick * Math.max(sum - 500, 0));
}

test('the road stays in sight in the mist', () => {
  for (const sky of SKIES) for (const tod of TIMES) for (const ground of [flat, valley]) {
    const mist = mistOf(ground, { sky, tod });
    assert.ok(lost(mist, 2, 0, 50) < 0.01, `${sky} ${tod}: clear for 50 m`);
    assert.ok(lost(mist, 2, 0, 150) < 0.3, `${sky} ${tod}: 150 m ahead ${lost(mist, 2, 0, 150)}`);
  }
});
test('mist lies in low places, thicker in the evening than by day', () => {
  const day = mistOf(valley, { sky: 'clear', tod: 'day' }), evening = mistOf(valley, { sky: 'clear', tod: 'golden' });
  assert.ok(evening[0] > 3 * day[0]);
  assert.equal(evening[2], valley.low);
  assert.ok(lost(evening, 200, 200, 1000) < 0.35 * lost(evening, 2, 2, 1000), 'from ridge to ridge it is clear');
  assert.ok(1 / mistOf(flat, { sky: 'clear', tod: 'golden' })[1] < 15 * METRE, 'over level ground it is a thin layer');
});
test('a few holes and peaks do not count as the height of the ground', () => {
  const { low, high } = reliefOf((x, y) => (Math.hypot(x, y) < 30 ? -5000 : x > 0 ? 100 : 0), [0, 0, 1000]);
  assert.deepEqual([low, high], [0, 100]);
});
test('every sky says which clouds it has', () => {
  const code = fs.readFileSync(new URL('../src/render/clouds.js', import.meta.url), 'utf8');
  for (const sky of SKIES) { assert.equal(skyFor(THEMES.touge, { sky, tod: 'day' }).weather, sky); assert.match(code, new RegExp(`\\n  ${sky}: \\{ layer`)); }
});
test('the sizes of the noise fit into the width after which the clouds repeat', () => {
  const code = fs.readFileSync(new URL('../src/render/clouds.js', import.meta.url), 'utf8');
  assert.equal(WIDE / METRE, 24000);
  const parts = [...code.matchAll(/\((\d+(?:\.\d+)?) \/ 24000\)/g)].map(m => +m[1]);
  assert.ok(parts.length >= 3 && parts.every(Number.isInteger), parts.join(' '));
});
test('without the clouds nothing is shaded, and both can be switched off', () => {
  assert.equal(AIR.uCloudAt.value.z, 0); assert.equal(AIR.uMist.value.x, 0);
  for (const key of ['clouds', 'mist']) { assert.ok(SETTINGS.some(s => s.key === key && s.or === true)); assert.ok(HELP[key]); }
});
