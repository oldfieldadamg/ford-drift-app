// The prepped Drag Strip and the burnout before a run: docs/drag-strip.md
import assert from 'node:assert/strict';
import test from 'node:test';
import { v4pOppStep } from '../src/modes/drag.js';
import { cooling, holdsAt, pullOf, STRIP, treads, warmth } from '../src/physics/burnout.js';
import { createSim } from '../src/physics/sim.js';
import { readouts } from '../src/ui/readouts.js';
import { data, seeded } from './load.js';

const GO = { throttle: 1, brake: 0, steer: 0 }, BOTH = { throttle: 1, brake: 1, steer: 0 }, REST = { throttle: 0, brake: 0, steer: 0 };
function start(car, gm = {}, sky = 'clear', seed = 5) {
  const sim = createSim({ ...data, save: { opts: {}, wx: { sky, tod: 'day' }, gm: { mode: 'drag', dOpp: 'same', ...gm } }, random: seeded(seed), onEvent(type, d) { if (type === 'error') throw d.error; } });
  sim.start({ car, track: 'drag', mode: 'drag' });
  return sim;
}
/** A whole run. to: °C at which the burnout ends, 0: none. */
function run(car, to, gm, sky) {
  const sim = start(car, gm, sky), c = sim.state, d = c.dg; let secs = 0;
  if (d.opp) d.opp.ease = 0; // its driver makes no mistake
  for (let k = 0; k < 120 * 70 && d.end == null; k++) {
    if (d.phase === 'box' && warmth(c) < to) secs += 1 / 120;
    sim.step(1 / 120, d.phase === 'box' ? (warmth(c) < to ? BOTH : to ? REST : GO) : d.phase === 'roll' ? REST : d.clk >= d.green ? GO : BOTH);
  }
  return { ...d, secs, sim };
}

test('a road tire holds most near 88 degrees, as measured, and less cold or too hot', () => {
  assert.equal(holdsAt(88), 1);
  assert.ok(Math.abs(holdsAt(60) - 0.854) < 0.005 && holdsAt(20) === STRIP.cold && holdsAt(130) < 0.8 && holdsAt(130) > 0.7 && holdsAt(400) === 0.5);
  for (let t = 21; t < 88; t++) assert.ok(holdsAt(t) >= holdsAt(t - 1));
  for (let t = 89; t < 300; t++) assert.ok(holdsAt(t) <= holdsAt(t - 1) + 1e-9);
  assert.ok(cooling(0, 0) === 0.1 && cooling(40, 40) === 1 && cooling(0, 20) > cooling(0, 5));
});

test('the Shelby GT500 as on real strips: 10.6 s with warm tires, 11.3 s with cool ones as on plain asphalt', () => {
  const warm = run('ford_shelby_gt500_2020', 95), cool = run('ford_shelby_gt500_2020', 0);
  assert.ok(Math.abs(warm.et - 10.61) < 0.12, `${warm.et.toFixed(2)} s after a burnout`); // 10.61 to 10.66 s, stock
  assert.ok(Math.abs(cool.et - 11.35) < 0.15, `${cool.et.toFixed(2)} s without one`);
  assert.ok(warm.secs > 1.5 && warm.secs < 6, `${warm.secs.toFixed(1)} s of burnout`);
});

test('every kind of drive warms its tires, gains from it, and meets a twin that is as quick', () => {
  for (const car of ['mustang', 'porsche_911_turbo_s_2021', 'f150_raptor_r', 'ford_mustang_gtd_2025', 'chevrolet_corvette_c8']) {
    const warm = run(car, 95), cool = run(car, 0);
    assert.ok(warm.secs < 9 && warm.warm > 80, `${car}: ${warm.secs.toFixed(1)} s, ${warm.warm.toFixed(0)} degrees at the start`);
    assert.ok(cool.et - warm.et > 0.08 && cool.et - warm.et < 0.9, `${car}: ${cool.et.toFixed(2)} s, ${warm.et.toFixed(2)} s warm`);
    assert.ok(Math.abs(warm.opp.et - warm.et) < 0.12, `${car}: ${warm.et.toFixed(2)} s, its twin ${warm.opp.et.toFixed(2)} s`);
  }
});

test('the other driver has good runs and weaker ones, up to a tenth slower, with every kind of car', () => {
  const alone = (car, seed, best) => { const c = start(car, {}, 'clear', seed).state, d = c.dg, o = d.opp; if (best) o.ease = 0; Object.assign(d, { phase: 'stage', clk: d.green }); while (o.fin == null) { d.clk += 1 / 120; v4pOppStep(c, 1 / 120); } return o.et; };
  for (const [car, seeds] of [['ford_shelby_gt500_2020', 40], ['toyota_ae86_trueno', 8], ['f150_raptor_r', 8], ['porsche_911_turbo_s_2021', 8]]) {
    const best = alone(car, 1, true), late = Array.from({ length: seeds }, (_, k) => alone(car, k + 1) / best - 1);
    assert.ok(late.every(l => l > -0.001 && l < 0.103), `${car}: ${late.map(l => (l * 100).toFixed(1))}% slower`);
    if (seeds === 40) assert.ok(late.filter(l => l < 0.02).length >= 8 && late.filter(l => l > 0.05).length >= 8 && Math.max(...late) > 0.08, `${late.map(l => (l * 100).toFixed(1))}`);
  }
});

test('tires that are far too hot cost time, and rain leaves no prepped lane', () => {
  const car = 'ford_shelby_gt500_2020', good = run(car, 95).et;
  assert.ok(run(car, 140).et > good + 0.2);
  assert.ok(run(car, 95, {}, 'rain').et > good + 0.4);
});

test('the car waits in the water box, creeps while its back wheels spin, then rolls to the line; the lights wait for it', () => {
  const sim = start('mustang'), c = sim.state, d = c.dg, x0 = c.x;
  for (let k = 0; k < 240; k++) sim.step(1 / 120, REST);
  assert.ok(d.phase === 'box' && c.x === x0 && d.clk === 0 && d.x0 - c.x > 70);
  for (let k = 0; k < 240; k++) sim.step(1 / 120, BOTH);
  assert.ok(c.w46.w[2] > 8 && Math.abs(c.w46.w[0]) < 0.5, 'only the back wheels turn');
  assert.ok(c.x - x0 > 5 && c.x < d.x0 - 40 && c.parts.length > 20 && c.feel.rub[2] > 0.5 && c.feel.rub[0] < 0.1);
  assert.ok(treads(c)[2] > 75 && treads(c)[0] < 62);
  let last = c.x, secs = 0;
  while (d.phase !== 'stage' && secs < 9) { sim.step(1 / 120, REST); assert.ok(c.x >= last - 1e-9 && c.x - last < 0.6); last = c.x; secs += 1 / 120; }
  assert.ok(secs < 5 && c.x === d.x0 && d.clk < 0.1);
  for (let k = 0; k < 120 * 6; k++) sim.step(1 / 120, BOTH);
  assert.ok(d.left == null && d.clk >= d.green && c.x === d.x0, 'the brake holds it at the line');
});

test('gas alone skips the burnout, a short tap of it does not, and manual gears stay as they are', () => {
  const sim = start('mustang', { dGear: 'manual' }), c = sim.state, d = c.dg;
  for (let k = 0; k < 20; k++) sim.step(1 / 120, GO);
  sim.step(1 / 120, REST); assert.equal(d.phase, 'box');
  sim.step(1 / 120, BOTH); sim.shift(1); for (let k = 0; k < 100; k++) sim.step(1 / 120, BOTH);
  assert.equal(c.v4pS.g, 1, 'a burnout in second gear');
  const other = start('mustang'); for (let k = 0; k < 40; k++) other.step(1 / 120, GO);
  assert.equal(other.state.dg.phase, 'roll');
  for (let k = 0; k < 120 * 5; k++) other.step(1 / 120, GO);
  assert.ok(other.state.dg.red, 'who stays on the gas leaves too early, as before');
});

test('the readout says how warm the tires are, in the units of the player, and which pedals to hold', () => {
  const sim = start('mustang'), c = sim.state, say = more => readouts(c, sim.track, null, more);
  sim.step(1 / 120, REST);
  assert.deepEqual([say({ opts: {} }).tyres, say({ opts: { units: 'us' } }).tyres.text], [{ text: 'TIRES 60\u00b0C', heat: 'cold' }, 'TIRES 140\u00b0F']);
  assert.match(say().tree.hint, /hold brake and gas/i);
  assert.ok(Object.values(say().tree.lights).flat().every(on => !on));
  while (warmth(c) < 85) sim.step(1 / 120, BOTH);
  assert.equal(say().tyres.heat, 'good'); assert.match(say().tree.hint, /let go/);
});

test('the weight moves back with the pull: with rear-wheel drive more grip gives more than its share', () => {
  const g = { L: 2.7, b: 2.7 * 0.55, h: 0.5 }, a = pullOf(1, [1, 1], g, 0, 0), b = pullOf(1.27, [1, 1], g, 0, 0);
  assert.ok(Math.abs(a - 0.45 / (1 - 0.5 / 2.7)) < 0.001 * 3 && b / a > 1.3, `${a.toFixed(3)} g and ${b.toFixed(3)} g`); // p = go x back / (1 - go x h / L)
  assert.ok(Math.abs(pullOf(1, [1, 1], g, 0.4, 0.2) - 1) < 0.01);
});
