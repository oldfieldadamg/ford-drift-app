// The dummy and the cabin around it: does it meet what is drawn, does nothing stand inside it, do pole and cart hit where the federal rule says. How it works: "The cabin in its real shape" in docs/dummy.md.
import assert from 'node:assert/strict';
import test from 'node:test';
import { headform } from './dummy-lab.js';
import { createCabin } from '../src/crash/dummy/cabin.js';
import { CABINS, STUFF, seatAt } from '../src/crash/dummy/cabins.js';
import { PANE, netOf } from '../src/crash/dummy/lining.js';
import { LININGS } from '../src/crash/dummy/linings.js';
import { ride } from '../src/crash/dummy/ride.js';
import { PLANS } from '../src/crash/plans.js';
import { crash } from '../src/crash/run.js';
import { carOf, clearance } from '../../tools/crash-lab/clear.mjs';
import { lining } from '../../tools/crash-lab/lining.mjs';
import { fitOut } from '../../tools/crash-lab/src/fitout.js';
import { COUNT, TRUNK, giving, refine } from '../../tools/crash-lab/src/give.js';

const within = (v, least, most, what) => assert.ok(v >= least && v <= most, `${what}: ${v.toFixed(3)}, should be ${least} to ${most}`);
const IDS = Object.keys(CABINS), FORDS = IDS.filter(id => id !== 'coupe'), cars = {}, of = id => cars[id] ??= carOf(id);
const inCar = (B, p) => { const d = [0, 1, 2].map(a => p[a] - B[a]); return [3, 6, 9].map(k => d[0] * B[k] + d[1] * B[k + 1] + d[2] * B[k + 2]); };
/** How near the side of the head comes to the pane of the side window, or to where it was, m. */
const toWindow = (r, film, cab) => { const c = createCabin(film, cab), i = r.parts.indexOf('head') * 7; return Math.min(...r.times.flatMap((t, k) => { if (t > 0.12) return []; c.move(t); const { at, n } = c.pane; return [[0, 1, 2].reduce((s, a) => s + (r.poses[k][i + a] - at[a]) * n[a], 0) - 0.077]; })); };
const headAt = (r, k) => inCar(r.body[k], [...r.poses[k].subarray(r.parts.indexOf('head') * 7, r.parts.indexOf('head') * 7 + 3)]);

test('what the dummy feels beside it is the shape of the models as they are now (else: node tools/crash-lab/lining.mjs)', () => {
  for (const id of IDS) { const { raw, cab, car } = of(id); void car; if (cab.built) continue; assert.deepEqual(lining(fitOut(raw, cab, null), cab), LININGS[id], id); }
});

test('the side net has a window, a pillar, a roof rail and a door, and every piece faces the driver', () => {
  for (const id of IDS) { const { knots, tris, pane } = netOf(id); for (const k of 'dgpr') assert.ok(tris.some(t => t.on === k), `${id}: no ${k}`); for (const t of tris) { const [a, b, c] = [t.a, t.b, t.c].map(i => knots[i]); assert.ok((b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]) !== 0); } within(pane.m[0], CABINS[id].x, 1, `${id}, window, m to the left`); }
});

test('head impact tests: rail and pillar read what NHTSA found on average before and after its padding rule, the side window bursts as in its glazing tests', () => {
  for (const [k, real] of [['rail', 684], ['oldRail', 930], ['pillar', 676], ['oldPillar', 737]]) within(headform(STUFF[k], 15).free, real * 0.95, real * 1.05, `${k}, HIC(d) at 15 mph`);
  for (const [mph, real] of [[15.2, 27], [12.3, 37]]) { const r = headform(PANE, mph, PANE.breaks); within(r.hic, real - 6, real + 6, `window at ${mph} mph, HIC`); assert.ok(r.out > 0.7 * mph * 0.44704, 'the head goes on through the opening'); }
});

test('the headrest reaches at least 750 mm above the hip along a torso that leans 25 degrees, as FMVSS 202a asks of the three Fords', () => {
  for (const id of FORDS) { const { head, hip } = seatAt(CABINS[id]), lean = 25 / 180 * Math.PI, top = Math.max(...head.map(([z, y]) => (y - hip[0]) * Math.cos(lean) - (z - hip[1]) * Math.sin(lean))); assert.ok(top > 0.745, `${id}: ${top.toFixed(3)} m`); }
});

test('the pole aims at the middle of the head, as 49 CFR 571.214 asks: plans.js knows where the seated head is, and the head meets the curtain airbag, or the pole itself where there is none', () => {
  for (const id of IDS) {
    const { raw } = of(id), film = crash(raw, 'pole', { long: 0.11 }), r = ride(film, {}), i = r.parts.indexOf('head') * 7, h = [0, 1, 2].map(a => r.poses[0][i + a] - film.frames[0][a] + film.rest[a]), hits = r.hits.filter(q => /head|face/i.test(q.who)).map(q => q.on);
    const [x, z] = PLANS[id].head; within(h[0], x - 0.012, x + 0.012, `${id}, head, m to the left`); within(h[2], z - 0.012, z + 0.012, `${id}, head, m forward`); assert.ok(hits.some(o => (id === 'coupe' ? /pole/ : /curtain/).test(o)), `${id}: the head only met ${hits}`);
    if (id === 'coupe') continue; within(r.fired.side, 0.004, 0.03, `${id}, curtain goes off, s`); const down = r.curtain.findIndex(Boolean); assert.ok(down > 0 && r.curtain.slice(down).every(Boolean), `${id}: the curtain is gone again`);
  }
});

test('side test: the head comes to the side window, or to the curtain airbag that hangs 4.5 in deep before it, and nothing of the cabin stands in the dummy', () => {
  for (const id of IDS) {
    const { film, ride: r, seen } = clearance(of(id), 'side', 'both', [0, 0.03, 0.05, 0.08, 0.13]), start = toWindow({ ...r, times: [0] }, film, of(id).cab), near = toWindow(r, film, of(id).cab); assert.ok(start > 0.14 && near < (id === 'coupe' ? 0.06 : 0.115), `${id}: the head comes from ${start.toFixed(3)} m to ${near.toFixed(3)} m from the window`);
    for (const s of seen) { assert.ok(s.trunk < 0.02, `${id} at ${s.t} s: ${s.trunk.toFixed(3)} m deep in head, chest or hips`); assert.ok(s.deep < 0.05, `${id} at ${s.t} s: ${s.by} is ${s.deep.toFixed(3)} m deep`); }
  }
});

test('without a belt, nobody goes through roof or windshield: whoever is not out of a side window is still between floor, roof and dash', () => {
  for (const [id, what, long] of [['coupe', 'wall', 0.2], ['mustang', 'wall', 0.2], ['ford_gt_2017', 'offset', 0.25], ['f150_raptor_r', 'krail', 0.6]]) {
    const { raw, cab } = of(id), r = ride(crash(raw, what, { long }), { belt: false, bag: false }), head = r.owner.map((o, i) => (o === 'head' ? i : -1)).filter(i => i >= 0), front = Math.max(...cab.fixed.filter(f => /dash/i.test(f[0])).flatMap(f => f[2].map(p => p[0])));
    r.poses.forEach((_, k) => { if (head.some(i => r.away[k].includes(i))) return; const [x, y, z] = headAt(r, k); assert.ok(y < cab.rail.y + 0.12 && z < front + 0.25 && Math.abs(x) < cab.door.x + 0.1, `${id} ${what}: head at ${[x, y, z].map(v => v.toFixed(2))} at ${r.times[k]} s`); });
  }
});

test('what gives way goes behind every part that is pressed into it, along its own way and no farther than it has to', () => {
  const rod = n => { const l = q => Array.from({ length: COUNT }, (_, i) => (i === n ? q : [0, 0, 0, -1])); return { a: l([0, 0, 0, 0.05]), b: l([0, 0, 0.3, 0.05]) }; }, arm = rod(TRUNK + 2), chest = rod(5), p = [0, 0.03, 0.1], down = [0, -1, 0];
  within(giving(arm, p, down, 1), 0.085, 0.092, 'a floor under an arm 2 cm deep in it, m'); assert.equal(giving(arm, p, down, 0), 0, 'glass and metal stay'); assert.equal(giving(arm, p, down, -1), 0, 'an arm does not push a backrest'); assert.ok(giving(chest, p, down, -1) > 0.08, 'a chest does');
  assert.equal(giving(arm, [0.4, 0.03, 0.1], [0, -1, 0], 1), 0, 'far beside it nothing moves'); assert.equal(giving(arm, [0, -0.2, 0.1], [0, -1, 0], 1), 0, 'what lies clear below it stays');
  const near = giving(arm, [0.08, 0.03, 0.1], [0, -1, 0], 1); assert.ok(near > 0.01 && near < 0.085, 'beside it the surface slopes');
});

test('the finer net around the driver has no gaps where the coarse one had none', () => {
  for (const id of ['coupe', 'f150_raptor_r']) {
    const { raw, cab } = of(id); if (cab.built) continue; const flat = fitOut(raw, cab, null), car = refine(flat, cab), key = (x, y, z) => `${Math.round(x * 2e4)} ${Math.round(y * 2e4)} ${Math.round(z * 2e4)}`, added = new Set(); for (let i = flat.count; i < car.count; i++) added.add(key(car.pos[i * 3], car.pos[i * 3 + 1], car.pos[i * 3 + 2]));
    let open = 0, all = 0; for (let t = 0; t < car.idx.length; t += 3) for (const [p, q] of [[0, 1], [1, 2], [2, 0]]) { const a = car.idx[t + p] * 3, b = car.idx[t + q] * 3; all++; if (added.has(key(...[0, 1, 2].map(j => (car.pos[a + j] + car.pos[b + j]) / 2)))) open++; }
    assert.ok(added.size > 1000 && open / all < 0.001, `${id}: ${open} of ${all} edges have a corner in their middle that they do not know`);
  }
});
