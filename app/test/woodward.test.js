// Woodward Avenue: the lights, what stands beside the road, and a drive along it without a clock.
import test from 'node:test';
import assert from 'node:assert/strict';
import { TYPES, listedFor, tidy, typeOf, withTrack, withType } from '../src/core/sides.js';
import { endRun } from '../src/core/results.js';
import { createSim } from '../src/physics/sim.js';
import { laneEdge } from '../src/physics/circuit.js';
import { CYCLE, GREEN, SIDE_GREEN, lampAt, offsets } from '../src/physics/signals.js';
import { roadQuery, trackQuery } from '../src/physics/track.js';
import { CLOSE, ROUGH } from '../src/world/build/chunks.js';
import * as countryside from '../src/world/build/countryside.js';
import { buildWorld } from '../src/world/build/scene.js';
import { solidOf } from '../src/world/solid.js';
import { readouts } from '../src/ui/readouts.js';
import { data } from './load.js';

const M = 10.17, sim = createSim(data); sim.start({ car: 'mustang', track: 'woodward', mode: 'ta', practice: true });
const T = sim.track, { signals } = T.circuit, long = T.len / M, begins = offsets(signals, long);

test('never green for both ways of a crossing, and red for all between them', () => {
  let all = 0;
  for (let t = 0; t < CYCLE; t += 0.1) { const a = lampAt(t, 0), b = lampAt(t, 1); assert.ok(a === 'red' || b === 'red', `${t}: ${a} and ${b}`); if (a === 'red' && b === 'red') all += 0.1; }
  assert.ok(Math.abs(all - 4) < 0.3, `${all}`);
  assert.ok(GREEN > SIDE_GREEN && SIDE_GREEN > 20);
  const seen = []; for (let t = 0; t < CYCLE; t += 0.5) if (seen.at(-1) !== lampAt(t, 0)) seen.push(lampAt(t, 0));
  assert.deepEqual(seen, ['green', 'yellow', 'red']);
});

test('who drives 45 mph from a green light finds the others green, in both directions', () => {
  const stops = signals.flatMap((j, i) => j.main.map(m => [m.at, i])).sort((a, b) => a[0] - b[0]), north = signals.flatMap(j => j.cross).find(c => c.at >= 0 && c.at < 6000).at;
  assert.equal(stops.length, 17);
  for (const way of [stops.filter(s => s[0] < north), stops.filter(s => s[0] > north)]) for (const late of [15, 30, 42]) for (const [at, i] of way) {
    const t = begins[way[0][1]] + late + (at - way[0][0]) / 20.12;
    assert.equal(lampAt(t - begins[i], 0), 'green', `${late} s after green, light at ${at} m`);
  }
});

const world = buildWorld({ key: 'woodward', track: T, pad: sim.pad, groves: 'michigan', dressed: { country: 'royaloak' }, countryside });
const half = T.width / 2, streets = laneEdge(T, [0]), off = (x, y) => roadQuery(null, T, x, y, 400).d - half;

test('every driver at a light sees two heads of three lenses, and no post stands on a road', () => {
  assert.equal(world.signals.length % 3, 0);
  signals.forEach((j, k) => [j.main, j.cross].forEach((list, side) => {
    const mine = world.signals.filter(s => s[5] === k && s[6] === side && s[4] === 0);
    for (const s of list) {
      const ahead = mine.filter(([x, , z, turn]) => { const u = (x - s.x) * Math.cos(s.turn) + (z - s.z) * Math.sin(s.turn); return u > 5 * M && u < 60 * M && Math.cos(turn - s.turn) < -0.9; });
      assert.ok(ahead.length >= 2, `${j.name} ${side}: ${ahead.length}`);
      assert.ok(off(...s.post) > 5 && streets(...s.post, 200) > 5, `${j.name}: a post on the road`);
    }
  }));
});

test('nothing to hit stands on Woodward, and the collider file is what is drawn', () => {
  const { b, c, trunks, props } = data.colliders.woodward, now = solidOf(world);
  for (const [x, z, hx, , a] of b) for (let u = -hx; u <= hx; u += 10) assert.ok(off(x + u * Math.cos(a), z - u * Math.sin(a)) > 4, `a wall at ${x} ${z}`);
  for (const [x, z] of [...c, ...trunks]) assert.ok(off(x, z) > 5, `something at ${x} ${z}`);
  for (const p of props) assert.ok(off(p.x, p.y) > 10);
  assert.deepEqual([now.b.length, now.c.length, now.trunks.length, now.props.length], [b.length, c.length, trunks.length, props.length]);
});

test('side streets, driveways and lots are asphalt, the median is not', () => {
  const on = (x, y) => trackQuery(sim, T, x, y).d <= half;
  for (const [kind, , flat] of T.circuit.lanes) if (kind === 0) assert.ok(on(flat[0], flat[1]), `${flat[0]} ${flat[1]}`);
  const grass = T.pts.filter((p, i) => i % 20 === 0 && !on(p[0] - T.nrm[i][0] * (half + 30), p[1] - T.nrm[i][1] * (half + 30))).length;
  assert.ok(grass > T.pts.length / 20 * 0.6, `${grass}`);
});

test('a drive along the whole loop at 45 mph: always on the road, no lap, no end, and miles at the finish', () => {
  const c = sim.state, n = T.pts.length; let left = 0, t = 0, i = 4, seen = 0;
  assert.equal(c.lap, null);
  for (; t < 800 && seen < n - 20; t += 1 / 120) {
    const q = roadQuery(null, T, c.x, c.y, Infinity).mi, ahead = (q - i + n) % n; if (ahead < 200) { seen += ahead; i = q; }
    const reach = 60 + c.sp * 0.35, step = T.len / n, look = (q + Math.round(reach / step)) % n, [tx, ty] = T.pts[look], want = Math.atan2(ty - c.y, tx - c.x), turn = Math.atan2(Math.sin(want - c.a), Math.cos(want - c.a));
    let bend = 0; for (let k = 0; k < 500 / step; k += 3) bend = Math.max(bend, Math.abs(T.kap[(q + k) % n]));
    const goal = Math.min(205, Math.sqrt(35 / Math.max(bend, 1e-5)));
    sim.step(1 / 120, { up: c.sp < goal ? 1 : 0, down: c.sp > goal + 15 ? 1 : 0, left: turn < -0.01 ? Math.min(1, -turn * 4) : 0, right: turn > 0.01 ? Math.min(1, turn * 4) : 0, throttle: c.sp < goal ? 0.6 : 0, brake: c.sp > goal + 15 ? 0.6 : 0, steer: Math.max(-1, Math.min(1, turn * 3)) });
    if (!c.on) left += 1 / 120;
  }
  assert.ok(seen >= n - 20, `came ${(seen / n * long).toFixed()} m in ${t.toFixed()} s`);
  assert.ok(left < 1, `${left} s beside the road`);
  assert.ok(!c.over && c.bots.length === 0);
  const said = readouts(c, T, null); assert.equal(said.mode.label, 'CRUISE'); assert.match(said.mode.big, /^5\.[5-9] MI$/);
  const save = {}, end = endRun(c, T, save, true); assert.equal(end.title, 'END OF THE CRUISE'); assert.ok(end.rows.length >= 3);
});

test('Cruise is a game type of its own with only this street', () => {
  assert.equal(TYPES.on.cruise, 'Cruise');
  const now = withType({ car: 'mustang', track: 'fair', mode: 'race', practice: false }, 'cruise');
  assert.deepEqual([now.track, now.mode, now.practice, typeOf(now)], ['woodward', 'ta', true, 'cruise']);
  for (const type of ['drift', 'race', 'ta', 'practice']) { assert.ok(!listedFor('woodward', type, 'on')); assert.equal(typeOf(withType(now, type, ['woodward', 'fair'])), type); }
  assert.equal(withTrack(now, 'spa').track, 'spa');
  assert.equal(tidy({ car: 'mustang', track: 'woodward', mode: 'drift', practice: false }).mode, 'ta');
});

test('where the ground changes from small to large squares nothing is missing: each piece of it ends at the edge of its block', () => {
  const size = 960;
  let seen = 0;
  for (const [name, { position: p }] of Object.entries(world.chunks)) {
    if (!name.startsWith(CLOSE) && !name.startsWith(ROUGH)) continue;
    const [a, b] = name.split(' ').at(-1).split(',').map(Number);
    for (let i = 0; i < p.length; i += 9) { // the squares have their corners every 20 units; the strips beside the road do not
      if (![0, 2, 3, 5, 6, 8].every(k => p[i + k] % 10 === 0)) continue;
      seen++;
      for (const k of [0, 3, 6]) assert.ok(p[i + k] >= a * size && p[i + k] <= (a + 1) * size && p[i + k + 2] >= b * size && p[i + k + 2] <= (b + 1) * size, `${name}: ${p[i + k]}, ${p[i + k + 2]}`);
    }
  }
  assert.ok(seen > 1e4);
});
