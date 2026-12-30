// Reflections on smooth panels: no breaks at seams, and folds stay sharp.
import assert from 'node:assert/strict';
import test from 'node:test';
import { finer } from '../src/render/car-mesh.js';
import { evenPaint } from '../../tools/even-paint.mjs';

/** Two strips of a panel that meet along x = 0, with directions `a` and `b` degrees from straight up. */
function strips(a, b, mat = 1) {
  const pos = [], nor = [], idx = [];
  for (const [x0, x1, turn] of [[-8, 0, a], [0, 8, b]]) for (let z = 0; z < 8; z++) {
    const i = pos.length / 3, w = turn * Math.PI / 180;
    for (const [x, zz] of [[x0, z], [x1, z], [x1, z + 1], [x0, z + 1]]) { pos.push(x * 500, 0, zz * 1000); nor.push(Math.round(Math.sin(w) * 127), Math.round(Math.cos(w) * 127), 0); }
    idx.push(i, i + 2, i + 1, i, i + 3, i + 2);
  }
  const v = pos.length / 3;
  return { sc: 0.0005, c: [0, 0, 0], pos: Int16Array.from(pos), nor: Int8Array.from(nor), col: new Uint8Array(v * 3).fill(50), mat: new Uint8Array(v).fill(mat), idx: Uint32Array.from(idx) };
}
/** The largest angle between directions at one place on the seam. */
function split(part) {
  const at = new Map(); let worst = 0;
  for (let i = 0; i < part.mat.length; i++) if (part.pos[i * 3] === 0) { const k = part.pos[i * 3 + 2], n = [...part.nor.subarray(i * 3, i * 3 + 3)]; if (at.has(k)) for (const o of at.get(k)) worst = Math.max(worst, Math.acos(Math.min(1, (n[0] * o[0] + n[1] * o[1] + n[2] * o[2]) / Math.hypot(...n) / Math.hypot(...o))) * 180 / Math.PI); at.set(k, [...at.get(k) || [], n]); }
  return worst;
}

test('a seam in the middle of a panel goes, a fold stays', () => {
  assert.ok(split(strips(-3, 3)) > 5.5);
  assert.ok(split(evenPaint(strips(-3, 3), { reach: 0.8, near: 10, rounds: 3 })) < 1);
  assert.ok(split(evenPaint(strips(-20, 20), { reach: 0.8, near: 10, rounds: 3 })) > 38);
  assert.deepEqual([...evenPaint(strips(-3, 3, 0)).nor].length % 3, 0);
  assert.ok(split(evenPaint(strips(-3, 3, 0))) > 5.5, 'only paint');
});
test('two sides of one sheet never mix, and every direction stays a number', () => {
  const part = strips(0, 180), out = evenPaint(part, { reach: 0.8, near: 10, rounds: 3 });
  for (let i = 0; i < out.mat.length; i++) assert.ok(Math.hypot(...out.nor.subarray(i * 3, i * 3 + 3)) > 125);
  assert.ok(split(out) > 179);
});
test('directions on the paint become finer than the file holds them, by half a step at most', () => {
  const part = strips(1.1, 1.6), n = finer(part.nor, part.idx, part.mat);
  assert.ok(n instanceof Int16Array);
  part.nor.forEach((v, i) => assert.ok(Math.abs(n[i] / 258 - v) <= 0.51, `${n[i] / 258} from ${v}`));
  const dull = strips(1, 2, 0); assert.equal(finer(dull.nor, dull.idx, dull.mat), dull.nor);
});
