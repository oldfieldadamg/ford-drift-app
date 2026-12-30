// Irwindale Speedway: its size and banking beside the published ones, Formula Drift's zones, walls that hold, things that give way, and the ground as it is drawn.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { driftLine } from '../src/physics/drift-line.js';
import { createSim } from '../src/physics/sim.js';
import { edgeAt } from '../src/physics/survey.js';
import { elevAt } from '../src/physics/terrain.js';
import { roadQuery } from '../src/physics/track.js';
import * as countryside from '../src/world/build/countryside.js';
import { NEAR_SPEEDWAY } from '../src/world/build/speedway.js';
import { ART, SHEET } from '../src/world/build/speedway-atlas.js';
import { buildWorld } from '../src/world/build/scene.js';
import { solidOf } from '../src/world/solid.js';
import { data } from './load.js';

const M = 10.17, CAR = 'nissan_silvia_s13_1992', sim = createSim(data), start = () => { sim.start({ car: CAR, track: 'irwindale', mode: 'drift' }); sim.state.cd = 0; return sim.state; }; start();
const T = sim.track, { core } = T.circuit, [ox, oz] = core.origin, P = (e, n) => [ox + e * M, oz - n * M], off = (x, y) => roadQuery(null, T, x, y, 900).d; // P: metres east and north, as in tools/speedway/shapes.py
const world = buildWorld({ key: 'irwindale', track: T, pad: sim.pad, zones: true, groves: 'california', dressed: { country: 'irwindale' }, countryside }), pairs = l => Array.from({ length: l.length / 2 }, (_, i) => [l[i * 2], l[i * 2 + 1]]);
const put = (x, y, a, v = 0) => Object.assign(sim.state, { x, y, a, vx: Math.cos(a) * v, vy: Math.sin(a) * v, av: 0, z: null, wheels: null });

test('the big oval is half a mile long and banked as published, and the lap follows the drift course', () => {
  const l = pairs(core.white[0]), long = l.reduce((s, p, i) => s + (i ? Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]) : 0), 0) / M; // its inner white line; a half mile is measured further out
  assert.ok(long > 640 && long < 805, `${long.toFixed(0)} m`); assert.ok(Math.abs(T.len / M - 1071) < 4, `${T.len / M} m`);
  const wall = pairs(core.walls[0]), steep = []; // from the wall 9 m into the track, in the big bend in the east
  for (let i = 1; i < wall.length; i++) { const [a, b] = [wall[i - 1], wall[i]], s = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(b[1] - a[1]) / s, -(b[0] - a[0]) / s], at = d => elevAt(T, b[0] + n[0] * d * M, b[1] + n[1] * d * M); if ((b[0] - ox) / M > -85) steep.push(Math.atan2(at(2) - at(11), 9 * M) * 180 / Math.PI); }
  const mean = steep.reduce((a, b) => a + b, 0) / steep.length; assert.ok(mean > 7 && mean < 13, `${mean.toFixed(1)} degrees`); // 9 to 12 are published
});

test('the zones are those of the finals of 2015, and the second run is the rest of the course of 2011', () => {
  const { runs, edges } = driftLine(T); assert.deepEqual(runs.map(r => r.gates.map(z => z.kind).join('')), ['oioi', 'io']);
  const corner = (z, q, side) => { const i = q % T.pts.length, d = side > 0 ? edges.hi[i] : edges.lo[i]; return [T.pts[i][0] + T.nrm[i][0] * d, T.pts[i][1] + T.nrm[i][1] * d]; }, [o1, i1, o2, i2] = runs[0].gates;
  for (const [what, z, q, e, n, most] of [['outside zone 1 starts', o1, o1.a, -157.9, -82.5, 7], ['ends', o1, o1.b, -92.1, 74.7, 7], ['inside clip 1', i1, i1.a + 3, -173.9, 87.4, 4], ['outside zone 2 starts', o2, o2.a, -262, 112.2, 7], ['ends', o2, o2.b, -298.3, 13.3, 9], ['inside clip 2', i2, i2.a + 3, -260.3, 16.3, 4]]) { const c = corner(z, q, z.side), p = P(e, n), d = Math.hypot(c[0] - p[0], c[1] - p[1]) / M; assert.ok(d < most, `${what}: ${d.toFixed(1)} m from the drawing`); }
});

test('nothing solid stands on the course, and the collider file is what is drawn', () => {
  const { b, c, trunks, props } = data.colliders.irwindale, now = solidOf(world);
  for (const [x, z, hx, , a] of b) for (let u = -hx; u <= hx; u += 4) assert.ok(off(x + u * Math.cos(a), z - u * Math.sin(a)) > 67, `a wall at ${x} ${z}, ${off(x + u * Math.cos(a), z - u * Math.sin(a)).toFixed(0)}`);
  for (const [x, z] of [...c, ...trunks]) assert.ok(off(x, z) > 100, `something at ${x} ${z}`);
  for (const p of props) assert.ok(off(p.x, p.y) > 68, `${p.kind} at ${p.x} ${p.y}, ${off(p.x, p.y).toFixed(0)}`);
  for (const p of world.people) if (Math.abs(p.y - elevAt(T, p.x, p.z)) < 5) assert.ok(off(p.x, p.z) > 100, `somebody at ${p.x} ${p.z}`);
  assert.deepEqual([now.b.length, now.c.length, now.trunks.length, now.props.length], [b.length, c.length, trunks.length, props.length]);
  assert.equal(data.venues?.irwindale?.things.length ?? NEAR_SPEEDWAY.length, NEAR_SPEEDWAY.length);
});

test('every corner that is drawn is a number', () => {
  for (const [name, { position: p }] of Object.entries(world.chunks)) for (let i = 0; i < p.length; i++) if (!Number.isFinite(p[i])) assert.fail(`${name}: corner ${i / 3 | 0}`);
  const { film, lane, light, net, panes, under } = world.art.speedway; for (const l of [world.art.vertices, film, lane, light, net, panes, under.flat(2)]) { assert.ok(l.length); for (const v of l) assert.ok(Number.isFinite(v)); }
});

test('the picture of the shadows covers the course and the stand', () => {
  const [x0, z0, x1, z1, y0, y1] = world.art.still; for (const [x, z] of [...T.pts, core.stand.slice(0, 2), core.stand.slice(2)]) { const y = elevAt(T, x, z); assert.ok(x > x0 && x < x1 && z > z0 && z < z1 && y > y0 && y < y1 - 20 * M, `${x} ${z}`); }
});

test('no picture on the sheet lies over another one', () => {
  const list = Object.entries(ART); for (const [name, [x, y, w, h]] of list) { assert.ok(x >= 0 && y >= 0 && x + w <= SHEET[0] && y + h <= SHEET[1], name); for (const [other, [a, b, c, d]] of list) assert.ok(name === other || x >= a + c || a >= x + w || y >= b + d || b >= y + h, `${name} and ${other}`); }
});

test('the ground is drawn where the tyres feel it', () => {
  const far = [];
  for (const { position: p, tint } of Object.values(world.chunks)) for (let i = 0; i < p.length / 3; i++) { const x = p[i * 3], z = p[i * 3 + 2]; if (tint[i * 4 + 3] === 12 && x > core.x + 20 && z > core.z + 20 && x < core.x + core.w - 20 && z < core.z + core.h - 20 && edgeAt(T, x, z) < -12) far.push(p[i * 3 + 1] - elevAt(T, x, z)); }
  assert.ok(far.length > 1000, `${far.length} corners`); far.sort((p, q) => p - q); const at = k => far[Math.floor(far.length * k)] / M;
  assert.ok(at(0.03) > -0.03 && at(0.97) < 0.11, `${at(0.03).toFixed(3)} to ${at(0.97).toFixed(3)} m`);
});

test('the concrete walls hold a car at 90 mph, and the water barriers, masts and trailers can be moved', () => {
  const wall = pairs(core.walls[0]);
  for (const k of [20, 50, 75, 100]) {
    const [a, b] = [wall[k], wall[k + 1]], s = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(b[1] - a[1]) / s, -(b[0] - a[0]) / s], c = start(); put(b[0] + n[0] * 12 * M, b[1] + n[1] * 12 * M, Math.atan2(-n[1], -n[0]) + 0.5, 90 / 0.22);
    let least = Infinity; for (let t = 0; t < 0.8; t += 1 / 60) { sim.step(1 / 60, { throttle: 1 }); least = Math.min(least, Math.min(...wall.map(([x, y], i) => (i && i < wall.length - 1 ? (c.x - x) * -(wall[i - 1][1] - wall[i + 1][1]) / Math.hypot(wall[i + 1][0] - wall[i - 1][0], wall[i + 1][1] - wall[i - 1][1]) + (c.y - y) * (wall[i - 1][0] - wall[i + 1][0]) / Math.hypot(wall[i + 1][0] - wall[i - 1][0], wall[i + 1][1] - wall[i - 1][1]) + (Math.hypot(c.x - x, c.y - y) > 60 ? 1e3 : 0) : 1e3)))); }
    assert.ok(least > -2, `through the wall at ${k}: ${least.toFixed(0)}`);
  }
  const kinds = {}; for (const o of world.objects) kinds[o.kind] = (kinds[o.kind] || 0) + 1; assert.equal(kinds.flood, 11); assert.equal(kinds.motorhome, 11); assert.ok(kinds.hay > 40, `${kinds.hay} barriers`);
  const c = start(), p = data.colliders.irwindale.props.find(q => q.kind === 'hay'), a = 0.6; put(p.x - Math.cos(a) * 60, p.y - Math.sin(a) * 60, a, 180); const x0 = c.x; for (let t = 0; t < 0.8; t += 1 / 60) sim.step(1 / 60, { throttle: 0.6 }); assert.ok(Math.hypot(c.x - x0, c.y - (p.y - Math.sin(a) * 60)) > 62, 'stopped dead at a barrier');
});

test('every track has one to three stars, as many as the menu can draw', () => {
  for (const [id, { stars }] of Object.entries(JSON.parse(readFileSync(new URL('../data/track-cards.json', import.meta.url))))) assert.ok(stars >= 1 && stars <= 3, `${id} has ${stars}`);
});
