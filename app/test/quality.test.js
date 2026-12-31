// One choice of picture quality (core/quality.js), and saves of versions that still had a switch for every effect.
import assert from 'node:assert/strict';
import test from 'node:test';
import { firstDefaults } from '../src/core/device.js';
import { GONE, pictureOf, QUALITY, simpler, tryPicture } from '../src/core/quality.js';
import { HELP } from '../src/ui/settings-help.js';
import { SETTINGS, valueOf } from '../src/ui/settings-list.js';

test('Auto draws everything, on phones from fewer pixels; High draws every pixel, Low leaves the effects out', () => {
  const names = Object.keys(pictureOf({}, false)), effects = names.filter(k => !['rebuild', 'res', 'detail'].includes(k));
  assert.equal(effects.length, 11);
  for (const phone of [false, true]) {
    const [auto, high, low, odd] = [{}, { quality: 'high' }, { quality: 'low' }, { quality: 'x' }].map(o => pictureOf(o, phone));
    assert.ok(effects.every(k => auto[k] && high[k] && !low[k]) && low.detail);
    assert.deepEqual([auto.rebuild, high.rebuild, low.rebuild], [phone, false, true]);
    assert.ok(low.res < auto.res && auto.res < high.res);
    assert.deepEqual(odd, auto);
    assert.deepEqual([auto, high, low].map(p => Object.keys(p).join()), Array(3).fill(names.join()));
  }
  const s = SETTINGS.find(x => x.key === 'quality');
  assert.deepEqual([s.choices, valueOf({}, s), !!HELP.quality], [QUALITY, 'auto', true]);
});

test('what is measured without a part comes back as it was', () => {
  const back = tryPicture({ glow: false }), inside = tryPicture({ rebuild: false });
  assert.deepEqual([pictureOf({}, true).glow, pictureOf({}, true).rebuild], [false, false]);
  inside();
  assert.deepEqual([pictureOf({}, true).glow, pictureOf({}, true).rebuild], [false, true]);
  back();
  assert.equal(pictureOf({}, true).glow, true);
});

test('an older save: what was switched off for speed becomes Low, every pixel on a phone becomes High, and nothing old is left', () => {
  const quality = (opts, phone) => simpler(opts, phone).quality;
  assert.equal(quality({}, true), undefined);
  assert.equal(quality({ rebuild: true, glow: true, clouds: false }, true), undefined);
  assert.equal(quality({ rebuild: false }, true), 'high');
  assert.equal(quality({ rebuild: false }, false), undefined);
  assert.equal(quality({ glow: false, clouds: false, mist: false, puddles: false }, true), 'low');
  assert.equal(quality({ detail: false }, false), 'low');
  assert.equal(quality({ quality: 'high', detail: false }, false), 'high'); // chosen since
  const old = { ...Object.fromEntries(GONE.map(k => [k, false])), hudStyle: 'classic', minimap: 'north', musicSrc: 'file', camDr: 2, camGr: 1, camCr: 3, zoom: 1.2 };
  assert.deepEqual(simpler(old, true), { quality: 'low', minimap: true, musicSrc: 'radio', camCr: 3, zoom: 1.2 });
  assert.deepEqual([simpler({ minimap: 'off' }).minimap, simpler({ hudStyle: 'min' }).hudStyle], [false, 'min']);
  assert.ok(GONE.every(k => !SETTINGS.some(s => s.key === k)));
  assert.deepEqual([firstDefaults({}, true).rebuild, firstDefaults({ rebuild: false, v37: 1, vtc2: 1 }, true).quality], [undefined, 'high']);
});
