// What the scenery's looks may not change: where walls, trees and light stand. The numbers behind them need no screen.
import assert from 'node:assert/strict';
import test from 'node:test';
import { MeshB } from '../src/world/build/mesh.js';
import { lampPools } from '../src/world/lamp-light.js';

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
