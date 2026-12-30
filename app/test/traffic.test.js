// The traffic of Woodward Avenue: it keeps its lanes and distance, stops at the lights, never stands in another car, can be hit and drives on.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { readPart } from '../src/core/model.js';
import { BODIES } from '../src/modes/traffic-bodies.js';
import { openTraffic } from '../src/modes/traffic-door.js';
import * as traffic from '../src/modes/traffic.js';
import { bounce, boxOf, overlap, touch, touchRound } from '../src/physics/boxes.js';
import { createSim } from '../src/physics/sim.js';
import { lampAt } from '../src/physics/signals.js';
import * as countryside from '../src/world/build/countryside.js';
import { buildWorld } from '../src/world/build/scene.js';
import { CARS } from '../../tools/traffic/cars.mjs';
import { data } from './load.js';

openTraffic(traffic);
const M = 10.17, MPH = 1 / 0.22, STEP = 1 / 120, IDLE = { throttle: 0, brake: 0, steer: 0 };
/** An old generator, so that every run of the tests meets the same cars. */
const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function cruise(seed, car = 'mustang') { const old = Math.random; Math.random = dice(seed); try { const sim = createSim(data); sim.start({ car, track: 'woodward', mode: 'ta', practice: true }); return sim; } finally { Math.random = old; } }
const there = c => c.bots.filter(b => !b.gone), loop = (d, long) => d - Math.floor(d / long + 0.5) * long;
/** Hands on the wheel in the middle of a lane. */
function driver(sim, mph, off = 18.5) {
  const c = sim.state, T = sim.track, { W, me } = c.town, i = (me.i + Math.round((45 + c.sp * 0.5) / (W.long / W.n))) % W.n, p = T.pts[i], q = T.nrm[i], e = Math.atan2(p[1] + q[1] * off - c.y, p[0] + q[0] * off - c.x) - c.a;
  const next = Math.min(...there(c).map(b => { const dx = b.x - c.x, dy = b.y - c.y, far = dx * Math.cos(c.a) + dy * Math.sin(c.a); return far > 0 && Math.abs(dy * Math.cos(c.a) - dx * Math.sin(c.a)) < 26 ? far - 60 - Math.max(0, c.sp - b.v) * 1.5 : 1e9; })); // it does not drive into who waits
  if (next < 20) return { steer: 0, throttle: 0, brake: 1 };
  return { steer: Math.max(-1, Math.min(1, Math.atan2(Math.sin(e), Math.cos(e)) * 2.2)), throttle: c.sp < mph * MPH ? 0.6 : 0, brake: c.sp > mph * MPH + 14 ? 0.6 : 0 };
}
/** Drives and watches. Returns what went wrong. */
function watch(sim, seconds, input) {
  const c = sim.state, { W } = c.town, seen = { red: 0, lights: 0, deep: 0, wide: 0, hits: 0, moved: 0, most: 0 };
  for (let k = 0; k < seconds * 120; k++) {
    const before = c.bots.map(b => ({ s: b.s, x: b.x, y: b.y, gone: b.gone, dead: b.dead }));
    sim.step(STEP, input(k));
    c.bots.forEach((b, i) => {
      const a = before[i]; if (a.gone || b.gone || Math.hypot(a.x - b.x, a.y - b.y) > 60) return;
      assert.ok(Number.isFinite(b.x + b.y + b.a + b.vx + b.vy), b.car.id);
      seen.moved += Math.hypot(a.x - b.x, a.y - b.y); if (b.dead > 0 && !(a.dead > 0)) seen.hits++;
      if (Math.abs(b.off) + b.spread > W.hw + 3) seen.wide++;
      for (const stop of W.stops) { const was = loop(stop.s - a.s, W.long) - b.reach, now = loop(stop.s - b.s, W.long) - b.reach; if (was > 0 && was < 400 && now <= 0) { seen.lights++; if (lampAt(c.signalT - stop.begins, stop.side) === 'red') seen.red++; } }
    });
    if (k % 6) continue;
    const boxes = [...there(c), { x: c.x, y: c.y, a: c.a, body: c.town.body }].map(o => boxOf(o));
    seen.most = Math.max(seen.most, boxes.length - 1);
    boxes.forEach((a, i) => boxes.slice(i + 1).forEach(b => { if (Math.hypot(a.x - b.x, a.y - b.y) < 75) seen.deep = Math.max(seen.deep, touch(a, b)?.deep || 0); }));
  }
  return seen;
}

test('a hit keeps the momentum and never gives energy, from any side', () => {
  const next = dice(5), body = { front: 25, back: 25, side: 9.5 }, energy = o => o.mass * (o.vx ** 2 + o.vy ** 2) / 2 + o.turn * o.av ** 2 / 2;
  let met = 0;
  for (let k = 0; k < 4000; k++) {
    const car = (x, y) => { const mass = 1200 + next() * 1500; return { x, y, a: next() * 6.28, vx: (next() - 0.5) * 900, vy: (next() - 0.5) * 900, av: (next() - 0.5) * 4, mass, turn: mass * 240, body }; }, A = car(0, 0), B = car((next() - 0.5) * 90, (next() - 0.5) * 90), a = boxOf(A), b = boxOf(B), hit = touch(a, b);
    assert.equal(!!hit, overlap(a, b)); if (!hit) continue;
    const p = [A.mass * A.vx + B.mass * B.vx, A.mass * A.vy + B.mass * B.vy], e = energy(A) + energy(B); if (bounce(A, B, hit)) met++;
    assert.ok(Math.abs(A.mass * A.vx + B.mass * B.vx - p[0]) + Math.abs(A.mass * A.vy + B.mass * B.vy - p[1]) < 1e-3 * (1 + Math.abs(p[0]) + Math.abs(p[1])));
    assert.ok(energy(A) + energy(B) <= e * 1.0001, `${energy(A) + energy(B)} from ${e}`);
    A.x -= hit.nx * (hit.deep + 0.01); A.y -= hit.ny * (hit.deep + 0.01); assert.ok(!overlap(boxOf(A), b), 'pushed apart by what touch() says');
  }
  assert.ok(met > 500);
  const box = boxOf({ x: 0, y: 0, a: 0, body }); assert.equal(touchRound(box, { x: 40, z: 0, r: 5 }), null);
  const pole = touchRound(box, { x: 27, z: 9, r: 5 }); assert.ok(pole.nx > 0.99 && Math.abs(pole.deep - 3) < 1e-6);
});

test('it keeps its lanes and distance, stops on red, and goes round who stands in the way', () => {
  for (const [seed, mph] of [[1, 0], [2, 25], [3, 45]]) {
    const sim = cruise(seed), c = sim.state, near = () => there(c).filter(b => Math.hypot(b.x - c.x, b.y - c.y) < 7000).length;
    assert.ok(near() > traffic.MANY * 0.8, `${near()} cars at the start`);
    const s = watch(sim, 80, () => (mph && !(c.cd > 0) ? driver(sim, mph) : IDLE));
    assert.equal(s.red, 0, `${s.red} of ${s.lights} on red`); assert.ok(s.lights > 25);
    assert.equal(s.deep, 0, 'cars in each other'); assert.equal(s.hits, 0, 'a crash by themselves'); assert.equal(s.wide, 0, 'beside the road');
    assert.ok(s.moved / M / 80 / traffic.MANY > 4, 'they drive'); assert.ok(near() > traffic.MANY * 0.7);
  }
});

test('hit by the player it is pushed, nothing goes through anything, and it drives on', () => {
  for (const [seed, from, turn, mph] of [[4, 90, 0, 70], [5, 120, Math.PI / 2, 45], [6, 160, Math.PI, 40]]) {
    const sim = cruise(seed), c = sim.state, { town } = c; watch(sim, 6, () => IDLE);
    const b = there(c).filter(o => o.v > 30 * MPH && Math.abs(o.off - o.to) < 4 && Math.abs(o.off) < 40).sort((p, q) => Math.hypot(p.x - c.x, p.y - c.y) - Math.hypot(q.x - c.x, q.y - c.y))[0], a = b.a + turn, ahead = turn && turn < 3 ? from / (mph * MPH) : 0;
    Object.assign(c, { x: b.x - Math.cos(a) * from + b.vx * ahead, y: b.y - Math.sin(a) * from + b.vy * ahead, a, vx: Math.cos(a) * mph * MPH, vy: Math.sin(a) * mph * MPH, av: 0, z: null, gi: b.i }); town.was = [c.x, c.y];
    const s = watch(sim, 4, () => ({ ...IDLE, brake: 1 }));
    assert.ok(s.hits > 0, `${turn}: no hit`); assert.ok(s.deep < 0.6, `${s.deep / M} m in each other`);
    for (let k = 0; k < 60 * 120 && b.hurt && !b.gone; k++) sim.step(STEP, { ...IDLE, brake: 1 });
    assert.ok(!b.hurt || b.gone, `${b.car.id} did not get away: ${b.off}, ${b.face}`);
  }
});

test('a wall and a pole stop it', () => {
  const sim = cruise(7), c = sim.state, T = sim.track, wall = T.colL.find(o => o.t === 1 && o.hx > 80), pole = T.colL.find(o => o.t === 0);
  for (const [x, z, reach, a] of [[wall.x, wall.z, Math.hypot(wall.hx, wall.hz) + 60, 0.3], [pole.x, pole.z, 60, 1]]) {
    const b = there(c)[0]; Object.assign(b, { x: x - Math.cos(a) * reach, y: z - Math.sin(a) * reach, a, vx: Math.cos(a) * 200, vy: Math.sin(a) * 200, av: 0, dead: 0, i: 0 });
    let least = 1e9; Object.assign(c, { x: b.x + 1000, y: b.y, z: null }); c.town.was = [c.x, c.y];
    for (let k = 0; k < 240; k++) { sim.step(STEP, IDLE); if (b.gone) break; const box = boxOf(b); for (const o of T.colL) if (Math.hypot(o.x - b.x, o.z - b.y) < 60 && o.t === 0) least = Math.min(least, -(touchRound(box, o)?.deep || 0)); }
    assert.ok(least > -0.5, `${least} in a pole`);
  }
});

test('the 15 cars: whole, light, and as large as what they hit with', () => {
  const dir = new URL('../data/traffic/', import.meta.url), ids = Object.keys(CARS); assert.equal(ids.length, 15);
  let all = 0;
  for (const id of ids) {
    const meta = JSON.parse(fs.readFileSync(new URL(`${id}.json`, dir))), packed = fs.readFileSync(new URL(`${id}.bin`, dir)), { buffer } = Uint8Array.from(gunzipSync(packed)), parts = Object.fromEntries(meta.parts.map(p => [p.name, readPart(buffer, p)])), size = n => parts[n].idx.length / 3; all += packed.length;
    assert.deepEqual(Object.keys(parts), ['body', 'wheel0', 'wheel1', 'wheel2', 'wheel3', 'far', 'tiny'], id);
    assert.ok(size('body') + 4 * size('wheel0') < 10000 && size('far') < 4800 && size('tiny') < 2400, id);
    const { front, back, side, mass } = BODIES[id], real = CARS[id]; assert.ok(Math.abs((front + back) / 10.168 * 1000 / real.long - 1) < 0.07, id); assert.ok(Math.abs(side * 2 / 10.168 * 1000 / real.wide - 1) < 0.09, `${id} ${side}`); assert.equal(mass, real.mass);
    for (const w of meta.wheels) assert.ok(Math.abs(w.y - w.r) < 0.2, `${id}: a wheel that does not stand on the ground`);
  }
  assert.ok(all < 3.4e6, `${all}`);
  // those of the garage that join the traffic have simple shapes of their own as well
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.json') && !CARS[f.slice(0, -5)])) {
    const { parts } = JSON.parse(fs.readFileSync(new URL(f, dir))), size = n => parts.find(p => p.name === n).t;
    assert.ok(size('body') < 8400 && size('far') < 4200 && size('tiny') < 1100 && BODIES[f.slice(0, -5)], f);
  }
});

test('no tree stands in a sign, a traffic light, a lamp or a wall', () => {
  const sim = cruise(8), world = buildWorld({ key: 'woodward', track: sim.track, pad: sim.pad, groves: 'michigan', dressed: { country: 'royaloak' }, countryside }), boards = world.boards.map(({ corners: [a, b] }) => [(a[0] + b[0]) / 2, (a[2] + b[2]) / 2, Math.hypot(a[0] - b[0], a[2] - b[2]) / 2]);
  for (const t of world.trees) { const r = t.tall * 0.34; for (const [x, z, half] of boards) assert.ok(Math.hypot(t.x - x, t.z - z) >= r + half - 1, `a tree in a sign at ${x} ${z}`); for (const l of world.signals) assert.ok(Math.hypot(t.x - l[0], t.z - l[2]) >= r + 3); }
});
