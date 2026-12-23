// What the simulated drivers of tools/drive-all.mjs found, one test each, and a few of their drives.
import assert from 'node:assert/strict';
import test from 'node:test';
import { createSim } from '../src/physics/sim.js';
import { runOne } from './crash-drivers.js';
import { data, seeded } from './load.js';

const DT = 1 / 120;
function started({ car = 'mustang', track, mode, gm = {}, opts = {} }) {
  const sim = createSim({ ...data, save: { opts: { time: 0, ...opts }, gm }, random: seeded(4), onEvent(type, d) { if (type === 'error') throw d.error; } });
  sim.choose({ car, track, mode });
  sim.start({ car, track, mode: mode === 'tandem' ? 'drift' : mode });
  sim.state.cd = 0;
  return sim;
}

test('opponents over the finish of a mountain stage get out of the way', () => {
  const sim = started({ track: 'haruna', mode: 'race', gm: { bots: 3 } }), c = sim.state, { pts, tan } = sim.track, near = pts.length - 40;
  c.bots.forEach((b, i) => Object.assign(b, { x: pts[near - i * 12][0], y: pts[near - i * 12][1], a: Math.atan2(tan[near][1], tan[near][0]), i: near - i * 12, vx: tan[near][0] * 300, vy: tan[near][1] * 300 }));
  for (let t = 0; t < 12; t += DT) sim.step(DT, {});
  assert.equal(sim.mode, 'play');
  for (const b of c.bots) {
    assert.ok(b.fin > 0 && b.gone, `${b.name} is still there`);
    assert.ok(b.vx === 0 && b.vy === 0);
  }
  // The last yards are free: a car that comes later is not held up.
  Object.assign(c, { x: pts[near][0], y: pts[near][1], a: Math.atan2(tan[near][1], tan[near][0]), vx: tan[near][0] * 200, vy: tan[near][1] * 200, prog: near, progOdo: c.odo });
  for (let t = 0; t < 4 && sim.mode === 'play'; t += DT) sim.step(DT, { throttle: 1 });
  assert.equal(sim.mode, 'over');
});

test('a hit from the side does not turn the lead car round at once', () => {
  const sim = started({ track: 'depot', mode: 'tandem' }), c = sim.state, b = c.v39.b;
  for (let t = 0; t < 3; t += DT) sim.step(DT, {});
  const side = [-Math.sin(b.a), Math.cos(b.a)];
  Object.assign(c, { x: b.x - side[0] * 26, y: b.y - side[1] * 26, a: b.a, vx: b.vx + side[0] * 150, vy: b.vy + side[1] * 150 });
  let most = 0, pushed = 0;
  for (let i = 0; i < 60; i++) { sim.step(DT, {}); most = Math.max(most, Math.abs(b.av)); pushed = Math.max(pushed, Math.abs(b.latV)); }
  assert.ok(pushed > 40, `it was hit: ${pushed}`);
  assert.ok(most < 12, `it turned at ${most.toFixed(0)} rad/s`);
});

test('RECOVER brings the car back from beside a pad', () => {
  for (const track of ['skid', 'motorlandsp']) {
    const sim = started({ track, mode: 'drift' }), c = sim.state, start = [c.x, c.y, c.a];
    for (let t = 0; t < 1.2; t += DT) sim.step(DT, {});
    Object.assign(c, { x: 100, y: 100, a: -2.3 });
    sim.step(DT, {});
    assert.equal(c.on, false);
    sim.reset();
    assert.deepEqual([c.x, c.y, c.a], start);
    for (let t = 0; t < 1.2; t += DT) sim.step(DT, { throttle: 1 });
    const here = [c.x, c.y];
    sim.reset(); // on the pad the car stays where it is
    assert.deepEqual([c.x, c.y], here);
  }
});

test('a pad has the same cones after another pad as in a new game', () => {
  const sim = started({ track: 'motorlandsp', mode: 'drift' }), cones = s => s.state.cones.map(k => [k.x0, k.y0]);
  sim.start({ car: 'mustang', track: 'skid', mode: 'drift' });
  assert.deepEqual(cones(sim), cones(started({ track: 'skid', mode: 'drift' })));
});

test('every guard rail and wall one can see is solid', () => {
  for (const track of ['haruna', 'irohadown', 'irohaup', 'ebisukita']) {
    const { colL } = started({ track, mode: 'ta' }).track, seen = data.colliders[track].b.filter(b => b[2] <= 600 && b[3] <= 600);
    assert.equal(colL.filter(o => o.t === 1).length, seen.length, track);
  }
});

// One of each kind of drive. All of them: node tools/drive-all.mjs
for (const [drive, car, track, mode] of [
  ['lap', 'ford_mustang_gtd_2025', 'laguna', 'ta'], ['race', 'mustang', 'irohadown', 'race'], ['slide', 'toyota_ae86_trueno', 'depot', 'drift'], ['tandem', 'mustang', 'ebisukita', 'tandem'],
  ['thumb', 'f150_raptor_r', 'offroad', 'race'], ['wild', 'ford_bronco_4dr_2022', 'dirttest', 'drift'], ['strip', 'mustang', 'drag', 'drag'], ['odd', 'ford_gt_2017', 'fair', 'ta'],
]) test(`${drive}: ${car} on ${track} without trouble`, () => {
  assert.deepEqual(runOne({ drive, car, track, mode }).problems, []);
});
