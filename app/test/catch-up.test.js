// Progress made in v4.8 after the first visit to the preview comes along, once, and nothing gets worse.
import test from 'node:test';
import assert from 'node:assert/strict';
import { catchUp } from '../src/core/catch-up.js';
import { LIVE_KEY, SAVE_KEY, openSave } from '../src/core/save.js';
import { siteFolder } from '../src/core/site.js';

const own = { credits: 900, up: { eng: 2 }, best: { a: 50, b: 9 }, bestT: { s: 80 }, laps: { a: { t: 60, sp: [1] } }, custom: { t1: { name: 'here' } }, opts: { vol: 0.2 }, track: 'spa', lb: { x: [{ t: 5, d: 1, cid: 'm' }] }, presets: { m: [{ n: 'P', t: 1 }] }, driver: 'Me', nameOk: 'yes' };
const old = { credits: 400, up: { eng: 1, tyr: 3 }, best: { a: 70, c: 4 }, bestT: { s: 90, r: 30 }, laps: { a: { t: 55, sp: [2] }, b: { t: 9 } }, custom: { t1: { name: 'there' }, t2: { name: 'new' } }, opts: { vol: 1 }, track: 'fair', lb: { x: [{ t: 5, d: 1, cid: 'm' }, { t: 4, d: 2, cid: 'm' }] }, presets: { m: [{ n: 'P', t: 2 }, { n: 'Q' }] }, driver: 'Other', raceWins: 2 };

test('the better of both wins, own choices stay, and neither save is changed', () => {
  const before = JSON.stringify([own, old]), r = catchUp(own, old);
  assert.equal(JSON.stringify([own, old]), before);
  assert.deepEqual([r.credits, r.up, r.best, r.bestT, r.raceWins], [900, { eng: 2, tyr: 3 }, { a: 70, b: 9, c: 4 }, { s: 80, r: 30 }, 2]);
  assert.deepEqual([r.laps.a.t, r.laps.b.t, r.custom.t1.name, r.custom.t2.name], [55, 9, 'here', 'new']);
  assert.deepEqual([r.opts.vol, r.track, r.driver, r.nameOk], [0.2, 'spa', 'Me', 'yes']);
  assert.deepEqual([r.lb.x.map(e => e.t), r.presets.m.map(p => [p.n, p.t])], [[4, 5], [['P', 1], ['Q', undefined]]]);
  assert.deepEqual(catchUp(r, old), r, 'twice is the same as once');
  assert.equal(catchUp({ ...own, ownGhosts: 1 }, old).laps.a.t, 60, 'cleared lap records stay cleared');
});

test('broken values do no harm', () => {
  assert.doesNotThrow(() => catchUp({ up: 3, lb: { x: null }, laps: [] }, { credits: 'x', up: null, lb: { x: 'y' }, best: [1], laps: { a: null }, presets: { m: null }, custom: 7 }));
  assert.equal(catchUp({ credits: 5 }, { credits: 'x' }).credits, 5);
});

test('it happens once: later progress in v4.8 and a reset stay apart', () => {
  const m = new Map([[LIVE_KEY, JSON.stringify(old)], [SAVE_KEY, JSON.stringify(own)]]), storage = { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) };
  const file = openSave(storage);
  assert.equal(file.data.beforeZones.best.a, 70, 'best drift scores stand aside since 7.2');
  file.write(file.data);
  m.set(LIVE_KEY, JSON.stringify({ ...old, credits: 99999 }));
  assert.equal(openSave(storage).data.credits, 900);
  m.delete(SAVE_KEY);
  assert.deepEqual([openSave(storage).data.credits, openSave(storage).data.from48], [99999, 1], 'a first visit copies everything');
});

test('the website folder, from the main page and from next/', () => {
  for (const p of ['/ford-drift-app/', '/ford-drift-app/index.html', '/ford-drift-app/next/', '/ford-drift-app/next/index.html', '/ford-drift-app/test/', '/ford-drift-app/test-forest/']) assert.equal(siteFolder(p), '/ford-drift-app/');
});
