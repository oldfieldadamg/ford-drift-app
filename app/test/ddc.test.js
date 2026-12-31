// Ford's proving ground in Dearborn: the lap as it was measured, all of the asphalt around it to drive on, and laps that leave some of the course out.
import assert from 'node:assert/strict';
import test from 'node:test';
import { createSim } from '../src/physics/sim.js';
import { elevAt } from '../src/physics/terrain.js';
import { edgeAt } from '../src/physics/survey.js';
import { roadQuery } from '../src/physics/track.js';
import * as countryside from '../src/world/build/countryside.js';
import { buildWorld } from '../src/world/build/scene.js';
import { solidOf } from '../src/world/solid.js';
import { data } from './load.js';

const M = 10.17, make = (mode = 'ta', more = {}) => { const said = [], sim = createSim({ ...data, save: { opts: { time: 0, ghost: false }, wx: { sky: 'clear', tod: 'day' }, gm: { taLaps: 0, laps: 2, bots: 1 } }, onEvent(type, d) { if (type === 'error') throw d.error; said.push(d); } }); sim.start({ car: 'mustang', track: 'ddc', mode, ...more }); return { sim, said }; };
const { sim } = make(), T = sim.track, { site } = T.circuit, L = (x, z) => [site.o[0] + x * M, site.o[1] + z * M], n = T.pts.length;
const world = buildWorld({ key: 'ddc', track: T, pad: sim.pad, zones: true, groves: 'dearborn', dressed: { country: 'dearborn' }, countryside });
const lap = (x, z) => roadQuery(null, T, x, z, 900).d - T.width / 2;

test('the lap has the length and the heights of the scan', () => {
  assert.ok(Math.abs(T.len / M - 2322) < 6, `${T.len / M} m`);
  const h = T.pts.map(p => elevAt(T, ...p) / M); assert.ok(Math.abs(Math.max(...h) - Math.min(...h) - 3) < 0.3);
});

test('asphalt is asphalt all over the grounds: lots, pads, tracks, and grass between them', () => {
  for (const [what, x, z] of [['parking lot at the building', 160, -262], ['big lot', 300, -190], ['vehicle dynamics area', 600, -100], ['straight', 300, -226]]) assert.ok(edgeAt(T, ...L(x, z)) < 0, what);
  let paved = 0; const { grid } = T.survey; for (const d of grid.d) if (d < 0) paved++; assert.ok(Math.abs(paved * (20 / M) ** 2 / 4047 - 145) < 6, `${paved * (20 / M) ** 2 / 4047} acres`);
  assert.ok(edgeAt(T, ...L(150, -248)) > 0 && edgeAt(T, ...L(0, -262)) > 0, 'grass');
});

/** Places on the lap that a paved crossover joins: [index, index, meters it saves]. */
const crossovers = (() => {
  const out = [], free = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.ceil(l / 12); let off = 0; for (let k = 0; k <= m; k++) { const p = [a[0] + (b[0] - a[0]) * k / m, a[1] + (b[1] - a[1]) * k / m]; if (edgeAt(T, ...p) > -4) return false; off = Math.max(off, lap(...p)); } return off > 70; };
  for (let i = 0; i < n; i += 6) for (let j = i + 60; j < n; j += 6) { const saves = (j - i) * T.len / n / M, d = Math.hypot(T.pts[i][0] - T.pts[j][0], T.pts[i][1] - T.pts[j][1]) / M; if (saves > d + 90 && saves < T.len / M / 2 && d < 130 && free(T.pts[i], T.pts[j]) && !out.some(o => Math.abs(o[0] - i) < 30 && Math.abs(o[1] - j) < 30)) out.push([i, j, Math.round(saves - d)]); }
  return out;
})();
test('there are paved shortcuts between parts of the lap, straight and curved', () => {
  assert.ok(crossovers.length, 'none goes straight across');
  for (const [what, x, z] of [['across the infield', -21, -460], ['back to it', -62, -508], ['link in the west', 154, -384], ['around the building', 207, -316], ['past its lot', 119, -269], ['link in the east', 261, -354], ['lot to the straight', 226, -245]]) assert.ok(edgeAt(T, ...L(x, z)) < 0 && lap(...L(x, z)) > 40, `${what}: ${(edgeAt(T, ...L(x, z)) / M).toFixed(1)} m from asphalt, ${(lap(...L(x, z)) / M).toFixed(1)} m from the lap`);
});

/** Carries the car along the lap from one index to another; at `cut` [i, j] it goes straight over. */
function carry(sim, from, to, cut) {
  const c = sim.state, way = []; for (let i = from; i <= to; i++) { way.push(T.pts[(i + n) % n]); if (cut && i === cut[0]) { i = cut[1] - 1; } }
  c.cd = 0;
  for (let k = 1; k < way.length; k++) { const a = way[k - 1], b = way[k], l = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.round(l / 8)), w = Math.atan2(b[1] - a[1], b[0] - a[0]); for (let q = 0; q < m; q++) { Object.assign(c, { x: a[0] + (b[0] - a[0]) * q / m, y: a[1] + (b[1] - a[1]) * q / m, a: w, vx: Math.cos(w) * 400, vy: Math.sin(w) * 400, av: 0 }); sim.step(1 / 60, { steer: 0, throttle: 0.2, brake: 0 }); } }
}
test('a whole lap counts, one that takes a crossover does not, and the next one does again', () => {
  const { sim } = make(), { lap: L } = sim.state; carry(sim, -10, n + 12); assert.equal(L.n, 1);
  carry(sim, 12, n + 12, crossovers[0]); assert.equal(L.n, 1); carry(sim, 12, n + 12); assert.equal(L.n, 2);
});
test('in a race too', () => {
  const { sim } = make('race'), c = sim.state; carry(sim, -10, n + 12); const was = c.rp.lap; assert.equal(was, 1);
  carry(sim, 12, n + 12, crossovers[0]); assert.equal(c.rp.lap, was);
});

test('nothing solid stands on the lap, the crossovers or the straight, and the collider file is what is drawn', () => {
  const { b, c, trunks, props } = data.colliders.ddc, now = solidOf(world), all = [...b.flatMap(([x, z, hx, , a]) => { const l = []; for (let u = -hx; u <= hx; u += 8) l.push([x + u * Math.cos(a), z - u * Math.sin(a)]); return l; }), ...c, ...trunks];
  for (const [x, z] of all) assert.ok(lap(x, z) > 6, `something at ${x} ${z}: ${(lap(x, z) / M).toFixed(1)} m`);
  for (const p of [...world.parked, ...props]) assert.ok(lap(p.x, p.y) > 20, `${p.id || p.kind} at ${p.x} ${p.y}`);
  for (const [i, j] of crossovers) { const [p, q] = [T.pts[i], T.pts[j]], l = Math.hypot(q[0] - p[0], q[1] - p[1]); for (const [x, z] of all) { const t = Math.max(0, Math.min(1, ((x - p[0]) * (q[0] - p[0]) + (z - p[1]) * (q[1] - p[1])) / l ** 2)); assert.ok(Math.hypot(p[0] + (q[0] - p[0]) * t - x, p[1] + (q[1] - p[1]) * t - z) > 12, `something on a crossover at ${x} ${z}`); } }
  assert.deepEqual([now.b.length, now.c.length, now.trunks.length], [b.length, c.length, trunks.length]);
});
