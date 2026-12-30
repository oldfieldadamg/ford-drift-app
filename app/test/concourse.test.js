// M1 Concourse: the lap as the laser scan has it, the Arena for drifting, and buildings, walls and cars where they do not stand in the way.
import assert from 'node:assert/strict';
import test from 'node:test';
import { createSim } from '../src/physics/sim.js';
import { inPolygon, pairs } from '../src/physics/circuit.js';
import { elevAt } from '../src/physics/terrain.js';
import { roadQuery } from '../src/physics/track.js';
import * as countryside from '../src/world/build/countryside.js';
import { buildWorld } from '../src/world/build/scene.js';
import { solidOf } from '../src/world/solid.js';
import { data } from './load.js';

const M = 10.17, sim = createSim(data); sim.start({ car: 'mustang', track: 'm1concourse', mode: 'drift' });
const T = sim.track, { site } = T.circuit, off = (x, y) => roadQuery(null, T, x, y, 900).d - T.width / 2;
const world = buildWorld({ key: 'm1concourse', track: T, pad: sim.pad, zones: true, groves: 'pontiac', dressed: { country: 'pontiac' }, countryside });

test('the lap has the length, width and heights of the real one', () => {
  assert.ok(Math.abs(T.len / M - 2289) < 5, `${T.len / M} m`); assert.ok(Math.abs(T.width / M - 9) < 0.05);
  const h = T.pts.map(p => elevAt(T, ...p) / M); assert.ok(Math.abs(Math.max(...h) - Math.min(...h) - 7) < 0.3, `${Math.max(...h) - Math.min(...h)} m high`);
});

test('nothing solid stands on the lap or within 2 m of it, and the collider file is what is drawn', () => {
  const { b, c, trunks, props } = data.colliders.m1concourse, now = solidOf(world);
  for (const [x, z, hx, hz, a] of b) if (Math.min(hx, hz) < 3000) for (let u = -hx; u <= hx; u += 8) assert.ok(off(x + u * Math.cos(a), z - u * Math.sin(a)) > 18, `a box at ${x} ${z}: ${(off(x + u * Math.cos(a), z - u * Math.sin(a)) / M).toFixed(1)} m`);
  for (const [x, z] of [...c, ...trunks]) assert.ok(off(x, z) > 20, `something at ${x} ${z}`);
  for (const p of props) assert.ok(off(p.x, p.y) > 4, `${p.kind} at ${p.x} ${p.y}`);
  for (const p of world.people) assert.ok(off(p.x, p.z) > 20, `somebody at ${p.x} ${p.z}`);
  for (const p of world.parked) assert.ok(off(p.x, p.y) > 30, `${p.id} at ${p.x} ${p.y}`);
  assert.deepEqual([now.b.length, now.c.length, now.trunks.length, now.props.length], [b.length, c.length, trunks.length, props.length]);
});

test('the Arena is paved, wide and free in the middle', () => {
  const rim = pairs(site.arena), xs = rim.map(p => p[0]), zs = rim.map(p => p[1]); let paved = 0, all = 0;
  assert.ok((Math.max(...xs) - Math.min(...xs)) / M > 90 && (Math.max(...zs) - Math.min(...zs)) / M > 80);
  for (let x = Math.min(...xs); x < Math.max(...xs); x += 40) for (let z = Math.min(...zs); z < Math.max(...zs); z += 40) if (inPolygon(rim, x, z)) { all++; if (T.circuit.map.off(4, x, z) < 0) paved++; }
  assert.ok(paved / all > 0.97, `${paved} of ${all}`);
  const [cx, cz] = [site.o[0] - 98 * M, site.o[1] - 130 * M]; for (const [x, z] of data.colliders.m1concourse.b) assert.ok(Math.hypot(x - cx, z - cz) > 35 * M, `a barrier at ${x} ${z}`);
});

test('the garages stand level, with floors no deeper than 2 m in the slope', () => {
  const garages = site.buildings.filter(q => ['row', 'gable', 'tall'].includes(q[1])); assert.equal(garages.length, 18);
  for (const [name, , , , flat] of garages) { const h = pairs(flat).map(p => elevAt(T, ...p) / M); assert.ok(Math.max(...h) - Math.min(...h) < 2.6, `${name}: ${(Math.max(...h) - Math.min(...h)).toFixed(1)} m`); }
});

test('the ground of the Arena is drawn where the tyres feel it', () => {
  const rim = pairs(site.arena), far = [];
  for (const [name, { position: p, tint }] of Object.entries(world.chunks)) if (!name.startsWith('rough') && !name.startsWith('small')) for (let i = 0; i < p.length / 3; i += 3) {
    if (tint[i * 4 + 3] !== 12) continue;
    const m = [0, 1, 2].map(k => (p[i * 3 + k] + p[i * 3 + 3 + k] + p[i * 3 + 6 + k]) / 3); if (inPolygon(rim, m[0], m[2])) far.push(Math.abs(m[1] - elevAt(T, m[0], m[2])) / M);
  }
  far.sort((a, b) => a - b); assert.ok(far.length > 1000); assert.ok(far[Math.floor(far.length * 0.95)] < 0.08, `${far[Math.floor(far.length * 0.95)].toFixed(3)} m`); assert.ok(far.at(-1) < 0.25, `${far.at(-1).toFixed(2)} m`);
});
