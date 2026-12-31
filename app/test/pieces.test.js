import assert from 'node:assert/strict';
import test from 'node:test';
import { atOnce, inPieces } from '../src/core/pieces.js';
import { nearestPoint, pointTree } from '../src/physics/nearest.js';
import { mulberry } from '../src/physics/util.js';

test('long work in pieces gives the same result, one piece of work after the other, and a broken one holds up nobody', async () => {
  globalThis.requestAnimationFrame ??= f => setTimeout(f, 1);
  const done = [], work = (name, n) => (function* () { let sum = 0; for (let i = 0; i < n; i++) { sum += i; yield; } done.push(name); return sum; }());
  const broken = inPieces((function* () { yield; throw new Error('broken'); }()));
  const [a, b] = [inPieces(work('a', 5000)), inPieces(work('b', 10))];
  await assert.rejects(broken, /broken/);
  assert.equal(await b, atOnce(work('c', 10)));
  assert.equal(await a, 4999 * 2500);
  assert.deepEqual(done.slice(0, 2).sort(), ['a', 'b']); assert.ok(done.indexOf('a') < done.indexOf('b'));
});

test('the nearest point is the nearest one', () => {
  const rnd = mulberry(3), points = Array.from({ length: 3000 }, (_, i) => [Math.cos(i / 300) * (2000 + 300 * rnd()), Math.sin(i / 170) * 1500]), tree = pointTree([points]);
  for (let k = 0; k < 400; k++) {
    const x = (rnd() - 0.5) * 9000, y = (rnd() - 0.5) * 7000, far = points.map(p => (p[0] - x) ** 2 + (p[1] - y) ** 2), least = Math.min(...far), i = nearestPoint(tree, x, y);
    assert.ok(Math.abs(far[i] - least) < 1e-6 * (1 + least)); assert.equal(nearestPoint(tree, x, y, least * 0.99), -1);
  }
});
