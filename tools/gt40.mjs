// Makes the Ford GT40 for the game: app/data/models/ford_gt40_1968.* and the small copy.
//   node tools/gt40.mjs ford_gt40.glb && node tools/car-shade.mjs ford_gt40_1968
// The file (31.9 MB) is not in the repo. "Ford GT40" by PapaX007, CC BY 4.0: https://sketchfab.com/3d-models/ford-gt40-58ceb34b4b3f466cbee2acc0c1779497
// Taken from it: the body, its windows, seams, lamps' housings, mirrors and wiper. Cabin, engine, wheels, grilles, lamps and livery are ours (tools/gt40/), after photos of the Gulf cars (docs/gt40.md).
// The file's picture, a drawing of the car with sponsors on it, is not used.
import fs from 'node:fs';
import { chromium } from 'playwright';
import { MeshoptSimplifier } from 'three/addons/libs/meshopt_simplifier.module.js';
import { withPoints } from '../app/src/core/lighter.js';
import { readPieces, shells } from './glb-pieces.mjs';
import { cabin } from './gt40/cabin.mjs';
import { engine } from './gt40/engine.mjs';
import { grilles, lamps } from './gt40/fittings.mjs';
import { mirrored, pruned, welded } from './gt40/kit.mjs';
import { livery } from './gt40/livery.mjs';
import { PLACES, drawPicture } from './gt40/picture.mjs';
import { brake, rimOf, tyre } from './gt40/wheels.mjs';
import { writeCar } from './write-car.mjs';

const ID = 'ford_gt40_1968', PLAIN = 0, PAINT = 1, GLASS = 4, METAL = 10;
/** Its wheelbase is 36.935 of the file's units, the real one 95 inches. The ground is at -0.05. */
const UNIT = 2.413 / 36.935, metres = ([x, y, z]) => [x * UNIT, (y + 0.05) * UNIT, z * UNIT];
// A speed of 1 is 0.22 mph in the game, so a metre is 10.17 units.
const K = 0.22 ** -1 / 0.44704;

await MeshoptSimplifier.ready;
/** Fewer triangles: share of them to keep, without moving a surface by more than `far` metres. */
function fewer(p, share, far = 0.004, held = undefined, flags = []) {
  const flat = Float32Array.from(p.pos.flat()), size = MeshoptSimplifier.getScale(flat, 3);
  const [idx] = MeshoptSimplifier.simplifyWithAttributes(p.idx, flat, 3, Float32Array.from(p.nor.flat()), 3, [0.6, 0.6, 0.6], held ? Uint8Array.from(p.pos, q => +held(q)) : null, Math.round(p.idx.length * share / 3) * 3, far / size, flags);
  return pruned({ ...p, idx });
}

const file = readPieces(process.argv[2]).map(p => ({ node: p.node, pos: p.pos.map(metres), nor: p.nor, idx: p.idx }));
const from = (n, look) => { const p = file.find(q => q.node === `Object_${n}`); return { ...p, mat: look[0], col: look[1], shown: look[2] }; };
/** The loose parts of a piece, the largest first, each with the box around it. */
function loose(p) {
  const s = shells({ pos: p.pos, idx: p.idx }), lists = new Map();
  s.forEach((r, t) => { if (!lists.has(r)) lists.set(r, []); lists.get(r).push(p.idx[t * 3], p.idx[t * 3 + 1], p.idx[t * 3 + 2]); });
  return [...lists.values()].map(l => { const q = pruned({ ...p, idx: Uint32Array.from(l) }), side = f => [0, 1, 2].map(j => q.pos.reduce((m, v) => f(m, v[j]), q.pos[0][j])); return { ...q, low: side(Math.min), high: side(Math.max) }; }).sort((a, b) => b.idx.length - a.idx.length);
}

// Many directions in the file's nose, doors and mirrors are wrong, dark patches in the paint: `welded` works them out from the shape.
/** The livery cut into a panel, and the many small triangles of the cuts taken away again where the panel is flat. */
const dressed = p => livery(p).map(q => fewer(q, 0.5, 0.0003, undefined, ['LockBorder']));
const LACQUER = [PAINT, [1, 1, 1]], SEAM = [PLAIN, [0.02, 0.02, 0.022]], FRAME = [PLAIN, [0.035, 0.035, 0.038]], SHUT = [PLAIN, [0.03, 0.03, 0.032]], CHROME = [METAL, [0.8, 0.81, 0.82]], MIRROR = [METAL, [0.8, 0.8, 0.82]], CASE = [PLAIN, [0.045, 0.045, 0.048]], BLACK = [METAL, [0.05, 0.05, 0.053]], PANE = [GLASS, [0.08, 0.09, 0.1]];
const left = p => (p.low[0] + p.high[0]) / 2 > 0;

/** Every part that opens, with what moves with it, and the rest under `body`. */
const car = { body: [], door_l: [], door_r: [], nose: [], tail: [] }, side = p => (left(p) ? 'door_l' : 'door_r');
// Paint. The roof's middle with the frames of the windscreen has 18,000 triangles for very little; the others keep every point, their bows are soft.
car.body.push(...dressed(fewer(from(4, LACQUER), 0.34, 0.0015)));
for (const p of loose(welded(from(24, LACQUER)))) if (p.idx.length > 300) (p.high[1] > 0.5 ? car[side(p)] : car.body).push(...dressed(p));
const [clip, hatch, ...flaps] = loose(welded(from(39, LACQUER)));
car.nose.push(...dressed(clip), ...dressed(fewer(hatch, 0.5, 0.001)), ...flaps.map(p => ({ ...p, mat: PLAIN, col: SHUT[1] })));
car.tail.push(...dressed(from(7, LACQUER)));
// Seams
for (const p of loose(from(5, SEAM))) car.body.push(fewer(p, 0.16, 0.002));
car.tail.push(fewer(from(8, SEAM), 0.7)); car.body.push(fewer(from(25, SEAM), 0.5)); car.nose.push(fewer(welded(from(40, SEAM)), 0.6, 0.002));
/** A window facing out, bent smoothly: the file's are inside out. */
function pane(p) {
  const mid = [0, 0.45, 0], w = welded({ ...p, nor: p.nor }, 0.2), out = w.nor.reduce((s, n, i) => s + n.reduce((t, v, j) => t + v * (w.pos[i][j] - mid[j]), 0), 0);
  return out > 0 ? w : { ...w, nor: w.nor.map(n => n.map(v => -v)), idx: w.idx.map((_, k, a) => a[k - k % 3 + 2 - k % 3]) };
}
// Windows: the outer side only, or each would mirror everything twice. It is the larger of the two in each window.
const panes = loose(from(31, PANE)), rear = p => p.low[2] < -0.6, front = p => p.high[2] > 0.5, sides = panes.filter(p => !front(p) && !rear(p)), thin = p => pane(fewer(p, 0.09, 0.0012));
const outer = [panes.find(front), panes.find(rear), sides.find(left), sides.find(p => !left(p))];
car.body.push(thin(outer[0])); car.tail.push(thin(outer[1])); car.door_l.push(thin(outer[2])); car.door_r.push(thin(outer[3]));
for (const p of loose(from(32, FRAME))) (front(p) ? car.body : rear(p) ? car.tail : car[side(p)]).push(fewer(p, front(p) ? 0.075 : 0.11, 0.0025));
car.body.push(fewer(welded(from(30, SEAM)), 0.3));
// Mirrors, handles, buttons, wiper, fuel caps
for (const p of loose(welded(from(22, CASE)))) car[side(p)].push(fewer(p, 0.85));
for (const p of loose(from(23, CHROME))) car[side(p)].push(p.idx.length < 40 * 3 ? { ...p, mat: MIRROR[0], col: MIRROR[1] } : fewer(p, 0.55));
car.body.push(fewer(welded(from(27, CASE)), 0.12), fewer(welded(from(28, BLACK)), 0.4));
for (const p of loose(welded(from(37, CHROME)))) if (p.low[1] > 0.6 || p.low[2] < 0.7) (p.low[2] < 0.65 ? car.nose : car.body).push(fewer(p, p.low[1] > 0.6 ? 0.14 : 0.3, 0.003));
for (const p of loose(from(38, SHUT))) car.nose.push(p);
for (const p of loose(from(41, PANE))) car.nose.push(pane(p));
// The tub under it all, with the wheel arches
car.body.push(fewer(loose(from(34, SHUT))[0], 0.24, 0.012));
for (const [name, list] of [...lamps(), ...grilles(), ...cabin(), ...engine()].map(([n, p]) => [n, p])) car[name].push(...[list].flat());

if (process.env.RAY) { const [ax, bx, axis] = process.env.RAY.split(',').map(Number), [i, j, k] = [[0, 2, 1], [2, 1, 0], [0, 1, 2]][axis]; for (const [n, list] of Object.entries(car)) for (const p of list) for (let t = 0; t < p.idx.length; t += 3) { const [A, B, C] = [0, 1, 2].map(e => p.pos[p.idx[t + e]]), area = (P, Q, R) => (Q[i] - P[i]) * (R[j] - P[j]) - (Q[j] - P[j]) * (R[i] - P[i]), X = []; X[i] = ax; X[j] = bx; const w = area(A, B, C), u = area(X, B, C) / w, v = area(A, X, C) / w; if (u >= 0 && v >= 0 && u + v <= 1) console.log(n, p.node, 'mat', p.mat, 'at', (A[k] * u + B[k] * v + C[k] * (1 - u - v)).toFixed(4), 'n', p.nor[p.idx[t]].map(q => q.toFixed(2)).join(' ')); } }
const all = Object.values(car).flat(), points = all.flatMap(p => p.pos), reach = j => [points.reduce((m, q) => Math.min(m, q[j]), 9), points.reduce((m, q) => Math.max(m, q[j]), -9)];
const [back, nose] = reach(2), [, top] = reach(1), MIDDLE = (back + nose) / 2, place = ([x, y, z]) => [(z - MIDDLE) * K, y * K, -x * K];
const painted = all.filter(p => p.mat === PAINT || p.mat === 12).flatMap(p => p.pos), dims = { len: (nose - back) * K, wid: painted.reduce((m, q) => Math.max(m, Math.abs(q[0])), 0) * 2 * K, h: top * K };

/** Pieces as one part of the model. */
function part(name, list, [cx, cy, cz]) {
  const a = { pos: [], nor: [], col: [], mat: [], uv: [], idx: [] };
  for (const p of list) {
    const first = a.mat.length, [px, py, pw, ph] = PLACES[p.shown || 'white'];
    p.pos.forEach((q, i) => {
      const [x, y, z] = place(q), [nx, ny, nz] = p.nor[i], l = Math.hypot(nx, ny, nz) || 1, [u, v] = p.shown ? p.uv[i] : [0.5, 0.5];
      a.pos.push(x - cx, y - cy, z - cz);
      a.nor.push(...[nz, ny, -nx].map(n => Math.round(n / l * 127)));
      a.col.push(...p.col.map(n => Math.round(n * 255)));
      a.mat.push(p.mat);
      a.uv.push(...[px + u * pw, py + v * ph].map(n => Math.round(Math.min(1, Math.max(0, n)) * 65535)));
    });
    for (const i of p.idx) a.idx.push(first + i);
  }
  const sc = a.pos.reduce((m, v) => Math.max(m, Math.abs(v)), 0) / 32000;
  return withPoints({ name, c: name === 'body' ? [cx, cy, cz] : [0, 0, 0], sc, pos: Int16Array.from(a.pos, v => Math.round(v / sc)), nor: Int8Array.from(a.nor), col: Uint8Array.from(a.col), mat: Uint8Array.from(a.mat), uv: Uint16Array.from(a.uv), idx: null }, Uint32Array.from(a.idx));
}

// Wheels: 8.5 x 15 with 265/50 R15 and 11 x 15 with 345/45 R15, today's sizes closest to the 10.30 and 13.50 x 15 of 1968 (docs/gt40.md). Tracks of 1461 and 1486 mm.
const AXLES = [{ z: 16.395 * UNIT, track: 1.461, wide: 8.5, r: 0.323, half: 0.1325, far: 0.075, front: 1 }, { z: -20.54 * UNIT, track: 1.486, wide: 11, r: 0.3458, half: 0.1725, far: 0.115, front: 0 }];
const corners = AXLES.flatMap(a => [1, -1].map(s => ({ ...a, s, at: [s * a.track / 2, a.r, a.z] })));
const wheels = corners.map(({ at, r, front: f }) => { const [x, y, z] = place(at); return { x, y, z, r: r * K, front: f }; });
const standing = (list, { s, at }) => list.map(p => (s > 0 ? p : mirrored(p))).map(p => ({ ...p, pos: p.pos.map(q => q.map((v, j) => v + at[j])) }));
const body = Object.values(car).flat();
let count = 0;
const HINGES = { // two points on the axis in metres, and how far it opens
  door_l: [[0.8, 0.4, 0.52], [0.62, 0.95, 0.3], 1.15], door_r: [[-0.8, 0.4, 0.52], [-0.62, 0.95, 0.3], -1.15],
  nose: [[-0.4, 0.12, 1.98], [0.4, 0.12, 1.98], 1.3], tail: [[0.4, 0.3, -2.05], [-0.4, 0.3, -2.05], 1.2],
};
const panels = Object.entries(car).flatMap(([name, list]) => { const first = count; count += list.reduce((n, p) => n + p.idx.length / 3, 0); const h = HINGES[name]; return h ? [{ name, from: first, to: count, hinge: h.slice(0, 2).map(place), open: h[2] }] : []; });
const parts = [
  part('body', body, [0, 5, 0]),
  ...corners.map((c, i) => part(`wheel${i}`, standing([...rimOf(c.wide, c.far), tyre(c.r, c.half)], c), [wheels[i].x, wheels[i].y, wheels[i].z])),
  ...corners.map((c, i) => part(`cal${i}`, standing(brake(-0.045, c.front ? -1 : 1), c), [wheels[i].x, wheels[i].y, wheels[i].z])),
];
if (process.argv.includes('--tell')) {
  for (const [name, list] of Object.entries(car)) { const by = {}; for (const p of list) by[p.node] = (by[p.node] || 0) + p.idx.length / 3; console.log(name, Object.entries(by).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join(', ')); }
}
const browser = await chromium.launch(), picture = await drawPicture(await browser.newPage());
await browser.close();
for (const p of parts) console.log(`  ${p.name}: ${p.idx.length / 3} triangles`);
if (parts[0].idx.length / 3 !== count) throw new Error('triangles were lost on the way: the panels no longer fit');
writeCar(ID, { dims, wheels, parts, picture, panels, lined: true });
const settings = new URL(`../app/data/cars/${ID}.json`, import.meta.url); // the driving counts with the same size and wheels
if (fs.existsSync(settings)) fs.writeFileSync(settings, JSON.stringify({ ...JSON.parse(fs.readFileSync(settings, 'utf8')), dims, mesh: { wheels } }) + '\n');
console.log(dims, wheels[0], wheels[2], `middle at ${MIDDLE.toFixed(4)} m`);
