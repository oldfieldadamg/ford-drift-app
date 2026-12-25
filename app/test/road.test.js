// Road cars on asphalt outside Drift: wheels that spin and lock, and what ABS, traction control and stability control do about it. docs/driver-aids.md has the figures.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readouts } from '../src/ui/readouts.js';
import { squeal } from '../src/audio/revs.js';
import { V4PU } from '../src/physics/drivetrain.js';
import { curve } from '../src/physics/road.js';
import { createSim } from '../src/physics/sim.js';
import { data, seeded } from './load.js';
import { darkness } from '../src/render/rubber.js';
import { createFlex } from '../src/render/flex.js';
import { readPose } from '../src/render/pose.js';

const DT = 1 / 120, MPH = 0.22, FT = V4PU / 0.3048, ALL = ['mustang', ...Object.keys(data.cars)], STRONG = ['mustang', 'ford_mustang_gtd_2025', 'ford_gt_2017'];

/** A car on an endless road. input: (seconds, state) => pedals and steering. see: called after each step; false ends the run. */
function drive(car, { mph = 0, seconds = 8, opts = {}, stability, sky = 'clear', slide = 0, turning = 0, mode = 'ta', as48 = false, input, see }) {
  const sim = createSim({ ...data, as48, save: { opts: { time: 0, ...opts }, wx: { sky, tod: 'day' } }, random: seeded(5), onEvent(type, d) { if (type === 'error') throw d.error; } });
  sim.choose({ car, track: 'fair', mode });
  sim.start({ car, track: 'fair', mode });
  const c = sim.state, { x, y } = c, v = mph / MPH;
  if (stability != null) sim.params.stability = stability;
  Object.assign(c, { cd: 0, vx: v * Math.cos(c.a + slide), vy: v * Math.sin(c.a + slide), av: turning });
  let way = 0;
  for (let t = 0; t < seconds; t += DT) {
    Object.assign(c, { x, y });
    sim.step(DT, input(t, c));
    way += Math.hypot(c.vx, c.vy) * DT;
    if (see?.(c, t, way) === false) break;
  }
  return c;
}
const launch = (car, opts) => { let time, spin = 0; drive(car, { opts, input: () => ({ throttle: 1 }), see(c, t) { const v = Math.hypot(c.vx, c.vy); spin = Math.max(spin, (Math.max(c.wr, c.wf) - v) * V4PU); if (v * MPH >= 60) { time = t; return false; } } }); return { time, spin }; };
const stop = (car, opts, sky) => { let feet, locked = 0, turned = 0; const c0 = drive(car, { mph: 60, opts, sky, input: () => ({ brake: 1 }), see(c, t, way) { const v = Math.hypot(c.vx, c.vy); if (v * MPH > 15 && Math.min(...c.w46.w) < v * V4PU * 0.2) locked += DT; if (v < 6) { feet = way * FT; return false; } } }); turned = Math.abs(c0.slip); return { feet, locked, turned }; };
const slideOf = c => Math.abs(Math.atan2(-c.vx * Math.sin(c.a) + c.vy * Math.cos(c.a), c.vx * Math.cos(c.a) + c.vy * Math.sin(c.a))) * 57.3;

test('a tyre grips best at a little slip and keeps most of it when it slides', () => {
  assert.equal(curve(0), 0);
  assert.equal(curve(1), 1);
  assert.ok(curve(0.5) > 0.7 && curve(2) > 0.9 && curve(2) < 1 && Math.abs(curve(50) - 0.8) < 1e-9);
});

test('traction control makes strong cars launch quicker, by holding their wheels back', () => {
  for (const car of STRONG) {
    const on = launch(car), off = launch(car, { tcs: 'off' }), sport = launch(car, { tcs: 'sport' });
    assert.ok(off.time > on.time + 0.3 && off.time < on.time + 1, `${car}: ${on.time} s with, ${off.time} s without`);
    assert.ok(on.spin < 4 && off.spin > 8, `${car}: wheels ${on.spin} and ${off.spin} m/s faster than the road`);
    assert.ok(sport.spin > on.spin && sport.spin < off.spin && sport.time < on.time + 0.15, `${car}: Sport ${sport.time} s`);
  }
});

test('ABS stops every car sooner than locked wheels, and lets none lock', () => {
  for (const car of ALL) {
    const on = stop(car), off = stop(car, { abs: false });
    assert.ok(on.feet < off.feet * 0.96 && on.feet > off.feet * 0.75, `${car}: ${on.feet} ft with, ${off.feet} ft without`);
    assert.ok(on.locked < 0.05 && off.locked > 0.3, `${car}: locked ${on.locked} s with, ${off.locked} s without`);
    assert.ok(on.turned < 2, `${car} stays straight: ${on.turned} degrees`);
  }
});

test('with ABS a car still steers on full brakes; with locked front wheels it goes straight on', () => {
  for (const car of ['mustang', 'ford_mustang_mach1_2021', 'f150_raptor_r']) {
    const [on, off] = [true, false].map(abs => { let turn = 0; drive(car, { mph: 70, seconds: 1.5, opts: { abs }, input: t => ({ brake: 1, steer: t > 0.3 ? 1 : 0 }), see(c, t) { const v = Math.atan2(c.vy, c.vx); if (t < 0.31) turn = v; else if (t > 1.48) turn = Math.abs(Math.atan2(Math.sin(v - turn), Math.cos(v - turn))); } }); return turn * 57.3; });
    assert.ok(on > 12 && on > off * 1.6, `${car}: turned ${on} degrees with, ${off} without`);
  }
});

test('full gas out of a slow corner: the systems keep the car in line, without them a strong car spins, more so in rain', () => {
  for (const sky of ['clear', 'rain']) for (const car of STRONG) {
    const [on, off] = [{}, { opts: { tcs: 'off' }, stability: 0 }].map(how => { let far = 0; drive(car, { mph: 40, seconds: 3, sky, ...how, input: () => ({ steer: 0.8, throttle: 1 }), see(c) { far = Math.max(far, slideOf(c)); } }); return far; });
    assert.ok(on < 10 && off > 60, `${car}, ${sky}: ${on} degrees with, ${off} without`);
  }
});

test('stability control ends a slide sooner, to both sides, and costs speed, as brakes do', () => {
  for (const car of ['mustang', 'toyota_ae86_trueno', 'f150_raptor_r']) for (const side of [1, -1]) {
    const [on, off] = [1.5, 0].map(stability => { let time = 0, speed; drive(car, { mph: 80, seconds: 3, stability, opts: { csHelp: 0 }, slide: -0.24 * side, turning: 0.5 * side, input: () => ({ throttle: 0.2 }), see(c, t) { if (slideOf(c) > 4) time = t; if (t < 1) speed = Math.hypot(c.vx, c.vy) * MPH; } }); return { time, speed }; });
    assert.ok(on.time < off.time * 0.8, `${car} to side ${side}: ${on.time} s with, ${off.time} s without`);
    assert.ok(on.speed < off.speed, `${car}: ${on.speed} mph with, ${off.speed} mph without`);
  }
});

test('no system pushes the car: without gas, brakes and steering it only gets slower', () => {
  let last = 1e9;
  drive('mustang', { mph: 80, seconds: 3, slide: 0.3, turning: -0.6, stability: 5, input: () => ({}), see(c) { const v = Math.hypot(c.vx, c.vy); assert.ok(v < last + 1e-6); last = v; } });
});

test('numbers stay sane with every pedal, on grass and from any slide', () => {
  const rnd = seeded(9);
  for (let k = 0; k < 40; k++) {
    let hold = {};
    const c = drive(ALL[k % ALL.length], { mph: rnd() * 180, seconds: 4, slide: (rnd() - 0.5) * 6, turning: (rnd() - 0.5) * 6, stability: rnd() * 5, opts: { abs: rnd() > 0.5, tcs: ['on', 'sport', 'off'][k % 3], csHelp: rnd() }, input: t => { if (rnd() < 0.02 || !t) hold = { steer: rnd() * 2 - 1, throttle: rnd() > 0.5 ? rnd() : 0, brake: rnd() > 0.6 ? rnd() : 0, hand: rnd() > 0.85 }; return hold; }, see(s) { assert.ok(Number.isFinite(s.vx + s.vy + s.av + s.a + s.wr + s.wf) && Math.abs(s.av) < 15 && s.w46.w.every(w => Math.abs(w) < 250), JSON.stringify([s.vx, s.vy, s.av, s.w46.w])); } });
    assert.ok(Math.hypot(c.vx, c.vy) * MPH < 250);
  }
});

test('Drift and the recordings of v4.8 know nothing of it', () => {
  for (const how of [{ mode: 'drift' }, { as48: true }]) assert.equal(drive('mustang', { seconds: 1, ...how, input: () => ({ throttle: 1 }) }).aids ?? null, null);
});

test('the lamps and the tyres tell what happens', () => {
  const track = { pts: [], name: '' }, lamps = (c, on = { abs: true, tcs: 2, esc: 1 }) => readouts(c, track, on).aids?.map(a => `${a.name} ${a.state}`.trim()).join();
  let loud = 0;
  const c = drive('mustang', { seconds: 0.5, input: () => ({ throttle: 1 }) });
  assert.equal(lamps(c), 'ABS,TC works,ESC');
  assert.equal(lamps(c, { abs: false, tcs: 0, esc: 0 }), 'ABS off,TC off,ESC off');
  assert.equal(lamps(drive('mustang', { mode: 'drift', seconds: 0.5, input: () => ({}) })), undefined);
  drive('mustang', { mph: 60, seconds: 1, opts: { abs: false }, input: () => ({ brake: 1 }), see(s) { loud = Math.max(loud, squeal(s)); } });
  assert.ok(loud > 0.1, `locked wheels squeal: ${loud}`);
});

/** What the ABS of a car does on a full stop from 80 mph: let-gos per second of every wheel, and what the picture gets. */
const pulses = car => {
  const times = [0, 0, 0, 0], was = [], dark = [], pull = [], turns = [[], []], flex = createFlex(), sizes = Array(4).fill({ width: 0.28, side: 0.1, rim: 0.5 });
  let time = 0;
  drive(car, { mph: 80, input: () => ({ brake: 1 }), see(c, t) {
    if (Math.hypot(c.vx, c.vy) * MPH < 10) return false;
    c.w46.abs.forEach((a, i) => { const off = a === 'drop' || a === 'wait'; if (off && !was[i]) times[i]++; was[i] = off; });
    const pose = flex.settle({ state: c, params: { mass: 1900 }, track: {} }, readPose(c), sizes, DT);
    if (t > 0.4) { dark.push(darkness(c.feel.rub[0])); pull.push(pose.fore0); turns[0].push(c.wf / Math.hypot(c.vx, c.vy)); turns[1].push(c.wr / Math.hypot(c.vx, c.vy)); }
    time = t;
  } });
  return { rate: times.map(n => n / time), dark, pull, turns };
};
const swings = (list, by) => { let n = 0, way = 0, low = list[0], high = list[0]; for (const x of list) { high = Math.max(high, x); low = Math.min(low, x); if (way >= 0 && x < high - by) { way = -1; n++; low = x; } else if (way <= 0 && x > low + by) { way = 1; high = x; } } return n; };

test('ABS lets the brakes go as often as in the published test: 2 to 4 times a second in front, 4 to 6 behind', () => {
  for (const car of ALL) {
    const { rate: [front, , rear] } = pulses(car);
    assert.ok(front > 2 && front < 4.6, `${car}: ${front} in front`);
    assert.ok(rear > 3.5 && rear < 6.6, `${car}: ${rear} behind`);
  }
});

test('and it shows: in how the wheels turn, in the lines they leave and in how the tyres give', () => {
  const { dark, pull, turns } = pulses('mustang');
  assert.ok(swings(turns[0], 0.03) >= 5 && swings(turns[1], 0.02) >= 5, 'the wheels slow down and catch up');
  assert.ok(swings(dark, 0.05) >= 5 && Math.max(...dark) > 0.15 && Math.min(...dark) < 0.08, `lines from ${Math.min(...dark)} to ${Math.max(...dark)}`);
  assert.ok(Math.max(...pull) < 0, 'the road pulls the tread back');
  assert.ok(Math.max(...pull) - Math.min(...pull) > 0.03, `by ${Math.min(...pull)} to ${Math.max(...pull)}`);
  let still = 0;
  drive('mustang', { mph: 60, seconds: 4, input: () => ({}), see(c) { still = Math.max(still, ...c.feel.rub.map(darkness)); } });
  assert.equal(still, 0, 'a car that rolls leaves nothing');
});
