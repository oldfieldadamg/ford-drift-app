// The new game may read the live game's save but must never change it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { LIVE_KEY, SAVE_KEY, openSave } from '../src/core/save.js';
import { createSim } from '../src/physics/sim.js';
import { data, recordings } from './load.js';

function storage(items = {}) {
  const m = new Map(Object.entries(items)), writes = [];
  return { m, writes, getItem: k => m.get(k) ?? null, setItem(k, v) { writes.push(k); m.set(k, String(v)); } };
}
const live = JSON.stringify({ ...recordings['ae86-depot-drift'].save, credits: 1234, somethingNew: [1, 2] }, null, 1);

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
