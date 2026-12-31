// The line of a judged drift run: as the pros draw it, and a line that a car can follow on every map.
import assert from 'node:assert/strict';
import test from 'node:test';
import { TRACKS, modesFor } from '../src/core/choose.js';
import { M, driftLine } from '../src/physics/drift-line.js';
import { createSim } from '../src/physics/sim.js';
import { data } from './load.js';
import { course, raw, zonesOf } from './pro-courses.js';

const sim = createSim({ ...data, anyCar: true });
const tracks = Object.keys(TRACKS).filter(id => modesFor(id).includes('drift')).map(id => { sim.start({ car: id === 'proving' ? 'ford_bronco_4dr_2022' : 'mustang', track: id, mode: 'drift' }); return [id, sim.track]; }).filter(([, T]) => T.kap && !T.pad);

test('line and zones come out close to the official drawings', () => {
  for (const key of Object.keys(raw)) {
    const c = course(key), L = driftLine(c), zones = zonesOf(c), gates = L.runs.flatMap(r => r.gates);
    let sum = 0, n = 0, road = 0;
    for (let i = 30; i < c.pts.length - 30; i++) { sum += (L.off[i] - c.line[i]) ** 2; road += c.edges.hi[i] - c.edges.lo[i]; n++; }
    const apart = Math.sqrt(sum / n) / M;
    assert.ok(apart < 2.8, `${key}: ${apart.toFixed(1)} m apart on a road ${(road / n / M).toFixed(0)} m wide`);
    const found = zones.filter(z => gates.some(g => g.side === z.side && g.a - 12 * M / L.spc <= z.b && g.b + 12 * M / L.spc >= z.a));
    assert.ok(found.length >= zones.length - 2, `${key}: ${found.map(z => z.name)} of ${zones.map(z => z.name)}`);
    assert.ok(gates.length <= zones.length + 1);
  }
});

test('a car can follow the line on every map', () => {
  for (const [id, T] of tracks) {
    const L = driftLine(T), n = T.pts.length;
    assert.ok(L.runs.length, `${id}: no run`);
    for (let i = 0; i < n; i++) {
      assert.ok(L.off[i] > L.edges.lo[i] + M && L.off[i] < L.edges.hi[i] - M, `${id}: off the road at ${i}`);
      assert.ok(L.speed[i] > 0 && L.speed[i] < 60 * M && Math.abs(L.angle[i]) < 0.95, `${id}: ${L.speed[i]} ${L.angle[i]}`);
      if (T.open && (i < 8 || i > n - 9)) continue;
      const j = L.id(i + 1), rate = Math.abs(L.angle[j] - L.angle[i]) / L.ds[i] * L.speed[i] * 57.3;
      assert.ok(rate < 145, `${id}: swings ${rate.toFixed(0)} degrees a second at ${i}`);
      assert.ok(Math.abs(L.kap[i]) < 1 / (4.5 * M), `${id}: a bend of ${(1 / Math.abs(L.kap[i]) / M).toFixed(1)} m at ${i}`);
      assert.ok(Math.abs(L.kap[j] - L.kap[i]) < 0.003, `${id}: a kink at ${i}`);
    }
  }
});

test('runs: zones in order with room between them, sideways from start to end, no long straight inside', () => {
  for (const [id, T] of tracks) {
    const L = driftLine(T);
    L.runs.forEach((r, k) => {
      assert.ok(r.start <= r.a && r.a < r.b, id);
      const next = L.runs[k + 1];
      if (next) assert.ok(next.gates[0].a > r.gates.at(-1).b, `${id}: runs overlap`);
      r.gates.forEach((z, j) => {
        const w = r.gates[j + 1], i = L.id(Math.round((z.a + z.b) / 2));
        if (w) assert.ok(w.a > z.b && (w.a - z.b) * L.spc < 175 * M, `${id}: gates ${j} and ${j + 1}`);
        assert.ok(L.angle[i] * z.turn > 0.1, `${id}: drives ${(L.angle[i] * 57.3).toFixed(0)} degrees at gate ${j} of run ${k + 1}`);
        const edge = z.side > 0 ? L.edges.hi[i] : -L.edges.lo[i];
        assert.ok(edge - L.off[i] * z.side < 2.3 * M, `${id}: ${((edge - L.off[i] * z.side) / M).toFixed(1)} m from the edge at gate ${j} of run ${k + 1}`);
      });
    });
  }
});
