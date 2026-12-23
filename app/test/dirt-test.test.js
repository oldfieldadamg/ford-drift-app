// The Dirt Test Track: its jumps and whoops, and the skid pad beside the road.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createSim } from '../src/physics/sim.js';
import { trackCum } from '../src/physics/track.js';
import { terrainAt } from '../src/physics/terrain.js';
import { boardsOf, boardTracks } from '../src/online/boards.js';
import { data } from './load.js';

const DT = 1 / 120;
function start(mode = 'ta', car = 'f150_raptor_r') {
  const sim = createSim({ ...data, random: () => 0.5, onEvent: (type, d) => { if (type === 'error') throw d.error; } });
  sim.start({ car, track: 'dirttest', mode });
  sim.state.cd = 0;
  return sim;
}

test('the road is one smooth loop, with two tabletops, a crest and two sizes of whoops on its straights', () => {
  const T = start().track;
  for (let i = 0; i < T.pts.length; i++) {
    const a = T.pts[i], b = T.pts[(i + 1) % T.pts.length];
    assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) < 45 && Math.abs(T.kap[i]) < 1 / 190, `point ${i}`);
  }
  assert.deepEqual(T.feat.map(f => [f.ty, f.h]), [['table', 13.5], ['crest', 14.5], ['table', 13.5], ['whoops', 2], ['whoops', 3]]);
  for (const f of T.feat) for (let i = 0; i < T.pts.length; i++) if (trackCum(T)[i] > f.s0 && T.cum[i] < f.s0 + f.len) assert.ok(Math.abs(T.kap[i]) < 1e-3, `${f.ty} in a turn`);
});

test('the skid pad counts as road, is flat and has cones that fall over', () => {
  const sim = start(), T = sim.track, c = sim.state, { x0, z0, x1, z1 } = T.area;
  for (let x = x0 + 1; x < x1; x += 90) for (let y = z0 + 20; y < z1; y += 90) assert.equal(terrainAt(T, x, y, 0).h, 0);
  const [x, y] = T.padCones[0];
  Object.assign(c, { x: x - 150, y, a: 0, vx: 200, vy: 0, av: 0, z: null, wheels: null });
  for (let k = 0; k < 1 / DT; k++) { sim.step(DT, { throttle: 0.3, steer: 0 }); assert.ok(c.on, 'on the pad'); }
  assert.ok(c.propsHit >= 1 && c.x > x);
  Object.assign(c, { x: 4400, y: z1 + 300 });
  sim.step(DT, {});
  assert.ok(!c.on, 'beyond the pad is grass');
});

test('no clock in Drift, and no online board', () => {
  const sim = start('drift');
  assert.ok(sim.state.unl);
  assert.ok(!('dirttest' in boardTracks));
  assert.deepEqual(boardsOf({ state: { ...sim.state, score: 9999, unl: false, t: 0, secs: 90 }, track: sim.track, done: true, diff: 'med' }), []);
});
