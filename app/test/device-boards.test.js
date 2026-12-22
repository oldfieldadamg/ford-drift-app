// The best times on this device: the same boards, order and places as v4.8's LEADERBOARD.
import test from 'node:test';
import assert from 'node:assert/strict';
import { clearBoard, deviceBoard, deviceBoards, keepResult, placeOf, usualBoard } from '../src/core/device-boards.js';

const car = { id: 'm', name: 'Mustang' }, loop = {}, road = { open: true };
const ta = (laps, times, track = 't') => ({ gm: 'ta', track, car, laps, lap: { n: times.length, laps: times, sbest: Math.min(...times) } });
const put = (state, track, save, done = true, more) => keepResult({ state, track, save, done, driver: 'Ann', drive: 'rwd', order: [], now: 1, ...more });

test('a time attack goes on the board of its laps, its best lap on the board of single laps', () => {
  const save = {}, r = put(ta(3, [61, 60, 62]), loop, save);
  assert.deepEqual([r.key, r.title, r.kept], ['ta|t|3', 'Time attack · 3 laps', true]);
  assert.deepEqual(save.lb, { 'lap|t|': [{ car: 'Mustang', cid: 'm', dr: 'rwd', t: 60, d: 1, n: 'Ann' }], 'ta|t|3': [{ car: 'Mustang', cid: 'm', dr: 'rwd', t: 183, best: 60, d: 1, n: 'Ann' }] });
  assert.equal(put(ta(3, [59]), loop, save, false).entry, undefined, 'given up: only the lap counts');
  assert.deepEqual([deviceBoard(save, 'lap|t|').map(e => e.t), deviceBoard(save, 'ta|t|3').length], [[59, 60], 1]);
  assert.equal(put(ta(0, [58]), loop, save, false).key, 'lap|t|', 'free laps');
  assert.equal(put({ ...ta(3, [1]), lap: undefined }, loop, {}, false).entry, undefined, 'no lap at all');
});

test('stages and races, with the place; other runs and test drives are left out', () => {
  const save = { gm: { diff: 'hard' } }, stage = { gm: 'ta', track: 's', car, laps: 1, t: 90 }, order = [{}, { me: true }, {}];
  assert.equal(put(stage, road, save).key, 'ta|s|stage');
  assert.equal(put(stage, road, save, false), undefined);
  const r = put({ gm: 'race', track: 't', car, laps: 5, fin: 300 }, loop, save, true, { order });
  assert.deepEqual([r.key, placeOf(r.entry)], ['race|t|5', 'P2/3 Hard']);
  assert.equal(put({ gm: 'race', track: 't', car, laps: 5, fin: null }, loop, save, false).entry, undefined);
  for (const gm of ['drift', 'drag']) assert.equal(put({ gm, track: 't', car, t: 9 }, road, save), undefined);
  assert.equal(put({ ...stage, test: true }, road, save), undefined);
});

test('ten places, the slowest falls off, and a board can be emptied; a broken save does no harm', () => {
  const save = { lb: { 'ta|s|stage': [null, { t: 'x' }, { t: 50, n: 'Old' }] } }, go = t => put({ gm: 'ta', track: 's', car, t }, road, save);
  for (let t = 60; t < 69; t++) assert.ok(go(t).kept);
  assert.equal(go(100).kept, false);
  assert.equal(go(40).kept, true);
  assert.deepEqual(deviceBoard(save, 'ta|s|stage').map(e => e.t), [40, 50, 60, 61, 62, 63, 64, 65, 66, 67]);
  clearBoard(save, 'ta|s|stage');
  assert.deepEqual([deviceBoard(save, 'ta|s|stage'), deviceBoard({}, 'constructor'), deviceBoard({ lb: 'x' }, 'length')], [[], [], []]);
});

test('the boards of a track, and the one that opens', () => {
  assert.deepEqual([Object.keys(deviceBoards('t', false)).length, Object.keys(deviceBoards('s', true))], [11, ['ta|s|stage', 'race|s|stage']]);
  assert.deepEqual([usualBoard('t', false, { mode: 'race', rLaps: 5 }), usualBoard('t', false, { mode: 'ta', taLaps: 0 }), usualBoard('t', false, { mode: 'drift', taLaps: 3 }), usualBoard('s', true, { mode: 'race' })], ['race|t|5', 'lap|t|', 'lap|t|', 'race|s|stage']);
});
