// Ackermann: how much further the inner front wheel turns than the outer one. "Ackermann" in docs/suspension.md has the sources.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { AT, each, FACTORY, gapOf, meanLock, shareFor, shareOf } from '../src/physics/ackermann.js';
import { createSim } from '../src/physics/sim.js';
import { readPose } from '../src/render/pose.js';
import { drawn, wheelsAt } from '../src/ui/ackermann-view.js';
import { data, seeded } from './load.js';

const RAD = 57.2958, S13 = 'nissan_silvia_s13_1992', near = (a, b, by, what) => assert.ok(Math.abs(a - b) <= by, `${what}: ${a}, not ${b}`);
const game = (car, { mode = 'drift', track = 'fair', tune = {} } = {}) => {
  const sim = createSim({ ...data, save: { opts: { csHelp: 0.85 } }, random: seeded(7), onEvent(t, d) { if (t === 'error') throw d.error; } });
  sim.start({ car, track, mode });
  for (const [k, v] of Object.entries(tune)) sim.tuning.set(k, v);
  return sim;
};
const slider = sim => sim.tuning.sliders().find(s => s.def.k === 'ack');
/** A slide with full gas and this much steering, held at its place: the mean of seconds 4 to 6. */
function slide(car, ack, steer = 0.4) {
  const sim = game(car, { tune: { ack } }), c = sim.state, at = [c.x, c.y], out = { angle: 0, slip: [0, 0], wheels: [0, 0], most: 0, all: [] };
  Object.assign(c, { cd: 0, vx: 205 * Math.cos(c.a), vy: 205 * Math.sin(c.a) });
  for (let i = 0, n = 240; i < 720; i++) {
    [c.x, c.y] = at;
    sim.step(1 / 120, i < 84 ? { throttle: i < 60 ? 0 : 1, brake: 0, steer: 1, hand: i < 60 } : { throttle: 1, brake: 0, steer });
    const angle = Math.abs(Math.atan2(-c.vx * Math.sin(c.a) + c.vy * Math.cos(c.a), c.vx * Math.cos(c.a) + c.vy * Math.sin(c.a))) * RAD;
    out.most = Math.max(out.most, ...c.fronts.map(v => Math.abs(v) * RAD)); out.worst = Math.max(out.worst || 0, angle);
    if (i >= 480) { out.angle += angle / n; for (const k of [0, 1]) out.slip[k] += c.w46.slip[k] / n, out.wheels[k] += c.fronts[k] * RAD / n; }
  }
  return Object.assign(out, { c });
}

test('the two angles follow the formula: cot(outer) = cot(inner) + track / wheelbase at 100%', () => {
  for (const mean of [-0.9, -0.3, 0.05, 0.4, 1]) {
    const [right, left] = each(mean, 1, 0.6), [inner, outer] = mean > 0 ? [right, left] : [-left, -right];
    near(1 / Math.tan(outer) - 1 / Math.tan(inner), 0.6, 1e-3, `true Ackermann at ${mean}`);
    for (const share of [-0.5, 0.25, 0.7]) {
      const [a, b] = each(mean, share, 0.6).map(v => Math.abs(v) * RAD).sort((x, y) => (share > 0 ? y - x : x - y));
      near(shareOf([a, b], 0.6), share, 2e-3, `share at ${mean}`); near((a + b) / 2, Math.abs(mean) * RAD, 1e-9, 'mean');
    }
    assert.deepEqual(each(mean, 0, 0.6), [mean, mean], '0% is parallel to the last digit');
  }
});

test('no wheel turns further than the lock: Ackermann costs steering angle, parallel has the most', () => {
  const lock = 65 / RAD;
  assert.equal(meanLock(lock, 0, 0.6), lock);
  for (const share of [-0.5, -0.2, 0.25, 0.5, 1]) near(Math.max(...each(meanLock(lock, share, 0.6), share, 0.6)) * RAD, 65, 0.05, `the wheel that turns further at ${share}`);
  for (const ack of [-10, 24]) assert.ok(slide('mustang', ack, 1).most < 65.1, `${ack}`);
});

test('the slider is in degrees between the front wheels at full lock, half a degree a step', () => {
  for (const apart of [0.46, 0.59, 0.7]) for (let gap = -10; gap <= 24; gap += 0.5) {
    const share = shareFor(gap, apart), [right, left] = each(meanLock(AT / RAD, share, apart), share, apart).map(v => v * RAD);
    near(right - left, gap, 0.02, `${gap} degrees`); near(Math.max(right, left), AT, 0.02, 'lock'); near(gapOf(share, apart), gap, 0.02, 'and back');
  }
  const sim = game(S13), { def } = slider(sim); sim.step(1 / 120, {});
  near(sim.lock * RAD, AT, 0.01, 'the lock of the kit'); assert.equal(def.step, 0.5); assert.equal(def.unit, '\u00b0'); near(sim.tuning.ackermann, 15.5, 0.1, 'as from the factory');
  sim.tuning.set('ack', 6.5); sim.step(1 / 120, {}); near(gapOf(sim.state.chassis.ackermann.share, sim.state.chassis.g.tw / sim.state.chassis.g.L), 6.5, 0.02, 'in the game');
});

test('the Silvia leaves the factory with Nissan\'s 41 and 33 degrees', () => {
  const sim = game(S13, { mode: 'ta' }); sim.step(1 / 120, {});
  const { share, kit } = sim.state.chassis.ackermann, g = sim.state.chassis.g;
  assert.ok(!kit); near(share, 0.72, 0.01, 'share');
  const [inner, outer] = each(37 / RAD, share, g.tw / g.L).map(v => v * RAD);
  near(inner, FACTORY[S13].lock[0], 0.1, 'inside'); near(outer, FACTORY[S13].lock[1], 0.1, 'outside');
});

test('only the angle kit has the slider, and it starts at the stock value (Adam, Jan 1); without the kit a car keeps its factory share', () => {
  for (const car of ['mustang', S13]) {
    const sim = game(car);
    const as = sim.tuning.ackermann; near(slider(sim).value, as, 0.25, 'start'); assert.ok(slider(sim).asSold);
    sim.step(1 / 120, {}); assert.ok(sim.state.chassis.ackermann.kit); near(sim.state.chassis.ackermann.share, shareFor(as, sim.state.chassis.g.tw / sim.state.chassis.g.L), 1e-6, 'share as it comes');
    sim.tuning.set('ack', 0); sim.step(1 / 120, {}); assert.deepEqual(sim.state.chassis.ackermann, { share: 0, kit: true });
    sim.tuning.set('ack', 5.5); sim.step(1 / 120, {}); near(sim.state.chassis.ackermann.share, 0.25, 0.02, 'share');
    sim.tuning.setAngle(false); sim.step(1 / 120, {});
    assert.equal(slider(sim), undefined); near(sim.state.chassis.ackermann.share, shareFor(sim.tuning.ackermann, sim.state.chassis.g.tw / sim.state.chassis.g.L), 1e-6, `${car} without the kit`); assert.ok(sim.state.chassis.ackermann.share > 0.4);
  }
  const race = game('mustang', { mode: 'ta' }); assert.equal(slider(race), undefined);
  race.tuning.setAngle(true); assert.ok(slider(race), 'the kit works in every game type');
});

test('in a slide each front tire slips at its own angle: with more Ackermann the leading wheel rolls and the other one drags', () => {
  for (const car of ['mustang', S13]) {
    const [less, even, more] = [-9, 0, 21.5].map(ack => slide(car, ack)), lead = s => (Math.abs(s.wheels[0]) > Math.abs(s.wheels[1]) ? 0 : 1), i = lead(more);
    assert.equal(lead(less), 1 - i);
    assert.ok(more.slip[i] < even.slip[i] && even.slip[i] < less.slip[i], `leading wheel of ${car}: ${[less, even, more].map(s => s.slip[i].toFixed(2))}`);
    assert.ok(more.slip[1 - i] > even.slip[1 - i] && even.slip[1 - i] > less.slip[1 - i], `the other one of ${car}: ${[less, even, more].map(s => s.slip[1 - i].toFixed(2))}`);
    assert.ok(more.angle < even.angle && even.angle - more.angle < 8, `${car} slides ${even.angle} and ${more.angle}`);
    for (const s of [less, even, more]) assert.ok(s.worst < 80, `${car} spins`);
  }
});

test('the other car of a tandem run keeps the stock Ackermann, whatever the player sets', () => {
  const sim = game('mustang', { tune: { ack: 16 } });
  sim.state.second = true; sim.state.chassis = null; sim.step(1 / 120, {});
  near(sim.state.chassis.ackermann.share, shareFor(sim.tuning.ackermann, sim.state.chassis.g.tw / sim.state.chassis.g.L), 1e-6, 'share');
});

test('each front wheel is drawn at its own angle', () => {
  const { c } = slide(S13, 21.5), pose = readPose(c);
  near(c.d46 + pose.ack0, c.fronts[0], 1e-9, 'right'); near(c.d46 + pose.ack1, c.fronts[1], 1e-9, 'left');
  assert.ok(Math.abs(pose.ack0) > 0.03 && Math.abs(pose.ack0 + pose.ack1) < 1e-9);
  assert.equal(readPose({ ...c, crawl: {} }).ack0, 0, 'low range steers by itself');
});

test('the drawing under the slider has both wheels at the angles that they are driven with', () => {
  for (const gap of [-10, 0, 6.5, 24]) {
    const { inside, outside } = wheelsAt(gap), sim = game(S13, { tune: { ack: gap } }); sim.step(1 / 120, {});
    const { share } = sim.state.chassis.ackermann, g = sim.state.chassis.g, [right, left] = each(meanLock(AT / RAD, share, g.tw / g.L), share, g.tw / g.L).map(v => v * RAD);
    near(inside, right, 0.03, `inside at ${gap}`); near(outside, left, 0.03, `outside at ${gap}`);
    assert.ok(!/NaN|undefined/.test(drawn(gap)) && drawn(gap).includes(`${Math.abs(gap).toFixed(1)}\u00b0`));
  }
  near(game(S13).tuning.trueAckermann, 21.6, 0.1, 'true Ackermann of the Silvia');
});
