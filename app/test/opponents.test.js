// Race opponents and the lead car in tandem: calm steering, their own lane at the start, one side to pass on, and a hit that is only as hard as it was.
import test from 'node:test';
import assert from 'node:assert/strict';
import { lineSpeeds } from '../src/modes/opponent.js';
import { v39At } from '../src/modes/tandem.js';
import { lineGround, lineShape, racingLine } from '../src/physics/racing-line.js';
import { createSim } from '../src/physics/sim.js';
import { data, seeded } from './load.js';

const DT = 1 / 120, MPH = 0.22, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
function start(track, mode, gm) {
  const hits = [], sim = createSim({ ...data, random: seeded(3), save: { gm, opts: { time: 0 } }, onEvent: (t, d) => { if (t === 'error') throw d.error; if (t === 'hit') hits.push(d.impact * MPH); } });
  sim.start({ car: 'mustang', track, mode });
  sim.state.cd = 0;
  return { sim, c: sim.state, T: sim.track, hits };
}
const beside = (T, b) => (b.x - T.pts[b.i][0]) * T.nrm[b.i][0] + (b.y - T.pts[b.i][1]) * T.nrm[b.i][1];
const away = c => Object.assign(c, { x: 80, y: 80, vx: 0, vy: 0, z: null }); // the player is somewhere else

test('the racing line stays on the road and brakes in time', () => {
  for (const track of ['fair', 'suzuka', 'haruna']) {
    const { T } = start(track, 'ta'), line = racingLine(T), { ds, kap } = lineShape(T), ground = lineGround(T), brake = 200, speed = lineSpeeds(T, { side: () => 150, brake, top: 800 });
    assert.ok(line.every(v => Math.abs(v) <= T.width / 2 - 16), track);
    speed.forEach((v, i) => {
      assert.ok(v <= 20.01 || v * v * Math.abs(kap[i]) <= (ground ? ground.side(i, v, 150) : 150) * 1.01 + 0.5, `${track} ${i}: too fast for the corner`);
      if (i + 1 < speed.length) assert.ok(v * v - speed[i + 1] ** 2 <= 2 * (brake + (ground ? Math.max(0, ground.fall[i]) : 0)) * ds[i] * 1.01, `${track} ${i}: brakes too late`);
    });
  }
});

test('opponents leave the grid in their own lanes and steer calmly', () => {
  const { sim, c, T } = start('suzuka', 'race', { bots: 5, rLaps: 9, diff: 'hard' }), grid = c.bots.map(b => beside(T, b)), last = c.bots.map(b => ({ a: b.a, fast: 0, slow: 0, side: 0 }));
  let turns = 0;
  for (let k = 0; k < 40 / DT; k++) {
    away(c);
    sim.step(DT, {});
    if (k === 240) c.bots.forEach((b, i) => assert.ok(Math.abs(beside(T, b) - grid[i]) < 15, `${b.name}: from ${grid[i]} to ${beside(T, b)} in 2 s`));
    c.bots.forEach((b, i) => {
      const l = last[i], rate = wrap(b.a - l.a) / DT * 57.3;
      l.a = b.a;
      l.fast += (rate - l.fast) * DT / 0.05;
      l.slow += (l.fast - l.slow) * DT / 0.6;
      if (k > 360 && Math.abs(l.fast - l.slow) > 3 && Math.sign(l.fast - l.slow) !== l.side) { l.side = Math.sign(l.fast - l.slow); turns++; }
    });
  }
  const perMinute = turns / 5 / (37 / 60);
  assert.ok(perMinute < 30, `${perMinute.toFixed(0)} changes of steering a minute`); // 62 in 5.2
});

test('an opponent goes round a slow car on one side, without touching it', () => {
  const { sim, c, T, hits } = start('suzuka', 'race', { bots: 1, rLaps: 9, diff: 'hard' }), [b] = c.bots, sides = new Set();
  let s = 900;
  for (let k = 0; k < 25 / DT && b.dist < s + 200; k++) { // the player crawls along the middle at 45 mph
    s += 200 * DT;
    const p = v39At(T, s);
    Object.assign(c, { x: p.x, y: p.y, a: p.h, vx: Math.cos(p.h) * 200, vy: Math.sin(p.h) * 200, av: 0 });
    sim.step(DT, {});
    if (Math.hypot(b.x - c.x, b.y - c.y) < 60) sides.add(Math.sign(-(b.x - c.x) * Math.sin(p.h) + (b.y - c.y) * Math.cos(p.h)));
  }
  assert.ok(b.dist >= s + 200, 'it did not get past');
  assert.equal(sides.size, 1);
  assert.deepEqual(hits, []);
});

function lead(track, seconds) { // the player follows 15 m behind, out of reach
  const run = start(track, 'drift', { tandem: true }), { sim, c, T } = run, b = c.v39.b;
  run.rates = [];
  for (let k = 0; k < seconds / DT; k++) {
    const p = v39At(T, b.s - 150), a = b.a;
    Object.assign(c, { x: p.x, y: p.y, a: p.h, vx: 0, vy: 0, _v39s: b.s - 150 });
    sim.step(DT, {});
    run.rates.push(Math.abs(wrap(b.a - a)) / DT * 57.3);
  }
  return { ...run, b };
}

test('the lead car in tandem turns without jerks', () => {
  const { rates } = lead('tsukuba', 40), jumps = rates.slice(360).map((r, i, all) => Math.abs(r - (all[i - 1] ?? r))).sort((a, b) => a - b), p99 = jumps[Math.floor(jumps.length * 0.99)];
  assert.ok(p99 < 25, `${p99.toFixed(0)} degrees per second from one step to the next`); // 224 in 5.2
});

test('touching the lead car side by side is a touch, not a crash', () => {
  for (const track of ['depot', 'fair']) for (const closing of [0, 20]) {
    const { sim, c, b, hits } = lead(track, 2), h = Math.atan2(b.vy, b.vx), nx = -Math.sin(h), ny = Math.cos(h), far = c.car.wid + 0.5;
    Object.assign(c, { x: b.x + nx * far, y: b.y + ny * far, a: h, vx: b.vx - nx * closing, vy: b.vy - ny * closing, av: 0 });
    hits.length = 0;
    for (let k = 0; k < 60; k++) sim.step(DT, { throttle: 0.4 });
    assert.ok(Math.max(0, ...hits) < 15, `${track}: a hit of ${Math.max(...hits).toFixed(0)} mph`); // about 130 in 5.2
  }
});
