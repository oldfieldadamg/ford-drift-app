// Judged drift runs (physics/judging.js): where their zones lie, what a perfect run, a tidy lap without a slide and a spin are worth. docs/drift-zones.md has the rules of the pros behind it.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TRACKS, modesFor } from '../src/core/choose.js';
import { M, driftLine } from '../src/physics/drift-line.js';
import { credit, judge, layoutOf } from '../src/physics/judging.js';
import { createSim } from '../src/physics/sim.js';
import { trackQuery } from '../src/physics/track.js';
import { data } from './load.js';

const DEG = 180 / Math.PI, maps = Object.keys(TRACKS).filter(id => modesFor(id).includes('drift') && !TRACKS[id].pad);
const start = (id, opts = {}, allZones = true) => { const sim = createSim({ ...data, anyCar: true, allZones, save: { opts: { time: 0, ...opts } } }); sim.start({ car: id === 'proving' ? 'ford_bronco_4dr_2022' : 'mustang', track: id, mode: 'drift' }); sim.state.cd = 0; return sim; };
const judged = maps.map(id => ({ id, sim: start(id) })).filter(({ sim }) => sim.state.judged);

/** Moves a car along the judged line without any physics. how: { angle: share of the line's angle, aside: units towards the middle, pose(q): more to change }. Returns the marks of its runs. */
function follow(sim, { angle = 1, aside = 0, spin } = {}, runs = 1) {
  const c = sim.state, inside = { G: c, P: { scoreMul: 1 }, save: sim.save, env: { emit() {} } }, T = sim.track, L = driftLine(T), { layout } = c.judged, marks = [], n = T.pts.length;
  for (const run of layout.runs.slice(0, runs)) {
    const before = c.zres.length;
    c.za = null;
    for (let q = Math.max(T.open ? 1 : -1e9, run.a - 12); q <= run.b + 3 && c.zres.length === before; q++) {
      const i = L.id(q), j = L.id(q + 1), off = k => L.off[k] - Math.sign(L.off[k]) * Math.min(aside, Math.abs(L.off[k])), at = k => [T.pts[k][0] + T.nrm[k][0] * off(k), T.pts[k][1] + T.nrm[k][1] * off(k)], [x, y] = at(i), [u, v] = at(j), way = Math.atan2(v - y, u - x), sp = L.speed[i], lean = L.angle[i] * angle + (spin && q === Math.round((run.a + run.b) / 2) ? 2.2 : 0);
      Object.assign(c, { x, y, a: way + lean, vx: Math.cos(way) * sp, vy: Math.sin(way) * sp, sp, gas: 0.7, drifting: Math.abs(lean) > 0.2 });
      judge(inside, c, T, Math.hypot(u - x, v - y) / sp, trackQuery(sim, T, x, y), Math.abs(lean) * DEG);
      if (q > run.a + 5 && !c.za && c.zres.length === before) return [...marks, null];
    }
    marks.push(c.zres.length > before ? c.lastRun : null);
  }
  return marks;
}

test('players meet zones only on the courses of Formula Drift, and there only the real ones', () => {
  const kinds = id => start(id, {}, false).state.judged?.layout.runs.map(r => r.zones.map(z => z.kind).join(''));
  assert.deepEqual(maps.filter(kinds), ['roadatlanta', 'irwindale']);
  assert.deepEqual([kinds('roadatlanta'), kinds('irwindale')], [['io'], ['oooioooi', 'iooo']]);
  for (const id of ['depot', 'motorland', 'haruna']) { const { state: c, track: T } = start(id, {}, false); assert.deepEqual([c.zones, c.za], [[], null], id); assert.ok(c.props.filter(p => p.t === 'cone').every(p => T.cones.some(([x, y]) => x === p.x && y === p.y)), `${id}: a cone at a bend`); } // those on the start straight stay
});

test('with all of them worked out every drift map has judged runs, but not the skid pads and the Burn Yard', () => {
  const without = maps.filter(id => !judged.some(j => j.id === id));
  assert.deepEqual(without.filter(id => id !== 'skid'), ['burnyard']);
});

test('zones lie on the road, one after the other, and long ones are judged in pieces', () => {
  for (const { id, sim } of judged) for (const run of sim.state.judged.layout.runs) {
    const { line: L } = sim.state.judged.layout;
    assert.ok(run.zones.length && run.zones.some(z => z.kind === 'o' || z.kind === 't'), `${id}: a run without an outside zone`);
    run.zones.forEach((z, k) => {
      const long = (z.b - z.a) * L.spc / M;
      assert.ok(long > 4 && long < 50, `${id}: a zone of ${long} m`);
      assert.ok(!k || z.a >= run.zones[k - 1].b - 2, `${id}: zones ${k} and ${k + 1} overlap`);
      assert.ok(z.a >= run.a - 3 && z.b <= run.b + 3, `${id}: a zone outside its run`);
    });
  }
});

test('a tyre at the edge earns everything, further in or out less and less', () => {
  assert.equal(credit(0, 30), 1);
  assert.equal(credit(9, 30), 1);
  assert.ok(credit(20, 30) > 0.3 && credit(20, 30) < 0.8);
  assert.equal(credit(31, 30), 0);
  assert.ok(credit(-7, 30) < 1 && credit(-7, 30) > 0);
  assert.equal(credit(-15, 30), 0);
});

test('a car exactly on the line and at its angle scores more than 85 on every map', () => {
  const low = judged.flatMap(({ id, sim }) => follow(sim, {}, 4).filter(m => !(m?.total > 85)).map(m => `${id}: ${JSON.stringify(m)}`));
  assert.deepEqual(low, []);
});

test('a car on the line that does not slide, and one that slides in the middle of the road, lose what they do not do', () => {
  for (const id of ['depot', 'ebisukita', 'roadatlanta']) {
    const { sim } = judged.find(j => j.id === id), [grip] = follow(sim, { angle: 0 }), [middle] = follow(sim, { aside: 1e9 });
    assert.ok(grip.total < 8, `${id}, no slide: ${JSON.stringify(grip)}`);
    assert.ok(middle.line < 14 && middle.angle > 34, `${id}, middle of the road: ${JSON.stringify(middle)}`);
  }
});

test('a spin ends the run without marks', () => {
  assert.deepEqual(follow(judged.find(j => j.id === 'depot').sim, { spin: true }), [null]);
});

test('cones stand at the inner clips and the ends of the outside zones, and none with the zones off', () => {
  const on = start('depot'), cones = s => s.state.props.filter(p => p.t === 'cone'), { zones, line: L } = on.state.judged.layout, T = on.track;
  for (const z of zones.filter(z => z.kind === 'i')) { const i = L.id(Math.round((z.a + z.b) / 2)); assert.ok(cones(on).some(p => Math.hypot(p.x - T.pts[i][0] - T.nrm[i][0] * z.side * T.width / 2, p.y - T.pts[i][1] - T.nrm[i][1] * z.side * T.width / 2) < 1.5 * M), 'an inner clip without its cone'); }
  const off = start('depot', { zones: false });
  assert.ok(!off.state.judged && !off.state.zones.length);
  assert.ok(cones(off).length !== cones(on).length);
});
