// Scenery stands where the live game put it. The collider files are recorded from the live game while it builds its scenery; those of measured tracks and real circuits come from tools/survey/ and tools/circuits/.
import test from 'node:test';
import assert from 'node:assert/strict';
import { looseOf } from '../src/core/join-solid.js';
import { data } from './load.js';
import { createSim } from '../src/physics/sim.js';
import * as countryside from '../src/world/build/countryside.js';
import { buildWorld } from '../src/world/build/scene.js';
import pieces from '../data/venues/park.json' with { type: 'json' }; // trees leave room for the mine buildings

const near = (a, b, what, by = 1e-6) => {
  const x = a.flat(), y = b.flat(), wrong = y.findIndex((v, i) => !(Math.abs(x[i] - v) < by));
  assert.equal(x.length, y.length, `number of ${what}`);
  assert.equal(wrong, -1, `${what}: value ${wrong} is ${x[wrong]}, not ${y[wrong]}`);
};
const sim = createSim(data);
const build = (key, more) => {
  sim.start({ car: 'f150_raptor_r', track: key, mode: key === 'drag' ? 'drag' : 'drift' });
  return buildWorld({ key, track: sim.track, pad: sim.pad, zones: true, ...(sim.track.circuit && { dressed: {}, countryside }), ...(key === 'park' && { dressed: pieces }), ...more });
};

for (const [key, want] of Object.entries(data.colliders)) test(`${key}: everything the car can hit is drawn at its place`, () => {
  const world = build(key, { zones: key !== 'drag' });
  near(world.solid.b, want.b, 'boxes');
  near(world.solid.c, want.c, 'circles');
  near(world.trunks, want.trunks || [], 'trees');
  near(world.cones, want.cones || [], 'cones');
  near(world.walls.map(w => [w.x, w.z, w.hx, w.hz]), (want.walls || []).map(w => [w.x, w.z, w.hx, w.hz]), 'walls');
  near(world.walls.map(w => [w.top]), (want.walls || []).map(w => [w.top]), 'tops of walls', 1); // the files have v4.8's roads, with their steps
  assert.deepEqual(world.objects.map(o => o.kind), want.props.map(p => p.kind));
  near(world.objects.map(o => [o.x, o.y, o.yaw]), want.props.map(p => [p.x, p.y, p.yaw]), 'objects');
  near(world.objects.map(o => [o.hx, o.hz, o.h]), want.props.map(p => [p.hx, p.hz, p.h]), 'sizes of objects', 0.01);
  const inOrder = list => list.map(l => JSON.stringify(l)).sort(); assert.deepEqual(inOrder(world.loose), inOrder(looseOf(want)), 'what can come loose: run tools/loose.mjs');
  for (const o of world.objects) for (const p of o.parts) assert.ok(world.shapes[p].vertices.length);
});

const ASPHALT = 12;
test('the road is as wide as the physics thinks, and lies on the hills', () => {
  const world = build('haruna'), { pts, width, elev } = sim.track, half = width / 2;
  let edges = 0;
  for (const { position: p, tint } of Object.values(world.chunks)) for (let i = 0; i < p.length; i += 300) {
    if (tint[i / 3 * 4 + 3] !== ASPHALT) continue;
    let best = Infinity, at = 0;
    pts.forEach((q, k) => { const d = Math.hypot(q[0] - p[i], q[1] - p[i + 2]); if (d < best) { best = d; at = k; } });
    assert.ok(Math.abs(best - half) < 0.5, `road edge ${best} from the middle, not ${half}`);
    assert.ok(Math.abs(p[i + 1] - elev.eh[at]) < 1.5, 'road floats or is buried');
    edges++;
  }
  assert.ok(edges > 100, `only ${edges} looked at`);
});
