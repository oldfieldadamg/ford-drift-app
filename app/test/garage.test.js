// The garage and the Tuning Bay against what v4.8's menu says and does (app/test/live/menu.json, written by tools/golden.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import { data, live } from './load.js';
import { createSim } from '../src/physics/sim.js';
import { MAX_LEVEL, upCost } from '../src/physics/garage.js';

const make = save => createSim({ ...data, save, onEvent: (type, d) => { if (type === 'error') throw d.error; } });
/** v4.8's words with the names of 5.1: Rally is Dirt now, and the park and dirt tracks have a choice each. */
const renamed = v => JSON.parse(JSON.stringify(v ?? null).replaceAll('s:Rally', 's:Dirt').replace('runs on Rally', 'runs on Dirt').replace('Off-road runs on', 'Off-road park runs on')) ?? undefined;
const numbers = b => Object.fromEntries(Object.entries(b).filter(([, v]) => ['number', 'string', 'boolean'].includes(typeof v)).map(([k, v]) => [k, typeof v === 'number' ? +v.toFixed(6) : v]));

const NEWER = ['mustang', 'f150_raptor_r'], REWORDED = [...NEWER, 'ford_gt_2017', 'toyota_ae86_trueno']; // braking tests found since v4.8; and cars whose sources are told more exactly
const noAids = (id, P) => (P && id === 'toyota_ae86_trueno' ? { ...P, stability: 0 } : P); // an old car has no stability control
test('a save from v4.8 gives the same numbers, tunes and words for every car', () => {
  for (const want of live.menu) {
    const sim = make(want.save), { garage, tuning } = sim;
    Object.assign(sim.save.gmTune, want.save.gmTune); // 5.1 starts every race type on its own mode once
    assert.deepEqual(numbers(sim.params), noAids(want.save.car, want.P), `${want.name}: physics numbers`);
    assert.equal(garage.cars().find(c => c.id === want.save.car).line, want.line, want.name);
    assert.deepEqual(garage.figures().slice(0, 3).map(f => f[0]), want.figures.slice(0, 3), want.name);
    if (want.save.car === 'redbull_rb22_2026' && want.save.track !== 'offroad' && /Drift|Drag/.test(want.next)) continue; // the F1 car only has Sport / Track now
    const n = tuning.next(), live = renamed(want.next).replace('this car', 'This car'), facts = n.facts.filter(f => !/ESC|no driver aids/.test(f)), said = ['Time attack', 'Race', 'Drag strip'].includes(n.race) ? live.replace(/ · stability control [\d.a-z]+/, '') : live; // on asphalt outside Drift the driver aids stand there now
    if (n.no) assert.ok(live.endsWith(n.no), `${want.name}: ${n.no}`);
    else assert.equal(`${n.race} runs on ${n.name}${n.edited ? ' (edited)' : ''}: ${facts.join(' · ')}`, said, want.name);
    if (want.perf) {
      const p = garage.performance();
      const newer = NEWER.includes(want.save.car), same = rows => rows.filter(([what]) => !newer || !/^(70|60)-0/.test(what));
      assert.deepEqual(same(p.rows), same(want.perf), want.name);
      if (!REWORDED.includes(want.save.car)) assert.ok(want.about.startsWith(p.about), `${want.name}: ${p.about}`);
    }
    if (want.save.car === 'redbull_rb22_2026' && want.save.track === 'offroad') continue; // it cannot go there, and v4.8 left its tune alone
    tuning.use(tuning.starts().find(s => s.id === (want.save.track === 'offroad' ? 'offroad' : want.save.gm.mode)).chosen);
    assert.deepEqual(numbers(sim.params), noAids(want.save.car, want.used), `${want.name}: on its drive mode`);
    assert.deepEqual(sim.save.tuneTag, renamed(want.tags), want.name);
    assert.deepEqual(sim.save.myTune, want.kept, want.name);
  }
});

test('buying takes the price once, and credits never go below zero', () => {
  const sim = make({ credits: 700 }), g = sim.garage, before = sim.params.power;
  assert.equal(upCost(0), 150);
  assert.ok(g.buy('engine'));
  assert.equal(g.credits, 550);
  assert.ok(sim.params.power > before);
  assert.ok(g.buy('engine')); // 520
  assert.equal(g.credits, 30);
  assert.equal(g.buy('engine'), false);
  assert.equal(g.buy('tires'), false);
  assert.equal(g.buy('nothing'), false);
  assert.deepEqual([g.credits, sim.save.up.engine, sim.save.up.tires], [30, 2, undefined]);
});

test('five levels at most, and only the F1 car stays off the dirt', () => {
  const sim = make({ credits: 1e6 }), g = sim.garage;
  for (let i = 0; i < MAX_LEVEL; i++) assert.ok(g.buy('kit'));
  const left = g.credits;
  assert.equal(g.buy('kit'), false);
  assert.equal(g.credits, left);
  assert.equal(g.allowed('offroad'), 'yes');
  sim.choose({ car: 'redbull_rb22_2026' });
  assert.deepEqual([g.allowed('offroad'), g.allowed('fair'), g.allowed('proving')], ['never', 'yes', 'never']);
  sim.choose({ car: 'f150_raptor_r' });
  assert.equal(g.allowed('offroad'), 'yes');
});

test('odd numbers in a save buy nothing and break nothing', () => {
  for (const credits of [-50, NaN, null, 'lots', undefined]) {
    const g = make({ credits, up: { engine: 99, tires: -3, turbo: 'x' }, fav: 3 }).garage;
    assert.ok(g.credits >= 0);
    assert.deepEqual(g.upgrades().slice(0, 2).map(u => u.level), [5, 0]);
    assert.equal(g.buy('engine'), false);
    g.toggleFavourite('c', 'mustang');
    assert.ok(g.isFavourite('c', 'mustang'));
  }
});

test('own tunes: save, rename, start a race type on one, delete', () => {
  const sim = make({}), t = sim.tuning, slider = k => t.sliders().find(s => s.def.k === k);
  assert.equal(slider('awdF'), undefined); // rear-wheel drive
  t.set('grip', 5);
  assert.ok(slider('grip').changed);
  assert.equal(t.suggestName(), 'Custom (Drift 1)');
  assert.equal(t.save('  Mine  '), undefined);
  assert.equal(t.reference, 'Mine');
  assert.equal(slider('grip').changed, false);
  t.setStart('race', 'u:Mine');
  assert.equal(t.rename('u:Mine', 'Better'), undefined);
  assert.equal(sim.save.gmTune.race, 'u:Better');
  t.use('s:Drift');
  assert.ok(slider('grip').value < 2);
  t.set('grip', 9);
  t.revert('grip');
  assert.equal(slider('grip').changed, false);
  t.use('u:Better');
  assert.equal(slider('grip').value, 5);
  assert.ok(t.save('') && t.save('BETTER') === undefined);
  t.save('Other');
  assert.match(t.rename('u:Other', 'better'), /already/);
  t.remove('u:Better');
  assert.equal(sim.save.gmTune.race, 's:Sport / Track');
  assert.deepEqual(t.presets().filter(p => p.own).map(p => p.name), ['Other']);
  for (let i = 0; i < 7; i++) assert.equal(t.save(`T${i}`), undefined);
  assert.match(t.save('one more'), /Up to 8/);
});

test('the player\'s sliders come back after a drive mode', () => {
  const t = make({ tune: { grip: 6 } }).tuning;
  t.use('s:Drag');
  assert.ok(!t.mine);
  t.use('mine');
  assert.equal(t.sliders().find(s => s.def.k === 'grip').value, 6);
});

test('a tune as text goes out and in again, and nonsense is refused', () => {
  const a = make({ tune: { grip: 6, ride: 20 } }), b = make({});
  assert.ok(b.tuning.fromText(a.tuning.toText()));
  assert.deepEqual(numbers(b.params), numbers(a.params));
  const before = JSON.stringify(b.save.tune);
  for (const text of ['', '{', '{}', 'null', '{"tune":5}', '{"tune":{"grip":"a"}}']) assert.equal(b.tuning.fromText(text), false, text);
  assert.equal(JSON.stringify(b.save.tune), before);
  assert.ok(b.tuning.fromText('{"tune":{"grip":9999}}'));
  assert.equal(b.save.tune.grip, 14);
});

test('the menu can leave a run and go back to it, tuned', () => {
  const sim = make({});
  sim.start({ car: 'mustang', track: 'fair', mode: 'ta' });
  for (let i = 0; i < 600; i++) sim.step(1 / 120, { throttle: 1 });
  const { x } = sim.state, g = sim.params.grip;
  sim.leave();
  sim.step(1 / 120, { throttle: 1 });
  assert.equal(sim.state.x, x);
  sim.tuning.set('grip', 9);
  sim.back();
  sim.step(1 / 120, { throttle: 1 });
  assert.notEqual(sim.state.x, x);
  assert.ok(sim.params.grip > g);
});

test('a parked car for the menu changes nothing in the save', () => {
  const sim = make({ tune: { grip: 6 }, track: 'haruna', gm: { mode: 'ta' } }), before = JSON.stringify(sim.save);
  sim.park({ car: 'mustang', track: 'skid' });
  assert.equal(JSON.stringify(sim.save), before);
  assert.equal(sim.track.pad, true);
  sim.back(); // there is no run to go back to
  assert.equal(sim.mode, 'menu');
});
