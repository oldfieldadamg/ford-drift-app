// The Endless Rockies: mountains and trails that every seed must give, trucks that get along, what counts as found, and what is kept.
import assert from 'node:assert/strict';
import test from 'node:test';
import { cleanSave } from '../src/core/clean-save.js';
import { HOW } from '../src/core/catch-up.js';
import { endRun } from '../src/core/results.js';
import { endlessTrack } from '../src/physics/endless.js';
import { CUT, HALF } from '../src/physics/endless-network.js';
import { createSim } from '../src/physics/sim.js';
import { countOf, isFinished, PARTS } from '../src/physics/trip.js';
import { createGround } from '../src/world/endless/ground.js';
import { bareOf, lookOf, propsOf } from '../src/world/endless/look.js';
import { data } from './load.js';

const M = 10.17, DT = 1 / 120, ID = 'endlessrockies', BRONCO = 'ford_bronco_4dr_2022', RAPTOR = 'f150_raptor_r', clamp = (v, a, b) => Math.max(a, Math.min(b, v)), turn = a => Math.atan2(Math.sin(a), Math.cos(a));
const lands = new Map(), landOf = seed => { if (!lands.has(seed)) { const l = endlessTrack(ID, seed).endless; while (l.net.ahead(l.start[0], l.start[1], 1200, 1000)); lands.set(seed, l); } return lands.get(seed); }, trailsOf = l => [...l.net.trails.values()].filter(Boolean);
function begin(car, seed, save = {}) { const said = [], sim = createSim({ save, ...data, tracks: { ...data.tracks, real: { [ID]: { seed } } }, random: () => 0.5, onEvent: (type, d) => { if (type === 'error') throw d.error; if (type === 'toast') said.push(d.text); } }); sim.start({ car, track: ID, mode: 'ta' }); sim.state.cd = 0; return { sim, c: sim.state, land: sim.track.endless, said }; }

test('the same seed makes the same mountains, whichever way they are come upon', () => {
  const a = landOf(5), b = endlessTrack(ID, 5).endless, t = trailsOf(a)[7], [x, z] = a.place(t, t.long / 2);
  assert.equal(b.height(x, z), a.height(x, z)); assert.notEqual(endlessTrack(ID, 6).endless.height(x, z), a.height(x, z));
  const same = b.net.around(x, z).near.map(p => p.trail.name).sort(); assert.deepEqual(same, a.net.around(x, z).near.map(p => p.trail.name).sort());
  assert.ok(Math.abs(b.start[0] - a.start[0]) < 1e-9);
});
test('several trails leave where a run begins, and they part instead of running side by side', () => {
  let points = 0, beside = 0;
  for (const seed of [5, 12, 77]) {
    const l = landOf(seed), [x, z] = l.start; assert.ok(trailsOf(l).filter(t => [t.a, !t.end && t.b].some(n => n && Math.hypot(n.x - x, n.z - z) < 20)).length >= 3, `seed ${seed}`);
    for (const t of trailsOf(l)) for (let s = 60; s < t.long - (t.end ? 0 : 60); s += 16) { const [u, v] = l.place(t, s); points++; if (l.net.around(u, v).near.some(p => p.trail !== t && p.d > 6 && p.d < 26)) beside++; }
  }
  assert.ok(beside / points < 0.06, `${(beside / points * 100).toFixed(1)}% beside another`);
});
test('trails can be driven: no steeper than the steepest of the real ones, bends that a truck gets around, level across', () => {
  const kinds = new Set();
  for (const seed of [5, 12, 77]) {
    const l = landOf(seed);
    for (const t of trailsOf(l)) {
      kinds.add(t.kind); assert.ok(t.rated >= 2 && t.rated <= 8 && /^[A-Z][\w' ]+$/.test(t.name), t.name);
      for (let k = 1; k < t.n - 1; k++) {
        const p = [t.x[k] - t.x[k - 1], t.z[k] - t.z[k - 1]], q = [t.x[k + 1] - t.x[k], t.z[k + 1] - t.z[k]], d = Math.hypot(...q), a = Math.abs(Math.atan2(p[0] * q[1] - p[1] * q[0], p[0] * q[0] + p[1] * q[1]));
        assert.ok(Math.abs(t.h[k + 1] - t.h[k]) / d < 0.33, `${t.name}: ${(Math.abs(t.h[k + 1] - t.h[k]) / d).toFixed(2)}`); assert.ok(d / a > 7.5, `${t.name}: a bend of ${(d / a).toFixed(1)} m`);
      }
    }
    for (const t of trailsOf(l).slice(0, 12)) for (let s = 40; s < t.long - 40; s += 20) {
      if (t.cave?.depth(s) > -4 || [-4, 0, 4].some(d => t.obstacles.at(s + d))) continue; const [x, z, a] = l.place(t, s); if (l.net.around(x, z).near.length > 1) continue;
      const side = y => l.height(x - Math.sin(a) * y, z + Math.cos(a) * y); assert.ok(Math.abs(side(-1.6) - side(1.6)) < 0.5, `${t.name} ${s}: ${(side(1.6) - side(-1.6)).toFixed(2)} m across`);
    }
  }
  assert.ok(kinds.size >= 5, [...kinds].join());
});
test('nothing that stops a truck stands on a trail, and no bank is steeper than cut rock', () => {
  const l = landOf(12); let solids = 0;
  for (const t of trailsOf(l).slice(0, 8)) for (let s = 45; s < t.long - 45; s += 40) {
    const [x, z] = l.place(t, s); for (const c of l.cell(Math.floor(x / l.cellWide), Math.floor(z / l.cellWide)).solid) { solids++; const p = l.net.around(c.x / M, c.z / M).near[0]; assert.ok(!p || p.d - c.r / M > HALF - 0.3 || p.trail.end && p.s > p.trail.long - 20, p && `${p.trail.name}: ${(p.d - c.r / M).toFixed(1)} m from its middle at ${p.s.toFixed(0)} of ${p.trail.long.toFixed(0)}`); }
    const near = l.net.around(x, z).near; if (near.length > 1) continue; const [, , a] = l.place(t, s), at = y => l.height(x - Math.sin(a) * y, z + Math.cos(a) * y);
    for (const y of [-9, -7, -5, 5, 7, 9]) assert.ok(Math.abs(at(y + 1) - at(y)) < CUT + 0.6, `${t.name} ${s}, ${y} m aside: ${(at(y + 1) - at(y)).toFixed(2)}`);
  }
  assert.ok(solids > 200, `${solids}`);
});
test('there are mines, lookouts and cabins, passes above the trees, and signs that name the trails', () => {
  const things = new Set(), signs = []; let high = 0;
  for (const seed of [5, 12]) { const l = landOf(seed); for (const t of trailsOf(l)) { for (const q of l.sites(t).things) things.add(q.name); if (Math.max(...t.h) > l.treeline) high++; const [x, z] = l.place(t, 22); signs.push(...l.cell(Math.floor(x / l.cellWide), Math.floor(z / l.cellWide)).signs); } }
  for (const name of ['portal', 'mill', 'cart', 'cairn', 'cabin-logs']) assert.ok(things.has(name), name);
  assert.ok(high > 3 && signs.some(s => /^RATED \d  \d\.\d MI$/.test(s.lines[1])));
});

/** Along a trail, from s to its end or for some seconds. Returns how often it needed RECOVER. */
function follow({ sim, c, land }, t, from, seconds, mph) {
  const [x, z, a] = land.place(t, from); Object.assign(c, { x: x * M, y: z * M, a, z: null, vx: 0, vy: 0, wheels: null }); c.crawl = undefined; let still = 0, helped = 0;
  for (let k = 0; k < seconds / DT; k++) {
    const X = c.x / M, Z = c.y / M, v = c.sp / M, p = land.net.around(X, Z).near.find(q => q.trail === t); assert.ok(p, `lost ${t.name}`); if (t.long - p.s < 6) break;
    const [u, w] = land.place(t, p.s + 4 + v * 0.8), way = Math.atan2(w - Z, u - X), want = (t.obstacles.at(p.s + 4) ? 5 : mph) / 2.237;
    sim.step(DT, { steer: clamp(turn(way - c.a) * 2.4, -1, 1), throttle: v > want + 0.6 ? 0 : clamp((want - v) * 0.6 + 0.3, 0, 1), brake: v > want + 0.6 ? 0.35 : 0, hand: false });
    still = v < 0.25 ? still + DT : 0; if (still > 6) { helped++; still = 0; c.resetT = -1e9; sim.reset(); }
  }
  return helped;
}
test('both trucks get along, a trail is found after a little way and stays found', () => {
  for (const [car, seed] of [[BRONCO, 5], [RAPTOR, 12]]) {
    const run = begin(car, seed), [x, z] = run.land.start, t = run.land.net.close(x, z, 5).filter(q => Math.hypot(q.a.x - x, q.a.z - z) < 20).sort((p, q) => p.rated - q.rated)[0];
    const helped = follow(run, t, 14, 50, 14), { roam } = run.sim.save; assert.ok(helped <= 1, `${car} on ${t.name}: RECOVER ${helped} times`);
    assert.ok(Object.hasOwn(roam.found, t.key) && roam.found[t.key] & 1, 'its first part was driven'); assert.ok(run.said.includes(t.name.toUpperCase())); assert.equal(run.c.roam.earned, 20 * t.rated); assert.ok(run.c.trip.far > 120);
    assert.equal(roam.seed, seed);
  }
});
test('a trail is finished once each part was driven, on any day, and the results say so', () => {
  const save = {}, first = begin(BRONCO, 5, save), [x, z] = first.land.start, t = first.land.net.close(x, z, 15).filter(q => !q.cave && Math.hypot(q.a.x - x, q.a.z - z) < 20).sort((p, q) => p.rated - q.rated)[0];
  save.roam = { seed: 5, found: { [t.key]: 2 ** (PARTS - 1) - 1 } }; // all but the last part
  const run = begin(BRONCO, 5, save); run.land.net.need(...first.land.place(t, t.long)); follow(run, run.land.net.trails.get(t.key), t.long * (1 - 1.5 / PARTS), 45, 12);
  const own = run.sim.save, before = +own.credits || 0; assert.ok(isFinished(own.roam.found[t.key])); assert.ok(run.said.some(s => s.endsWith('FINISHED'))); assert.deepEqual(countOf(own.roam), { found: 1, finished: 1 });
  const end = endRun(run.c, run.sim.track, own, true); assert.deepEqual(end.rows.find(r => r[0] === 'Trails finished'), ['Trails finished', '1']); assert.ok(own.credits - before >= 60 * t.rated);
});
test('the next run goes on at the junction passed last, and other mountains in the address leave the found trails alone', () => {
  const l = landOf(5), n = trailsOf(l).find(t => !t.end && Math.hypot(t.b.x - l.start[0], t.b.z - l.start[1]) > 500).b, save = { roam: { seed: 5, at: [n.i, n.j], found: { 7: 3 } } };
  const run = begin(BRONCO, 5, save); assert.ok(Math.hypot(run.c.x / M - n.x, run.c.y / M - n.z) < 12);
  const other = begin(BRONCO, 6, save).sim.save.roam; assert.deepEqual(other.found, { 7: 3 }); assert.equal(other.seed, 5);
});
test('what was found survives a damaged save and two open tabs', () => {
  assert.deepEqual(cleanSave({ roam: { seed: 5, at: [3, 'x'], found: { 12: 7, 13: 'x', 14: -1 } } }).roam, { seed: 5, found: { 12: 7 } }); assert.equal(cleanSave({ roam: { found: {} } }).roam, undefined);
  assert.deepEqual(HOW.roam({ seed: 5, found: { 1: 1, 2: 4 } }, { seed: 5, found: { 1: 2 } }).found, { 1: 3, 2: 4 });
  assert.deepEqual(HOW.roam({ seed: 5, found: { 1: 1 } }, { seed: 6, found: { 1: 2 } }), { seed: 5, found: { 1: 1 } });
});
test('the ground on screen lies on the ground of the physics along a trail', () => {
  const l = landOf(5), drawn = l.drawn, t = l.net.close(...l.start, 5).filter(q => Math.hypot(q.a.x - l.start[0], q.a.z - l.start[1]) < 20)[0];
  const ground = createGround({ height: bareOf(l), look: lookOf(l), fine: (x, z, r) => l.near(x, z).d < r + 4, props: { cell: l.cellWide, fill: propsOf(l) }, top: 7, reach: 3900, slots: 460 }, {}, l.start);
  for (let s = 14; s < Math.min(t.long - 14, 500); s += 1) { const [x, z] = l.place(t, s); ground.update({ x: x * M, y: z * M, z: 0 }); if (s % 10 !== 4) continue; const h = ground.high(x * M, z * M, 1); assert.ok(h !== undefined, `only coarse ground at ${s}`); assert.ok(Math.abs(h - 0.3 - drawn(x, z) * M) < 1.5, `${((h - 0.3) / M - drawn(x, z)).toFixed(3)} m off at ${s}`); }
});
