// The new game may read the live game's save but must never change it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { LIVE_KEY, SAVE_KEY, openSave } from '../src/core/save.js';
import { FRESH } from '../src/core/new-grip.js';
import { createSim } from '../src/physics/sim.js';
import { data, newSave48 } from './load.js';

function storage(items = {}) {
  const m = new Map(Object.entries(items)), writes = [];
  return { m, writes, getItem: k => m.get(k) ?? null, setItem(k, v) { writes.push(k); m.set(k, String(v)); } };
}
const live = JSON.stringify({ ...newSave48, credits: 1234, somethingNew: [1, 2] }, null, 1);

function play(store) {
  const file = openSave(store);
  const sim = createSim({ ...data, save: file.data, onEvent: type => { if (type === 'save') file.write(sim.save); } });
  sim.start({ car: 'mustang', track: 'skid', mode: 'drift' });
  for (let i = 0; i < 600; i++) sim.step(1 / 120, { throttle: 1 });
  file.write(sim.save);
  return file;
}

test('start, drive and save leave the live save byte for byte as it was', () => {
  const s = storage({ [LIVE_KEY]: live });
  play(s);
  assert.equal(s.m.get(LIVE_KEY), live);
  assert.deepEqual([...new Set(s.writes)], [SAVE_KEY]);
  const next = JSON.parse(s.m.get(SAVE_KEY));
  assert.equal(next.credits, 1234);
  assert.deepEqual(next.somethingNew, [1, 2]);
});

test('the new game goes on from its own save', () => {
  const s = storage({ [LIVE_KEY]: live, [SAVE_KEY]: '{"credits":7,"from48":1}' });
  assert.equal(openSave(s).data.credits, 7);
});

test('no save, a broken save and blocked storage all start a game', () => {
  assert.equal(openSave(storage()).data, undefined);
  assert.equal(openSave(storage({ [LIVE_KEY]: '{oops', [SAVE_KEY]: 'null' })).data, undefined);
  assert.equal(openSave(storage({ [LIVE_KEY]: live, [SAVE_KEY]: '{oops' })).data.credits, 1234);
  const blocked = { getItem() { throw new Error('denied'); }, setItem() { throw new Error('denied'); } };
  for (const s of [storage(), storage({ [LIVE_KEY]: '[]' }), blocked, undefined]) play(s);
});

test('6.2 starts the times on dirt again, once, also on own dirt tracks, and leaves the others', () => {
  const custom = { mine: { opts: { surf: 'dirt' } }, road: { opts: {} } }, from = { from48: 1, grip53: 1, road72: 1, zones72: 1, custom };
  const s = storage({ [SAVE_KEY]: JSON.stringify({ ...from, laps: { 'a|spa': { t: 50 }, 'a|dirttest': { t: 40 }, 'a|mine': { t: 30 } }, bestT: { 'a|offroad': 80 }, ta: { 'a|road|3': 160 }, lb: { 'lap|offroad|': [{ t: 80 }], 'lap|spa|': [{ t: 50 }] } }) });
  const { data, write } = openSave(s);
  assert.deepEqual([data.laps, data.bestT, data.ta, data.lb], [{ 'a|spa': { t: 50 } }, undefined, { 'a|road|3': 160 }, { 'lap|spa|': [{ t: 50 }] }]);
  assert.deepEqual(data.before62, { laps: { 'a|dirttest': { t: 40 }, 'a|mine': { t: 30 } }, bestT: { 'a|offroad': 80 }, lb: { 'lap|offroad|': [{ t: 80 }] } });
  write({ ...data, bestT: { 'a|offroad': 95 } });
  assert.equal(openSave(s).data.bestT['a|offroad'], 95);
});

test('5.3 starts lap and stage times again, once, and keeps the old ones aside', () => {
  const times = { laps: { 'a|b': { t: 50 } }, bestT: { 'a|c': 80 }, ta: { 'a|b|3': 160 }, lb: { 'lap|b|': [{ t: 50 }] } }, kept = { credits: 7, best: { 'a|irwindale': 900 }, drag: { 'a|1320': 10.8 }, raceWins: 2 };
  const s = storage({ [SAVE_KEY]: JSON.stringify({ ...times, ...kept, from48: 1 }) }), file = openSave(s), { data } = file;
  assert.deepEqual(data, { ...kept, from48: 1, ...FRESH, before53: times });
  file.write({ ...data, laps: { 'a|b': { t: 70 } } });
  const again = openSave(s).data;
  assert.deepEqual([again.laps, again.before53], [{ 'a|b': { t: 70 } }, times]);
  assert.equal(openSave(storage({ [LIVE_KEY]: JSON.stringify({ laps: { x: { t: 9 } } }) })).data.laps, undefined, 'times from v4.8 too');
});

test('7.2 starts the times on asphalt again, once, and leaves those on dirt', () => {
  const s = storage({ [SAVE_KEY]: JSON.stringify({ from48: 1, grip53: 1, dirt62: 1, zones72: 1, best: { 'a|depot': 900 }, laps: { 'a|spa': { t: 50 }, 'a|dirttest': { t: 40 } }, bestT: { 'a|offroad': 80, 'a|haruna': 90 }, lb: { 'race|spa|3': [{ t: 50 }] } }) }), { data, write } = openSave(s);
  assert.deepEqual([data.laps, data.bestT, data.lb, data.best], [{ 'a|dirttest': { t: 40 } }, { 'a|offroad': 80 }, undefined, { 'a|depot': 900 }]);
  assert.deepEqual(data.before72, { laps: { 'a|spa': { t: 50 } }, bestT: { 'a|haruna': 90 }, lb: { 'race|spa|3': [{ t: 50 }] } });
  write({ ...data, laps: { 'a|spa': { t: 70 } } });
  assert.deepEqual(openSave(s).data.laps, { 'a|spa': { t: 70 } });
});

test('7.2 starts the best drift scores again, once, where the judged zones are gone', () => {
  const stay = { 'a|irwindale': 30000, 'a|burnyard': 900, 'a|skid': 800, 'a|grangepadrev': 700 }, gone = { 'a|motorland': 25000, 'a|roadatlanta': 9000, 'a|usair': 8000, 'a|mine': 5000 };
  const s = storage({ [SAVE_KEY]: JSON.stringify({ from48: 1, grip53: 1, dirt62: 1, road72: 1, laps: { 'a|motorland': { t: 50 } }, best: { ...stay, ...gone } }) }), { data, write } = openSave(s);
  assert.deepEqual([data.best, data.beforeZones, data.laps], [stay, { best: gone }, { 'a|motorland': { t: 50 } }]);
  write({ ...data, best: { ...stay, 'a|motorland': 4000 } });
  assert.equal(openSave(s).data.best['a|motorland'], 4000);
});

test('the lap times of the first visit are still there at the second', () => {
  const s = storage(), file = openSave(s), laps = { 'mustang|motorland': { t: 50 } };
  assert.equal(file.data, undefined);
  file.write({ ...FRESH, laps });
  assert.deepEqual([openSave(s).data.laps, openSave(s).data.before53], [laps, undefined]);
});
