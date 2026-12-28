// What the scenery's looks may not change: where walls, trees and light stand. The numbers behind them need no screen.
import assert from 'node:assert/strict';
import test from 'node:test';
import { MeshB } from '../src/world/build/mesh.js';
import { createSim } from '../src/physics/sim.js';
import { elevAt } from '../src/physics/terrain.js';
import { createCarShade } from '../src/render/car-shade.js';
import { v30Ground } from '../src/world/build/mountain.js';
import { lampPools } from '../src/world/lamp-light.js';
import { data, seeded } from './load.js';

test('a round bush has the shape and the random numbers of a rock, only other light', () => {
  const make = round => { let k = 0, m = new MeshB(); m.blob(5, 6, 7, 10, 8, 10, 9, [0.2, 0.4, 0.2], 0, () => (k = (k * 7 + 3) % 11) / 11, round); return [m.a, k]; };
  const [flat, a] = make(false), [round, b] = make(true);
  assert.equal(a, b);
  for (let i = 0; i < flat.length; i++) if (i % 12 < 3 || i % 12 > 5) assert.equal(flat[i], round[i]);
  for (let i = 0; i < round.length; i += 12) assert.ok(Math.abs(Math.hypot(...round.slice(i + 3, i + 6)) - 1) < 1e-9);
});

test('every light tower has a pool of light, nothing else does, and it follows the hills', () => {
  const objects = [{ kind: 'light', x: 300, y: 0 }, { kind: 'flag', x: 0, y: 0 }], road = [[0, 0], [1000, 0]];
  const flat = lampPools(objects, road, null), hilly = lampPools(objects, road, x => x / 10);
  assert.equal(flat.place.length / 3, 6);
  assert.equal(hilly.place.length / 3, 6 * 36);
  let middle = 0;
  for (let i = 0; i < flat.place.length; i += 3) { middle += flat.place[i] / 6; assert.equal(flat.place[i + 1], 1); }
  assert.ok(middle > 100 && middle < 300, 'between the tower and the road');
  for (let i = 0; i < hilly.place.length; i += 3) assert.ok(Math.abs(hilly.place[i + 1] - hilly.place[i] / 10 - 1) < 0.001);
  assert.equal(lampPools([], road, null).place.length, 0);
});

test('on a mountain the ground never comes through the road or its shoulder, also between stacked hairpins', () => {
  for (const track of ['haruna', 'irohaup', 'irohadown']) {
    const sim = createSim({ ...data, save: {}, random: seeded(1), onEvent() {} }), points = [], bins = new Map(), B = 40;
    sim.start({ car: 'mustang', track, mode: 'ta' });
    const T = sim.track, hw = T.width / 2;
    v30Ground({ T, sim, E: { ground: [0.2, 0.3, 0.1] }, main: { v: p => points.push(p) } });
    for (let k = 0; k < points.length; k += 3) {
      const t = points.slice(k, k + 3), [x0, x1, z0, z1] = [0, 2].flatMap(j => [Math.min(...t.map(p => p[j])), Math.max(...t.map(p => p[j]))]).map(v => Math.floor(v / B));
      if (x1 - x0 > 4) continue; // far from any road
      for (let a = x0; a <= x1; a++) for (let b = z0; b <= z1; b++) { const key = `${a},${b}`; if (!bins.has(key)) bins.set(key, []); bins.get(key).push(t); }
    }
    const over = [];
    for (let i = 0; i < T.pts.length; i++) for (const off of [-hw - 16, -hw, 0, hw, hw + 16]) {
      const x = T.pts[i][0] + T.nrm[i][0] * off, z = T.pts[i][1] + T.nrm[i][1] * off, road = elevAt(T, x, z);
      for (const [a, b, c] of bins.get(`${Math.floor(x / B)},${Math.floor(z / B)}`) || []) {
        const d = (b[0] - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (b[2] - a[2]), u = ((x - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (z - a[2])) / d, v = ((b[0] - a[0]) * (z - a[2]) - (x - a[0]) * (b[2] - a[2])) / d;
        if (u >= 0 && v >= 0 && u + v <= 1 && a[1] + u * (b[1] - a[1]) + v * (c[1] - a[1]) > road - 1) over.push([i, off]);
      }
    }
    assert.deepEqual(over.slice(0, 5), [], `${track}: ${over.length} places`);
  }
});

test('every other car has a shade as large as itself, none when it rolls over or is far away', () => {
  const shade = createCarShade(3), at = { x: 0, y: 0 }, dims = { len: 50, wid: 20 }, car = more => ({ dims, pose: { x: 100, y: 40, z: 5, a: 1, gp: 0, gr: 0, ...more } });
  shade.update([car(), car({ rolling: true }), car({ x: 9000 }), car({ y: -40 })], at);
  assert.equal(shade.mesh.count, 2);
  const m = shade.mesh.instanceMatrix.array;
  assert.deepEqual([m[12], Math.round(m[13]), m[14]], [100, 5, 40]);
  assert.ok(Math.hypot(m[0], m[1], m[2]) > 50 && Math.hypot(m[8], m[9], m[10]) > 20);
  shade.update([], at);
  assert.equal(shade.mesh.visible, false);
});
