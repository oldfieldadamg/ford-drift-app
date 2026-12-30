// The Burn Yard: its size, the trailer that cars drive under, what gives way and what does not, and the ground as it is drawn.
import test from 'node:test';
import assert from 'node:assert/strict';
import { v26Zones } from '../src/physics/score.js';
import { createSim } from '../src/physics/sim.js';
import { edgeAt } from '../src/physics/survey.js';
import { elevAt } from '../src/physics/terrain.js';
import { roadQuery } from '../src/physics/track.js';
import * as countryside from '../src/world/build/countryside.js';
import { NEAR_YARD } from '../src/world/build/burnyard.js';
import { ART, SHEET } from '../src/world/build/yard-atlas.js';
import { buildWorld } from '../src/world/build/scene.js';
import { solidOf } from '../src/world/solid.js';
import { createDrifter } from './drifter.js';
import { data } from './load.js';

const M = 10.17, CAR = 'nissan_silvia_s13_1992', sim = createSim(data), start = () => { sim.start({ car: CAR, track: 'burnyard', mode: 'drift' }); sim.state.cd = 0; return sim.state; }; start();
const T = sim.track, { core } = T.circuit, [ox, oz] = core.origin, P = (e, n) => [ox + (e - 3.2) * M, oz - (n - 14) * M], off = (x, y) => roadQuery(null, T, x, y, 900).d; // P: metres as traced on the aerial picture
const world = buildWorld({ key: 'burnyard', track: T, pad: sim.pad, zones: true, groves: 'california', dressed: { country: 'irwindale' }, countryside });
const put = (x, y, a, v = 0) => Object.assign(sim.state, { x, y, a, vx: Math.cos(a) * v, vy: Math.sin(a) * v, av: 0, z: null, wheels: null });

test('the yard is as large and as level as the real one, and the lap round the trailer stays on its asphalt', () => {
  assert.ok(Math.abs(T.len / M - 106) < 2, `${T.len / M} m`);
  const h = T.pts.map(p => elevAt(T, ...p) / M); assert.ok(Math.max(...h) - Math.min(...h) < 1.2, `${Math.max(...h) - Math.min(...h)} m`);
  for (const p of T.pts) assert.ok(edgeAt(T, ...p) < -3 * M);
  const long = core.containers.filter(c => c[3] === 40).length; assert.ok(long >= 6, `${long} containers of 40 ft`);
  assert.equal(core.motorhomes.length, 3); assert.equal(v26Zones(T).length, 0);
});

test('nothing solid stands on the lap, and the collider file is what is drawn', () => {
  const { b, c, trunks, props } = data.colliders.burnyard, now = solidOf(world);
  for (const [x, z, hx, , a] of b) for (let u = -hx; u <= hx; u += 4) assert.ok(off(x + u * Math.cos(a), z - u * Math.sin(a)) > 24, `a wall at ${x} ${z}`);
  for (const [x, z] of [...c, ...trunks]) assert.ok(off(x, z) > 40, `something at ${x} ${z}`);
  for (const p of props) assert.ok(off(p.x, p.y) > 34, `${p.kind} at ${p.x} ${p.y}, ${off(p.x, p.y).toFixed(0)}`);
  for (const p of world.people) if (Math.abs(p.y - elevAt(T, p.x, p.z)) < 5) assert.ok(off(p.x, p.z) > 36, `somebody at ${p.x} ${p.z}`);
  assert.deepEqual([now.b.length, now.c.length, now.trunks.length, now.props.length], [b.length, c.length, trunks.length, props.length]);
  assert.equal(data.venues?.burnyard?.things.length ?? NEAR_YARD.length, NEAR_YARD.length);
});

test('every corner that is drawn is a number', () => {
  for (const [name, { position: p }] of Object.entries(world.chunks)) for (let i = 0; i < p.length; i++) if (!Number.isFinite(p[i])) assert.fail(`${name}: corner ${i / 3 | 0}`);
  for (const v of world.art.vertices) assert.ok(Number.isFinite(v)); for (const v of world.art.ground.vertices) assert.ok(Number.isFinite(v));
});

test('the picture of the shadows covers the yard, and contact shade lies along every wall', () => {
  const [x0, z0, x1, z1, y0, y1] = world.art.still; for (const [x, z] of T.pts) { const y = elevAt(T, x, z); assert.ok(x > x0 && x < x1 && z > z0 && z < z1 && y > y0 && y < y1 - M, `${x} ${z}`); }
  for (const [x, z] of core.containers) assert.ok(x > x0 && x < x1 && z > z0 && z < z1); assert.ok(Math.max(x1 - x0, z1 - z0) < 130 * M, 'its points would be too far apart');
  assert.ok(world.art.ground.feet.length > core.containers.length + 10); for (const f of world.art.ground.feet) assert.ok(f.length === 5 && f.every(Number.isFinite));
});

test('no picture on the sheet lies over another one', () => {
  const list = Object.entries(ART); for (const [name, [x, y, w, h]] of list) { assert.ok(x >= 0 && y >= 0 && x + w <= SHEET[0] && y + h <= SHEET[1], name); for (const [other, [a, b, c, d]] of list) assert.ok(name === other || x >= a + c || a >= x + w || y >= b + d || b >= y + h, `${name} and ${other}`); }
});

test('the ground is drawn where the tyres feel it', () => {
  const far = [];
  for (const { position: p, tint } of Object.values(world.chunks)) for (let i = 0; i < p.length / 3; i++) { const x = p[i * 3], z = p[i * 3 + 2]; if (tint[i * 4 + 3] === 12 && x > core.x + 20 && z > core.z + 20 && x < core.x + core.w - 20 && z < core.z + core.h - 20 && edgeAt(T, x, z) < -12) far.push(p[i * 3 + 1] - elevAt(T, x, z)); }
  assert.ok(far.length > 1000, `${far.length} corners`); far.sort((p, q) => p - q); const at = k => far[Math.floor(far.length * k)] / M;
  assert.ok(at(0.03) > -0.03 && at(0.97) < 0.11, `${at(0.03).toFixed(3)} to ${at(0.97).toFixed(3)} m`);
});

test('a car drives under the flatbed between its legs and its wheels, and is stopped by the wheels', () => {
  const [x, z, turn] = core.trailer, along = u => [x + Math.cos(turn) * u * M, z - Math.sin(turn) * u * M], side = [Math.sin(turn), Math.cos(turn)], run = u => {
    const c = start(), [px, pz] = along(u); put(px - side[0] * 7 * M, pz - side[1] * 7 * M, Math.atan2(side[1], side[0]), 80); for (let t = 0; t < 2.2; t += 1 / 60) sim.step(1 / 60, { throttle: 0.6 }); return ((c.x - px) * side[0] + (c.y - pz) * side[1]) / M;
  };
  assert.ok(run(0.6) > 4, `under the deck: ${run(0.6).toFixed(1)} m beyond it`); assert.ok(run(-5) < 0, `at its wheels: ${run(-5).toFixed(1)} m`);
});

test('things on the ground give way, containers and barriers do not', () => {
  const kinds = new Set(world.objects.map(o => o.kind)); for (const k of ['spool', 'tyres', 'bin', 'crate', 'barrier', 'fence', 'small', 'motorhome']) assert.ok(kinds.has(k), `no ${k}`);
  const c = start(), spool = data.colliders.burnyard.props.find(p => p.kind === 'spool'), a = 0.8; put(spool.x - Math.cos(a) * 60, spool.y - Math.sin(a) * 60, a, 140);
  let least = Infinity; for (let t = 0; t < 0.7; t += 1 / 60) { sim.step(1 / 60, { throttle: 0.5 }); least = Math.min(least, Math.hypot(c.x - spool.x, c.y - spool.y)); } assert.ok(least < 20, `stopped ${least.toFixed(0)} before the spool`);
  for (const [bx, by, turn, feet, level] of core.containers) if (feet === 40 && !level) { // straight at its long side
    const d = start(), n = [Math.sin(turn), Math.cos(turn)], mid = T.pts.reduce((s, p) => s + ((p[0] - bx) * n[0] + (p[1] - by) * n[1]) / T.pts.length, 0) > 0 ? 1 : -1; put(bx + n[0] * mid * 50, by + n[1] * mid * 50, Math.atan2(-n[1] * mid, -n[0] * mid), 130);
    for (let t = 0; t < 1; t += 1 / 60) sim.step(1 / 60, { throttle: 1 }); assert.ok(((d.x - bx) * n[0] + (d.y - by) * n[1]) * mid > 12, `through the container at ${bx} ${by}`);
  }
});

// With the real grip of 7.0 (0.8 g instead of 1.9) a circle takes longer, and full gas opens it to 17 m.
test('a car goes round the trailer without hitting it, and does doughnuts at the north end', () => {
  let c = start(); const driver = createDrifter(sim, { pace: 0.6 }); let was = driver.s, way = 0;
  for (let t = 0; t < 22; t += 1 / 60) { sim.step(1 / 60, driver.input(1 / 60)); const s = driver.s; way += ((s - was + T.len * 1.5) % T.len) - T.len / 2; was = s; }
  assert.ok(way > T.len * 1.4, `${(way / T.len).toFixed(2)} laps`);
  c = start(); put(...P(30, 0.5), 2, 30); let round = 0, far = 0, slid = 0, before = c.a; const [cx, cy] = P(29, -1);
  for (let t = 0; t < 12; t += 1 / 60) { sim.step(1 / 60, { throttle: 0.33, steer: 1, hand: t < 0.4 }); round += Math.atan2(Math.sin(sim.state.a - before), Math.cos(sim.state.a - before)); before = sim.state.a; far = Math.max(far, Math.hypot(sim.state.x - cx, sim.state.y - cy) / M); if (sim.state.drifting) slid += 1 / 60; }
  assert.ok(round / 6.283 > 1.8 && far < 12 && slid > 2, `${(round / 6.283).toFixed(1)} turns within ${far.toFixed(1)} m, ${slid.toFixed(1)} s of them counted as drifting`);
});
