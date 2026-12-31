// The Track Builder around the drawing: which races an own track has, its card, the unsaved drawing, the map's arithmetic.
import test from 'node:test';
import assert from 'node:assert/strict';
import { live } from './load.js';
import { openDraft, saveDraft } from '../src/builder/draft.js';
import { asPlace, metresPerPixel, toLat, toLon, toX, toY } from '../src/builder/map.js';
import { choose, modesFor, withoutRun } from '../src/core/choose.js';
import { listedFor, trackAfter, withTrack, withType } from '../src/core/sides.js';
import { ownCards } from '../src/core/track-card.js';
import { createSim } from '../src/physics/sim.js';

const spec = id => structuredClone(live.tracks.tracks[id].spec);
const store = (start = {}) => { const all = { ...start }; return { all, getItem: k => all[k] ?? null, setItem(k, v) { all[k] = v; } }; };

test('own tracks take part in every choice', () => {
  const own = { a: spec('owncircuit'), b: spec('owndirt') };
  assert.deepEqual([modesFor('a', own), modesFor('b', own), modesFor('gone', own)], [['drift', 'ta', 'race'], ['ta', 'drift', 'race'], []]);
  assert.equal(trackAfter({ track: 'b', mode: 'race' }, own), 'offroad');
  assert.equal(trackAfter({ track: 'offroad', mode: 'race' }, own), 'b', 'dirt after dirt');
  assert.equal(trackAfter({ track: 'a', mode: 'race' }, own), 'depot');
  assert.equal(trackAfter({ track: 'a', mode: 'race' }, own, () => false), undefined);
  assert.equal(withTrack({ track: 'depot', mode: 'tandem' }, 'a', own).mode, 'drift', 'no lead car on own tracks');
  assert.deepEqual(withType({ track: 'b', mode: 'race' }, 'practice', [], own), { track: 'b', mode: 'ta', practice: true });
  const road = { ...own, s: { ...spec('owncircuit'), opts: { ...spec('owncircuit').opts, open: true } } };
  assert.deepEqual([listedFor('a', 'practice', 'on', road), listedFor('s', 'practice', 'on', road), listedFor('s', 'drift', 'on', road)], [true, false, true]);
  assert.equal(choose('', { track: 'a', custom: own }).track, 'a');
  assert.equal(choose('', { track: 'a', custom: { a: { raw: 5 } } }).track, 'motorland');
  assert.equal(choose('?track=b', { custom: own }).mode, 'ta');
  assert.equal(withoutRun('?car=x&fps&track=a'), '?fps=');
  assert.equal(withoutRun('?car=x'), '');
});

test('own tracks have cards, and a broken one is listed with its reason', () => {
  const sim = createSim({ save: { custom: { a: spec('owncircuit'), bad: { name: 'Half', raw: [[1, 1]], opts: {} } } } }), cards = ownCards(sim);
  assert.ok(cards.a.road.startsWith('M') && !cards.a.broken && cards.bad.broken);
  assert.equal(ownCards(sim).a, cards.a); // not drawn again
  sim.tracks.remove('bad');
  assert.deepEqual(Object.keys(ownCards(sim)), ['a']);
});

test('v4.8\u2019s draft is read until there is an own one, and never written', () => {
  const old = JSON.stringify({ spec: { name: 'Old' }, closed: false }), s = store({ frd_tb_draft: old });
  assert.equal(openDraft(s).spec.name, 'Old');
  saveDraft(s, null);
  assert.equal(openDraft(s), null);
  saveDraft(s, { spec: { name: 'New' } });
  assert.equal(openDraft(s).spec.name, 'New');
  assert.equal(s.all.frd_tb_draft, old);
  assert.equal(openDraft(store({ frd_tb_draft: '{broken' })), null);
  assert.equal(openDraft(undefined), null);
  saveDraft(undefined, null);
});

test('the map puts places where the usual web maps have them', () => {
  assert.deepEqual([toX(0, 3), toY(0, 3)], [1024, 1024]);
  for (const [lat, lon] of [[42.3, -83.2], [-33.8, 151.1], [71, 25]]) {
    assert.ok(Math.abs(toLat(toY(lat, 14.4), 14.4) - lat) < 1e-9 && Math.abs(toLon(toX(lon, 14.4), 14.4) - lon) < 1e-9);
  }
  assert.ok(Math.abs(metresPerPixel(0, 0) * 256 - 40075016.7) < 100);
  assert.deepEqual(asPlace(' 36.37, 140.93 '), [36.37, 140.93]);
  assert.equal(asPlace('Suzuka 8'), null);
});
