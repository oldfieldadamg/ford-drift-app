// Version 5.1's drift tyres and the squat of the body, on a road that never ends.
import test from 'node:test';
import assert from 'node:assert/strict';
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
  test(`${car}: let go of the steering in a slide and it drives out, still floored`, () => {
    let sideways = 0, out;
    const c = drive({ car, mph: 40, seconds: 5, input: flick({ throttle: 1 }), see(s, t) { if (t < 1.5) sideways = Math.max(sideways, slip(s)); else if (out == null && slip(s) < 10) out = t - 1.5; } });
    assert.ok(sideways > 35, `only ${sideways} degrees sideways`);
    assert.ok(out < 2.5, `straight after ${out} s`);
    assert.ok(c.sp * MPH > 50, `${c.sp * MPH} mph`);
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
