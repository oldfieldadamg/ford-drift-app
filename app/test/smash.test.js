// What gives way when a car hits it, and what does not (physics/smash.js, standing.js, tools/loose.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import { data } from './load.js';
import { cutUp } from '../src/render/debris.js';
import { createPlayback, createRecording } from '../src/replay/recording.js';
import { joinSolid, looseOf } from '../src/core/join-solid.js';
import { createSim } from '../src/physics/sim.js';
import { KINDS, METRE, treeHold } from '../src/physics/smash.js';

const DT = 1 / 120, MPH = 0.22, venues = import.meta.dirname && await import('node:fs').then(fs => Object.fromEntries(fs.readdirSync(new URL('../data/venues/', import.meta.url)).map(f => [f.slice(0, -5), JSON.parse(fs.readFileSync(new URL(`../data/venues/${f}`, import.meta.url), 'utf8'))])));
const joined = { ...data, colliders: Object.fromEntries(Object.entries(data.colliders).map(([k, s]) => [k, venues[k] ? joinSolid(s, venues[k]) : s])) };
const sims = new Map();
const alone = (sim, l) => sim.track.colL.every(o => o.loose === l || Math.hypot(o.x - l.x, o.z - l.y) > 70 + (o.hx || 0));
/** Drives into the first thing of this kind that wanted() likes, along its thin side, at this speed. */
function ram({ track, kind, mph, car = 'mustang', mode = 'ta', seconds = 1.5, wanted = () => true, also, from = 34 }) {
  if (!sims.has(track)) sims.set(track, createSim({ ...joined, random: () => 0.4 }));
  const sim = sims.get(track); sim.start({ car, track, mode });
  const road = l => Math.min(...sim.track.pts.map(p => (p[0] - l.x) ** 2 + (p[1] - l.y) ** 2)), L = (kind === 'tree' ? sim.track.breaks.filter(l => l.kind === 'tree').map(l => [road(l), l]).sort((p, q) => p[0] - q[0]).map(p => p[1]) : sim.track.breaks).find(l => l.kind === kind && wanted(l) && (kind !== 'tree' || alone(sim, l))), c = sim.state;
  assert.ok(L, `${kind} on ${track}`);
  const a = L.yaw === undefined ? 0 : -L.yaw + Math.PI / 2, v = mph / MPH, away = from + (L.hz || 4);
  c.cd = 0; Object.assign(c, { x: L.x - Math.cos(a) * away, y: L.y - Math.sin(a) * away, a, vx: Math.cos(a) * v, vy: Math.sin(a) * v, sp: v, av: 0 });
  let before = mph, after, left = 0.2; // speed at the blow, and so many seconds later: the grass slows the car as well
  for (let t = 0; t < seconds; t += DT) { sim.step(DT, { steer: 0, throttle: 0, brake: 0 }); also?.(sim, t); const now = (c.vx * Math.cos(a) + c.vy * Math.sin(a)) * MPH; if (L.gone || now < before - 3) { if ((left -= DT) < 0) after ??= now; } else before = now; for (const n of ['x', 'y', 'vx', 'vy', 'a']) assert.ok(Number.isFinite(c[n]), `${n} is a number`); }
  return { sim, L, c, lost: before - (after ?? before) };
}

test('every kind that the tracks use is known, and everything that can come loose is at its place', () => {
  for (const [track, file] of Object.entries(joined.colliders)) {
    const { b, c, fell, trunks = [] } = file, loose = looseOf(file);
    for (const l of loose) {
      assert.ok(KINDS[l[0]], `${track}: ${l[0]}`);
      if (l.length < 8) { assert.ok(b[l[1]], `${track}: a wall without its box`); continue; }
      for (const n of l[7]) assert.ok(b[n] && Math.hypot(b[n][0] - l[1], b[n][1] - l[2]) < Math.max(l[4], l[5]) + 60, `${track}: box ${n} is not that of its ${l[0]}`);
      for (const n of l[8]) assert.ok(c[n] && Math.hypot(c[n][0] - l[1], c[n][1] - l[2]) < Math.max(l[4], l[5]) + 60, `${track}: round thing ${n} is not that of its ${l[0]}`);
    }
    if (fell) { for (const n of Object.keys(fell.c || {})) assert.ok(c[n]); if (fell.t) assert.equal(fell.t.length, trunks.length); }
  }
});
test('a fence gives way, takes a little speed and is there again in the next run', () => {
  const { sim, L, lost } = ram({ track: 'spa', kind: 'fence', mph: 40 });
  assert.ok(L.gone); assert.ok(lost > 0.3 && lost < 6, `${lost.toFixed(1)} mph lost`);
  assert.ok(sim.state.props.some(p => p.home === L));
  sim.start({ car: 'mustang', track: 'spa', mode: 'ta' });
  assert.ok(!sim.track.breaks.some(l => l.gone)); assert.equal(sim.state.bits.length, 0); assert.ok(!sim.state.props.some(p => p.home));
});
test('at walking pace a fence holds', () => { assert.ok(!ram({ track: 'spa', kind: 'fence', mph: 2, seconds: 4 }).L.gone); });
test('a hedge falls apart at 45 mph', () => {
  const { c, L, lost } = ram({ track: 'spa', kind: 'hedge', mph: 45, seconds: 6 });
  assert.ok(L.gone && c.bits.length >= 8); assert.ok(lost < 15, `${lost.toFixed(1)} mph lost`);
  assert.ok(c.bits.every(b => b.still || Math.hypot(b.vx, b.vy) < 400) && c.bits.filter(b => b.still).length > c.bits.length / 2, 'the pieces come to rest');
  for (const b of c.bits) assert.ok(b.h > 0 && b.h < 60 && Math.abs(Math.hypot(...b.q) - 1) < 1e-6);
});
test('a wall of tires stops a car more than a fence does', () => {
  const tyres = ram({ track: 'rbring', kind: 'tyrewall', mph: 45 }).lost, fence = ram({ track: 'spa', kind: 'fence', mph: 45 }).lost;
  assert.ok(tyres > fence, `${tyres.toFixed(1)} and ${fence.toFixed(1)} mph`);
});
test('thin trees break, thick ones stop the car', () => {
  const thin = ram({ track: 'spa', kind: 'tree', mph: 70, wanted: l => l.hold < 40e3 }), broke = thin.L.gone, thick = ram({ track: 'spa', kind: 'tree', mph: 20, wanted: l => l.hold > 200e3 });
  assert.ok(broke && thin.lost < 12, `${thin.lost.toFixed(1)} mph lost`);
  assert.ok(!thick.L.gone, 'it stands');
  const p = thin.c.props.find(q => q.home === thin.L); assert.ok(p.broken && thin.c.bits.some(b => b.trunk), 'it falls');
  assert.ok(treeHold(0.2) > 25e3 && treeHold(0.2) < 45e3); // joules
});
test('a parked car is shoved, not broken', () => {
  const { c, L, lost } = ram({ track: 'tsukuba', kind: 'car', mph: 35, seconds: 3 }), p = c.props.find(q => q.home === L);
  assert.ok(p && !p.broken && Math.hypot(p.x - L.x, p.y - L.y) > METRE * 0.5 && lost > 8, `${lost.toFixed(1)} mph lost`);
});
test('the recordings of v4.8 know nothing of it', () => {
  const sim = createSim({ ...data, as48: true, random: () => 0.4 }); sim.start({ car: 'mustang', track: 'haruna', mode: 'drift' });
  assert.equal(sim.track.breaks.length, 0); assert.ok(sim.track.colL.every(o => !o.loose));
});
test('the pieces of a thing are the whole thing', () => {
  const tri = (a, b, c) => [a, b, c].flatMap(p => [...p, 0, 0, 1, 200, 100, 50, 0, 0]), points = [...tri([-9, 0, 0], [9, 0, 0], [9, 8, 0]), ...tri([-9, 0, 0], [9, 8, 0], [-9, 8, 0])];
  const area = list => { let v = 0; for (let i = 0; i < list.length; i += 33) { const u = [0, 1, 2].map(k => list[i + 11 + k] - list[i + k]), w = [0, 1, 2].map(k => list[i + 22 + k] - list[i + k]); v += Math.hypot(u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]) / 2; } return v; };
  const cells = cutUp(points, [3, 2, 1], 3, 2, 1);
  assert.equal(cells.length, 6); assert.ok(Math.abs(cells.reduce((v, c) => v + area(c), 0) - area(points)) < 1e-9);
  for (const c of cells) for (let i = 0; i < c.length; i += 11) assert.ok(Math.abs(c[i]) <= 3.0001 && Math.abs(c[i + 1]) <= 2.0001);
});
test('the replay breaks the same things at the same moment', () => {
  const film = createRecording(), others = [];
  const { sim, L } = ram({ track: 'spa', kind: 'hedge', mph: 45, from: 80, seconds: 2, also: s => film.add({ ...s.state, z: 0, rolling: false }, s.state, 0, undefined, others) }), play = createPlayback(film.film);
  const n = sim.state.props.findIndex(p => p.home === L);
  let s = play.show(0).state; assert.ok(!s.props[n].broken && s.bits.length === 0); assert.ok(Math.hypot(s.props[n].x - L.x, s.props[n].y - L.y) < 0.01);
  s = play.show(1.9).state; assert.ok(s.props[n].broken); assert.ok(s.bits.length >= 8);
  const live = sim.state.bits[0], seen = s.bits[0]; assert.ok(Math.hypot(live.x - seen.x, live.y - seen.y) < 15);
  s = play.show(0).state; assert.ok(!s.props[n].broken && s.bits.length === 0, 'and back');
});
