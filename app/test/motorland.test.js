// MotorLand SP: the course as the laser scan has it, nothing solid on it, the ground as it is drawn, and the light copies of the cars that fill its paddock.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { HOME } from '../src/core/choose.js';
import { createSim } from '../src/physics/sim.js';
import { edgeAt } from '../src/physics/survey.js';
import { elevAt } from '../src/physics/terrain.js';
import { polesOf } from '../src/world/pole-light.js';
import * as countryside from '../src/world/build/countryside.js';
import { buildWorld } from '../src/world/build/scene.js';
import { solidOf } from '../src/world/solid.js';
import { createDrifter } from './drifter.js';
import { data } from './load.js';

const M = 10.17, CAR = 'nissan_silvia_s13_1992', sim = createSim(data); sim.start({ car: CAR, track: 'motorland', mode: 'drift' });
const T = sim.track, venue = data.venues?.motorland, world = buildWorld({ key: 'motorland', track: T, pad: sim.pad, zones: true, groves: 'japan', dressed: { country: venue?.country || 'japan' }, countryside });
const fromLap = (x, y) => T.pts.reduce((d, p) => Math.min(d, Math.hypot(p[0] - x, p[1] - y)), Infinity);

test('Drift starts on it, and it is as long and as level as the real course', () => {
  assert.equal(HOME, 'motorland');
  const h = T.pts.map(p => elevAt(T, ...p) / M), high = Math.max(...h) - Math.min(...h);
  assert.ok(Math.abs(T.len / M - 1064) < 6, `${(T.len / M).toFixed(0)} m`); assert.ok(Math.abs(high - 3.7) < 0.3, `${high.toFixed(2)} m up and down`);
  for (const p of T.pts) assert.ok(edgeAt(T, ...p) < -1.5 * M, `${(edgeAt(T, ...p) / M).toFixed(1)} m from the edge`);
});

test('nothing solid stands on the lap, and the collider file is what is drawn', () => {
  const { b, c, trunks, props } = data.colliders.motorland, now = solidOf(world), near = [];
  for (const [x, z, hx, hz, a] of b) if (Math.min(hx, hz) < 3000) for (let u = -hx; u <= hx; u += 8) { const d = fromLap(x + u * Math.cos(a), z - u * Math.sin(a)); if (d < 34) near.push(`a box at ${x} ${z}: ${d.toFixed(0)}`); }
  for (const [x, z] of [...c, ...trunks]) if (fromLap(x, z) < 45) near.push(`something round at ${x} ${z}`);
  for (const p of props) if (fromLap(p.x, p.y) < 36) near.push(`${p.kind} at ${p.x} ${p.y}: ${fromLap(p.x, p.y).toFixed(0)}`);
  for (const p of world.people) if (fromLap(p.x, p.z) < 50) near.push(`somebody at ${p.x} ${p.z}`);
  for (const p of world.parked) if (fromLap(p.x, p.y) < 60) near.push(`${p.id} at ${p.x} ${p.y}`);
  assert.deepEqual(near, []);
  assert.deepEqual([now.b.length, now.trunks.length], [b.length, trunks.length]);
});

test('the asphalt is drawn where the tires feel it', () => {
  const far = [];
  for (const [name, { position: p, tint }] of Object.entries(world.chunks)) if (!/^(rough|small|far)/.test(name)) for (let i = 0; i < p.length / 3; i++) if (tint[i * 4 + 3] === 12 && edgeAt(T, p[i * 3], p[i * 3 + 2]) < -12) far.push((p[i * 3 + 1] - elevAt(T, p[i * 3], p[i * 3 + 2])) / M);
  far.sort((a, b) => a - b); const at = k => far[Math.floor(far.length * k)];
  assert.ok(far.length > 1000, `${far.length} corners`); assert.ok(at(0.03) > -0.03 && at(0.97) < 0.11, `${at(0.03).toFixed(3)} to ${at(0.97).toFixed(3)} m`);
});

test('the paddock is full, and its cars stand beside each other', () => {
  assert.ok(world.parked.length > 100, `${world.parked.length} cars`);
  const round = p => [-13, 0, 13].map(u => [p.x + Math.cos(p.a) * u, p.y + Math.sin(p.a) * u]), inside = [];
  world.parked.forEach((p, i) => { for (const q of world.parked.slice(i + 1)) if (Math.hypot(p.x - q.x, p.y - q.y) < 50 && round(p).some(([x, y]) => round(q).some(([u, v]) => Math.hypot(x - u, y - v) < 12))) inside.push(`${p.id} in ${q.id} at ${p.x} ${p.y}`); });
  assert.deepEqual(inside, []);
});

test('the cars of a full lot have light shapes of their own, one for every distance', () => {
  const dir = new URL('../data/parked/', import.meta.url), ids = fs.readdirSync(dir).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5));
  assert.equal(ids.length, 4);
  for (const id of ids) {
    const meta = JSON.parse(fs.readFileSync(new URL(`${id}.json`, dir))), text = JSON.stringify(meta);
    for (const shape of ['far', 'tiny', 'speck']) assert.ok(text.includes(`"${shape}`), `${id} without ${shape}`);
    assert.ok(fs.statSync(new URL(`${id}.bin`, dir)).size + fs.statSync(new URL(`${id}.webp`, dir)).size < 330e3, `${id} is too heavy`);
  }
});

test('the lamps beside the pits do not outshine the others', () => {
  const lamps = polesOf(world.objects, T.pts, (x, y) => elevAt(T, x, y)); assert.ok(lamps.length > 2);
  for (const l of lamps) assert.ok(l.power > 0 && l.power <= 1, `${l.power}`);
});

test('a driver drifts it for a minute without a spin', () => {
  sim.start({ car: CAR, track: 'motorland', mode: 'drift' });
  const c = sim.state, driver = createDrifter(sim, { pace: 0.9 }); let slid = 0, was = driver.s, way = 0; c.cd = 0;
  for (let t = 0; t < 62; t += 1 / 60) { sim.step(1 / 60, driver.input(1 / 60)); if (c.drifting) slid += 1 / 60; assert.ok(Math.abs(driver.slip()) < 110, `spun at ${t.toFixed(1)} s`); const s = driver.s; way += ((s - was + T.len * 1.5) % T.len) - T.len / 2; was = s; }
  assert.ok(way > T.len * 0.55, `${(way / T.len).toFixed(2)} laps`); assert.ok(slid > 7, `${slid.toFixed(0)} s of drifting`);
});
