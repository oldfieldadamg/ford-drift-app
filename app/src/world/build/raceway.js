// A small raceway that is asphalt loops in the grass, made by tools/raceways/ (T.circuit.site.kind 'raceway'): USAIR in Wisconsin. Its ground, curbs, rubber, rows of tires and what closes the roads that a layout leaves out; the buildings of each place are in a file of its own.
// All layouts of a place share this scenery, and a lap driven backwards shares the collider file too: nothing here may depend on which way the lap runs. Places are in meters, x east and z south of a corner of the map. docs/usair.md
import { inPolygon, pairs } from '../../physics/circuit.js';
import { elevAt } from '../../physics/terrain.js';
import { roadQuery } from '../../physics/track.js';
import { clamp, mulberry } from '../../physics/util.js';
import { looseWall } from './capture.js';
import { LOW, SMALL } from './chunks.js';
import { fine, pale, strip } from './dearborn.js';
import { M } from './garages.js';
import { MeshB } from './mesh.js';
import { heap, run, sides } from './motorland-kit.js';
import { growUsair, layUsair, raiseUsair } from './usair.js';
import { groundGrange, growGrange, layGrange, raiseGrange } from './grange.js';
import { hash, patches } from './woods.js';

const CLEAR = 2.4 * M; // what stands beside the lap that is driven keeps this far from its lane, also where only another layout has it beside the road
const ASPHALT = 12, PAINT = 8, CONCRETE = 7, PLAIN = 0, PLACES = { usair: [layUsair, raiseUsair, growUsair], grange: [layGrange, raiseGrange, growGrange] };
/** The colors of the tarps that the bales of tires are wrapped in. The last is the mix of white and orange from the photos. */
const TARPS = [[[0.05, 0.2, 0.68], [0.08, 0.25, 0.75], [0.04, 0.16, 0.56]], [[0.84, 0.85, 0.85], [0.8, 0.81, 0.82]], [[0.86, 0.62, 0.06], [0.82, 0.57, 0.05]], null, [[0.84, 0.85, 0.85], [0.84, 0.22, 0.05], [0.82, 0.83, 0.84], [0.8, 0.19, 0.05]]];
const BALE = { long: 1.6, high: 0.62, deep: 0.85 }; // meters, from the cars beside them in the photos

export function openRaceway(X) {
  const { T } = X, { site } = T.circuit, [ox, oz] = site.o; X.site = { ...site, L: (x, z) => [ox + x * M, oz + z * M] }; X.boards = []; X.near = new MeshB(); X.parked = [];
  if (site.skyline) X.art = { skyline: site.skyline }; // real mountains instead of the usual ones
  // old asphalt, pale from the stones in it; darker where the cars drift
  const S = 60, cells = new Map(); for (const l of site.worn) pairs(l).forEach(p => { const k = Math.floor(p[0] / S) * 8192 + Math.floor(p[1] / S); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(p); });
  const worn = (x, z) => { let d = 1e9; const i = Math.floor(x / S), j = Math.floor(z / S); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const p of cells.get((i + a) * 8192 + j + b) || []) d = Math.min(d, (p[0] - x) ** 2 + (p[1] - z) ** 2); return Math.exp(-d / 1800); };
  X.pave = (x, z) => { const g = (0.51 + clamp(pale(T, x, z), 0, 35) * 0.0016) * (0.98 + 0.04 * patches(x / 170, z / 170, 31)) * (1 - 0.13 * worn(x, z)); return [g * 1.04, g * 0.985, g * 0.91]; };
  const fields = (site.fields || []).map(([c, flat]) => { const p = pairs(flat), xs = p.map(q => q[0]), zs = p.map(q => q[1]); return [c, p, Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)]; });
  X.field = (x, z) => fields.find(f => x > f[2] && x < f[3] && z > f[4] && z < f[5] && inPolygon(f[1], x, z))?.[0]; // what grows around it
  if (site.dusty) groundGrange(X);
}

/** Pieces of a line that keep off the lap that is driven now, no longer than `most` units. */
function offRoad(X, line, most, room) {
  return sides(line).flatMap(([a, b]) => { const p = fine(a, b, most); return p.slice(1).map((q, i) => [p[i], q]); }).filter(([a, b]) => [0, 0.5, 1].every(k => roadQuery(null, X.T, a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, 200).d > X.hw + room));
}
/** One bale of tires under a tarp, tied at its ends: lumpy, flat below. */
function bale(mesh, x, y, z, turn, c, luck) {
  const L = BALE.long * M / 2, H = BALE.high * M, D = BALE.deep * M / 2, cu = Math.cos(turn), su = Math.sin(turn), at = (u, v, h) => [x + u * cu + v * su, y + h, z - u * su + v * cu], to = (u, v, h) => { const l = Math.hypot(u, v, h) || 1; return [(u * cu + v * su) / l, h / l, (v * cu - u * su) / l]; };
  const ENDS = [[-1, 0.5], [-0.72, 0.95], [0, 1.02], [0.72, 0.95], [1, 0.5]], ROUND = [[1, 0], [1.04, 0.42], [0.66, 0.92], [0, 1.04], [-0.66, 0.92], [-1.04, 0.42], [-1, 0]];
  const ring = ENDS.map(([u, k], i) => ROUND.map(([v, h], j) => { const w = k * (0.9 + 0.2 * hash(luck, i, j)); return [at(u * L, v * D * w, h * H * w), to(u * (i % 4 ? 0.2 : 1.2) * D, v * D, (h - 0.4) * H), c.map(q => q * (0.8 + 0.22 * hash(luck, i * 7, j)) * (h ? 1 : 0.72))]; }));
  for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++) for (const [p, q] of [[i, j], [i, j + 1], [i + 1, j + 1], [i, j], [i + 1, j + 1], [i + 1, j]]) mesh.v(...ring[p][q], PLAIN);
  for (const [i, s] of [[0, -1], [4, 1]]) for (let j = 1; j < 5; j++) mesh.tri(ring[i][0][0], ring[i][j][0], ring[i][j + 1][0], c.map(v => v * 0.7), PLAIN, to(s, 0, 0));
}
/** Rows of bales beside each other, one layer on top of the other. */
function bales(X, colours, rows, layers, line) {
  const { main, rec } = X, step = BALE.long * M * 1.02, deep = BALE.deep * M;
  for (const [a, b] of offRoad(X, line, step * 5, rows * deep / 2 + CLEAR)) {
    const [turn, l, x, z] = run(a, b), n = Math.max(1, Math.round(l / step)), c = Math.cos(turn), s = Math.sin(turn), wide = rows * deep / 2;
    rec.b.push([x, z, l / 2, wide, turn]); looseWall(X, 'tyrewall', n, 0, wide, layers * BALE.high * M);
    for (let k = 0; k < n; k++) for (let r = 0; r < rows; r++) for (let h = 0; h < layers; h++) {
      const u = (k + 0.5) / n * l + (h % 2 ? step * 0.2 : 0), v = (r - (rows - 1) / 2) * deep, px = a[0] + c * u + s * v, pz = a[1] - s * u + c * v, luck = hash(px, pz, h);
      if (h && h === layers - 1 && layers > 1 && luck < 0.3) continue; // some of the top ones have fallen
      bale(main, px + (hash(pz, px, h) - 0.5) * 1.6, h * BALE.high * M * 0.95, pz + (hash(px, pz, h + 4) - 0.5) * 1.6, turn + (luck - 0.5) * 0.24, colours[Math.floor(hash(px, pz, h + 9) * colours.length)], luck * 1000);
    }
  }
}
const row = (X, [color, rows, layers, flat]) => { const line = pairs(flat); if (TARPS[color]) bales(X, TARPS[color], rows, layers, line); else for (const piece of offRoad(X, line, 80, rows * 3.2 + CLEAR)) heap(X, piece, rows, layers); };

/** Long walls of old tires in the desert: single tires near the car, and a dark, dusty bank inside them, which is all one sees from afar. */
const DUST = [0.52, 0.41, 0.28];
function dustyRows(X) {
  const { main, T, site } = X, banks = [];
  for (const [, rows, layers, flat] of site.rows) for (const piece of offRoad(X, pairs(flat), 80, rows * 3.2 + CLEAR)) { heap(X, piece, rows, layers, true); banks.push([piece, rows, layers]); }
  for (let i = 0; i < main.a.length; i += 12) { const k = 0.1 + 0.3 * hash(Math.round(main.a[i] / 6), Math.round(main.a[i + 2] / 6), 12) + (main.a[i + 4] > 0.6 ? 0.16 : 0); for (let c = 0; c < 3; c++) main.a[i + 6 + c] = main.a[i + 6 + c] * (1 - k) + DUST[c] * k; }
  X.chunks.add(main.a, T, (kind, x, z) => `${LOW}${Math.floor(x / 350)},${Math.floor(z / 350)} `); main.a.length = 0; // in small blocks: only the walls close to the car are drawn tire by tire
  for (const [[a, b], rows, layers] of banks) {
    const [turn, l] = run(a, b), n = Math.max(1, Math.round(l / 22)), c = Math.cos(turn), s = Math.sin(turn), at = (k, v, h) => [a[0] + c * l * k / n + s * v, h, a[1] - s * l * k / n + c * v], W = rows * 3.2 * 0.8, H = k => layers * 2.1 * (0.72 + 0.3 * hash(a[0] + k * 9, b[1], 3));
    for (let k = 0; k < n; k++) { const g = 0.1 + 0.05 * hash(a[0] + k, a[1], 4), col = [g * 1.12, g * 1.02, g * 0.88], up = [g * 1.9, g * 1.62, g * 1.28], h0 = k ? H(k) : H(0), h1 = H(k + 1 === n ? 0 : k + 1); main.quad(at(k, -W * 0.7, h0), at(k + 1, -W * 0.7, h1), at(k + 1, W * 0.7, h1), at(k, W * 0.7, h0), up, PLAIN, [0, 1, 0]); for (const q of [-1, 1]) main.quad(at(k, q * W, -1), at(k + 1, q * W, -1), at(k + 1, q * W * 0.7, h1), at(k, q * W * 0.7, h0), col, PLAIN, [s * q * 0.95, 0.3, c * q * 0.95]); }
  }
}

/** Low curbs of concrete along the inside of bends, white with blue pieces. */
function curb(X, line) {
  const { main } = X, W = 0.32 * M / 2, H = 0.6, y = 0.3, n = line.length, side = line.map((p, i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }); let far = 0;
  for (let i = 1; i < n; i++) {
    const [a, b, p, q] = [line[i - 1], line[i], side[i - 1], side[i]], k = Math.floor(far / (1.8 * M)), c = k % 4 === 1 ? [0.13, 0.27, 0.6] : [0.78, 0.78, 0.75], P = (e, s, o, h) => [e[0] + s[0] * o, y + h, e[1] + s[1] * o]; far += Math.hypot(b[0] - a[0], b[1] - a[1]);
    main.quad(P(a, p, -W, H), P(b, q, -W, H), P(b, q, W, H), P(a, p, W, H), c.map(v => v * (0.9 + 0.14 * hash(k, i, 3))), PAINT, [0, 1, 0]);
    for (const s of [-1, 1]) main.quad(P(a, p, s * W, H), P(b, q, s * W, H), P(b, q, s * W * 1.5, -1), P(a, p, s * W * 1.5, -1), c.map(v => v * 0.8), CONCRETE, [p[0] * s * 0.8, 0.6, p[1] * s * 0.8]);
  }
}
/** Blocks of concrete at the rims of the lots, 1.2 m long, with gaps. */
function blocks(X, line) {
  const { main, rec } = X; for (const [a, b] of offRoad(X, line, 2.6 * M, 3 + CLEAR)) { const [turn, l, x, z] = run(a, b); if (l < 1.3 * M) continue; const w = 0.88 + 0.12 * hash(x, z, 2), c = [0.72 * w, 0.72 * w, 0.69 * w]; main.box(x, 2.6, z, 1.25 * M, 6.4, 0.6 * M, c, CONCRETE, turn); rec.concrete.push(rec.b.length); rec.b.push([x, z, 0.62 * M, 0.3 * M, turn]); }
}

/** Black lines that sliding cars left, mostly where they drift: two for each car, closer together the more it stood across. */
function rubber(X) {
  const { T } = X, rnd = mulberry(815), on = (x, z) => T.circuit.map.at(x, z) === 4;
  const round = l => [l[0], ...l.slice(1).flatMap((b, i) => { const a = l[i], at = k => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; return [at(0.25), at(0.75)]; }), l.at(-1)];
  const mark = (line, wide) => { // thin where it begins and ends
    const k = 0.4 + 0.32 * rnd(), y = 0.44 + rnd() * 0.1; let part = [];
    const end = () => { if (part.length > 2) strip(X, round(part), t => wide * Math.min(1, 0.12 + 7 * Math.min(t, 1 - t)), y, X.pave(...part[part.length >> 1]).map(v => v * k), ASPHALT); part = []; };
    for (const p of line) if (on(...p)) part.push(p); else end(); end();
  };
  for (const flat of X.site.worn) {
    const p = pairs(flat), n = p.length, tan = p.map((_, i) => { const a = p[(i + n - 2) % n], b = p[(i + 2) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; }), bend = p.map((_, i) => { const a = tan[(i + n - 6) % n], b = tan[(i + 6) % n]; return a[0] * b[1] - a[1] * b[0]; });
    for (let k = 0; k < n / 3; k++) {
      const from = Math.floor(rnd() * n), long = 6 + Math.floor(rnd() * 22), off = (rnd() - 0.5) * 5.4, drift = (rnd() - 0.5) * 3.4, angle = 0.35 + rnd() * 0.8; if (Math.abs(bend[from]) < 0.12 && rnd() < 0.7) continue;
      for (const s of [-0.5, 0.5]) mark(Array.from({ length: long }, (_, i) => { const j = (from + i) % n, o = (off + drift * Math.sin(i / long * 3) - Math.sign(bend[j]) * 0.6 + s * 1.5 * Math.cos(angle)) * M, a = s * 1.5 * Math.sin(angle) * M; return [p[j][0] - tan[j][1] * o + tan[j][0] * a, p[j][1] + tan[j][0] * o + tan[j][1] * a]; }), (0.09 + 0.09 * rnd()) * M);
    }
  }
  for (const [x, z, r] of X.site.donuts || []) for (let k = 0; k < 5; k++) { const a0 = rnd() * 6.28, turn = 1.5 + rnd() * 4.5, q = r * (0.8 + 0.4 * rnd()), cx = x + (rnd() - 0.5) * 2, cz = z + (rnd() - 0.5) * 2, m = Math.ceil(turn * q / 0.9); for (const e of [0, 1.1]) mark(Array.from({ length: m }, (_, i) => X.site.L(cx + Math.cos(a0 + turn * i / m) * (q + e), cz + Math.sin(a0 + turn * i / m) * (q + e))), 0.2 * M); }
}

/** Flat things, for flush() to lift onto the ground. */
export function layRaceway(X) {
  const { main, T, site } = X, [lay] = PLACES[site.place];
  if (site.dusty) dustyRows(X); else for (const r of site.rows) row(X, r);
  for (const flat of T.circuit.shut || []) row(X, [4, 1, 2, flat]);
  for (const b of site.blocks) blocks(X, pairs(b));
  for (const c of site.curbs) curb(X, pairs(c));
  lay(X); X.chunks.add(main.a, T); main.a.length = 0;
  rubber(X); // what is left is drawn from close by only
}
/** What stands level: at its own height and not lifted. */
export function raiseRaceway(X) { X.rec.off++; PLACES[X.site.place][1](X); X.rec.off--; X.chunks.add(X.near.a, null, () => SMALL); X.near.a.length = 0; }
/** Single trees at their places and as tall as in the scan. */
export function growRaceway(X) {
  const { T, site } = X;
  for (const [kind, x, z, tall] of site.trees) { X.trunks.push([x, z, 2.5]); if (X.groves) X.trees.push({ x, y: elevAt(T, x, z) - 1, z, kind, tall: tall * M, turn: hash(x, z, 5) * 6.283, tint: [1.15, 1.15, 1.08, 0] }); }
  PLACES[site.place][2]?.(X);
}
