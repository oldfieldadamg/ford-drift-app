// Nobody and nothing stands on the road, or so close to it that a sliding car takes it along. One raceway has several courses over the same asphalt and the same scenery: what is beside the road of one can be in the middle of another's, so each course is looked at, both ways.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { LAYOUTS, placeOf } from '../src/core/layouts.js';
import { joinSolid } from '../src/core/join-solid.js';
import { createSim } from '../src/physics/sim.js';
import { roadQuery } from '../src/physics/track.js';
import { guestsOf } from '../src/render/dressing.js';
import * as countryside from '../src/world/build/countryside.js';
import { buildWorld } from '../src/world/build/scene.js';
import { data } from './load.js';

const M = 10.17, json = name => JSON.parse(fs.readFileSync(new URL(`../data/${name}.json`, import.meta.url)));
const PEOPLE = 4.5, CARS = 4, THINGS = 2.4, WALL = 1.5; // meters from the edge of the lane. A car that slides at 45 degrees along that edge hangs over it by 1.6 m; the low wall at MotorLand's pits is a real one, closer to the road

for (const key of [...Object.keys(LAYOUTS), 'motorland']) test(`${key}: the road and a strip beside it are free`, () => {
  const sim = createSim(data); sim.start({ car: 'nissan_silvia_s13_1992', track: key, mode: 'drift' });
  const T = sim.track, venue = json(`venues/${placeOf(key)}`), guests = guestsOf({ venue, sets: Object.fromEntries(venue.sets.map(s => [s, { meta: json(`scenery/${s}`) }])) });
  const world = buildWorld({ key, track: T, pad: sim.pad, groves: true, dressed: venue, guests, countryside }), solid = joinSolid(data.colliders[key], venue), close = [];
  const off = (x, z) => (roadQuery(null, T, x, z, 1e9).d - T.width / 2) / M, look = (what, x, z, least) => { const d = off(x, z); if (d < least) close.push(`${what} at ${x.toFixed(0)}, ${z.toFixed(0)}: ${d.toFixed(1)} m`); };
  /** All around a box: turned like those of the collider file. */
  const box = (what, x, z, a, b, turn, least) => { const c = Math.cos(turn), s = Math.sin(turn), n = Math.max(2, Math.ceil(a / 8)); for (let i = -n; i <= n; i++) for (const v of [-b, 0, b]) look(what, x + c * a * i / n + s * v, z - s * a * i / n + c * v, least); };
  const walls = (T.venue?.site?.pit || []).flatMap(l => l.slice(1).map((q, i) => [l[i], q])), ofWall = (x, z) => walls.some(([p, q]) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), u = ((x - p[0]) * (q[0] - p[0]) + (z - p[1]) * (q[1] - p[1])) / l; return u > -2 && u < l + 2 && Math.abs((x - p[0]) * (q[1] - p[1]) - (z - p[1]) * (q[0] - p[0])) / l < 2; });
  assert.ok(world.people.length > 20 && solid.b.length > 50);
  for (const p of world.people) look(p.job || 'somebody', p.x, p.z, PEOPLE);
  for (const [x, z, a, b, turn] of solid.b) box('a box', x, z, a, b, turn, ofWall(x, z) ? WALL : THINGS);
  for (const p of world.parked) box(p.id, p.x, p.y, 23, 9, -p.a, CARS);
  for (const [x, z] of [...solid.c, ...solid.trunks]) look('something round', x, z, THINGS);
  for (const p of solid.props) look(p.kind, p.x, p.y, THINGS);
  for (const [x, z] of world.cones) look('a cone', x, z, 2);
  assert.deepEqual([...new Set(close)], []);
});
