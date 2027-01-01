// The test page for WebGPU: what its rounds add up to.
import assert from 'node:assert/strict';
import test from 'node:test';
import { ROUNDS, inWords, sumUp, verdict } from '../../tools/webgpu-test/src/sums.js';

const round = (kind, ms) => ({ with: kind, rows: { game: { ms, script: 1 }, pixels: { ms: ms * 2, script: 1 }, objects: { ms: ms * 3, script: 2 } } });

test('the rounds are mirrored, so that a phone that gets warm slows both down alike', () => {
  assert.deepEqual(ROUNDS, [...ROUNDS].reverse());
  const warm = ROUNDS.map((k, i) => round(k, 10 + i)), { game } = sumUp(warm); // each round 1 ms slower than the one before
  assert.ok(Math.abs(game.gain) < 1e-9, `${game.gain}`);
});

test('faster, slower, the same, and a phone without WebGPU', () => {
  const of = (a, b) => sumUp([round('webgl', a), round('webgpu', b), round('webgpu', b), round('webgl', a)]);
  assert.match(verdict(of(15, 10)), /50% faster/); assert.match(verdict(of(10, 15)), /50% slower/); assert.match(verdict(of(10, 10.5)), /equally fast/);
  assert.equal(inWords(0.05), 'about the same');
  assert.match(verdict(sumUp([round('webgl', 10), { with: 'webgpu', rows: {}, why: 'This browser has no WebGPU' }])), /could not be measured/);
  assert.match(verdict(sumUp([round('webgl', 10), round('webgpu', 5), round('webgpu', 8), round('webgl', 10)])), /run it once more/);
});
