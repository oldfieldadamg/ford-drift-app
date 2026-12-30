// The phone test: its driver stays on the road without a player, and its numbers say what a player sees.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createDriver } from '../src/phone-test/driver.js';
import { SCENES } from '../src/phone-test/scenes.js';
import { createCount, sumUp } from '../src/phone-test/index.js';
import { createSim } from '../src/physics/sim.js';
import { data } from './load.js';

test('it drives every scene by itself: it moves, and stays on the road where there is one', () => {
  for (const scene of SCENES) {
    const sim = createSim({ ...data, save: { ...data.save, wx: scene.weather }, onEvent(type, d) { if (type === 'error') throw d.error; } }), drive = createDriver(scene);
    sim.start(scene);
    let far = 0, wide = 0, fast = 0;
    for (let t = 0; t < 15; t += 1 / 120) {
      sim.step(1 / 120, drive(sim));
      const c = sim.state;
      far += Math.hypot(c.vx, c.vy) / 120; fast = Math.max(fast, c.sp * 0.22);
      if (!scene.spins && !sim.track.endless) wide = Math.max(wide, Math.sqrt(Math.min(...sim.track.pts.map(p => (p[0] - c.x) ** 2 + (p[1] - c.y) ** 2))));
    }
    assert.ok(fast > 10 && far > 100, `${scene.name}: ${fast.toFixed(0)} mph at most, ${far.toFixed(0)} units`);
    assert.ok(wide < sim.track.width / 2, `${scene.name}: ${wide.toFixed(0)} units beside the middle of the road`);
  }
});

test('one long picture among many is the lowest, not the usual', () => {
  const r = sumUp([...Array(590).fill(1 / 60), 1 / 20]);
  assert.deepEqual([r.fps, r.low, r.usual, r.by.length], [60, 20, 60, 9]);
  assert.ok(r.late > 0 && r.late < 0.003);
  assert.equal(sumUp([]).fps, 0);
});

test('the countdown and the first seconds are not counted, and a scene that hangs ends', () => {
  const c = createCount(2, 3);
  for (let i = 0; i < 180; i++) assert.equal(c.frame(1 / 60, false), false);
  let n = 0;
  while (!c.frame(1 / 60, true)) n++;
  assert.ok(Math.abs(n - 300) < 3 && Math.abs(c.times.length - 180) < 3 && Math.abs(c.first.length - 120) < 3);
  const stuck = createCount();
  let secs = 0;
  while (!stuck.frame(0.5, false)) secs += 0.5;
  assert.ok(secs < 65);
});
