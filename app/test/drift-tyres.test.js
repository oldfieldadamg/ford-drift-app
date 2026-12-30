// Version 5.1's drift tyres and the squat of the body, on a road that never ends.
import test from 'node:test';
import assert from 'node:assert/strict';
import { heldInTest } from '../src/physics/grip.js';
import { createSim } from '../src/physics/sim.js';
import { data, seeded } from './load.js';

const DT = 1 / 120, MPH = 0.22, DEG = 180 / Math.PI;
const REAR = ['mustang', ...Object.values(data.cars).filter(p => (p.drive || 'rwd') === 'rwd' && p.uid !== 'redbull_rb22_2026').map(p => p.uid)];
const slip = c => Math.abs(Math.atan2(c.vy * Math.cos(c.a) - c.vx * Math.sin(c.a), c.vx * Math.cos(c.a) + c.vy * Math.sin(c.a))) * DEG;

/** Drives for some seconds. input: time => pedals and steering. see: called after every step. */
function drive({ car = 'mustang', mode = 'drift', track = 'skid', mph = 0, seconds, as48 = false, help, input, see = () => {} }) {
  const sim = createSim({ ...data, anyCar: true, as48, save: { padLayout: 'open', opts: { time: 0, ...(help != null && { csHelp: help }) } }, random: seeded(7), onEvent(type, d) { if (type === 'error') throw d.error; } });
  sim.start({ car, track, mode });
  const c = sim.state;
  Object.assign(c, { cd: 0, vx: mph / MPH * Math.cos(c.a), vy: mph / MPH * Math.sin(c.a) });
  const { x, y } = track === 'skid' ? { x: 2800, y: 1500 } : c;
  for (let k = 0; k < seconds / DT; k++) {
    Object.assign(c, { x, y }); // the road never ends
    sim.step(DT, input(k * DT, c));
    see(c, k * DT, sim);
  }
  return c;
}

const flick = then => t => (t < 1.5 ? { throttle: 1, steer: 1, hand: t < 0.2 } : then);

for (const car of REAR) {
  test(`${car}: let go of the steering in a slide and it drives out, on the gas and sooner off it`, () => {
    const letGo = throttle => {
      let sideways = 0, late = 0, out;
      const c = drive({ car, mph: 40, seconds: 5, input: flick({ throttle }), see(s, t) { if (t < 1.5) sideways = Math.max(sideways, slip(s)); else { if (out == null && slip(s) < 10) out = t - 1.5; if (t > 3) late = Math.max(late, slip(s)); } } });
      return { sideways, out, late, mph: c.sp * MPH };
    };
    const floored = letGo(1), eased = letGo(0.3);
    assert.ok(floored.sideways > 35, `only ${floored.sideways} degrees sideways`);
    assert.ok(eased.out < 1.8, `straight after ${eased.out} s with a little gas`); // 1 s with the 1.8 g of 6.9: with half the grip, half the force to turn it back
    assert.ok(floored.late < 45 && floored.mph > 45, `floored: still ${floored.late} degrees sideways, ${floored.mph} mph`); // 700 hp hold the slide for as long as the foot is down, but it must not grow, and the car must gain speed
  });
}

for (const car of REAR) {
  test(`${car}: off the line, floored, a little steering turns the car a little, and full steering still throws it round`, () => {
    const pull = steer => { // degrees turned after two seconds, and how far the front wheels went
      let from, wheels = 0;
      const c = drive({ car, seconds: 2, input: () => ({ throttle: 1, steer }), see(s) { from ??= s.a; wheels = Math.max(wheels, Math.abs(s.d46) * DEG); } });
      return { turned: (c.a - from) * DEG, wheels };
    };
    const [little, more, full] = [0.05, 0.2, 1].map(pull); // 0.05 is about one degree of tilt on a phone
    assert.ok(little.wheels < 5 && more.wheels < 16, `wheels at ${little.wheels} and ${more.wheels} degrees`); // the counter-steer help once made 18 and 49 of them
    assert.ok(little.turned > 5 && little.turned < 22, `5% turned it ${little.turned} degrees`);
    assert.ok(more.turned > 1.5 * little.turned && full.turned > more.turned, `turned ${little.turned}, ${more.turned} and ${full.turned} degrees`);
    assert.ok(full.wheels > 60 && full.turned > 45, `full steering: wheels ${full.wheels}, turned ${full.turned}`);
  });
}

for (const car of REAR) {
  test(`${car}: the counter-steer help does not make a gentle turn at 20 to 30 mph much sharper`, () => {
    const turned = (mph, help) => { // degrees in a second and a half of 10% steering at a steady speed
      let from;
      const c = drive({ car, mph, help, seconds: 2, input: (t, s) => ({ throttle: Math.max(0, Math.min(1, 0.15 + (mph - s.sp * MPH) * 0.15)), steer: t < 0.5 ? 0 : 0.1 }), see(s) { from ??= s.a; } });
      return (c.a - from) * DEG;
    };
    for (const mph of [20, 30]) {
      const by = turned(mph, 0.9) / turned(mph, 0);
      assert.ok(by > 0.9 && by < 1.8, `at ${mph} mph it turned ${by} times as far as without help`); // once 2 times at 20 mph, and more at 30
    }
  });
}

test('v4.8 smoked on the spot there', () => {
  const c = drive({ mph: 40, seconds: 5, as48: true, input: flick({ throttle: 1 }) });
  assert.ok(slip(c) > 40 && c.sp * MPH < 40);
});

test('the rear wheels never turn much faster than the gear allows', () => {
  for (const car of REAR) drive({ car, mph: 45, seconds: 4, input: flick({ throttle: 1, steer: 0.7 }), see(c, t) {
    const top = c.v4pM.vr[c.v4pS.g] * (c.v4pE.vk || 1) / 0.44704, wheels = c.wr * MPH;
    if (t > 1 && !c.v4pS.sh) assert.ok(wheels < top * 1.1 + 6 || wheels < c.sp * MPH + 6, `${car}: wheels ${wheels} mph, gear up to ${top}`);
  } });
});

test('the body squats on the gas and dives on the brakes, in every mode', () => {
  for (const [mode, track] of [['drift', 'skid'], ['ta', 'suzuka']]) for (const car of ['mustang', 'f150_raptor_r']) {
    let up = 0, down = 0;
    const c = drive({ car, mode, track, seconds: 12, input: (t, s) => (t < 4 ? { throttle: 1 } : s.braked || s.sp * MPH < 5 ? (s.braked = true, {}) : { brake: 1 }), see(s) { up = Math.max(up, s.pitch * DEG); down = Math.min(down, s.pitch * DEG); } });
    assert.ok(up > 0.5 && up < 4, `${car} ${mode}: nose up ${up} degrees`);
    assert.ok(down < -1 && down > -4.5, `${car} ${mode}: nose down ${down} degrees`);
    assert.ok(Math.abs(c.pitch) * DEG < 0.3, `${car} ${mode}: level again when parked, ${c.pitch * DEG}`);
  }
});

test('stability control makes a slide smaller, to both sides, in Drift and on dirt', () => {
  const most = (stability, side, o) => { let far = 0; drive({ mph: 40, seconds: 4, ...o, input: t => (t < 1.2 ? { throttle: 1, steer: side } : { throttle: 0.4 }), see(c, t, sim) { sim.params.stability = stability; far = Math.max(far, slip(c)); } }); return far; };
  for (const o of [{}, { car: 'ford_mustang_gtd_2025' }, { mode: 'ta', track: 'dirttest' }]) for (const side of [1, -1]) {
    const [off, some, full] = [0, 1.2, 5].map(s => most(s, side, o));
    assert.ok(some < off && full < some && full < 60, `${JSON.stringify(o)} to side ${side}: ${[off, some, full].map(v => v.toFixed(0)).join(', ')} degrees`);
  }
});

const G = 9.81, UNIT = 0.0983; // m
/** A slide held on the gas: the driver steers for 35 degrees. Its sideways pull in g and its angle, on average over the last two seconds. */
function held(car) {
  let g = 0, angle = 0, n = 0, before, spin = 0;
  drive({ car, mph: 45, seconds: 6, input: (t, c) => {
    const now = slip(c), sign = Math.sign(c.vx * Math.sin(c.a) - c.vy * Math.cos(c.a)) || 1;
    return t < 0.7 ? { throttle: 1, steer: 1, hand: t < 0.35 } : { throttle: now < 32 ? 1 : now > 42 ? 0.2 : 0.7, steer: Math.max(-1, Math.min(1, sign * ((35 - now) / 25 + 0.25))) };
  }, see(c, t) {
    const way = Math.atan2(c.vy, c.vx), by = before == null ? 0 : Math.atan2(Math.sin(way - before), Math.cos(way - before));
    before = way;
    if (t > 4) { n++; g += Math.abs(by) / DT * Math.hypot(c.vx, c.vy) * UNIT / G; angle += slip(c); }
  } });
  return { g: g / n, angle: angle / n };
}

test('in a slide a car holds what its own tyres hold on the skidpad, not a number that is the same for all', () => {
  for (const car of REAR) {
    const { g, angle } = held(car), tested = heldInTest({ id: car, base: {} });
    assert.ok(angle > 20 && angle < 50, `${car}: ${angle} degrees`);
    assert.ok(g > tested * 0.78 && g < tested * 1.08, `${car}: ${g} g in a slide, ${tested} on the skidpad`); // it held 1.7 to 1.9 g up to 6.9, whatever the car
  }
});

test('the BEAMS coupe breaks loose in 2nd, and in 3rd only with a clutch kick, the handbrake or a bend', () => { // Adam, Dec 29: "200hp on the beams car is quick but not fast, and shouldn't break the tires loose instantly in 3rd"
  const car = 'toyota_ae86_trueno_coupe_beams', most = {};
  drive({ car, seconds: 12, input: () => ({ throttle: 1 }), see(c) { const g = c.v4pS.g + 1; if (!c.v4pS.sh) most[g] = Math.max(most[g] || 0, (c.wr - c.sp) * MPH / Math.max(5, c.sp * MPH)); } });
  let third = 0, steps = 0;
  drive({ car, mph: 60, seconds: 3, input: t => ({ throttle: 1, steer: t > 0.5 ? 0.2 : 0 }), see(c, t) { if (c.v4pS.g === 2 && t < 1.5 && ++steps) third = Math.max(third, (c.wr - c.sp) * MPH); } });
  assert.ok(most[1] > 0.3 || most[2] > 0.3, JSON.stringify(most));
  assert.ok(steps > 60, 'in 3rd');
  assert.ok(third < 8, `wheels ${third} mph faster than the road in 3rd`); // 22 with the drift help of 6.9
});

test('in Drift cars stop in the distance of their road test', () => {
  for (const car of ['mustang', ...Object.keys(data.cars)]) {
    let feet = 0, stood = false;
    const c = drive({ car, mph: 66, seconds: 6, input: () => ({ brake: 1 }), see(s) { const v = s.sp * MPH; stood ||= v < 1; if (v < 60 && !stood) feet += v * 1.46667 * DT; } });
    const { mub } = c.v4pM, tested = (60 * 1.46667) ** 2 / 2 / 32.17 / mub; // without what the air helps
    assert.ok(feet > tested * 0.8 && feet < tested * 1.12, `${car}: ${feet} ft, about ${tested} when tested`);
  }
});

test('on the gravel beside the road every car gets away, light ones too', () => {
  for (const car of ['mustang', 'toyota_ae86_trueno_coupe_beams']) {
    const sim = createSim({ ...data, save: { padLayout: 'open', opts: { time: 0 } }, random: seeded(7) });
    sim.start({ car, track: 'depot', mode: 'drift' });
    const c = sim.state, off = sim.track.width * 1.2, x = c.x - Math.sin(c.a) * off, y = c.y + Math.cos(c.a) * off;
    Object.assign(c, { cd: 0, vx: 0, vy: 0 });
    for (let t = 0; t < 8; t += DT) { Object.assign(c, { x, y }); sim.step(DT, { throttle: 1 }); }
    assert.ok(!c.on && c.sp * MPH > 20 && c.sp * MPH < 35, `${car}: ${c.sp * MPH} mph after 8 s`);
  }
});
