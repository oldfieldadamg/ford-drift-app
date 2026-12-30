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
  for (let i = 0; i < 60; i++) { const [vx, vy] = [b.vx, b.vy]; sim.step(DT, {}); most = Math.max(most, Math.abs(b.av)); pushed = Math.max(pushed, Math.abs((b.vx - vx) * side[0] + (b.vy - vy) * side[1])); }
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

test('brushing a rail costs speed, but does not hold the car', () => {
  for (const mode of ['ta', 'drift']) for (const [mph, angle] of [[100, 4], [100, 12], [45, 12], [0, 12]]) {
    const sim = started({ track: 'fair', mode }), c = sim.state, T = sim.track, rail = { t: 1, x: c.x, z: c.y + 30, hx: 1e5, hz: 1.5, c: 1, s: 0 };
    Object.assign(T, { colL: [rail], colG: { get: () => [rail] }, width: 1e5, ww: 1e9, wh: 1e9 }); // nothing but one long rail
    Object.assign(c, { a: angle / 57.3, vx: mph / 0.22 * Math.cos(angle / 57.3), vy: mph / 0.22 * Math.sin(angle / 57.3) });
    let least = Infinity;
    for (let t = 0; t < 4; t += DT) { sim.step(DT, { throttle: 1 }); if (t > 0.5) least = Math.min(least, c.sp * 0.22); assert.ok(c.y < rail.z, 'through the rail'); }
    assert.ok(least > Math.min(mph, 10) * 0.7, `${mode}, ${mph} mph at ${angle} degrees: down to ${least.toFixed(0)} mph`);
    assert.ok(c.sp * 0.22 > 20, `${mode}, ${mph} mph at ${angle} degrees: ${(c.sp * 0.22).toFixed(0)} mph after four seconds of full gas`);
  }
});

test('every guard rail and wall one can see is solid', () => {
  for (const track of ['haruna', 'irohadown', 'irohaup', 'ebisukita']) {
    const { colL } = started({ track, mode: 'ta' }).track, seen = data.colliders[track].b.filter(b => b[2] <= 600 && b[3] <= 600);
    assert.equal(colL.filter(o => o.t === 1 && o.loose?.kind !== 'stake').length, seen.length, track);
  }
});

test('opponents tuned so weak that they crawl are not put back all the time', () => {
  // Seven of them on a short track: each jump forward used to be longer than what they drove.
  const { problems } = runOne({ drive: 'odd', car: 'ford_mustang_mach1_2021', track: 'owncircuit', mode: 'race' });
  assert.deepEqual(problems.filter(p => p.kind.startsWith('opponent')), []);
});

test('a car that falls from a great height does not sink into the ground', () => {
  for (const car of ['redbull_rb22_2026', 'f150_raptor_r', 'mustang']) {
    const sim = started({ car, track: 'irohadown', mode: 'ta' }), c = sim.state;
    for (let t = 0; t < 1; t += DT) sim.step(DT, { steer: 0, throttle: 0, brake: 1 });
    c.z += 300; c.wheels.body.z += 300; c.air = true;
    for (const w of c.wheels) w.z += 300;
    let low = 0;
    for (let t = 0; t < 6; t += DT) { sim.step(DT, { steer: 0, throttle: 0, brake: 1 }); low = Math.min(low, ...c.wheels.map(w => w.gap), c.wheels.body.z - c.gh); }
    assert.ok(low > -6, `${car}: ${low.toFixed(1)}`);
    assert.ok(!c.air && Math.abs(c.wheels[0].gap) < 1, `${car} stands again`);
  }
});

// One of each kind of drive. All of them: node tools/drive-all.mjs
for (const [drive, car, track, mode] of [
  ['lap', 'ford_mustang_gtd_2025', 'laguna', 'ta'], ['race', 'mustang', 'irohadown', 'race'], ['slide', 'toyota_ae86_trueno', 'depot', 'drift'], ['tandem', 'mustang', 'ebisukita', 'tandem'],
  ['thumb', 'f150_raptor_r', 'offroad', 'race'], ['wild', 'ford_bronco_4dr_2022', 'dirttest', 'drift'], ['strip', 'mustang', 'drag', 'drag'], ['odd', 'ford_gt_2017', 'fair', 'ta'],
]) test(`${drive}: ${car} on ${track} without trouble`, () => {
  assert.deepEqual(runOne({ drive, car, track, mode }).problems, []);
});

test('a car on its roof between a wall and the end of the map does not get faster', () => {
  const { problems } = runOne({ drive: 'odd', car: 'ford_mustang_mach1_2021', track: 'roadatlanta', mode: 'drift' });
  assert.deepEqual(problems.map(p => `${p.kind}: ${p.text}`), []);
});

test('the firmest shocks do not shake a wheel to pieces after a jump', () => {
  const { problems } = runOne({ drive: 'odd', car: 'ford_gt_2017', track: 'owndirt', mode: 'drift' });
  assert.deepEqual(problems.map(p => `${p.kind}: ${p.text}`), []);
});
