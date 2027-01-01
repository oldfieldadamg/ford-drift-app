// The other car of a tandem run (modes/partner.js, lead.js, chase.js): it leaves like a real car, drives without stutter, and as the chase car stays at the player's door without touching. docs/tandem.md.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { data } from './load.js';
import { seeded, tandemRun } from './tandem-run.js';
import { air, behind, wayOut } from '../src/modes/chase.js';
import { reach } from '../src/modes/drift-limits.js';
import { createSecondCar, stepSecondCar } from '../src/modes/second-car.js';
import { openTandem } from '../src/modes/tandem-door.js';
import * as partner from '../src/modes/partner.js';
import { V39_TRACKS } from '../src/modes/tandem.js';
import { createSim } from '../src/physics/sim.js';
import { STOCK } from '../src/physics/tyre-size.js';

const DT = 1 / 60, M = 10.17;
const start = (track, chased, car = 'mustang') => {
  let now = 0;
  const sim = createSim({ ...data, random: seeded(7), now: () => now * 1000, save: { opts: { time: 0 }, gm: { tandem: true, chased } }, onEvent: (what, d) => { if (what === 'error') throw d.error; } });
  sim.start({ car, track, mode: 'drift' });
  return { sim, c: sim.state, tv: sim.state.v39, step(secs, input = {}) { for (let t = 0; t < secs; t += DT) { sim.step(DT, input); now += DT; } } };
};

test('the lead car starts from a standstill as the same car does with a player in it', () => {
  // v4.8's lead was at 40 mph half a second after GO. The Mustang's rear tires allow about 0.7 g: 40 mph takes 2.6 s, and a driver has to react first.
  const { bot, you } = tandemRun({ track: 'ddc', driver: 'drifter', secs: 8 });
  assert.ok(bot[20] > 1.4 && bot[20] < 2.4, `20 mph after ${bot[20]?.toFixed(2)} s`);
  assert.ok(bot[40] > 2.8 && bot[40] < 4, `40 mph after ${bot[40]?.toFixed(2)} s`);
  for (const mph of [30, 40, 50, 60]) assert.ok(Math.abs(bot[mph] - you[mph]) < 0.5, `${mph} mph: lead ${bot[mph]?.toFixed(2)} s, player ${you[mph]?.toFixed(2)} s`);
});

test('it is the player\'s car a second time: with the same steering and pedals it drives the same way', () => {
  for (const car of ['mustang', 'toyota_ae86_trueno']) {
    let b, inner;
    openTandem({ spawn(sim, c, T) { inner = sim; b = createSecondCar(sim, c, T, c.car, { x: c.x, y: c.y, a: c.a, i: c.gi }); c.v39 = { b, tan: 0 }; return b; }, step() {} });
    try {
      const sim = createSim({ ...data, random: seeded(7), save: { opts: { time: 0, csHelp: 0.7 }, gm: { tandem: true } }, onEvent: (what, d) => { if (what === 'error') throw d.error; } });
      sim.start({ car, track: 'ddc', mode: 'drift' }); // room to slide 8 s without touching anything
      const c = sim.state;
      c.cd = 0;
      for (let t = 0; t < 8; t += DT) { // off the line, a flick, a slide on the gas, the handbrake, the brakes
        const input = { steer: t < 1.5 ? 0 : t < 3 ? 0.7 : t < 4.5 ? -0.5 : 0.1, throttle: t < 5 ? 1 : 0, brake: t > 6.5 ? 0.8 : 0, hand: t > 5 && t < 5.6, clutch: false, boost: false };
        sim.step(DT, input); b.pedals = input; stepSecondCar(inner, c, b, DT);
      }
      const far = Math.hypot(c.x - b.x, c.y - b.y) / M, way = Math.abs(c.a - b.a) * 57.3;
      assert.ok(far < 0.3 && way < 2, `${car}: ${far.toFixed(2)} m and ${way.toFixed(1)} degrees apart after 8 s`);
    } finally { openTandem(partner); }
  }
});

test('its driver has hands and feet: no jump of the wheel, never gas and brake at once', () => {
  let was = 0, quick = 0;
  for (const chased of [true, false]) { was = 0; tandemRun({ track: 'ebisukita', chased, secs: 12, each: sim => {
    const { steer, throttle, brake } = sim.state.v39.b.pedals;
    assert.ok(Math.abs(steer) <= 1 && throttle >= 0 && throttle <= 1 && brake >= 0 && brake <= 1 && !(throttle && brake));
    quick = Math.max(quick, Math.abs(steer - was) / DT); was = steer;
  } }); }
  assert.ok(quick < 9.1, `the wheel moves at most ${quick.toFixed(1)} times its way from the middle to the stop in a second`);
});

test('after a spin that leaves it rolling backwards it stops and drives on', () => {
  // The brake pedal is reverse gear there: it once drove backwards for 20 s and 190 m off the course.
  const { sim, tv: { b }, step } = start('mcentral', false);
  sim.state.cd = 0; step(5, { throttle: 0.5 });
  const v = 40 / 0.22;
  Object.assign(b, { vx: -Math.cos(b.a) * v, vy: -Math.sin(b.a) * v, av: 0 });
  const along = () => (b.vx * Math.cos(b.a) + b.vy * Math.sin(b.a)) * 0.22;
  let back = 0;
  for (let t = 0; t < 9; t += DT) { step(DT / 2); if (along() < -3) back += DT; }
  assert.ok(back < 5, `rolls backwards for ${back.toFixed(1)} s`);
  assert.ok(along() > 8, `${along().toFixed(0)} mph after 9 s`);
});

test('a car with less power starts slower', () => {
  const slow = tandemRun({ track: 'ddc', car: 'toyota_ae86_trueno', secs: 9 }).bot, quick = tandemRun({ track: 'ddc', secs: 9 }).bot;
  assert.ok((slow[60] ?? Infinity) > quick[60] + 1, `AE86 ${slow[60]?.toFixed(1)} s, Mustang ${quick[60]?.toFixed(1)} s to 60 mph`);
});

test('both cars stand on the line of the course, about 8 m from bumper to bumper', () => {
  for (const [k, track] of V39_TRACKS.entries()) {
    const chased = k % 2 === 1;
    const { c, tv, step } = start(track, chased);
    step(0.5);
    const far = Math.hypot(c.x - tv.b.x, c.y - tv.b.y) / M;
    assert.ok(far > 10 && far < 14, `${track}: ${far.toFixed(1)} m between their middles`);
    assert.equal(tv.b.s > tv.me.s, !chased, `${track}: who is in front`);
    assert.ok(Math.abs(tv.b.v) < 0.1 && Math.abs(c.sp || 0) < 5, `${track}: they stand until GO`);
  }
});

test('the lead car drives every course without stutter and within the grip of its tires', () => {
  for (const track of V39_TRACKS) {
    const run = seed => tandemRun({ track, driver: 'tail', secs: 14, seed }), r = run(7);
    const flips = r.flips < 45 ? r.flips : [1001, 50021, 9, 11, 12, 13, 14].reduce((sum, seed) => sum + run(seed).flips, r.flips) / 8; // 14 s are short: on the Burn Yard it is 34 to 51 from start to start, 42 in the mean of eight, at Ebisu Minami 34 to 60 and 42. Grange's east course backwards, ten bends in half a mile, has 52 in the mean of twenty starts (46 while both cars had parallel front wheels). USAIR's Pit Side is 366 m of hairpins, gas and brake in each: 56 in the mean of eight, 49 before the help held tight drifts
    assert.ok(flips < (track === 'usairpits' ? 60 : track === 'grangeeastrev' ? 56 : 46), `${track}: ${flips.toFixed(0)} changes between gas and brake a minute (v4.8's had 583 to 1,730)`);
    assert.ok(r.lamps < 53, `${track}: brake lights ${r.lamps.toFixed(0)} times a minute`); // one time in 14 s is 4.3 a minute: 34 to 51 on Grange backwards, which brakes for ten bends in half a mile
    assert.ok(r.most < 2.4, `${track}: ${r.most.toFixed(2)} g`);
  }
});

test('on MotorLand SP the lead car links its slides, and keeps to the road', () => {
  for (const car of ['mustang', 'toyota_ae86_trueno']) {
    let all = 0, slides = 0, angle = 0;
    const r = tandemRun({ track: 'motorland', car, secs: 45, each: sim => { const { b } = sim.state.v39; if (!b.p || b.v < 45 || Math.abs(b.p.angle) < 0.3) return; all++; angle += Math.abs(b.beta) * 57.3; if (b.beta * b.p.angle > 0 && Math.abs(b.beta) > 0.2) slides++; } });
    assert.ok(slides / all > 0.6, `${car}: sideways ${(slides / all * 100).toFixed(0)}% of the way through the judged runs`); // 72 to 75%; 57 to 59% before its plan dared as much as the tires hold
    assert.ok(angle / all > 17, `${car}: ${(angle / all).toFixed(0)} degrees`);
    assert.deepEqual([r.touches.length, r.knocks.length], [0, 0], `${car}: touches and walls`);
  }
});

test('the lead car keeps clear of what stands beside the hard corners', () => {
  // Ebisu Nishi's hairpin after a long slide, and the marker posts 3 m beside the line at Ebisu Minami, where a sliding car's tail is
  for (const [track, secs] of [['ebisunishi', 16], ['ebisuminami', 9]]) for (const n of [1, 2, 3, 4]) {
    const { knocks } = tandemRun({ track, secs, seed: n, who: n });
    assert.ok(!knocks.length, `${track}, run ${n}: ${JSON.stringify(knocks[0])}`);
  }
});

test('the lead car waits for a player who does not come, and goes on when they do', () => {
  const { c, tv, step } = start('ddc', false);
  step(40);
  assert.equal(tv.b.state, 'wait');
  assert.ok(tv.b.v < 5, `stands, ${(tv.b.v * 0.22).toFixed(0)} mph`);
  const p = tv.line, s = tv.b.s - 30 * M, i = Math.floor(((s % p.len) + p.len) % p.len / p.len * p.n);
  Object.assign(c, { x: p.x[i], y: p.y[i] });
  step(3);
  assert.equal(tv.b.state, 'go');
  assert.ok(tv.b.v > 60, `drives off, ${(tv.b.v * 0.22).toFixed(0)} mph`);
});

test('the chase car stays at the door of a player who drives cleanly, and hardly ever touches', () => {
  let near = 0; const taps = [];
  for (const track of V39_TRACKS) {
    const r = tandemRun({ track, chased: true, secs: 20 });
    taps.push(...r.touches.map(h => ({ track, t: +h.t.toFixed(1), mph: h.mph })));
    // One player says little: on Ridge it is 3.3 to 7.9 m from one to the next, 5.0 in the mean of 24. A run beyond 6.5 m has to be made good by those of three others.
    const middle = r.middle < 6.5 ? r.middle : [1001, 50021, 9].reduce((sum, who) => sum + tandemRun({ track, chased: true, secs: 20, who }).middle, r.middle) / 4;
    assert.ok(middle < (track === 'usairfull' ? 8 : 6.5), `${track}: ${middle.toFixed(1)} m behind in the middle of the run`); // Ridge and the Burn Yard are the hardest: both cars are at their limit all the way round. On USAIR's Full Course the car behind runs wide in the quick S between the two loops in two of these four runs, and needs 8 s to come back: 11.7, 9.6, 5.6 and 2.5 m
    near += r.near / V39_TRACKS.length;
  }
  assert.ok(near > 0.4, `within 3 m ${(near * 100).toFixed(0)}% of the time over all maps`);
  // One light tap in 120 runs of the Mustang (docs/tandem.md), so one in these 15 is chance and two are not: this player slows by 0.6 g in the middle of a bend, where the car behind needs its grip to stay on the road.
  assert.ok(taps.length < 2 && taps.every(h => h.mph < 10), JSON.stringify(taps));
});

test('it copies the angle of the player and changes direction with them', () => {
  const run = who => {
    const off = [];
    tandemRun({ track: 'depot', chased: true, secs: 22, who, each: sim => { const { b, me, air: gap } = sim.state.v39; if (Math.abs(me.beta) > 0.3 && gap < 4 * M) off.push(Math.abs(b.beta - me.beta) * 57.3); } });
    assert.ok(off.length > 200, `they slide side by side, ${off.length}`);
    return off.sort((p, q) => p - q)[off.length >> 1];
  };
  const all = [3, 1001, 50021, 9].map(run), middle = all.reduce((sum, x) => sum + x) / 4; // from one player to the next 5 to 17 degrees; in the mean of 24 it is 10.5, and was 9.0 before the help held tight drifts
  assert.ok(middle < 12, `median difference ${all.map(x => x.toFixed(0))} degrees`);
});

test('unforeseen braking does not end in the player\'s door', () => {
  for (const track of ['mctoday', 'depot']) {
    const r = tandemRun({ track, chased: true, driver: 'brakes', secs: 25 });
    assert.ok(r.touches.every(h => h.mph < 8), `${track}: ${r.touches.map(h => h.mph.toFixed(0))} mph`);
  }
});

test('a player who only stands still is not pushed, and RECOVER lines both cars up again', () => {
  for (const chased of [true, false]) {
    const { sim, c, tv, step } = start('ddc', chased);
    step(6);
    if (chased) assert.ok(tv.b.v < 5 && tv.air > 3 * M, `waits ${(tv.air / M).toFixed(1)} m behind`);
    step(8, { throttle: 0.7 });
    sim.reset();
    step(1);
    const far = Math.abs(tv.gap) / M;
    assert.ok(far > 11 && far < 15, `${far.toFixed(1)} m between them after RECOVER`);
    assert.equal(tv.gap > 0, !chased);
    assert.ok(tv.b.v < 5, 'and it waits for the player to drive off');
    step(4, { throttle: 1 });
    assert.ok(tv.b.v > 60, 'then goes with them');
    assert.ok(Math.hypot(c.vx, c.vy) > 60);
  }
});

test('both line up where the road is straight enough, so the car behind leaves as quickly as anywhere', () => {
  const r = tandemRun({ track: 'irwindale', chased: true, secs: 5 }); // its lap closes in a tight bend
  assert.ok(r.bot[20] < 2.8 && r.bot[40] < 4.2, `20 mph after ${r.bot[20]?.toFixed(1)} s, 40 after ${r.bot[40]?.toFixed(1)}`);
});

test('a change of gear leaves no speed at which the lead car stops accelerating', () => {
  const r = tandemRun({ track: 'ebisunishi', car: 'ford_mustang_gtd_2025', secs: 26 }); // it held 45 mph on the straight there until the player ran into it
  assert.deepEqual(r.touches, []);
});

test('a player who comes back across the road: it brakes or steers clear, whichever leaves more room', () => {
  const g = 1.7 * 99.6, line = { lo: [-6 * M], hi: [6 * M] }, here = { tx: 1, ty: 0, i: 0 }, b = { x: 0, y: 0, v: 200, off: 0, offV: 0, s: 0 };
  const out = (c, s = c.x) => wayOut({ ...b }, { vx: 0, vy: 0, ...c }, here, line, g, { s, v: c.vx || 0, offV: c.vy || 0 });
  assert.equal(out({ x: 20 * M, y: 0, vx: 190 }), null, 'a player who drives ahead is not in the way');
  assert.equal(out({ x: 20 * M, y: 8 * M, vx: 60, vy: 100 }), null, 'one who leaves is not either');
  assert.ok(out({ x: 22 * M, y: 11 * M, vy: -90 }).brake > 0, 'one who will be there first');
  assert.equal(out({ x: 30 * M, y: 0.5 * M, vx: -200 }, 90 * M).side, -1, 'one who comes the other way, a little to the left');
});

test('air between two cars: a car\'s width side by side, its length nose to tail, more while they stand across', () => {
  const b = { car: { len: 45, wid: 18 } };
  assert.ok(Math.abs(air(b, 0, 28, 0, 0) - 10) < 0.01);
  assert.ok(Math.abs(behind(b, 0, 0, 0, 0) - (0.66 * 45 + 18)) < 0.01, 'nose to tail');
  assert.equal(behind(b, 60, 0, 0, 0), 0, 'nothing in the way beside them');
  assert.ok(behind(b, 10, 0.6, 0.6, 5) < behind(b, 0, 0, 0, 5), 'both at the same angle and a little beside: it may come closer');
});

test('what a sliding car can do: all of the rear grip is used, along or across', () => {
  const { b } = start('depot', false).tv, idle = reach(b, 1, 0.6, 1), full = reach(b, 1, 0.6, idle.most * 0.99);
  assert.ok(idle.most > 70 && idle.most < 115, `most across ${idle.most.toFixed(0)} units/s2 with a grip of 1 (99.6 is 1 g)`);
  assert.ok(idle.up > full.up + 20, 'who corners at the limit has little left to speed up');
});

test('its tire marks are as wide as its rear tires and lie under them', () => {
  const run = feet => {
    const marks = [], sim = createSim({ ...data, random: seeded(7), save: { opts: { time: 0 }, gm: { tandem: true, chased: false } }, onEvent: (what, d) => { if (what === 'error') throw d.error; if (what === 'mark') marks.push(d); } });
    sim.start({ car: 'toyota_ae86_trueno', track: 'ddc', mode: 'drift' });
    const { state: c } = sim, { b } = c.v39, off = [];
    for (let t = 0; t < 14; t += DT) {
      marks.length = 0; c.feet = feet;
      sim.step(DT, {});
      off.push(...marks.map(m => ({ half: m.half, x: Math.cos(b.a) * (m.x1 - b.x) + Math.sin(b.a) * (m.y1 - b.y), z: -Math.sin(b.a) * (m.x1 - b.x) + Math.cos(b.a) * (m.y1 - b.y) })));
    }
    assert.ok(off.length > 20, `${off.length} pieces`);
    return off;
  };
  for (const m of run()) assert.ok(Math.abs(m.half * 2 / STOCK.toyota_ae86_trueno.unit - 0.205) < 0.02, `${m.half} units`);
  const drawn = [[13, -7], [13, 7], [-14, 7.5], [-14, -7.5]].map(([x, z], of) => ({ x, z, of, half: of > 1 ? 1.3 : 9 }));
  for (const m of run(drawn)) assert.ok(m.half === 1.3 && Math.abs(m.x + 14) < 0.01 && Math.abs(Math.abs(m.z) - 7.5) < 0.01, JSON.stringify(m));
});
