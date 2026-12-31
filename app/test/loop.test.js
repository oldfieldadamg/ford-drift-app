// The game must drive the same on every screen, and must not jump after a pause.
import test from 'node:test';
import assert from 'node:assert/strict';
import { STEP, createLoop } from '../src/core/loop.js';
import { createSim } from '../src/physics/sim.js';
import { data, seeded } from './load.js';

const script = k => ({ throttle: 1, steer: Math.sin(k / 90), brake: k % 400 > 370 ? 1 : 0, hand: k % 300 > 280 });

// Drives for a number of frames; returns the car after every step.
function run(frames) {
  const sim = createSim({ ...data, random: seeded(1), onEvent: (t, d) => { if (t === 'error') throw d.error; } });
  sim.start({ car: 'mustang', track: 'skid', mode: 'drift' });
  const path = [];
  const loop = createLoop(dt => {
    sim.step(dt, script(path.length));
    const { x, y, a, vx, vy, av, score } = sim.state;
    path.push({ x, y, a, vx, vy, av, score });
  });
  for (const f of frames) loop.advance(f);
  return path;
}
const at = (fps, seconds) => Array(Math.round(fps * seconds)).fill(1 / fps);

test('30, 60, 90 and 144 frames per second give the same drive', () => {
  const [base, ...others] = [60, 30, 90, 144].map(fps => run(at(fps, 10)));
  assert.equal(base.length, 1200);
  assert.ok(Math.hypot(base[1199].x - base[0].x, base[1199].y - base[0].y) > 100, 'the car did not move');
  for (const path of others) assert.deepEqual(path, base);
});

test('uneven frames give the same drive', () => {
  const r = seeded(5), frames = [];
  for (let t = 0; t < 8;) { const f = 0.004 + r() * 0.03; frames.push(f); t += f; }
  const path = run(frames), base = run(at(60, 10));
  assert.deepEqual(path, base.slice(0, path.length));
});

test('a minute in a background tab moves the car by no more than 0.05 s', () => {
  const path = run([...at(60, 8), 60]), before = path[959], after = path.at(-1);
  assert.equal(path.length, 960 + 0.05 / STEP);
  assert.ok(Math.hypot(after.x - before.x, after.y - before.y) <= Math.hypot(before.vx, before.vy) * 0.05 + 2);
});

test('drawing falls between the last two steps', () => {
  let n = 0;
  const loop = createLoop(() => { n++; });
  assert.ok(Math.abs(loop.advance(STEP * 1.25) - 0.25) < 1e-6);
  assert.equal(n, 1);
  assert.ok(Math.abs(loop.advance(STEP * 0.5) - 0.75) < 1e-6);
  assert.equal(n, 1);
});
