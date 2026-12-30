// The cars that fill a parking lot, such as the paddock of MotorLand SP: app/data/parked/ from the full models in app/data/models/. Each in five shapes from close by to far away, in pieces: body, hood, panes, what one sees through them, and a wheel.
//   node --max-old-space-size=6000 tools/parked/make.mjs [id ... | rims | cover_silvia | cover_trueno]     25 s a car; then node tools/traffic/bake.mjs <empty folder> --lot [id ...] for their skins
import fs from 'node:fs';
import { gzipSync } from 'node:zlib';
import { MeshoptSimplifier } from 'three/addons/libs/meshopt_simplifier.module.js';
import { withPoints } from '../../app/src/core/lighter.js';
import { packParts } from '../../app/src/core/model.js';
import { corners, lightOn } from '../car-light.mjs';
import { METAL, PAINT, PLAIN, assemble } from '../detailed-car.mjs';
import { makeWheel } from '../../app/src/render/wheels/makers.js';
import { rayTree } from '../ray-tree.mjs';
import { less } from '../traffic/less.mjs';
import { plates, together } from '../traffic/round.mjs';
import { covered } from './cover.mjs';
import { apart, open, turned } from './shapes.mjs';

export const CARS = ['nissan_silvia_s13_1992', 'bmw_525i_e34_1990', 'toyota_ae86_trueno', 'toyota_ae86_trueno_coupe_beams'];
const data = new URL('../../app/data/parked/', import.meta.url);
/** Triangles of each piece from close by (0) to far away (4). From 2 on the panes belong to the body, dark and with nothing behind them. */
const MOST = { body: [9000, 4600, 2300, 560, 200], hood: [700, 300, 120, 24, 8], panes: [500, 200], inside: [2600, 900], wheel: [1100, 520, 210, 70, 24] };

const named = (part, name) => ({ ...part, name });
const few = (part, n, move) => { if (part.idx.length / 3 <= n) return withPoints(part, part.idx); const { part: p } = less(part, n, move); return p.idx.length ? p : few(part, n * 1.5, move * 0.7); }; // so simple that nothing is left: less so

function make(id) {
  const { meta, parts } = open(id), of = name => parts.find(p => p.name === name), hood = meta.panels?.find(p => p.name === 'hood'), { body, ...rest } = apart(of('body'), hood && [hood.from, hood.to]);
  const full = { body: together(body, rest.panes), bare: body, ...rest, wheel: of('wheel0') }, tree = rayTree(corners([body, rest.hood, rest.inside])), own = rayTree(corners([full.wheel])), out = [], last = {};
  const add = (part, name, from, own) => { if (part.idx.length) out.push([named(turned(part, from), name), own]); };
  for (let level = 0; level < 5; level++) {
    const clear = level < 2, from = clear ? body : full.body, shape = last.body = few(level > 2 ? last.body : from, MOST.body[level], [1.6, 1.6, 1.6, 4, 9][level]), grille = level ? together(shape, assemble('body', [level > 3 ? plates(shape, meta.dims, 4, 2) : plates(shape, meta.dims)], (x, y, z) => [x, y, z], [0, 0, 0]).part) : shape;
    add(grille, `body${level}`, from);
    for (const [name, list] of Object.entries(MOST)) if (name !== 'body' && list[level]) add(few(full[name], list[level], level > 3 ? 4 : name === 'wheel' ? 3 : 1.6), `${name}${level}`, full[name], name === 'wheel');
  }
  const light = out.map(([p, wheel]) => lightOn(p, wheel ? own : +p.name.at(-1) > 1 ? rayTree(corners([p])) : tree, wheel || p.name.startsWith('inside') ? undefined : meta.dims)); // a simple shape lies partly inside the full one, where it is dark
  write(id, { dims: meta.dims, wheels: meta.wheels }, out.map(([p]) => p), light);
}

/** A car under its cover: which one, and the number its folds come from. */
const COVERS = { cover_silvia: ['nissan_silvia_s13_1992', 1], cover_trueno: ['toyota_ae86_trueno', 5] };
function cover(id) {
  const [car, seed] = COVERS[id], { meta, parts } = open(car), { body, hood, panes } = apart(parts.find(p => p.name === 'body')), round = meta.wheels.slice(0, 4).map(w => { const { pos, nor, idx } = tyre(200, 135, 24, 2)[0], at = [w.x, w.y, w.z]; return { pos, nor, idx, sc: MM, c: at }; }), cloth = covered([body, hood, panes, ...round].filter(p => p.idx.length), meta.dims, seed), full = cloth(1), tree = rayTree(corners([full]));
  const spots = new Map(Array.from({ length: full.mat.length }, (_, i) => [full.pos.slice(i * 3, i * 3 + 3).join(), full.col[i * 3]])), near = turned(few({ ...full, col: full.col.map(() => 255) }, 3200, 1), full); // less() keeps colours apart, so they come back afterwards
  near.col = near.col.map((_, i) => { const k = i - i % 3; return spots.get(near.pos.slice(k, k + 3).join()) ?? 220; });
  const out = [near, ...[2, 3, 5, 8].map(step => { const p = cloth(step); return withPoints(p, p.idx); })].map((p, level) => named(p, `body${level}`));
  write(id, { cloth: true, dims: meta.dims, wheels: meta.wheels }, out, out.map((p, level) => lightOn(p, level < 1 ? tree : rayTree(corners([p])), meta.dims)));
}

const MM = 0.01017, OUTER = 305; // game units in a mm; radius of the tyre the rims are made for, mm
/** [style, colour kinds as in render/wheels/volk.js]: what stands on a Japanese drift day, 17 inches, the Watanabe 15. */
const RIMS = { te37: [17, 9, 22, 5], rpf1: [17, 9, 22, 5], bbsrs: [17, 9, 22, 5], meister: [17, 9.5, 5, 5], watanabe: [15, 8, 0, 4] }, FEW = [2400, 800, 240], ROUND = [36, 22, 14, 9];
/** A tyre around a rim, and what one sees between the spokes: the brake disc and the dark behind it. R: of the rim's edge, half: half as wide as the rim, mm. */
function tyre(R, half, corners, level) {
  const S = level > 1 ? [[-1, R], [-0.92, OUTER], [0.92, OUTER], [1, R]] : [[-1, R], [-1.1, (R + OUTER) / 2], [-1, OUTER - 9], [-0.8, OUTER], [0.8, OUTER], [1, OUTER - 9], [1.1, (R + OUTER) / 2], [1, R]], pos = [], nor = [], idx = [], n = S.length, way = S.map(([, r], k) => { const [a, b] = [S[Math.max(0, k - 1)], S[Math.min(n - 1, k + 1)]], z = (b[0] - a[0]) * half, d = b[1] - a[1], l = Math.hypot(z, d) || 1; return [-d / l, z / l]; });
  for (let i = 0; i <= corners; i++) S.forEach(([z, r], k) => { const a = i / corners * 2 * Math.PI, [nz, nr] = way[k]; pos.push(Math.sin(a) * r, Math.cos(a) * r, z * half); nor.push(Math.sin(a) * nr, Math.cos(a) * nr, nz); if (i && k) { const at = i * n + k, m = at - n; idx.push(m - 1, at - 1, m, at - 1, at, m); } });
  const disc = (r, z, col, mat) => { const p = [0, 0, z], q = [0, 0, 1], t = []; for (let i = 0; i <= corners; i++) { const a = i / corners * 2 * Math.PI; p.push(Math.sin(a) * r, Math.cos(a) * r, z); q.push(0, 0, 1); if (i) t.push(0, i, i + 1); } return { mat, col, pos: Float32Array.from(p), nor: Float32Array.from(q), idx: Uint32Array.from(t) }; };
  return [{ mat: PLAIN, col: [0.045, 0.045, 0.048], pos: Float32Array.from(pos), nor: Float32Array.from(nor), idx: Uint32Array.from(idx) }, level > 2 ? disc(R * 0.9, half * 0.6, [0.5, 0.5, 0.5], PAINT) : disc(R * 0.95, -half * 0.55, [0.02, 0.02, 0.022], PLAIN), ...(level < 2 ? [disc(145, -half * 0.35, [0.34, 0.33, 0.32], METAL), disc(75, -half * 0.33, [0.09, 0.09, 0.09], PLAIN)] : [])];
}
function rims() {
  const parts = [], light = [];
  for (const [style, [d, j, et, lugs]] of Object.entries(RIMS)) {
    const w = makeWheel({ style, d, j, et, lugs, pcd: 114.3, hole: 14, fine: 0.4, car: true }), turn = (x, y, z) => [-x * MM, y * MM, -z * MM], bit = (skin, mat, col) => ({ mat, col, pos: Float32Array.from(skin.p), nor: Float32Array.from(skin.n), idx: Uint32Array.from(skin.i) });
    const bits = [bit(w.paint, PAINT, [1, 1, 1]), bit(w.lip, METAL, [0.83, 0.84, 0.86]), bit(w.steel, METAL, [0.3, 0.3, 0.31]), bit(w.dark, PLAIN, [0.03, 0.03, 0.032]), ...(w.more || []).map(([kind, skin, col]) => bit(skin, kind === 'metal' ? METAL : PLAIN, col))].filter(b => b.idx.length).map(b => ({ ...b, nor: b.nor.map((v, i) => (i % 3 === 1 ? v : -v)) }));
    const full = assemble('body', bits, turn, [0, 0, 0]).part, dense = few(full, 14000);
    ROUND.forEach((round, level) => {
      const rubber = assemble('body', tyre(w.R, j * 25.4 / 2 + 6, round, level).map(b => ({ ...b, nor: b.nor.map((v, i) => (i % 3 === 1 ? v : -v)) })), turn, [0, 0, 0]).part, p = named(FEW[level] ? together(turned(few(dense, FEW[level], [0.5, 0.3, 0.25][level]), full), rubber) : rubber, `${style}${level}`);
      parts.push(p); light.push(lightOn(p, rayTree(corners([full, rubber]))));
    });
  }
  write('rims', { r: OUTER * MM }, parts, light);
}

function write(id, meta, parts, light) {
  const packed = packParts(parts); let end = packed.buffer.byteLength;
  packed.parts.forEach((p, i) => { p.shade = end; end += light[i].length; });
  const zip = gzipSync(Buffer.concat([Buffer.from(packed.buffer), ...light]), { level: 9 });
  fs.writeFileSync(new URL(`${id}.bin`, data), zip);
  fs.writeFileSync(new URL(`${id}.json`, data), JSON.stringify({ ...meta, parts: packed.parts }, (_, v) => (typeof v === 'number' && !Number.isInteger(v) && Math.abs(v) > 0.01 ? +v.toFixed(4) : v)) + '\n');
  console.log(`${id}: ${packed.parts.map(p => `${p.name} ${p.t}`).join(', ')}; ${(zip.length / 1000).toFixed(0)} KB`);
}

await MeshoptSimplifier.ready;
const names = process.argv.slice(2);
for (const id of names.length ? names : [...CARS, 'rims', ...Object.keys(COVERS)]) (id === 'rims' ? rims : COVERS[id] ? cover : make)(id);
