// The other car of a tandem run (modes/partner.js, lead.js, chase.js): it leaves like a real car, drives without stutter, and as the chase car stays at the player's door without touching. docs/tandem.md.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { data } from './load.js';
import { seeded, tandemRun } from './tandem-run.js';
import { air, behind, wayOut } from '../src/modes/chase.js';
import { reach } from '../src/modes/drift-car.js';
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
  const { bot, you } = tandemRun({ track: 'tsukuba', driver: 'drifter', secs: 8 });
  assert.ok(bot[20] > 1.4 && bot[20] < 2.4, `20 mph after ${bot[20]?.toFixed(2)} s`);
  assert.ok(bot[40] > 2.8 && bot[40] < 4, `40 mph after ${bot[40]?.toFixed(2)} s`);
  for (const mph of [30, 40, 50, 60]) assert.ok(Math.abs(bot[mph] - you[mph]) < 0.5, `${mph} mph: lead ${bot[mph]?.toFixed(2)} s, player ${you[mph]?.toFixed(2)} s`);
});

test('a car with less power starts slower', () => {
  const slow = tandemRun({ track: 'tsukuba', car: 'toyota_ae86_trueno', secs: 9 }).bot, quick = tandemRun({ track: 'tsukuba', secs: 9 }).bot;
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
    const r = tandemRun({ track, driver: 'tail', secs: 14 });
    assert.ok(r.flips < 45, `${track}: ${r.flips.toFixed(0)} changes between gas and brake a minute (v4.8's had 583 to 1,730)`);
    assert.ok(r.lamps < 50, `${track}: brake lights ${r.lamps.toFixed(0)} times a minute`);
    assert.ok(r.most < 2.4, `${track}: ${r.most.toFixed(2)} g`);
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

test('the chase car stays at the door of a player who drives cleanly, and does not touch', () => {
  let near = 0;
  for (const track of V39_TRACKS) {
    const r = tandemRun({ track, chased: true, secs: 20 });
    assert.deepEqual(r.touches.map(h => `${h.t.toFixed(1)} s, ${h.mph.toFixed(0)} mph`), [], track);
    assert.ok(r.near > 0.3, `${track}: within 3 m only ${(r.near * 100).toFixed(0)}% of the time`);
    near += r.near / V39_TRACKS.length;
  }
  assert.ok(near > 0.55, `within 3 m ${(near * 100).toFixed(0)}% of the time over all maps`);
});

test('it copies the angle of the player and changes direction with them', () => {
  const off = [];
  tandemRun({ track: 'ddc', chased: true, secs: 22, each: sim => { const { b, me, air: gap } = sim.state.v39; if (Math.abs(me.beta) > 0.3 && gap < 4 * M) off.push(Math.abs(b.beta - me.beta) * 57.3); } });
  off.sort((p, q) => p - q);
  assert.ok(off.length > 300, 'they slide side by side');
  assert.ok(off[off.length >> 1] < 12, `median difference ${off[off.length >> 1].toFixed(0)} degrees`);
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
  const { b } = start('fair', false).tv, idle = reach(b, 1, 0.6, 1), full = reach(b, 1, 0.6, idle.most * 0.99);
  assert.ok(idle.most > 70 && idle.most < 115, `most across ${idle.most.toFixed(0)} units/s2 with a grip of 1 (99.6 is 1 g)`);
  assert.ok(idle.up > full.up + 20, 'who corners at the limit has little left to speed up');
});

test('its tire marks are as wide as its rear tires and lie under them', () => {
  const run = feet => {
    const marks = [], sim = createSim({ ...data, random: seeded(7), save: { opts: { time: 0 }, gm: { tandem: true, chased: false } }, onEvent: (what, d) => { if (what === 'error') throw d.error; if (what === 'mark') marks.push(d); } });
    sim.start({ car: 'toyota_ae86_trueno', track: 'tsukuba', mode: 'drift' });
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
