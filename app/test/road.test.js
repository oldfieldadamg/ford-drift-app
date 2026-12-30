// Road cars on asphalt outside Drift: wheels that spin and lock, and what ABS, traction control and stability control do about it. docs/driver-aids.md has the figures.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readouts } from '../src/ui/readouts.js';
import { squeal } from '../src/audio/revs.js';
import { V4PU } from '../src/physics/drivetrain.js';
import { aidLevels, hasAids, slipAt } from '../src/physics/aids.js';
import { cleanSave } from '../src/core/clean-save.js';
import { curve } from '../src/physics/road.js';
import { createSim } from '../src/physics/sim.js';
import { data, seeded } from './load.js';
import { darkness } from '../src/render/rubber.js';
import { createFlex } from '../src/render/flex.js';
import { readPose } from '../src/render/pose.js';

const DT = 1 / 120, MPH = 0.22, FT = V4PU / 0.3048, OLD = 'toyota_ae86_trueno', EVERY = ['mustang', ...Object.keys(data.cars)], ALL = EVERY.filter(c => aidLevels({ save: {} }, { id: c })?.esc) /* all three from the factory; the BMW has ABS only */, STRONG = ['mustang', 'ford_mustang_gtd_2025', 'ford_gt_2017'];

/** A car on an endless road. input: (seconds, state) => pedals and steering. see: called after each step; false ends the run. */
function drive(car, { mph = 0, seconds = 8, opts = {}, aids, sky = 'clear', slide = 0, turning = 0, mode = 'ta', as48 = false, driven, input, see }) {
  const sim = createSim({ ...data, as48, save: { opts: { time: 0, ...opts }, aidBy: aids && { [car]: aids }, driveBy: driven && { [car]: driven }, wx: { sky, tod: 'day' } }, random: seeded(5), onEvent(type, d) { if (type === 'error') throw d.error; } });
  sim.choose({ car, track: 'fair', mode });
  sim.start({ car, track: 'fair', mode });
  const c = sim.state, { x, y } = c, v = mph / MPH;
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
const launch = (car, aids) => { let time, spin = 0; drive(car, { aids, input: () => ({ throttle: 1 }), see(c, t) { const v = Math.hypot(c.vx, c.vy); spin = Math.max(spin, (Math.max(c.wr, c.wf) - v) * V4PU); if (v * MPH >= 60) { time = t; return false; } } }); return { time, spin }; };
const stop = (car, aids, sky) => { let feet, locked = 0, turned = 0; const c0 = drive(car, { mph: 60, aids, sky, input: () => ({ brake: 1 }), see(c, t, way) { const v = Math.hypot(c.vx, c.vy); if (v * MPH > 15 && Math.min(...c.w46.w) < v * V4PU * 0.2) locked += DT; if (v < 6) { feet = way * FT; return false; } } }); turned = Math.abs(c0.slip); return { feet, locked, turned }; };
const slideOf = c => Math.abs(Math.atan2(-c.vx * Math.sin(c.a) + c.vy * Math.cos(c.a), c.vx * Math.cos(c.a) + c.vy * Math.sin(c.a))) * 57.3;

test('a tyre grips best at a little slip and keeps most of it when it slides', () => {
  assert.equal(curve(0), 0);
  assert.equal(curve(1), 1);
  assert.ok(curve(0.5) > 0.7 && curve(2) > 0.9 && curve(2) < 1 && Math.abs(curve(50) - 0.8) < 1e-9);
});

test('traction control makes strong cars launch quicker, by holding their wheels back', () => {
  for (const car of STRONG) {
    const on = launch(car), off = launch(car, { tcs: 0 }), sport = launch(car, { tcs: 5 });
    assert.ok(off.time > on.time + 0.3 && off.time < on.time + 1, `${car}: ${on.time} s with, ${off.time} s without`);
    assert.ok(on.spin < 4 && off.spin > 8, `${car}: wheels ${on.spin} and ${off.spin} m/s faster than the road`);
    assert.ok(sport.spin > on.spin && sport.spin < off.spin && sport.time < on.time + 0.15, `${car}: at 5 ${sport.time} s`);
  }
});

test('ABS stops every car sooner than locked wheels, and lets none lock', () => {
  for (const car of ALL) {
    const on = stop(car), off = stop(car, { abs: 0 });
    assert.ok(on.feet < off.feet * 0.96 && on.feet > off.feet * 0.75, `${car}: ${on.feet} ft with, ${off.feet} ft without`);
    assert.ok(on.locked < 0.05 && off.locked > 0.3, `${car}: locked ${on.locked} s with, ${off.locked} s without`);
    assert.ok(on.turned < 2, `${car} stays straight: ${on.turned} degrees`);
  }
});

test('with ABS a car still steers on full brakes; with locked front wheels it goes straight on', () => {
  for (const car of ['mustang', 'ford_mustang_mach1_2021', 'f150_raptor_r']) {
    const [on, off] = [1, 0].map(abs => { let turn = 0; drive(car, { mph: 70, seconds: 1.5, aids: { abs }, input: t => ({ brake: 1, steer: t > 0.3 ? 1 : 0 }), see(c, t) { const v = Math.atan2(c.vy, c.vx); if (t < 0.31) turn = v; else if (t > 1.48) turn = Math.abs(Math.atan2(Math.sin(v - turn), Math.cos(v - turn))); } }); return turn * 57.3; });
    assert.ok(on > 12 && on > off * 1.6, `${car}: turned ${on} degrees with, ${off} without`);
  }
});

test('full gas out of a slow corner: the systems keep the car in line, without them a strong car spins, more so in rain', () => {
  for (const sky of ['clear', 'rain']) for (const car of STRONG) {
    const [on, off] = [{}, { aids: { tcs: 0, esc: 0 } }].map(how => { let far = 0; drive(car, { mph: 40, seconds: 3, sky, ...how, input: () => ({ steer: 0.8, throttle: 1 }), see(c) { far = Math.max(far, slideOf(c)); } }); return far; });
    assert.ok(on < 10 && off > 60, `${car}, ${sky}: ${on} degrees with, ${off} without`);
  }
});

test('stability control ends a slide sooner, to both sides, and costs speed, as brakes do', () => {
  for (const car of ['mustang', 'ford_mustang_mach1_2021', 'f150_raptor_r']) for (const side of [1, -1]) {
    const [on, off] = [5, 0].map(esc => { let time = 0, speed; drive(car, { mph: 80, seconds: 3, aids: { esc }, opts: { csHelp: 0 }, slide: -0.24 * side, turning: 0.5 * side, input: () => ({ throttle: 0.2 }), see(c, t) { if (slideOf(c) > 4) time = t; if (t < 1) speed = Math.hypot(c.vx, c.vy) * MPH; } }); return { time, speed }; });
    assert.ok(on.time < off.time * 0.8, `${car} to side ${side}: ${on.time} s with, ${off.time} s without`);
    assert.ok(on.speed < off.speed, `${car}: ${on.speed} mph with, ${off.speed} mph without`);
  }
});

test('no system pushes the car: without gas, brakes and steering it only gets slower', () => {
  let last = 1e9;
  drive('mustang', { mph: 80, seconds: 3, slide: 0.3, turning: -0.6, aids: { esc: 10 }, input: () => ({}), see(c) { const v = Math.hypot(c.vx, c.vy); assert.ok(v < last + 1e-6); last = v; } });
});

test('numbers stay sane with every pedal, on grass and from any slide', () => {
  const rnd = seeded(9);
  for (let k = 0; k < 40; k++) {
    let hold = {};
    const c = drive(EVERY[k % EVERY.length], { mph: rnd() * 180, seconds: 4, slide: (rnd() - 0.5) * 6, turning: (rnd() - 0.5) * 6, aids: { abs: k % 2, tcs: k % 11, esc: (k * 7) % 11 }, opts: { csHelp: rnd() }, input: t => { if (rnd() < 0.02 || !t) hold = { steer: rnd() * 2 - 1, throttle: rnd() > 0.5 ? rnd() : 0, brake: rnd() > 0.6 ? rnd() : 0, hand: rnd() > 0.85 }; return hold; }, see(s) { assert.ok(Number.isFinite(s.vx + s.vy + s.av + s.a + s.wr + s.wf) && Math.abs(s.av) < 15 && s.w46.w.every(w => Math.abs(w) < 250), JSON.stringify([s.vx, s.vy, s.av, s.w46.w])); } });
    assert.ok(Math.hypot(c.vx, c.vy) * MPH < 250);
  }
});

test('each step of traction control lets the wheels spin a little less, and of stability control the car slide less', () => {
  const spins = [], slides = [];
  for (const level of [1, 3, 5, 7, 10]) {
    let spin = 0, far = 0;
    drive('mustang', { aids: { tcs: level }, input: () => ({ throttle: 1 }), see(c) { const v = Math.hypot(c.vx, c.vy); if (v * MPH > 15) spin = Math.max(spin, Math.max(c.wr, c.wf) / v - 1); return v * MPH < 40; } });
    drive('mustang', { mph: 50, seconds: 3, aids: { tcs: 0, esc: level }, input: () => ({ steer: 0.8, throttle: 1 }), see(c) { far = Math.max(far, slideOf(c)); } });
    assert.ok(spin < slipAt(level) * 0.1 * 1.2, `${level}: ${spin} of ${slipAt(level) * 0.1}`);
    spins.push(spin); slides.push(far);
  }
  for (const list of [spins, slides]) assert.ok(list.every((v, i) => !i || v < list[i - 1]), list.join());
  assert.ok(spins[0] > 0.3 && spins.at(-1) < 0.12 && slides[0] > 40 && slides.at(-1) < 12, `${spins} ${slides}`);
});

/** Turning in from a straight line at a steady speed: how long until 90% of the sideways pull is there, how far it goes past it, and how long stability control works. */
function turnIn(car, mph, steer, { gas, aids, sky, driven } = {}) {
  const pull = []; let before, esc = 0, turned = 0, wheels = 0;
  const c = drive(car, { mph, seconds: 2.8, aids, driven, sky, input: (t, s) => ({ steer: t < 0.3 ? 0 : steer, throttle: gas ?? (Math.hypot(s.vx, s.vy) * MPH < mph ? 0.6 : 0) }), see(s, t) {
    const way = Math.atan2(s.vy, s.vx), by = before == null ? 0 : Math.atan2(Math.sin(way - before), Math.cos(way - before));
    before = way;
    if (t < 0.3) return;
    pull.push(by / DT * Math.hypot(s.vx, s.vy) * V4PU / 9.81); turned += by * 57.3; if (s.aids.esc > 0.3) esc += DT;
    if (t > 1.8) wheels += Math.abs(s.d46) * 57.3 * DT;
  } });
  const calm = pull.map((_, i) => { const w = pull.slice(Math.max(0, i - 3), i + 4); return w.reduce((a, b) => a + b) / w.length; }), end = calm.slice(-120).sort((a, b) => a - b)[60];
  return { end, late: calm.findIndex(g => g > end * 0.9) * DT, past: Math.max(...calm) / end, esc, turned, wheels, mph: Math.hypot(c.vx, c.vy) * MPH };
}

test('a car follows the thumb into a bend without delay and without swinging past it', () => {
  for (const car of EVERY) {
    const half = turnIn(car, 60, 0.4), all = turnIn(car, 60, 1);
    assert.ok(half.late < 0.46 && half.past < 1.1, `${car}, some steering: there after ${half.late} s, at most ${half.past} times`);
    assert.ok(all.late < 0.51, `${car}, all of it: there after ${all.late} s`);
  }
});

test('stability control leaves a driver alone who only turns, in every car, dry and in rain', () => {
  for (const car of ALL) for (const sky of ['clear', 'rain']) for (const [mph, gas] of [[60, 1], [80, 1], [90]]) {
    const on = turnIn(car, mph, 0.9, { gas, sky }), where = `${car} at ${mph} mph, ${sky}`;
    assert.ok(on.esc < 0.7, `${where}: works for ${on.esc} s`); // at most the 911 Turbo S at 60 mph: 0.60 s with parallel front wheels, 0.65 with the 50% it is estimated to have. Every other car and speed: the same with both
    if (sky === 'rain') continue;
    const off = turnIn(car, mph, 0.9, { gas, aids: { esc: 0 } });
    assert.ok(on.turned > off.turned * 0.97, `${where}: turns ${on.turned} degrees with it, ${off.turned} without`);
  }
});

test('the last tenth of the steering turns the wheels past the grip: they can be seen to push, the car turns almost as much, and stability control says so', () => {
  for (const car of EVERY) for (const mph of [60, 80]) {
    const gas = ALL.includes(car) ? 1 : undefined; // floored in a bend the GT40 spins, as 425 hp without any aid should
    const limit = turnIn(car, mph, 0.9, { gas }), all = turnIn(car, mph, 1, { gas }), off = turnIn(car, mph, 1, { gas, aids: { esc: 0 } }), where = `${car} at ${mph} mph`;
    assert.ok(all.wheels > limit.wheels + 4 && all.wheels < 20, `${where}: wheels at ${limit.wheels} and ${all.wheels} degrees`);
    assert.ok(all.turned > limit.turned * 0.95, `${where}: turns ${limit.turned} and ${all.turned} degrees`);
    assert.ok(all.mph > off.mph * 0.93 && all.turned > off.turned * 0.97, `${where}: ${all.mph} mph and ${all.turned} degrees with ESC, ${off.mph} and ${off.turned} without`);
    if (ALL.includes(car)) assert.ok(all.esc > 1, `${where}: the lamp is on for ${all.esc} s`);
  }
});

test('a phone turned like a wheel is followed sooner than a key, and no hand would have to be faster than real ones', () => {
  for (const car of EVERY) {
    const late = [false, true].map(hands => { let when; drive(car, { mph: 60, seconds: 1.5, input: t => ({ steer: Math.min(1, Math.max(0, (t - 0.3) / 0.2)), hands }), see(c, t) { if (c.w46.turn > 0.5) { when = t; return false; } } }); return when; });
    assert.ok(late[1] < late[0] - 0.015, `${car}: ${late}`);
    let last = [], most = 0;
    drive(car, { mph: 60, seconds: 1.5, input: t => ({ steer: Math.min(1, Math.max(0, (t - 0.3) / 0.2)), hands: true }), see(c) { last.push(c.d46 * 57.3); if (last.length > 6) most = Math.max(most, Math.abs(last.at(-1) - last.at(-7)) / (6 * DT)); } });
    assert.ok(most * 15.5 < 1819, `${car}: ${most * 15.5} degrees a second at a steering wheel of 15.5:1`); // the quickest hand measured by NHTSA
  }
});

test('and still helps a strong car whose front wheels are pulled wide by the gas', () => {
  const [on, off] = [6, 0].map(esc => turnIn('mustang', 60, 0.9, { gas: 1, driven: 'fwd', aids: { esc, tcs: 0 } }));
  assert.ok(on.esc > 0.3 && on.end > off.end * 1.03 && on.mph < off.mph - 1 && on.turned > off.turned, JSON.stringify({ on, off }));
});

test('an old car has no aids: no lamps, no controls, and whatever the save says changes nothing', () => {
  const run = aids => { const c = drive(OLD, { mph: 60, seconds: 3, aids, input: t => (t < 1 ? { brake: 1 } : { throttle: 1, steer: 0.4 }) }); return [c.vx, c.vy, c.a, c.aids.abs, c.aids.tcs, c.aids.esc]; };
  assert.deepEqual(run({ abs: 1, tcs: 10, esc: 10 }), run());
  assert.deepEqual(run().slice(3), [0, 0, 0]);
  const sim = createSim({ ...data, save: { car: OLD } });
  assert.deepEqual([sim.aids, sim.tuning.aids(), sim.params.stability], [null, null, 0]);
  sim.tuning.setAid('tcs', 5);
  assert.equal(sim.save.aidBy, undefined);
  assert.match(sim.tuning.next().facts.join(), /stability control off/); // in Drift
  const lock = Math.min(...EVERY.filter(c => !hasAids({ id: c })).map(c => stop(c).locked));
  assert.ok(lock > 0.3, `full brakes lock its wheels: ${lock} s`);
  let far = 0;
  drive(OLD, { mph: 50, seconds: 4, input: () => ({ steer: 0.6, throttle: 1 }), see(c) { far = Math.max(far, slideOf(c)); } });
  assert.ok(far < 10, `118 hp do not turn it round at 50 mph: ${far} degrees`);
});

test('the aids are kept for each car, in every drive mode, and go back to the usual ones', () => {
  const sim = createSim({ ...data, save: {} }), t = sim.tuning, now = () => t.aids().map(a => a.value).join();
  assert.equal(now(), '1,10,5');
  assert.ok(t.aids().every(a => a.idle && !a.changed), 'Drift does not use them');
  assert.ok(t.sliders().some(s => s.def.k === 'stability'));
  sim.choose({ track: 'fair', mode: 'ta' });
  assert.ok(t.aids().every(a => !a.idle) && !t.sliders().some(s => s.def.k === 'stability'), 'one stability control at a time');
  t.setAid('abs', 0); t.setAid('tcs', 4.4); t.setAid('esc', 99); t.setAid('nonsense', 3); t.setAid('tcs', NaN);
  assert.equal(now(), '0,4,10');
  assert.ok(t.aids().every(a => a.changed));
  for (const key of ['s:Drag', 's:Stock', 'mine']) { t.use(key); assert.equal(now(), '0,4,10', key); }
  assert.match(t.next().facts.join(), /ABS off, TC 4, ESC 10/);
  sim.choose({ car: 'ford_gt_2017' });
  assert.equal(now(), '1,10,8');
  sim.choose({ car: 'mustang' });
  assert.deepEqual(cleanSave({ aidBy: { mustang: { abs: 0, tcs: 'x' }, b: 3 } }).aidBy, { mustang: { abs: 0 } });
  t.setAid('abs', 1); t.setAid('tcs', 10); t.setAid('esc', 5);
  assert.deepEqual(sim.save.aidBy, {});
});

test('Drift and the recordings of v4.8 know nothing of it', () => {
  for (const how of [{ mode: 'drift' }, { as48: true }]) assert.equal(drive('mustang', { seconds: 1, ...how, input: () => ({ throttle: 1 }) }).aids ?? null, null);
});

test('the lamps and the tyres tell what happens', () => {
  const track = { pts: [], name: '' }, lamps = (c, on = { abs: 1, tcs: 10, esc: 5 }) => readouts(c, track, on).aids?.map(a => `${a.name} ${a.state}`.trim()).join();
  let loud = 0;
  const c = drive('mustang', { seconds: 0.5, input: () => ({ throttle: 1 }) });
  assert.equal(lamps(c), 'ABS,TC works,ESC');
  assert.equal(lamps(c, { abs: 0, tcs: 0, esc: 0 }), 'ABS off,TC off,ESC off');
  assert.equal(lamps(drive('mustang', { mode: 'drift', seconds: 0.5, input: () => ({}) })), undefined);
  drive('mustang', { mph: 60, seconds: 1, aids: { abs: 0 }, input: () => ({ brake: 1 }), see(s) { loud = Math.max(loud, squeal(s)); } });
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
  assert.ok(Math.max(...pull) - Math.min(...pull) > 0.018, `by ${Math.min(...pull)} to ${Math.max(...pull)}`);
  let still = 0;
  drive('mustang', { mph: 60, seconds: 4, input: () => ({}), see(c) { still = Math.max(still, ...c.feel.rub.map(darkness)); } });
  assert.equal(still, 0, 'a car that rolls leaves nothing');
});
