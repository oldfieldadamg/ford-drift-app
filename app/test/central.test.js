// Michigan Central: the course through Roosevelt Park, its curbs, what stands around it and the ground as it is drawn.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createSim } from '../src/physics/sim.js';
import { edgeAt } from '../src/physics/survey.js';
import { elevAt } from '../src/physics/terrain.js';
import { roadQuery } from '../src/physics/track.js';
import { PIECES } from '../src/world/build/event.js';
import * as countryside from '../src/world/build/countryside.js';
import { buildWorld } from '../src/world/build/scene.js';
import { solidOf } from '../src/world/solid.js';
import { createDrifter } from './drifter.js';
import { data } from './load.js';

const M = 10.17, sim = createSim(data); sim.start({ car: 'nissan_silvia_s13_1992', track: 'mcentral', mode: 'drift' });
const T = sim.track, { core } = T.circuit, off = (x, y) => roadQuery(null, T, x, y, 900).d;
const world = buildWorld({ key: 'mcentral', track: T, pad: sim.pad, zones: true, groves: 'michigan', dressed: { country: 'corktown' }, countryside });
const inCore = (x, z, by = 20) => x > core.x + by && z > core.z + by && x < core.x + core.w - by && z < core.z + core.h - by;

test('the course is as long and as level as the real streets, and stays between the curbs', () => {
  assert.ok(Math.abs(T.len / M - 456) < 4, `${T.len / M} m`);
  const h = T.pts.map(p => elevAt(T, ...p) / M); assert.ok(Math.abs(Math.max(...h) - Math.min(...h) - 1.64) < 0.15);
  for (const p of T.pts) assert.ok(edgeAt(T, ...p) < -3 * M, `${(edgeAt(T, ...p) / M).toFixed(1)} m from the curb`);
  for (let i = 0; i < T.pts.length; i++) { const k = (i + 4) % T.pts.length, d = Math.hypot(T.pts[k][0] - T.pts[i][0], T.pts[k][1] - T.pts[i][1]); assert.ok(Math.abs(h[k] - h[i]) * M / d < 0.09, `a slope of ${(Math.abs(h[k] - h[i]) * M / d).toFixed(2)}`); }
});

test('nothing solid stands on the course, and the collider file is what is drawn', () => {
  const { b, c, trunks, props } = data.colliders.mcentral, now = solidOf(world);
  for (const [x, z, hx, , a] of b) for (let u = -hx; u <= hx; u += 8) assert.ok(off(x + u * Math.cos(a), z - u * Math.sin(a)) > 36, `a wall at ${x} ${z}`);
  for (const [x, z] of [...c, ...trunks]) assert.ok(off(x, z) > 45, `something at ${x} ${z}`);
  for (const p of props) assert.ok(off(p.x, p.y) > 40, `${p.kind} at ${p.x} ${p.y}`);
  for (const p of world.people) assert.ok(off(p.x, p.z) > 45, `somebody at ${p.x} ${p.z}`);
  assert.deepEqual([now.b.length, now.c.length, now.trunks.length, now.props.length], [b.length, c.length, trunks.length, props.length]);
});

test('the ground is drawn where the tyres feel it, within 5 cm nearly everywhere on the asphalt', () => {
  const far = [];
  for (const { position: p, tint } of Object.values(world.chunks)) for (let i = 0; i < p.length / 3; i++) if (tint[i * 4 + 3] === 12 && inCore(p[i * 3], p[i * 3 + 2]) && edgeAt(T, p[i * 3], p[i * 3 + 2]) < -12) far.push(p[i * 3 + 1] - elevAt(T, p[i * 3], p[i * 3 + 2]));
  assert.ok(far.length > 1000, `${far.length} corners`);
  far.sort((p, q) => p - q); const at = k => far[Math.floor(far.length * k)] / M;
  assert.ok(at(0.03) > -0.03 && at(0.97) < 0.11, `${at(0.03).toFixed(3)} to ${at(0.97).toFixed(3)} m`); // drawn 4 cm above it, see render/contact.js
});

test('who parks or camps in the pits stands beside the others, not in them', () => {
  assert.ok(world.parked.length > 40);
  const round = p => [-14, 0, 14].map(u => [p.x + Math.cos(p.a) * u, p.y + Math.sin(p.a) * u]);
  world.parked.forEach((p, i) => { assert.ok(off(p.x, p.y) > 60, `${p.id} on the course`); for (const q of world.parked.slice(i + 1)) for (const [x, y] of round(p)) for (const [u, v] of round(q)) assert.ok(Math.hypot(x - u, y - v) > 14, `${p.id} in ${q.id} at ${p.x} ${p.y}`); });
  assert.equal(data.venues?.mcentral?.things.length ?? PIECES.length, PIECES.length);
});

test('a driver drifts it for a minute without a spin', () => {
  sim.start({ car: 'nissan_silvia_s13_1992', track: 'mcentral', mode: 'drift' });
  const c = sim.state, driver = createDrifter(sim, { pace: 0.75 }); let slid = 0, was = driver.s, way = 0; c.cd = 0; // a simple driver: from 0.8 of the pace on, with the real grip of Drift, a hair decides whether it runs wide somewhere (0.8 to 1.8 laps in the same time); up to 0.75 it never did, with three cars
  for (let t = 0; t < 62; t += 1 / 60) { sim.step(1 / 60, driver.input(1 / 60)); if (c.drifting) slid += 1 / 60; assert.ok(Math.abs(driver.slip()) < 110, `spun at ${t.toFixed(1)} s`); const s = driver.s; way += ((s - was + T.len * 1.5) % T.len) - T.len / 2; was = s; }
  assert.ok(way > T.len * 1.3, `${(way / T.len).toFixed(2)} laps`); assert.ok(slid > 3, `${slid.toFixed(0)} s of drifting`);
});
