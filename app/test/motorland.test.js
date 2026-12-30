// MotorLand SP: the course as the laser scan has it, nothing solid on it, the ground as it is drawn, and the light copies of the cars that fill its paddock.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { Matrix4 } from 'three';
import { HOME } from '../src/core/choose.js';
import { createSim } from '../src/physics/sim.js';
import { edgeAt } from '../src/physics/survey.js';
import { elevAt } from '../src/physics/terrain.js';
import { standing } from '../src/render/contact.js';
import { createLot } from '../src/render/lot.js';
import { polesOf } from '../src/world/pole-light.js';
import * as countryside from '../src/world/build/countryside.js';
import { offFence } from '../src/world/build/motorland.js';
import { buildWorld } from '../src/world/build/scene.js';
import { solidOf } from '../src/world/solid.js';
import { createDrifter } from './drifter.js';
import { data, seeded } from './load.js';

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

const PARKED = new URL('../data/parked/', import.meta.url), parkedFile = id => { const raw = gunzipSync(fs.readFileSync(new URL(`${id}.bin`, PARKED))); return { meta: JSON.parse(fs.readFileSync(new URL(`${id}.json`, PARKED))), buffer: raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length) }; };
test('the cars of a full lot come in pieces, each in five shapes, and what one lot loads stays small', () => {
  const ids = [...new Set(world.parked.map(p => p.id))], all = fs.readdirSync(PARKED); assert.equal(ids.length, 6, ids.join());
  for (const id of ids) {
    const { meta } = parkedFile(id), t = Object.fromEntries(meta.parts.map(p => [p.name, p.t]));
    for (const piece of meta.cloth ? ['body'] : ['body', 'wheel']) for (let k = 0; k < 5; k++) { assert.ok(t[`${piece}${k}`], `${id} without ${piece}${k}`); if (k) assert.ok(t[`${piece}${k}`] < t[`${piece}${k - 1}`], `${id}: ${piece}${k} has no fewer triangles`); }
    if (!meta.cloth) for (const piece of ['panes', 'inside']) assert.ok(t[`${piece}0`] && t[`${piece}1`] && !t[`${piece}2`], `${id}: ${piece}`);
  }
  for (const p of world.parked) if (p.rim) assert.ok(parkedFile('rims').meta.parts.some(q => q.name === `${p.rim.name}0`), p.rim.name);
  const heavy = all.filter(f => !f.endsWith('.json')).reduce((n, f) => n + fs.statSync(new URL(f, PARKED)).size, 0); assert.ok(heavy < 2.5e6, `${(heavy / 1e6).toFixed(2)} MB`);
});

test('a full lot stays within its triangles, near cars are whole, and a shoved one goes along', () => {
  const ids = [...new Set(world.parked.map(p => p.id))], lot = createLot(Object.fromEntries(ids.map(id => [id, parkedFile(id)])), parkedFile('rims'), world.parked.map(p => ({ ...p, pose: standing(p) })), false);
  const [solids, , shadows] = lot.meshes, SLOTS = 7, of = n => solids.getGeometryRangeAt(solids.getGeometryIdAt(n * SLOTS)).count / 3;
  const { x, y, z } = world.parked[0], from = (dx, h, dy) => { for (let i = 0; i < 60; i++) lot.update({ eye: [x + dx, z + h, y + dy], target: [x, z + 6, y], fov: 50 }); return lot.drawn; };
  for (const eye of [[-60, 20, 0], [60, 20, 60], [0, 160, -400], [900, 40, 900]]) { const n = from(...eye); assert.ok(n < 150e3, `${eye}: ${Math.round(n)} triangles`); assert.ok(world.parked.every((_, k) => solids.getVisibleAt(k * SLOTS)), 'every car is there'); }
  from(-50, 12, 0); const near = of(0); from(-900, 30, 0); assert.ok(near > 3000 && of(0) < near / 3, `${near} and ${of(0)}`);
  const before = lot.moved, pose = { ...lot.cars[0].pose, x: x + 30 }, at = new Matrix4(); lot.move(0, pose); solids.getMatrixAt(0, at); assert.ok(lot.moved > before && Math.abs(at.elements[12] - x - 30) < 0.01); shadows.getMatrixAt(0, at); assert.ok(Math.abs(at.elements[12] - x - 30) < 0.01, 'its shadow too');
});

test('the lamps beside the pits do not outshine the others', () => {
  const lamps = polesOf(world.objects, T.pts, (x, y) => elevAt(T, x, y)); assert.ok(lamps.length > 2);
  for (const l of lamps) assert.ok(l.power > 0 && l.power <= 1, `${l.power}`);
});

test('a driver drifts it for a minute without a spin', () => {
  let slid = 0, laps = 0; // mean of six starts: the same simple driver slides 5 to 12 s, depending on how the first bend begins, and now and then it ends against a fence, which it cannot leave backwards
  for (const start of [1, 2, 3, 4, 5, 6]) {
    const sim = createSim({ ...data, random: seeded(start) }); sim.start({ car: CAR, track: 'motorland', mode: 'drift' });
    const c = sim.state, driver = createDrifter(sim, { pace: 0.9 }); let was = driver.s, way = 0; c.cd = 0;
    for (let t = 0; t < 62; t += 1 / 60) { sim.step(1 / 60, driver.input(1 / 60)); if (c.drifting) slid += 1 / 360; assert.ok(Math.abs(driver.slip()) < 110, `spun at ${t.toFixed(1)} s`); const s = driver.s; way += ((s - was + T.len * 1.5) % T.len) - T.len / 2; was = s; }
    laps += way / T.len / 6;
  }
  assert.ok(laps > 0.55, `${laps.toFixed(2)} laps`);
  assert.ok(slid > 6, `${slid.toFixed(1)} s of drifting`);
});

test('no parked car sticks through a fence', () => {
  const { fence, boards } = JSON.parse(fs.readFileSync(new URL('../../tools/survey/motorland-site.json', import.meta.url))).site, lines = [fence.sheets, fence.patchy, fence.south, boards], cars = world.parked.filter(p => p.lot); let near = 0;
  assert.ok(cars.length > 130, `${cars.length}`);
  for (const { x, y, a } of cars) for (const [u, v] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    const px = x + Math.cos(a) * 23 * u - Math.sin(a) * 8.5 * v, pz = y + Math.sin(a) * 23 * u + Math.cos(a) * 8.5 * v;
    for (const line of lines) for (let i = 1; i < line.length; i++) {
      const [[ax, az], [bx, bz]] = [line[i - 1], line[i]], side = (qx, qz) => (qx - ax) * (bz - az) - (qz - az) * (bx - ax), l = Math.hypot(bx - ax, bz - az), t = ((px - ax) * (bx - ax) + (pz - az) * (bz - az)) / l / l;
      if (t < 0 || t > 1) continue; if (Math.abs(side(px, pz)) / l < 12) near++;
      assert.ok(side(px, pz) * side(x, y) > 0 || Math.abs(side(x, y)) / l > 60, `the car at ${x.toFixed(0)}, ${y.toFixed(0)}`);
    }
  }
  assert.ok(near > 10, `${near} corners near a fence`);
  assert.deepEqual(offFence(lines, 1000, 1800, 0.3, 23, 9), [1000, 1800]); // far from all of them
});
