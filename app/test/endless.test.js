// The Endless Dunes and the Endless Trail: ground that every seed must give, trucks that get through it, what is counted, and the ground on screen.
import assert from 'node:assert/strict';
import test from 'node:test';
import { cleanSave } from '../src/core/clean-save.js';
import { HOW } from '../src/core/catch-up.js';
import { endRun } from '../src/core/results.js';
import { CELL, endlessTrack } from '../src/physics/endless.js';
import { readFileSync } from 'node:fs';
import { TRUNK } from '../src/physics/endless-loose.js';
import { createSim } from '../src/physics/sim.js';
import { averageOf, tripOf, tripStep } from '../src/physics/trip.js';
import { createGround } from '../src/world/endless/ground.js';
import { lookOf, propsOf } from '../src/world/endless/look.js';
import { data } from './load.js';

const M = 10.17, DT = 1 / 120, SEEDS = [1, 5, 12, 77], BRONCO = 'ford_bronco_4dr_2022', RAPTOR = 'f150_raptor_r', clamp = (v, a, b) => Math.max(a, Math.min(b, v)), turn = a => Math.atan2(Math.sin(a), Math.cos(a));
const landOf = (id, seed) => endlessTrack(id, seed).endless, simOf = (id, seed) => createSim({ ...data, tracks: { ...data.tracks, real: { [id]: { seed } } }, random: () => 0.5, onEvent: (type, d) => { if (type === 'error') throw d.error; } });
function begin(car, id, seed) { const sim = simOf(id, seed); sim.start({ car, track: id, mode: 'ta' }); sim.state.cd = 0; return { sim, c: sim.state, land: sim.track.endless }; }

test('the same seed makes the same ground, another one other ground', () => {
  for (const id of ['endlessdunes', 'endlesstrail']) {
    const [a, b, c] = [7, 7, 8].map(seed => landOf(id, seed)), at = l => [100, 900, 4000].map(d => l.height(l.start[0] + d, l.start[1] + 9));
    assert.deepEqual(at(a), at(b)); assert.notDeepEqual(at(a), at(c));
    assert.deepEqual(a.cell(60, 52), b.cell(60, 52));
  }
});
test('dunes: a climb that sand holds, a slip face no steeper than sand lies, and a level start', () => {
  for (const seed of SEEDS) {
    const d = landOf('endlessdunes', seed), [x0, z0] = d.start, up = [], down = [];
    for (let i = 0; i < 9000; i++) { const x = x0 + 1500 + (i * 7.3) % 2500, z = z0 - 1000 + (i * 13.7) % 2000, s = (d.height(x + 1, z) - d.height(x - 1, z)) / 2; (s > 0 ? up : down).push(Math.abs(s)); }
    const most = (list, share) => list.sort((a, b) => a - b)[Math.floor(list.length * share)];
    assert.ok(most(up, 0.99) < 0.32, `seed ${seed}: climbs up to ${most(up, 0.99)}`); // trucks climb loose sand of 18 to 38% (US Army, AD0409691)
    assert.ok(most(down, 0.99) < Math.tan(34 / 57.3), `seed ${seed}: slip faces up to ${most(down, 0.99)}`);
    assert.ok(most(down, 0.99) > 0.4, 'there are slip faces to fly off');
    assert.ok(Math.abs(d.height(x0 + 2, z0) - d.height(x0 - 2, z0)) / 4 < 0.12, `seed ${seed}: starts on a slope`);
  }
});
test('trail: every kind of country comes, the grades and bends can be driven, nothing stands on it', () => {
  for (const seed of SEEDS) {
    const t = landOf('endlesstrail', seed), s0 = t.near(...t.start).s, seen = new Set();
    let steep = 0, last = t.place(s0), bend = 0;
    for (let s = s0 + 10; s < s0 + 9000; s += 10) {
      const p = t.place(s), [x, z] = p, c = t.country(x, z); seen.add(Object.keys(c).find(k => c[k] > 0.5));
      bend = Math.max(bend, Math.abs(turn(p[2] - last[2])) / 10); last = p;
      if (!t.obstacles.at(s) && !t.obstacles.at(s + 5) && !t.obstacles.at(s - 5)) { const q = t.place(s + 4), r = t.place(s - 4); steep = Math.max(steep, Math.abs(t.height(q[0], q[1]) - t.height(r[0], r[1])) / 8); }
      for (const o of t.cell(Math.floor(x / CELL), Math.floor(z / CELL)).solid) assert.ok(t.near(o.x / M, o.z / M).d - o.r / M > t.half - 0.6, `seed ${seed}: something stands on the trail ${s - s0} m out`);
    }
    for (const k of ['forest', 'rock', 'desert', 'snow']) assert.ok(seen.has(k), `seed ${seed}: no ${k} in 9 km`);
    assert.ok(steep < 0.37, `seed ${seed}: a grade of ${steep}`); assert.ok(1 / bend > 14, `seed ${seed}: a bend of ${1 / bend} m`);
    assert.ok(t.obstacles.around(s0 + 10).length === 0 || t.obstacles.at(s0 + 10) === undefined || !t.obstacles.at(s0 + 10), 'nothing in the first metres');
  }
});
test('trees, posts and signs give way, stay down while the run lasts and stand again in the next', async () => {
  const { sim, c, land } = begin(RAPTOR, 'endlesstrail', 5), T = sim.track, hit = kind => {
    const s0 = land.near(c.x / M, c.y / M).s; let L; // the first of its kind along the trail that has nothing else beside it
    for (let s = s0 + 20; s < s0 + 900 && !L; s += 20) { const [x, z] = land.place(s); for (const [a, b] of [[0, 0], [1, 0], [0, 1], [-1, 0], [0, -1]]) L ||= land.cell(Math.floor(x / CELL) + a, Math.floor(z / CELL) + b).hits.map(o => o.loose).find(l => l?.kind === kind && !l.gone && l.hold < 20e3 && Math.abs(land.near(l.x / M, l.y / M).d - land.half) < 6); }
    assert.ok(L, `no ${kind}`);
    const w = land.near(L.x / M, L.y / M), q = land.place(w.s - 4), a = Math.atan2(L.y / M - q[1], L.x / M - q[0]), v = 30 / 0.22; // from the middle of the trail, 30 mph
    Object.assign(c, { x: q[0] * M, y: q[1] * M, a, crawl: null, vx: Math.cos(a) * v, vy: Math.sin(a) * v }); sim.step(DT, {}); Object.assign(c.crawl, { vx: Math.cos(a) * v / M, vy: -Math.sin(a) * v / M });
    for (let t = 0; t < 1.5 && !L.gone; t += DT) sim.step(DT, { throttle: 1 });
    assert.ok(L.gone, `the ${kind} stands`); assert.ok(c.props.some(p => p.home === L)); return L;
  };
  const down = ['stake', 'tree', 'sign'].map(hit), [i, j] = T.endless.cellOf(down[0]);
  for (let k = 0; k < 800; k++) land.cell(k, 3); // that cell is forgotten and made again
  assert.ok(land.cell(i, j).hits.some(o => o.loose === down[0] && o.loose.gone));
  sim.start({ car: RAPTOR, track: 'endlesstrail', mode: 'ta' }); assert.ok(down.every(L => !L.gone));
});
test('the widths of the trunks are those of the trees that are drawn', () => {
  for (const [set, kinds] of Object.entries(TRUNK)) { const { kinds: all } = JSON.parse(readFileSync(new URL(`../data/${set === 'trees' ? set : `trees-${set}`}.json`, import.meta.url), 'utf8')); for (const [id, wide] of Object.entries(kinds)) assert.ok(Math.abs(all.find(k => k.id === id).trunk - wide) < 0.002, `${set} ${id}: ${all.find(k => k.id === id).trunk}`); }
});
test('whatever stops a truck stands there to be seen, and there is a mile sign every quarter of a mile', () => {
  for (const seed of SEEDS) {
    const t = landOf('endlesstrail', seed), C = t.cellWide, s0 = t.near(...t.start).s, fill = propsOf(t), cells = new Map(), signs = [];
    for (let s = 0; s < 3000; s += C / 3) { const [x, z] = t.place(s0 + s), i = Math.floor(x / C), j = Math.floor(z / C); for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) cells.set(`${i + a},${j + b}`, [i + a, j + b]); }
    for (const [i, j] of cells.values()) {
      const { hits, trees, rocks, posts, signs: own } = t.cell(i, j), things = [...rocks, ...posts, ...own]; signs.push(...own);
      for (const o of hits) assert.ok(trees.some(q => Math.hypot(q.x - o.x, q.z - o.z) < 1) || things.some(q => Math.hypot(q.x * M - o.x, q.z * M - o.z) < 1), `seed ${seed}: nothing to see at ${o.x}, ${o.z}`);
      assert.ok((fill(i, j)?.position.length || 0) / 3 < 5400, 'more things than ground.js has room for');
    }
    assert.deepEqual(signs.map(q => q.quarters).sort((a, b) => a - b).slice(0, 7), [1, 2, 3, 4, 5, 6, 7]);
    for (const q of signs) { const p = t.near(q.x, q.z); assert.ok(p.d > t.half && p.d < t.half + 2 && Math.abs(p.s - s0 - q.quarters * 402.3) < 3); }
  }
});
test('the ground knows where the trail runs: 64 in its middle, more to the right', () => {
  const t = landOf('endlesstrail', 5), look = lookOf(t), s0 = t.near(...t.start).s; let marked = 0;
  for (let s = 20; s < 1500; s += 37) {
    const [x, z, a] = t.place(s0 + s), at = y => { const u = x - Math.sin(a) * y, v = z + Math.cos(a) * y; return look(u, v, t.height(u, v), 1).mark; }, [left, middle, right] = [-1.5, 0, 1.5].map(at);
    if (!left || !middle || !right) continue; // sand or rock
    marked++; assert.ok(Math.abs(middle - 64) < 2 && left < 52 && right > 76, `${left} ${middle} ${right}`);
    assert.equal(at(t.half + 6), undefined);
  }
  assert.ok(marked > 25, `${marked} of 40 places`);
});
test('only the trucks with a low range drive here', () => {
  const { sim } = begin(BRONCO, 'endlesstrail', 1);
  assert.deepEqual([BRONCO, RAPTOR, 'ford_mustang_gtd_2025'].map(car => sim.garage.allowed('endlesstrail', car)), ['yes', 'yes', 'low']);
});

/** Along the posts, slower at obstacles, or over the dunes the easiest way. Returns how often it needed RECOVER. */
function drive({ sim, c, land }, seconds, mph) {
  let still = 0, helped = 0, way = 0;
  for (let k = 0; k < seconds / DT; k++) {
    const x = c.x / M, z = c.y / M, v = c.sp / M; let want = mph;
    if (land.near) { const p = land.near(x, z), [u, w] = land.place(p.s + 4 + v * 0.9); way = Math.atan2(w - z, u - x); if (land.obstacles.at(p.s + 4)) want = 6; }
    else if (k % 60 === 0) { let least = Infinity; for (const a of [-0.7, -0.35, 0, 0.35, 0.7]) { let cost = Math.abs(a) * 0.4; for (const d of [12, 25, 40]) cost += Math.max(0, land.height(x + Math.cos(a) * d, z + Math.sin(a) * d) - land.height(x, z)) / d; if (cost < least) { least = cost; way = a; } } }
    want /= 2.237; sim.step(DT, { steer: clamp(turn(way - c.a) * 2.2, -1, 1), throttle: v > want + 1 ? 0 : clamp((want - v) * 0.5 + 0.3, 0, 1), brake: v > want + 1 ? 0.3 : 0, hand: false });
    still = v < 0.25 ? still + DT : 0; if (still > 6) { helped++; still = 0; c.resetT = -1e9; sim.reset(); }
  }
  return helped;
}
test('both trucks get along on both, and distance, average speed and time belong together', () => {
  for (const [car, id, seed, mph] of [[BRONCO, 'endlesstrail', 5, 14], [RAPTOR, 'endlesstrail', 12, 14], [BRONCO, 'endlessdunes', 5, 35], [RAPTOR, 'endlessdunes', 12, 40]]) {
    const run = begin(car, id, seed), helped = drive(run, 60, mph), t = run.c.trip, [x, z] = run.land.start;
    assert.ok(helped <= 1, `${car} on ${id}: RECOVER ${helped} times in a minute`);
    assert.ok(t.far > (id === 'endlesstrail' ? 150 : 550), `${car} on ${id}: ${t.far} m in a minute`);
    assert.ok(Math.hypot(run.c.x / M - x, run.c.y / M - z) < t.far * 1.05, 'no farther away than driven');
    assert.ok(Math.abs(averageOf(t) * t.t - t.far) < 0.01 && t.t < 60.01 && t.top >= averageOf(t));
  }
});

/** A made-up truck for tripStep: which way its roof points, whether wheels carry, and where it is. */
const dummy = () => ({ x: 0, y: 0, sp: 0, cd: 0, crawl: { Z: [0, 0, 1], touch: 0, hubs: [1, 2, 3, 4].map(() => ({ load: 5000 })) } });
const FLAT = { endless: { flies: true } }, QUIET = { env: { emit() {} } };
const go = (c, seconds, { up = 1, load = 5000, v = 10 } = {}) => { for (let k = 0; k < Math.round(seconds * 100); k++) { c.crawl.Z[2] = up; c.crawl.hubs.forEach(h => { h.load = load; }); c.sp = v * M; c.x += v * M / 100; tripStep(QUIET, c, FLAT, 0.01); } };
test('the clock starts with the truck, hops over whoops are no airtime, and a roll counts once', () => {
  const c = dummy();
  go(c, 3, { v: 0 }); assert.equal(c.trip.t, 0, 'waiting does not count');
  go(c, 10); assert.ok(Math.abs(c.trip.far - 100) < 0.2 && Math.abs(averageOf(c.trip) - 10) < 0.05);
  go(c, 0.1, { load: 0 }); go(c, 0.1); assert.equal(c.trip.air, 0);
  go(c, 0.8, { load: 0 }); assert.ok(tripOf(c, FLAT).air > 0.7, 'counted while it still flies'); go(c, 0.1); assert.ok(Math.abs(c.trip.longest - 0.8) < 0.02 && Math.abs(c.trip.air - 0.8) < 0.02);
  go(c, 0.2, { up: 0.1 }); go(c, 0.2); assert.equal(c.trip.flips, 0, 'on its side and back is no flip');
  go(c, 0.2, { up: -0.9 }); go(c, 0.2, { up: 0.2 }); go(c, 0.2, { up: -0.9 }); assert.equal(c.trip.flips, 1, 'rocking on the roof is one');
  go(c, 0.2, { up: 0.9 }); go(c, 0.2, { up: -0.9 }); assert.equal(c.trip.flips, 2);
  const before = c.trip.far; c.x += 40 * M; go(c, 0.01); assert.ok(c.trip.far - before < 0.2, 'RECOVER gives no distance');
});
test('RECOVER in an obstacle goes in front of it, and the second time past it, without giving distance', () => {
  const { sim, c, land } = begin(BRONCO, 'endlesstrail', 5), s0 = land.near(...land.start).s; let s = s0; while (!land.obstacles.at(s)) s++;
  const o = land.obstacles.at(s), at = () => land.near(c.x / M, c.y / M).s, put = () => { const [x, z, a] = land.place(o.s + o.long / 2); Object.assign(c, { x: x * M, y: z * M, a, z: null, vx: 0, vy: 0, wheels: null, resetT: -1e9 }); };
  put(); sim.reset(); assert.ok(at() < o.s, `${at()} is not before ${o.s}`);
  put(); sim.reset(); assert.ok(at() > o.s + o.long, `${at()} is not past ${o.s + o.long}`);
});
test('the results keep the best of each figure, an average only from a mile on', () => {
  const T = endlessTrack('endlessdunes', 1), save = {}, state = (far, t, flips) => ({ car: { id: RAPTOR }, track: 'endlessdunes', gm: 'ta', trip: { far, t, top: 20, flips, air: 3, longest: 1, flight: 0 } }), key = `${RAPTOR}|endlessdunes`;
  const first = endRun(state(800, 60, 2), T, save, true);
  assert.equal(first.title, 'RUN COMPLETE'); assert.equal(save.trips[key].avg, undefined); assert.equal(save.trips[key].flips, 2);
  const second = endRun(state(700, 60, 5), T, save, true);
  assert.equal(second.title, 'RUN COMPLETE'); assert.equal(save.trips[key].flips, 5); assert.equal(save.trips[key].far, 0.5);
  assert.equal(endRun(state(3218.7, 200, 0), T, save, true).title, 'NEW DISTANCE RECORD!'); assert.equal(save.trips[key].far, 2); assert.equal(save.trips[key].avg, 36);
  assert.deepEqual(second.rows.slice(0, 5).map(r => r[0]), ['Distance', 'Average speed', 'Flips', 'Airtime', 'Longest jump']);
  assert.ok(!endRun({ ...state(800, 60, 0), track: 'endlesstrail' }, endlessTrack('endlesstrail', 1), save, true).rows.some(r => r[0] === 'Airtime'));
  assert.deepEqual(cleanSave({ trips: { a: { far: 2, avg: 'x', air: -1 }, b: 7 } }).trips, { a: { far: 2 } });
  assert.deepEqual(HOW.trips({ a: { far: 2, flips: 9 } }, { a: { far: 3, flips: 1 }, b: { far: 1 } }), { a: { far: 3, flips: 9 }, b: { far: 1 } });
});
test('the ground on screen goes along: the finest tiles are ready where the truck is, close to the ground of the physics', () => {
  for (const id of ['endlessdunes', 'endlesstrail']) {
    const land = landOf(id, 5), drawn = land.drawn || land.height, [x0, z0] = land.start, s0 = land.near?.(x0, z0).s;
    const ground = createGround({ height: drawn, look: lookOf(land), fine: (x, z, r) => !!land.near && land.near(x, z).d < r + 4, props: { cell: land.cellWide, fill: propsOf(land) } }, {}, [x0, z0]);
    for (let d = 0; d < 700; d += 0.5) {
      const [x, z] = land.place ? land.place(s0 + d) : [x0 + d, z0]; ground.update({ x: x * M, y: z * M, z: 0 }); if (d % 10) continue;
      const h = ground.high(x * M, z * M, 1); assert.ok(h !== undefined, `${id}: only coarse ground ${d} m out`);
      assert.ok(Math.abs(h - 0.3 - drawn(x, z) * M) < 0.8, `${id}: ${((h - 0.3) / M - drawn(x, z)).toFixed(3)} m off, ${d} m out`);
    }
    assert.ok(ground.tiles.size <= 420); for (const c of ground.cells.values()) assert.ok(!c.count || c.slot !== undefined, 'every log and stone found room');
    ground.update({ x: (x0 + 5000) * M, y: (z0 + 300) * M, z: 0 }); assert.ok(ground.high((x0 + 5000) * M, (z0 + 300) * M, 3) !== undefined, 'at once where the truck is put');
  }
});
