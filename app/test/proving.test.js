// The Truck Proving Ground: its obstacles have the size on their boards, trucks get over all of them, and the brakes hold on its slopes.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createSim } from '../src/physics/sim.js';
import { LOGS, OBSTACLES, placeOf, provingHeight } from '../src/physics/proving.js';
import { trackQuery } from '../src/physics/track.js';
import { feetOf, standOn } from '../src/render/stance.js';
import { boardTracks } from '../src/online/boards.js';
import { data } from './load.js';

const DT = 1 / 120, M = 10.17, TRUCKS = ['f150_raptor_r', 'ford_bronco_4dr_2022'], find = id => OBSTACLES.find(o => o.id === id);
/** A truck on the road, s metres from the start of an obstacle. */
function at(car, o, s, mph = 0, y = 0) {
  const said = [], sim = createSim({ ...data, random: () => 0.5, onEvent: (type, d) => { if (type === 'error') throw d.error; if (d?.text) said.push(d.text); } }), c = sim.state || (sim.start({ car, track: 'proving', mode: 'ta' }), sim.state), T = sim.track;
  const [x, z] = placeOf(o, o.at + s, y), a = o.back ? Math.PI : 0;
  Object.assign(c, { x, y: z, a, z: null, vx: Math.cos(a) * mph / 0.22, vy: 0, av: 0, cd: 0, wheels: null, gi: trackQuery(sim, T, x, z).mi });
  const from = [x, z], along = Math.cos(a), speed = () => (c.vx * Math.cos(c.a) + c.vy * Math.sin(c.a)) * 0.22;
  return {
    sim, c, T, said, speed, way: () => (c.x - from[0]) * along / M, off: () => (c.y - from[1]) * along / M,
    go(seconds, input, each = () => {}) { for (let k = 0; k < seconds / DT; k++) { sim.step(DT, { steer: 0, ...input }); each(); } },
    /** Drives on at this speed, along the middle of the road. */
    cruise(mph, metres, each = () => {}) {
      for (let t = 0; t < 100 && this.way() < metres; t += DT) {
        const turn = Math.atan2(Math.sin(c.a - a), Math.cos(c.a - a)), more = mph - speed(), clip = v => Math.max(-1, Math.min(1, v));
        sim.step(DT, { steer: clip(-this.off() * 0.3 - turn * 2), throttle: Math.max(0, clip(more * 0.2 + 0.05)), brake: more < -1 && speed() > 1.5 ? clip(-more * 0.25) : 0 });
        each();
      }
      return this.way() >= metres;
    },
  };
}
const steepest = o => { let most = 0; for (let s = 0; s < o.len; s += 0.1) most = Math.max(most, Math.abs(o.h(s + 0.05, 0) - o.h(s - 0.05, 0)) / 0.1); return most; };

test('hills, side slopes and moguls are what their boards say', () => {
  assert.ok(Math.abs(steepest(find('hill')) - 0.4) < 0.01 && Math.abs(steepest(find('steep')) - 0.6) < 0.01);
  const lean = find('lean'), slopes = [20, 50, 80].map(s => (lean.h(s, -2) - lean.h(s, 2)) / 4);
  [0.2, 0.3, 0.4].forEach((k, i) => assert.ok(Math.abs(slopes[i] - k) < 1e-6, `${slopes}`));
  for (const [id, high] of [['moguls', 0.25], ['deep', 0.5], ['washboard', 0.152]]) {
    const o = find(id), all = y => Array.from({ length: 400 }, (_, k) => o.h(o.len * k / 400, y)), [left, right] = [all(-1), all(1)];
    assert.ok(Math.abs(Math.max(...left) - high) < 0.01 && Math.abs(Math.max(...right) - high) < 0.01, id);
    assert.ok(Math.abs(Math.max(...left.map((h, k) => Math.abs(h - right[k]))) - high) < 0.01, `${id}: high on one side where it is low on the other`);
  }
});

test('obstacles stand clear of each other, on the straights, and the ground is level between them', () => {
  for (const back of [false, true]) {
    const row = OBSTACLES.filter(o => !!o.back === back);
    row.forEach((o, i) => { assert.ok(o.at >= 0 && o.at + o.len <= 240, o.id); if (i) assert.ok(row[i - 1].at + row[i - 1].len + 6 <= o.at, o.id); });
  }
  for (const o of OBSTACLES) for (const s of [-1, o.len + 1]) for (const y of [-6, 0, 6]) assert.equal(provingHeight(...placeOf(o, o.at + s, y)), 0, o.id);
  for (const [a, b] of LOGS.lines) { const h = provingHeight((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) / M; assert.ok(Math.abs(h - 0.25) < 0.01, `a log ${h}`); }
});

for (const car of TRUCKS) test(`${car} gets over everything at 5 and 10 mph, on its wheels`, () => {
  for (const mph of [5, 10]) for (const o of OBSTACLES) {
    const r = at(car, o, -7, mph);
    let slowest = 99, side = 0, rolled = false;
    const there = r.cruise(mph, o.len + 14, () => { slowest = Math.min(slowest, r.speed()); side = Math.max(side, Math.abs(r.off())); rolled ||= !!r.c.ro; });
    assert.ok(there && slowest > 2 && side < 1 && !rolled, `${o.id} at ${mph} mph: slowest ${slowest.toFixed(1)}, ${side.toFixed(1)} m to the side${there ? '' : ', stuck'}${rolled ? ', rolled over' : ''}`);
  }
});

for (const car of TRUCKS) test(`${car} lifts a wheel on the deep moguls, and the picture shows it`, () => {
  const o = find('deep'), r = at(car, o, -7, 5), feet = feetOf(data.models[car].wheels);
  let lifted = 0, down = 4, twist = 0;
  r.cruise(5, o.len + 7, () => {
    const gaps = r.c.wheels.map(w => w.gap);
    lifted = Math.max(lifted, ...gaps);
    down = Math.min(down, gaps.filter(g => g < 0.5).length);
    twist = Math.max(twist, Math.abs(standOn(r.T, r.c.x, r.c.y, r.c.a, feet, r.c.gi, r.c.wheels).twist));
  });
  assert.ok(lifted / M > 0.1, `${(lifted / M).toFixed(2)} m`);
  assert.ok(down >= 2, 'at least two wheels stand');
  assert.ok(twist < 2, `the drawn wheels move ${twist.toFixed(1)} units and are not cut off`);
});

for (const car of TRUCKS) test(`${car}: the brake stops it on the way down and holds it there, and reverse needs a new press`, () => {
  for (const id of ['hill', 'steep']) {
    const o = find(id), r = at(car, o, o.len - (id === 'hill' ? 13 : 14), 6);
    let back = 0;
    r.go(6, { brake: 1 }, () => { back = Math.min(back, r.speed()); });
    assert.ok(r.c.gp < -0.3, `${id}: still on the slope`);
    assert.ok(Math.abs(r.speed()) < 0.01 && back > -0.5, `${id}: ${r.speed().toFixed(2)} mph, backwards ${back.toFixed(1)}`);
    const stood = r.way();
    r.go(2, {});
    assert.ok(Math.abs(r.way() - stood) < 0.05, `${id}: rolled ${(r.way() - stood).toFixed(2)} m with no pedal`);
    r.go(1.5, { brake: 1 });
    assert.ok(r.speed() < -1, `${id}: reverse ${r.speed().toFixed(1)} mph`);
  }
});

test('on a slope the ground carries less and the lower wheels carry more, driving or parked', () => {
  const lean = find('lean'), r = at(TRUCKS[0], lean, 76, 5), loads = () => r.c.wheels.map(w => w.load), sum = l => l.reduce((a, b) => a + b);
  r.cruise(5, 6);
  const rolling = loads();
  r.go(3, {});
  const parked = loads();
  for (const l of [rolling, parked]) {
    assert.ok(Math.abs(sum(l) / 4 - 1 / 1.16) < 0.03, `together ${(sum(l) / 4).toFixed(2)}, cosine squared of a 40% slope is 0.86`);
    assert.ok(l[0] > l[1] * 1.3 && l[2] > l[3] * 1.3, `down is right: ${l.map(v => v.toFixed(2))}`);
  }
  assert.ok(Math.abs(rolling[0] - parked[0]) < 0.12, `${rolling[0].toFixed(2)} and ${parked[0].toFixed(2)}`);
});

test('no clock in Drift, and no online board', () => {
  const sim = createSim({ ...data, random: () => 0.5 });
  sim.start({ car: TRUCKS[0], track: 'proving', mode: 'drift' });
  assert.ok(sim.state.unl);
  assert.ok(!('proving' in boardTracks));
});

test('the basin holds 20 inches of water, and high and low range feel the same water', () => {
  const o = find('water'), sims = at(TRUCKS[0], o, -2), { depth, level } = sims.T.water, deepest = Math.max(...Array.from({ length: 120 }, (_, k) => depth(...placeOf(o, o.at + k * 0.2, 0).map(v => v / M))));
  assert.ok(Math.abs(deepest / 0.0254 - 20) < 0.3 && level < 0, `${deepest}`);
  assert.equal(depth(...placeOf(o, o.at - 1, 0).map(v => v / M)), 0);
  for (const car of TRUCKS) {
    const seen = {};
    for (const range of ['high', 'low']) {
      const r = at(car, o, -9), { c, said } = r;
      c.low.range = range;
      r.go(1.5, { brake: 0 });
      const dry = c.crawl ? 0 : c.wheels.reduce((sum, w) => sum + w.load, 0) / 4;
      let lift = 0, load = 9;
      assert.ok(r.cruise(6, 40, () => { const w = c.water; assert.ok([c.x, c.y, c.vx, c.a].every(Number.isFinite)); if (w?.wade) lift = Math.max(lift, w.wade.lift / 9.81); if (!c.crawl && r.way() > 19 && r.way() < 22) load = Math.min(load, c.wheels.reduce((sum, w) => sum + w.load, 0) / 4 / dry); }), `${car} ${range} gets ${r.way().toFixed(0)} m far`);
      r.go(1.5, { brake: 1 });
      assert.ok(Math.abs(r.off()) < 1 && said.some(t => /^Through (19|2\d) inches/.test(t)), `${car} ${range}: ${said.join(' | ')}`);
      seen[range] = lift;
      if (process.env.SHOW) console.log(car, range, lift.toFixed(0), load.toFixed(2), said.join('|'));
      if (range === 'high') assert.ok(load < 0.93 && load > 0.5, `${car}: the wheels carry ${load.toFixed(2)} of the weight`);
    }
    assert.ok(Math.abs(seen.high / seen.low - 1) < 0.2, `${car}: ${seen.high.toFixed(0)} kg and ${seen.low.toFixed(0)} kg`);
  }
});

test('water slows a truck that comes in fast, in high range', () => {
  for (const car of TRUCKS) {
    const o = find('water'), wet = at(car, o, -8, 30);
    let slowest = 99, leapt = 0;
    wet.go(2.5, { throttle: 0.3 }, () => { slowest = Math.min(slowest, wet.speed()); if (wet.c.air) leapt += DT; });
    assert.ok(slowest < 20 && slowest > 3 && leapt < 0.6, `${car}: ${slowest.toFixed(0)} mph, ${leapt.toFixed(2)} s in the air`);
  }
});

test('changing the range in the basin keeps the water around the truck', () => {
  const r = at(TRUCKS[0], find('water'), -3, 5), { c, sim } = r, lifts = [];
  assert.ok(r.cruise(5, 12, () => 0));
  for (const low of [true, false]) {
    for (let k = 0; k < 240 && r.speed() > 1.5; k++) sim.step(DT, { steer: 0, throttle: 0, brake: 0.5 });
    sim.range();
    r.go(0.5, {});
    assert.ok(!!c.crawl === low && c.water.in, low ? 'low range' : 'high range');
    lifts.push(c.water.wade.lift);
  }
  assert.ok(lifts[0] > 3000 && Math.abs(lifts[0] / lifts[1] - 1) < 0.25, lifts.map(Math.round).join(', '));
  assert.ok(r.cruise(5, 40, () => 0) && Math.abs(r.off()) < 1);
});
