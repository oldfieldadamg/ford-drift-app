// Saves from every older version, damaged saves, two tabs, and a browser without room: progress must come through.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { cleanSave } from '../src/core/clean-save.js';
import { choose } from '../src/core/choose.js';
import { openGhosts } from '../src/core/ghosts.js';
import { endRun } from '../src/core/results.js';
import { BACKUP_KEY, LIVE_KEY, SAVE_KEY, openSave } from '../src/core/save.js';
import { listSavedCars } from '../src/core/saved-cars.js';
import { createSim } from '../src/physics/sim.js';
import { data } from './load.js';

/** Written by v3.3 to v4.8 themselves: { version: save } after buying upgrades and driving a drift run, time attacks, a race and a drag run. */
const OLD = JSON.parse(fs.readFileSync(new URL('./live/old-saves.json', import.meta.url), 'utf8')), text = JSON.stringify;
/** room: characters that fit. */
function storage(items = {}, room = Infinity) {
  const all = Object.assign(Object.create({
    getItem(k) { return Object.hasOwn(this, k) ? this[k] : null; }, removeItem(k) { delete this[k]; },
    setItem(k, v) { if (Object.entries(this).reduce((n, [q, t]) => n + (q === k ? 0 : t.length), String(v).length) > room) throw new Error('QuotaExceededError'); this[k] = String(v); },
  }), items);
  return all;
}
function drive(save) {
  const wrong = [], sim = createSim({ ...data, save, onEvent: (type, d) => { if (type === 'error') wrong.push(d.error); } }), { car } = choose('', save);
  assert.match(sim.garage.paint, /^#/);
  sim.garage.figures();
  for (const s of sim.tuning.sliders()) assert.ok(Number.isFinite(s.value), s.def.k);
  sim.tuning.next();
  sim.tuning.suggestName();
  for (const mode of ['drift', 'ta', 'race']) {
    sim.start({ car, track: 'fair', mode });
    for (let i = 0; i < 10; i++) sim.step(1 / 60, { throttle: 1, steer: 0.2 });
    const { x, vx, t } = sim.state;
    assert.ok([x, vx, t].every(Number.isFinite), mode);
    const { rows } = endRun(sim.state, sim.track, sim.save, true);
    assert.ok(!rows.flat().some(v => /NaN|undefined/.test(v)), rows.join(' | '));
  }
  assert.deepEqual(wrong, []);
  return sim;
}

test('saves of all sixteen older versions open with their progress, and drive', () => {
  assert.equal(Object.keys(OLD).length, 16);
  for (const [version, old] of Object.entries(OLD)) {
    const { data: s } = openSave(storage({ [LIVE_KEY]: text(old) }));
    for (const k of ['credits', 'up', 'best', 'color', 'colorBy', 'raceWins', 'recentT', 'tune', 'tuneBy', 'lookBy', 'presets', 'gm']) assert.deepEqual(s[k], old[k], `${version} ${k}`);
    assert.deepEqual(s.before53, { laps: old.laps, bestT: old.bestT, ta: old.ta, lb: old.lb }, version);
    drive(s);
  }
});

test('a save from before v2.0 is brought along, as v4.8 does', () => {
  const s = openSave(storage({ ford_racing_drift_v1: text({ credits: 900, tune: { mustang: { grip: 8 } }, up: { mustang: { engine: 2 } }, colors: { mustang: '#1d8fe0' } }) })).data;
  assert.deepEqual([s.credits, s.tune, s.up, s.color], [900, { grip: 8 }, { engine: 2 }, '#1d8fe0']);
  assert.equal(openSave(storage({ ford_racing_drift_v1: '{"credits":900}', [LIVE_KEY]: '{"credits":5}' })).data.credits, 5);
});

test('one damaged value never stops the game, and costs nothing else', () => {
  const good = { ...OLD['4.8'], from48: 1, grip53: 1 }, bad = {
    color: [null, {}, 7], v40d: ['x', 5], 'opts.time': [null, 'x', {}, -5], 'opts.zoom': ['x', 1e300], 'tune.grip': ['x', {}], 'up.engine': ['x', {}], 'best.mustang|fair': ['x', {}],
    'presets.mustang': ['x', 5, {}, [null], [{}], ['x'], [{ n: 5 }]], 'gm.diff': ['x', 5, {}], 'gm.taLaps': [-1, 1e300, 'x'], 'laps.mustang|fair': [5, {}, { t: 'x' }, { t: 60, sp: 'x' }], 'wx.sky': [7], tuneBy: [[], 'x'], recentT: ['x', [null]], lb: [[], { 'ta|fair|3': [{ t: -1 }, null] }],
  };
  const REFUND = Object.values(OLD['4.8'].up).flatMap(n => Array.from({ length: n }, (_, l) => Math.round(15 * (l + 1) ** 1.8) * 10)).reduce((a, b) => a + b, 0); // what v4.8 charged for its upgrades
  for (const [path, values] of Object.entries(bad)) for (const v of values) {
    const s = structuredClone(good), keys = path.split('.'), last = keys.pop();
    keys.reduce((o, k) => o[k], s)[last] = v;
    const file = openSave(storage({ [SAVE_KEY]: text(s) })), sim = drive(file.data);
    assert.ok(sim.save.credits >= good.credits, path);
    if (path !== 'up.engine') assert.ok(sim.save.up === undefined && sim.save.credits >= good.credits + REFUND, path);
  }
});

test('nothing changes in a save that is not damaged, whatever else is in it', () => {
  for (const old of [...Object.values(OLD), { credits: 0, later: [null, { a: 1 }], opts: { unknown: {} } }]) assert.deepEqual(cleanSave(old), old);
});

test('a save that was cut off: the one from before this visit takes its place', () => {
  const s = storage({ [SAVE_KEY]: '{"credits":700,"from48":1,"grip53":1}', [LIVE_KEY]: '{"credits":5}' }), first = openSave(s);
  first.write({ ...first.data, credits: 800 });
  first.write({ ...first.data, credits: 900 });
  assert.equal(JSON.parse(s[BACKUP_KEY]).credits, 700);
  for (const cut of [s[SAVE_KEY].slice(0, 9), '', 'null', '[]']) assert.equal(openSave(storage({ ...s, [SAVE_KEY]: cut })).data.credits, 700, cut);
  s[SAVE_KEY] = '{"cre';
  const again = openSave(s);
  again.write(again.data);
  assert.deepEqual([JSON.parse(s[SAVE_KEY]).credits, JSON.parse(s[BACKUP_KEY]).credits], [700, 700], 'the damaged one is not backed up');
  assert.ok(again.reset({ from48: 1 }));
  assert.deepEqual([s[SAVE_KEY], s[BACKUP_KEY]], ['{"from48":1}', undefined], 'after a reset nothing comes back');
});

test('two tabs: what is won in one is not wiped out by the other', () => {
  const start = { credits: 1000, from48: 1, grip53: 1, raceWins: 1, best: { a: 10, b: 5 }, drag: { a: 11 }, up: {}, laps: { a: { t: 60, sp: [20] } }, lb: { x: [{ t: 60, d: 1, cid: 'm' }] }, custom: { t1: { name: 'one' }, t2: { name: 'two' } }, stats: { rolls: 1 }, opts: { vol: 1, zoom: 1 }, wx: { sky: 'clear', tod: 'day' }, presets: { m: [{ n: 'P', t: {} }] } };
  const s = storage({ [SAVE_KEY]: text(start) }), [one, two] = [openSave(s), openSave(s)], [a, b] = [structuredClone(one.data), structuredClone(two.data)];
  Object.assign(a, { credits: 1500, raceWins: 2, best: { a: 40, b: 5 }, drag: { a: 10 }, stats: { rolls: 3 } });
  a.laps.a = { t: 55, sp: [18] };
  a.lb.x.push({ t: 55, d: 2, cid: 'm' });
  a.custom.t3 = { name: 'three' };
  delete a.custom.t2;
  a.opts.vol = 0.5;
  a.presets.m.push({ n: 'A', t: {} });
  one.write(a);
  Object.assign(b, { credits: 800, raceWins: 2, up: { engine: 1 }, best: { a: 20, b: 9 }, stats: { rolls: 2 } });
  b.laps.a = { t: 58, sp: [19] };
  b.lb.x.push({ t: 58, d: 3, cid: 'm' });
  b.opts.zoom = 1.2;
  b.presets.m.push({ n: 'B', t: {} });
  two.write(b);
  const both = () => JSON.parse(s[SAVE_KEY]);
  let r = both();
  assert.deepEqual([r.credits, r.raceWins, r.best, r.drag, r.up, r.stats], [1300, 3, { a: 40, b: 9 }, { a: 10 }, { engine: 1 }, { rolls: 4 }]);
  assert.deepEqual([r.laps.a.t, r.lb.x.map(e => e.t), Object.keys(r.custom).sort(), r.opts, r.presets.m.map(p => p.n).sort()], [55, [55, 58, 60], ['t1', 't3'], { vol: 0.5, zoom: 1.2 }, ['A', 'B', 'P']]);
  two.write(b); // again, and again after more: nothing is counted twice
  b.credits = 900;
  two.write(b);
  a.credits = 1600;
  one.write(a);
  r = both();
  assert.deepEqual([r.credits, r.raceWins, r.up, r.best.b], [1500, 3, { engine: 1 }, 9]);
  one.reset({ from48: 1, credits: 500 });
  two.write(b);
  assert.deepEqual([both().credits, both().raceWins, both().best], [500, undefined, undefined], 'a reset in one tab is not undone by the other');
});

test('a full browser: old ghosts and the backup make room, and a failure is said', () => {
  const ghost = { t: 60, d: Array(200).fill(1) }, s = storage({ [SAVE_KEY]: '{"credits":1,"from48":1,"grip53":1}', 'frd_next_g|a|b': text(ghost), 'frd_next_g53|a|b': text(ghost), 'frd_g|v48': 'x' }, 1000);
  const ghosts = openGhosts(s), file = openSave(s, ghosts.clear), big = { credits: 2, more: 'x'.repeat(700) };
  assert.equal(s['frd_next_g|a|b'], undefined, 'ghosts that nothing reads any more go at once');
  assert.ok(ghosts.load('a|b'));
  assert.equal(file.write(big), true);
  assert.equal(JSON.parse(s[SAVE_KEY]).credits, 2);
  assert.deepEqual([ghosts.load('a|b'), s['frd_g|v48']], [null, 'x']);
  assert.equal(file.write({ credits: 3, more: 'x'.repeat(2000) }), false);
  assert.equal(JSON.parse(s[SAVE_KEY]).credits, 2, 'the last one that fitted stays');
  assert.equal(file.write({ credits: 4 }), true);
  assert.equal(openSave(undefined).write({ credits: 1 }), false);
});

test('a car storage that never answers does not hold up the start', { timeout: 20000 }, async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  t.mock.method(console, 'info', () => {});
  let done;
  const list = listSavedCars([], { open: () => ({}) }).then(r => { done = r; });
  for (let i = 0; i < 40 && !done; i++) { t.mock.timers.tick(1000); await new Promise(setImmediate); }
  await list;
  assert.deepEqual([done.cars, done.broken], [{}, []]);
});
