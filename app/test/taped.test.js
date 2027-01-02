// A lap that the player drove, kept and chased: physics/tape.js, modes/tape-lap.js, modes/taped.js, core/laps.js. docs/tandem.md, "Your own lap as the lead car".
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { data } from './load.js';
import { createStandIn } from './stand-in.js';
import { seeded } from './tandem-run.js';
import { ALL, HERE, openLaps } from '../src/core/laps.js';
import { bestOf, closed, lapsOf, pack, poseAt, saveWith, setOf, unpack } from '../src/modes/tape-lap.js';
import { createSim } from '../src/physics/sim.js';
import { TICK } from '../src/physics/tape.js';

const DT = 1 / 60, M = 10.17, G = 99.6, CAR = 'toyota_ae86_trueno';
let clock = 0;
const make = (save, lap) => createSim({ ...data, random: seeded(7), now: () => clock * 1000, save: { opts: { time: 0 }, ...save }, lap: () => lap, onEvent: (what, d) => { if (what === 'error') throw d.error; } });
const run = (sim, secs, input, each) => { for (let t = 0; t < secs; t += DT) { sim.step(DT, input(DT)); clock += DT; if (each?.(t) === false) break; } };

/** Once for all tests: the AE86 with a tune and a paint of its own, round MotorLand SP and a little further. */
const first = make({ colorBy: { [CAR]: '#12ab34' }, tuneBy: { [CAR]: { ride: -20 } } });
first.start({ car: CAR, track: 'motorland', mode: 'drift' });
const driver = createStandIn(first, { pace: 0.95, random: seeded(3) }), way = [];
run(first, 130, dt => driver.input(dt), () => { const c = first.state; if (c.cd <= 0) way.push([c.x, c.y, c.a]); if (c.tape.starts.length > 1 && c.tape.n > c.tape.starts[1].at + 160) return false; });
const laps = lapsOf(first.state.tape, first.track), lap = bestOf(laps), loop = lap && closed(first.state.tape, first.track, lap), kept = lap && { car: CAR, set: setOf(first.save, CAR), tape: pack(loop) };
const chase = (save, lap2 = kept) => { const sim = make({ opts: { time: 90 }, ...save, gm: { tandem: true, taped: true } }, lap2); sim.start({ car: 'mustang', track: 'motorland', mode: 'drift' }); return { sim, c: sim.state, b: sim.state.v39?.b }; };

test('a run is cut into laps at the line, with the time that the game shows', () => {
  assert.equal(laps.length, 1);
  assert.ok(lap.ok, lap.why);
  assert.ok(Math.abs(lap.t - first.state.lap.laps[0]) < 0.1, `${lap.t} and ${first.state.lap.laps[0]} s`);
  assert.ok(lap.slide > 0.2 && lap.angle > 15 && lap.angle < 60, `${lap.slide}, ${lap.angle}`);
});

test('the loop is the way that was driven, and has no seam', () => {
  for (let t = 1; t < loop.n * TICK - 3; t += 1.37) { const p = poseAt(loop, t), off = Math.min(...way.map(q => Math.hypot(q[0] - p.x, q[1] - p.y))); assert.ok(off < 0.25 * M, `${(off / M).toFixed(2)} m beside the lap at ${t.toFixed(1)} s`); } // places are 1/60 s apart: 0.5 m at 60 mph
  let was = null, most = 0;
  for (let t = loop.n * TICK - 4; t < loop.n * TICK + 2; t += DT) { const p = poseAt(loop, t); if (was) { most = Math.max(most, Math.hypot(p.vx - was.vx, p.vy - was.vy) / DT / G); assert.ok(Math.abs(Math.sin(p.a - was.a)) < 0.08); } was = p; }
  assert.ok(most < 2.2, `${most.toFixed(2)} g where it closes`);
});

test('kept as text it is the same lap to 3 mm, and damaged text is no lap', () => {
  const again = unpack(JSON.parse(JSON.stringify(kept.tape)));
  for (let t = 0; t < loop.n * TICK; t += 0.31) { const p = poseAt(loop, t), q = poseAt(again, t); assert.ok(Math.hypot(p.x - q.x, p.y - q.y) < 0.003 * M && Math.abs(Math.sin(p.a - q.a)) < 1e-3); }
  assert.ok(kept.tape.d.length / loop.n === 16);
  for (const bad of [{ ...kept.tape, d: kept.tape.d.slice(40) }, { ...kept.tape, x: NaN }, { ...kept.tape, d: '?' }, {}, null]) assert.equal(unpack(bad), null);
});

test('the lead car is the car of that lap, with its tune and paint, not the one that the player drives now', () => {
  const { sim, c, b } = chase({ tuneBy: { [CAR]: { ride: 10 } } });
  assert.equal(b.car.id, CAR);
  assert.equal(c.car.id, 'mustang');
  assert.ok(c.unl, 'no clock');
  const look = sim.dressOf(b.car, b);
  assert.equal(look.paint, '#12ab34');
  assert.notEqual(look.ride, sim.dressOf(b.car).ride);
  assert.deepEqual(sim.save.tuneBy[CAR], { ride: 10 }, 'the save stays as it is');
  assert.ok(Math.abs(Math.hypot(c.x - b.x, c.y - b.y) / M - 12.8) < 1, 'about 8 m from bumper to bumper');
});

test('it leaves from a standstill, and then every step is the lap, also when the player runs into it', () => {
  const { sim, c, b } = chase({}), after = {};
  let hits = 0, smoke = 0, joined = 0, was = 0;
  const who = createStandIn(sim, { pace: 1, wander: 0.3, random: seeded(5) });
  run(sim, 40, dt => (c.cd > 0 ? {} : who.input(dt)), t => {
    if (c.cd > 0) { assert.ok(b.v < 0.1); return; }
    for (const mph of [20, 40]) if (b.v * 0.22 > mph) after[mph] ??= t - 3;
    if (t > 12 && t < 20 && b.taped.joined) { const back = poseAt(b.taped.L, b.taped.t); Object.assign(c, { x: back.x - Math.cos(back.a) * 40, y: back.y - Math.sin(back.a) * 40, a: back.a, vx: back.vx * 1.2, vy: back.vy * 1.2 }); } // into its tail again and again
    if (c.v39.hit) hits++;
    if (!b.taped.joined) { assert.ok(b.v - was < 1.3 * G * DT + 0.5, 'no jump in speed'); was = b.v; return; }
    joined ||= t - 3;
    const p = poseAt(b.taped.L, b.taped.t);
    assert.ok(Math.hypot(p.x - b.x, p.y - b.y) < 0.01 && Math.abs(Math.sin(p.a - b.a)) < 1e-3, `off its lap at ${t.toFixed(2)} s`);
    smoke = Math.max(smoke, Math.abs(b.beta) > 0.3 && b.pedals.throttle > 0.5 ? c.parts.length : 0);
  });
  assert.ok(after[20] > 1 && after[20] < 3, `20 mph after ${after[20]} s`);
  assert.ok(joined > 1 && joined < 12, `as fast as the lap after ${joined} s`);
  assert.ok(hits > 3, 'the player did touch it');
  assert.ok(smoke > 20, `${smoke} puffs`);
});

test('RECOVER lines both up again, and it waits for the player', () => {
  const { sim, c, b } = chase({});
  run(sim, 15, () => ({}));
  assert.ok(Math.abs(c.v39.gap) > 60 * M, 'it waits for nobody');
  sim.reset();
  run(sim, 2, () => ({}));
  assert.ok(b.v < 1 && Math.hypot(c.x - b.x, c.y - b.y) < 20 * M && c.v39.gap > 0, `${(c.v39.gap / M).toFixed(1)} m ahead`);
  run(sim, 3, () => ({ throttle: 1 }));
  assert.ok(b.v > 60, 'it leaves with them');
});

test('from behind it drives through a player who stands in its way', () => {
  const { sim, c, b } = chase({}), L = b.taped.L;
  run(sim, 10, () => ({}));
  const p = poseAt(L, b.taped.t + 3);
  Object.assign(c, { x: p.x, y: p.y, vx: 0, vy: 0 });
  run(sim, 5, () => ({ brake: 0 }), () => { Object.assign(c, { x: p.x, y: p.y, vx: 0, vy: 0 }); assert.ok(!c.v39.hit); });
});

test('without a kept lap, or with a broken one, the player drives alone; without its car their own leads', () => {
  for (const none of [null, { ...kept, tape: { ...kept.tape, d: 'x' } }]) { const { sim, c } = chase({}, none); assert.equal(c.v39, undefined); run(sim, 4, () => ({ throttle: 1 })); }
  assert.equal(chase({}, { ...kept, car: 'gone' }).b.car.id, 'mustang');
});

test('RECOVER in a lap spoils that lap, and short or open courses have none', () => {
  const sim = make({});
  sim.start({ car: 'mustang', track: 'depot', mode: 'drift' });
  const c = sim.state, n = sim.track.pts.length;
  for (let k = 0; k < 2.3 * n; k++) { // carried round the course
    const i = (4 + k) % n, p = sim.track.pts[i], t = sim.track.tan[i];
    for (let s = 0; s < 4; s++) { Object.assign(c, { cd: 0, x: p[0], y: p[1], a: Math.atan2(t[1], t[0]), vx: t[0] * 100, vy: t[1] * 100 }); sim.step(DT); clock += DT; }
    if (k === Math.round(n * 1.5)) sim.reset();
  }
  assert.deepEqual(c.tape.starts.map(s => s.lap), [0, 1, 2]);
  assert.equal(lapsOf(c.tape, sim.track).length, 1, 'the second lap has a RECOVER in it');
  sim.start({ car: 'mustang', track: 'depot', mode: 'ta' });
  assert.equal(sim.state.tape, undefined, 'only Drift is recorded');
});

test('the save of a kept car holds what it was, and nothing of it gets into the player\'s', () => {
  const save = { tune: { grip: 1 }, color: '#111111', tuneTag: { mustang: 'u:Mine' }, presets: { mustang: [{ n: 'Mine', t: { ride: 5 } }, { n: 'Other', t: {} }] }, parts: {}, lookBy: {} }, set = setOf(save, 'mustang'), later = { tune: { grip: 2 }, color: '#222222', tuneTag: {}, presets: {}, parts: { mustang: { a: 1 } }, tuneBy: {} }, with1 = saveWith(later, 'mustang', set);
  assert.deepEqual([with1.tune, with1.color, with1.tuneTag.mustang, with1.presets.mustang, with1.parts.mustang], [{ grip: 1 }, '#111111', 'u:Mine', [{ n: 'Mine', t: { ride: 5 } }], undefined]);
  assert.deepEqual([later.tune, later.color, later.parts.mustang], [{ grip: 2 }, '#222222', { a: 1 }]);
});

/** As localStorage, with room for so many letters. */
function shelf(room = Infinity) {
  const s = {};
  for (const [k, value] of Object.entries({ getItem: k => (Object.hasOwn(s, k) ? s[k] : null), setItem(k, v) { if (Object.entries(s).reduce((n, [a, b]) => n + (a === k ? 0 : a.length + b.length), 0) + k.length + v.length > room) throw new Error('full'); s[k] = v; }, removeItem: k => { delete s[k]; } })) Object.defineProperty(s, k, { value });
  return s;
}
test('the laps in the storage: five on a track, thirty in all, the chased one stays, a full storage loses nothing', () => {
  const s = shelf(), laps2 = openLaps(s), put = (track, at) => laps2.keep({ track, car: 'mustang', name: 'M', at, t: 60 + at / 100, tape: { d: 'x', n: 1 } });
  for (let k = 0; k < HERE; k++) put('depot', k);
  assert.equal(laps2.load('depot').at, HERE - 1, 'the newest is chased');
  laps2.pick('depot', laps2.list('depot').at(-1).id);
  assert.equal(laps2.load('depot').at, 0);
  assert.equal(laps2.leaves('depot').at, 1, 'the oldest that is not chased makes room');
  put('depot', 9);
  assert.deepEqual(laps2.list('depot').map(l => l.at), [9, 4, 3, 2, 0]);
  for (let k = 0; k < 40; k++) put(`t${k}`, 100 + k);
  assert.equal(laps2.list().length, ALL);
  s.setItem('frd_next_lap|ddc|q', '{"broken');
  assert.deepEqual(laps2.list('ddc'), []);
  const small = openLaps(shelf(300));
  assert.ok(small.keep({ track: 'ddc', car: 'm', name: 'M', at: 1, t: 50, tape: { d: 'x' } }));
  assert.equal(small.keep({ track: 'ddc', car: 'm', name: 'M', at: 2, t: 50, tape: { d: 'x'.repeat(400) } }), false);
  assert.equal(small.list('ddc').length, 1);
  assert.deepEqual(openLaps(undefined).list('ddc'), []);
});
