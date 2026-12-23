// What came with 5.1: drive modes led by the race type, the two steering locks, upgrades that come off.
import test from 'node:test';
import assert from 'node:assert/strict';
import { data } from './load.js';
import { createSim } from '../src/physics/sim.js';

const make = save => createSim({ ...data, save, onEvent: (type, d) => { if (type === 'error') throw d.error; } });
const names = sim => sim.tuning.driveModes().filter(m => !m.own).map(m => m.name).join();
const now = sim => sim.tuning.driveModes().find(m => m.on).name, first = sim => sim.tuning.driveModes().find(m => m.isDefault).name;
const F1 = 'redbull_rb22_2026', TRUCK = 'f150_raptor_r', degrees = sim => Math.round(sim.lock * 180 / Math.PI);

test('road cars have no Off-road mode, trucks and SUVs have all, the F1 car only Sport / Track', () => {
  const sim = make({});
  for (const car of Object.keys(data.cars)) {
    sim.choose({ car });
    assert.equal(names(sim), car === F1 ? 'Sport / Track' : [TRUCK, 'ford_bronco_4dr_2022'].includes(car) ? 'Drift,Off-road,Dirt,Sport / Track,Drag' : 'Drift,Dirt,Sport / Track,Drag', car);
  }
  assert.equal(sim.tuning.driveModes().at(-1).key, 'mine');
});

test('the race type picks the mode, and the start uses it', () => {
  for (const [car, track, mode, want] of [
    ['mustang', 'fair', 'drift', 'Drift'], ['mustang', 'depot', 'tandem', 'Drift'], ['mustang', 'fair', 'ta', 'Sport / Track'], ['mustang', 'suzuka', 'race', 'Sport / Track'], ['mustang', 'drag', 'drag', 'Drag'],
    ['mustang', 'offroad', 'ta', 'Dirt'], [TRUCK, 'offroad', 'race', 'Off-road'], [TRUCK, 'fair', 'drift', 'Drift'], [F1, 'suzuka', 'race', 'Sport / Track'], [F1, 'fair', 'drift', 'Sport / Track'], [F1, 'drag', 'drag', 'Sport / Track'],
  ]) {
    const sim = make({});
    sim.choose({ car, track, mode });
    assert.deepEqual([first(sim), now(sim), sim.tuning.next().name], [want, want, want], `${car} ${track} ${mode}`);
    sim.start({ car, track, mode: mode === 'tandem' ? 'drift' : mode });
    assert.equal(sim.save.tuneTag[car], `s:${want}`, `${car} ${track} ${mode}`);
  }
});

test('a pick counts for this car, track and race type only', () => {
  const sim = make({}), t = sim.tuning;
  sim.choose({ car: 'mustang', track: 'fair', mode: 'ta' });
  t.pickMode('s:Drag');
  assert.deepEqual([now(sim), first(sim), t.next().name], ['Drag', 'Sport / Track', 'Drag']);
  sim.start({ car: 'mustang', track: 'fair', mode: 'ta' });
  assert.equal(sim.save.tuneTag.mustang, 's:Drag');
  for (const change of [{ track: 'depot' }, { mode: 'race' }, { car: TRUCK }]) {
    const other = make(sim.save);
    assert.equal(now(other), 'Drag');
    other.choose(change);
    assert.equal(now(other), first(other), JSON.stringify(change));
  }
  const back = make(sim.save);
  back.choose({ mode: 'race' });
  back.choose({ mode: 'ta' });
  assert.equal(now(back), 'Sport / Track', 'the race type leads again after a change and back');
  t.pickMode('s:Off-road'); // not for a road car
  assert.equal(now(sim), 'Drag');
  t.set('grip', 6);
  t.save('Grippy');
  assert.equal(now(sim), 'Grippy');
  t.rename('u:Grippy', 'Sticky');
  assert.equal(now(sim), 'Sticky');
  t.remove('u:Sticky');
  assert.equal(now(sim), 'My sliders');
  t.setStart('ta', 's:Dirt');
  assert.deepEqual([now(sim), first(sim)], ['Dirt', 'Dirt']);
});

test('only Drift has the big steering lock', () => {
  const lock = (mode, key) => { const sim = make({}); sim.choose({ car: 'mustang', track: 'fair', mode }); if (key) sim.tuning.pickMode(key); sim.start({ car: 'mustang', track: 'fair', mode }); return degrees(sim); };
  assert.deepEqual([lock('drift'), lock('ta'), lock('race')], [65, 35, 35]);
  assert.deepEqual([lock('drift', 's:Sport / Track'), lock('ta', 's:Drift'), lock('drift', 'mine'), lock('ta', 'mine')], [35, 65, 65, 35]);
});

/** Seconds until the steering is at this share of full, after the stick goes over at this speed. */
function reach(mph, share, dt = 1 / 120) {
  const sim = make({ opts: { sss: false } });
  sim.start({ car: 'mustang', track: 'skid', mode: 'drift' });
  for (let i = 0; i < 600 && sim.state.cd > 0; i++) sim.step(1 / 120);
  const c = sim.state;
  let t = 0;
  while (c.steer < share && t < 2) { c.vx = Math.cos(c.a) * mph / 0.22; c.vy = Math.sin(c.a) * mph / 0.22; c.av = 0; sim.step(dt, { steer: 1 }); t += dt; }
  return t;
}
test('low speed: the steering follows a little later, the same at every frame rate, and fast it is as before', () => {
  const slow = reach(3, 0.9), fast = reach(60, 0.9);
  assert.ok(fast < 0.13, `${fast}`);
  assert.ok(slow > 0.2 && slow < 0.4, `${slow}`);
  assert.ok(Math.abs(reach(3, 0.9, 1 / 60) - reach(3, 0.9, 1 / 240)) < 0.02);
});

test('every upgrade comes off and goes back on without losing its levels', () => {
  const sim = make({ credits: 1e6 }), g = sim.garage, stock = { ...sim.params };
  for (const u of g.upgrades()) { assert.equal(u.on, false); g.buy(u.k); g.buy(u.k); }
  const full = { ...sim.params }, credits = g.credits;
  assert.ok(full.power > stock.power && full.grip > stock.grip && full.scoreMul > stock.scoreMul);
  for (const u of g.upgrades()) g.fit(u.k, false);
  assert.deepEqual({ ...sim.params }, stock);
  assert.ok(g.upgrades().every(u => u.level === 2 && !u.on));
  assert.deepEqual({ ...make(sim.save).params }, stock); // it stays off
  for (const u of g.upgrades()) g.fit(u.k, true);
  assert.deepEqual({ ...sim.params }, full);
  assert.equal(g.credits, credits);
  g.fit('engine', false);
  g.buy('engine'); // a new level is fitted
  assert.deepEqual(g.upgrades().find(u => u.k === 'engine').on, true);
  g.fit('nothing', false);
  assert.deepEqual(sim.save.upOff, {});
});

test('a save from 5.0: Rally kits are paid back once, and the race types lead again', () => {
  const old = { credits: 100, gmTuneV: 47, gmTune: { drift: 'mine', race: 's:Drift' }, tuneTag: { mustang: 's:Rally' }, rally: { mustang: 1, ford_gt_2017: 1 }, opts: { csHelp: 0.8 } }, sim = make(old);
  assert.deepEqual([sim.garage.credits, sim.save.rally, sim.save.tuneTag.mustang, sim.save.opts.csHelp, sim.save.gmTune.race], [10100, undefined, 's:Dirt', undefined, 's:Sport / Track']);
  sim.tuning.setStart('race', 's:Drag');
  const again = make(sim.save);
  assert.deepEqual([again.garage.credits, again.save.gmTune.race], [10100, 's:Drag']);
  assert.equal(make({ opts: { csHelp: 0.3 } }).save.opts.csHelp, 0.3);
});

test('what was picked in the old list "Start on" is let go once', () => {
  const sim = createSim({ save: { gmTuneV: 51, gmTune: { drift: 's:Stock', race: 'mine' } } });
  assert.deepEqual([sim.save.gmTune.drift, sim.save.gmTune.race, sim.save.gmTuneV], ['s:Drift', 's:Sport / Track', 53]);
});
