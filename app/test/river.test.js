// Water: how much a truck floats against UNSW's full-size tests, how it slows, waves that run as fast as real ones, and the River Crossing of the off-road park.
import assert from 'node:assert/strict';
import test from 'node:test';
import { CRAWLERS, createCrawler } from '../src/physics/crawler.js';
import { FORDS, LEVEL, PLAIN, RIVER, acrossAt, currentAt, depthAt, fordAt, inRiver, riverShare } from '../src/physics/river.js';
import { createSim } from '../src/physics/sim.js';
import { trackQuery } from '../src/physics/track.js';
import { CELL, CELLS, RING, RINGS, createRipples, createWade, createWaves } from '../src/physics/water.js';
import { data } from './load.js';

const M = 10.168, METRE = 10.17, DT = 1 / 120, [BRONCO, RAPTOR] = Object.keys(CRAWLERS), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), turnTo = a => Math.atan2(Math.sin(a), Math.cos(a));

/** A truck on level ground under this much water, without the game. */
function standing(truck, level, speed = 0) {
  const s = createCrawler(truck, M, () => 0);
  Object.assign(s, { grip: 0.51, range: 'high' });
  s.place(0, 0, 0, speed);
  s.water = Object.assign(createWade(truck, M), { level });
  return { s, run(seconds, gas = 0, brake = 0) { for (let i = 0; i < seconds * 960; i++) s.step(1 / 960, gas, brake, 0); return s; } };
}
const load = (s, a, b) => s.hubs.slice(a, b).reduce((sum, h) => sum + h.load, 0) / 9.81;

test('a truck like the Nissan Patrol of UNSW lifts its back wheels in about 0.95 m of water', () => { // WRL TR 2017/07: 2,478 kg, floor at 0.50 m
  const patrol = { ...CRAWLERS[BRONCO], mass: 2478, front: 0.48, clear: 0.24, width: 1.93, wheels: { front: 16, back: -14.2, side: 8, radius: 0.395 * M }, bumpers: { front: [0.8, 0.5], back: [1.1, 0.5] } };
  const back = deep => load(standing(patrol, deep).run(5, 0, 1), 2, 4);
  assert.ok(back(0.8) > 200, `${back(0.8).toFixed(0)} kg at 0.8 m`);
  assert.ok(back(1) < 60, `${back(1).toFixed(0)} kg at 1 m`);
});

test('water takes weight off the wheels and holds the truck back, more the deeper it is', () => {
  for (const id of [BRONCO, RAPTOR]) {
    const T = CRAWLERS[id], [dry, shallow, deep] = [-1, 0.3, 0.75].map(h => load(standing(T, h).run(4, 0, 1), 0, 4) / T.mass);
    assert.ok(Math.abs(dry - 1) < 0.02 && shallow > 0.9 && deep > 0.35 && deep < 0.6, `${id}: ${[dry, shallow, deep].map(v => v.toFixed(2))} of its weight`);
    const [fast, slow] = [0.3, 0.75].map(h => standing(T, h).run(12, 1).speed() * 2.237);
    assert.ok(fast > 18 && fast < 32 && slow > 5 && slow < 11, `${id} full gas: ${fast.toFixed(1)} mph in 12 inches, ${slow.toFixed(1)} in 30`);
  }
});

test('waves run at the square root of g times the depth, and no water gets lost', () => {
  for (const deep of [0.3, 0.75]) {
    const w = createWaves({ depth: (x, z) => Math.max(Math.abs(x), Math.abs(z)) < 13 ? deep : 0 }), mid = CELLS / 2, sum = () => w.high.reduce((a, b) => a + b, 0), press = createWade(CRAWLERS[BRONCO], M);
    w.follow(0, 0);
    w.step(DT, { x: 0, z: 0, cos: 1, sin: 0, wade: press, bottom: 1, whole: 0, wet: true }); // wakes the water
    for (let j = 0; j < CELLS; j++) for (let i = 0; i < CELLS; i++) if (w.deep[j * CELLS + i]) w.high[j * CELLS + i] = 0.05 * Math.exp(-(((i - mid) * CELL) ** 2)); // a ridge from side to side
    const before = sum(), crest = () => { let best = mid + 6; for (let i = mid + 6; i < CELLS - 12; i++) if (w.high[mid * CELLS + i] > w.high[mid * CELLS + best]) best = i; return (best - mid) * CELL; };
    for (let k = 0; k < 120 * 2; k++) w.step(DT, null);
    const a = crest(); for (let k = 0; k < 120; k++) w.step(DT, null);
    const speed = crest() - a, real = Math.sqrt(9.81 * deep);
    assert.ok(Math.abs(speed / real - 1) < 0.15, `${speed.toFixed(2)} m/s in ${deep} m, really ${real.toFixed(2)}`);
    assert.ok(Math.abs(sum() / before - 1) < 0.03, `${(sum() / before * 100).toFixed(1)}% of the water is left`);
  }
});

test('a floating truck paddles at walking pace and turns a little; standing on its wheels it does not', () => { // an Argo, 549 kg on eight paddle tyres, does 3 mph
  for (const id of [BRONCO, RAPTOR]) {
    const swim = (steer, gas = 1) => { const { s, run } = standing(CRAWLERS[id], 1.45); run(3); s.most = 2; let yaw = 0; for (let i = 0; i < 960 * 6; i++) { s.step(1 / 960, gas, 0, steer); yaw += s.wz / 960; } return [s.speed() * 2.237, yaw * 180 / Math.PI, s.gear]; };
    const [ahead, straight, gear] = swim(0), [, left] = swim(0.5), [, right] = swim(-0.5), [idle] = swim(0, 0);
    assert.ok(ahead > 1 && ahead < 3 && Math.abs(idle) < 1 && Math.abs(straight) < 2, `${id}: ${ahead.toFixed(1)} mph, ${idle.toFixed(1)} without gas`);
    assert.ok(left > 12 && left < 90 && Math.abs(left + right) < 5, `${id} turns ${left.toFixed(0)} and ${right.toFixed(0)} degrees in 6 s`);
    assert.ok(gear <= 2);
  }
});

test('each wheel leaves a wake that trails behind it in a V and goes away', () => {
  const waves = createWaves({ depth: () => 0.3 }), r = createRipples(waves), v = 1.6, size = () => Math.max(...r.high.map(Math.abs)), at = (x, z) => Math.abs(r.high[Math.floor((z - r.z0) / RING) * RINGS + Math.floor((x - r.x0) / RING)]);
  waves.follow(0, 0); r.follow(0, 0);
  const roll = (x, speed) => r.step(DT, [{ x, z: 0, cos: 1, sin: 0, deep: 0.3, v: speed, spin: 0, spray: 0 }], 0.45, () => 0.5);
  for (let t = 0; t < 1; t += DT) roll(0, 0);
  assert.ok(size() < 1e-6, 'a wheel that stands makes no waves');
  for (let t = 0; t < 2.5; t += DT) roll(v * t, v);
  const ahead = Math.max(...[1, 1.5, 2].map(d => at(4 + d, 0))), side = Math.max(...Array.from({ length: 30 }, (_, k) => at(2.5, k * 0.1))), far = at(2.5, 2.5);
  assert.ok(ahead < 1e-4 && side > 0.005 && far < 1e-3 && size() <= 0.15, [ahead, side, far, size()].join(' '));
  for (let t = 0; t < 5; t += DT) r.step(DT, [], 0.45, () => 0.5);
  assert.ok(size() < 0.01, `${size()} m are left after 5 s`);
});

/** A run at the river. at: a ford and how far before the middle of the river, or a point and heading. */
function drive(car, at) {
  const said = [], sim = createSim({ ...data, random: () => 0.5, onEvent: (type, d) => { if (type === 'error') throw d.error; if (d?.text) said.push(d.text); } });
  sim.start({ car, track: 'park', mode: 'ta' });
  const c = sim.state, [x, y, a] = at;
  Object.assign(c, { cd: 0, x, y, a, z: null, vx: 0, vy: 0, wheels: null, gi: trackQuery(sim, sim.track, x, y).mi });
  return { sim, c, said, step: input => sim.step(DT, { steer: 0, throttle: 0, brake: 0, hand: false, ...input }) };
}

test('both trucks get through both fords, and the waves stay in the river', () => {
  for (const car of [BRONCO, RAPTOR]) for (const ford of FORDS) {
    const at = fordAt(ford, -26), way = ford.back ? -1 : 1, r = drive(car, at), { c } = r;
    let on = 0, k = 0;
    for (; k < 40 / DT && on < 48; k++) {
      const da = turnTo(c.a - at[2]), off = (c.y - at[1]) * way, slow = 8 - (c.crawl ? c.crawl.speed() * 2.237 : 0);
      r.step({ steer: clamp(-da * 2.5 - off * 0.03, -1, 1), throttle: clamp(slow * 0.3 + 0.25, 0, 1) * (slow > 0) });
      on = (c.x - at[0]) * way / METRE;
      if (k % 30 === 0) for (const h of c.water?.waves.high || []) assert.ok(h > -0.8 && h <= 0.5);
    }
    assert.ok(on >= 48, `${car} gets ${on.toFixed(0)} m far in the ${ford.id} ford`);
    assert.ok(Math.abs(c.y - at[1]) / METRE < 1.5, 'the current does not take it away');
    for (let q = 0; q < 120; q++) r.step({ brake: 1 });
    assert.ok(r.said.some(t => t.startsWith('Through ')), r.said.join(' | '));
    assert.ok(!c.crawl.water.lift, 'on land it is dry');
  }
});

test('downstream of the deep ford a truck floats away with the current, and RECOVER brings it back', () => {
  const [x, y] = fordAt(FORDS[1], 0), z = y / METRE + 22, r = drive(BRONCO, [x, z * METRE, 0]), { c } = r;
  assert.ok(depthAt(x / METRE, z) > 1.2 && currentAt(x / METRE, z)[1] > 0.1);
  for (let k = 0; k < 6 / DT; k++) r.step({});
  assert.ok(r.said.some(t => t.startsWith('Floating')), r.said.join(' | '));
  assert.ok(c.y / METRE - z > 0.4, `it drifted ${(c.y / METRE - z).toFixed(2)} m`);
  for (let k = 0; k < 8 / DT; k++) { r.step({ throttle: 1 }); assert.ok(c.gear <= 3, `gear ${c.gear}`); }
  r.sim.reset();
  for (let k = 0; k < 1 / DT; k++) r.step({});
  assert.ok(r.sim.track.park.edge(c.x, c.y) < 0);
});

test('the river lies in the plain of the park without a step, and the rest of the water there stands still', () => {
  const sim = createSim(data);
  sim.start({ car: BRONCO, track: 'park', mode: 'ta' });
  const { park, water } = sim.track, high = (x, z) => park.height(x * METRE, z * METRE) / METRE;
  assert.ok(LEVEL < 0 && Math.abs(depthAt(...fordAt(FORDS[0], 0).map(v => v / METRE)) - 0.3) < 0.03 && Math.abs(depthAt(...fordAt(FORDS[1], 0).map(v => v / METRE)) - 0.75) < 0.03);
  for (let z = RIVER.from - 20; z < RIVER.to + 20; z += 3.7) for (let x = 660; x < 900; x += 2.9) {
    const h = high(x, z), wet = water.depth(x, z);
    if (riverShare(x, z)) for (const [dx, dz] of [[0.5, 0], [0, 0.5]]) assert.ok(Math.abs(high(x + dx, z + dz) - h) < 0.45, `a step at ${x}, ${z}: ${h.toFixed(2)}, ${high(x + dx, z + dz).toFixed(2)}`);
    if (riverShare(x, z) === 1) assert.ok(Math.abs(wet - depthAt(x, z)) < 0.01, `${wet} m of water at ${x}, ${z}, not ${depthAt(x, z)}`);
    if (!inRiver(x, z)) assert.equal(wet, 0, `a puddle at ${x}, ${z}`);
    if (wet > 0) { const [a, b] = acrossAt(z); assert.ok(x > a && x < b && Math.abs(water.levelAt(x, z) - PLAIN - LEVEL) < 1e-9, `water beyond the banks at ${x}, ${z}`); assert.ok(water.flows(x, z)); }
  }
  assert.deepEqual([water.current(262, 748), water.flows(262, 748)], [[0, 0], false], 'the lake');
  assert.ok(water.depth(262, 748) > 0 && water.levelAt(262, 748) === park.level);
});
