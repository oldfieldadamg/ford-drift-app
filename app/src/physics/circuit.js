// What lies where at a real circuit: T.circuit, made by tools/circuits/ from OpenStreetMap. Used by the tyres and by the picture alike (world/build/circuit.js).
import { nearestPoint, pointTree } from './nearest.js';
import { mapEdge } from './survey.js';
import { roadQuery } from './track.js';
import { clamp } from './util.js';

export const KINDS = ['grass', 'sand', 'dirt', 'gravel', 'paved'], CELL = 320;
export const pairs = l => { const out = []; for (let i = 0; i < l.length; i += 2) out.push([l[i], l[i + 1]]); return out; };
export const inPolygon = (p, x, z) => { let on = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > z !== p[j][1] > z && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) on = !on; return on; };
const key = (i, j) => i * 8192 + j + 4096;

/** Which squares of the map of the edges (T.survey.edge) the edge of the asphalt runs through: f(i, j, s): the square of s x s cells at cell i, j, for s = 1, 2, 4, 8, 16; with `any` also those that are asphalt all over. DDC, where asphalt has no outlines but only this map. */
export function squaresOf(T) {
  mapEdge(T, 0, 0); // reads it
  const { nx, nz, d } = T.survey.grid, w = nx - 1, h = nz - 1; let was = new Uint8Array(w * h); // 1: edge, 2: some asphalt
  for (let j = 0, k = 0; j < h; j++) for (let i = 0; i < w; i++, k++) { const p = j * nx + i, n = (d[p] < 0) + (d[p + 1] < 0) + (d[p + nx] < 0) + (d[p + nx + 1] < 0); was[k] = n === 4 ? 2 : n ? 3 : 0; }
  const all = [[w, h, was]];
  for (let q = 1; q < 5; q++) { const [a, b, from] = all[q - 1], c = a >> 1, e = b >> 1, to = new Uint8Array(c * e); for (let j = 0; j < e; j++) for (let i = 0; i < c; i++) { const p = 2 * j * a + 2 * i, v = [from[p], from[p + 1], from[p + a], from[p + a + 1]], or = v[0] | v[1] | v[2] | v[3]; to[j * c + i] = or & 1 || v.some(n => !n) && or ? or | 1 : or; } all.push([c, e, was = to]); }
  return (i, j, s, any) => { const q = Math.log2(s), [a, b, m] = all[q], u = i >> q, v = j >> q; return i >= 0 && j >= 0 && u < a && v < b && !!(m[v * a + u] & (any ? 3 : 1)); };
}

/** Areas of gravel, asphalt and so on: { at(x, z): index of KINDS, off(kind, x, z): distance to the edge of that kind, minus inside it, near(x, z): to any edge, busy(x, z, squares): might there be one in this square of so many CELLs }. Far from all of them the distances are Infinity. */
export function landOf(T) {
  const cells = new Map(), levels = Array.from({ length: 9 }, () => new Set());
  for (const [name, rings] of T.circuit.land) {
    const kind = KINDS.indexOf(name);
    if (kind < 0) continue; // water is only drawn
    const list = rings.map(pairs), xs = list[0].map(p => p[0]), zs = list[0].map(p => p[1]), span = l => [Math.floor((Math.min(...l) - 20) / CELL), Math.floor((Math.max(...l) + 20) / CELL)], [i0, i1] = span(xs), [j0, j1] = span(zs);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
      const k = key(i, j); if (!cells.has(k)) cells.set(k, []);
      cells.get(k).push({ kind, rings: list });
      levels.forEach((s, q) => s.add(key(i >> q, j >> q)));
    }
  }
  for (const list of cells.values()) list.sort((a, b) => b.kind - a.kind);
  const of = (x, z) => cells.get(key(Math.floor(x / CELL), Math.floor(z / CELL))) || [], inside = (p, x, z) => p.rings.every((r, i) => inPolygon(r, x, z) === !i);
  const edge = (p, x, z) => { let d = Infinity; for (const r of p.rings) for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const a = r[j], u = r[i][0] - a[0], v = r[i][1] - a[1], t = clamp(((x - a[0]) * u + (z - a[1]) * v) / (u * u + v * v || 1), 0, 1); d = Math.min(d, (a[0] + u * t - x) ** 2 + (a[1] + v * t - z) ** 2); } return Math.sqrt(d); };
  const drawn = {
    at: (x, z) => of(x, z).find(p => inside(p, x, z))?.kind || 0,
    off(kind, x, z) { let d = Infinity; for (const p of of(x, z)) if (p.kind === kind) { const e = edge(p, x, z); if (inside(p, x, z)) return -e; d = Math.min(d, e); } return d; },
    near: (x, z) => of(x, z).reduce((d, p) => Math.min(d, edge(p, x, z)), Infinity),
    busy: (x, z, squares) => levels[Math.log2(squares)].has(key(Math.floor(x / CELL / squares), Math.floor(z / CELL / squares))),
  };
  if (!T.circuit.grounds) return drawn;
  // the asphalt of a whole proving ground: from the map of its edges, everything else as above
  const on = squaresOf(T), { x0, z0, G } = T.survey.grid, cell = (x, z) => [Math.round((x - x0) / G), Math.round((z - z0) / G)];
  return {
    ...drawn,
    at: (x, z) => (mapEdge(T, x, z) < 0 ? 4 : drawn.at(x, z)),
    off: (kind, x, z) => (kind === 4 ? Math.min(mapEdge(T, x, z), 126) : drawn.off(kind, x, z)),
    busy: (x, z, squares) => drawn.busy(x, z, squares) || (squares > 1 ? near(x, z, squares * CELL) : on(...cell(Math.floor(x / CELL) * CELL, Math.floor(z / CELL) * CELL), 16, true)),
    cut: (x, z, s) => { if (s <= 16) return on(...cell(x, z), s); const [i, j] = cell(x, z); for (let a = 0; a < s; a += 16) for (let b = 0; b < s; b += 16) if (on(i + a, j + b, 16)) return true; return false; },
  };
  function near(x, z, size) { const [i, j] = cell(x, z), n = size / G; for (let a = Math.max(0, i); a < Math.min(i + n, T.survey.grid.nx); a += 16) for (let b = Math.max(0, j); b < Math.min(j + n, T.survey.grid.nz); b += 16) if (on(a, b, 16, true)) return true; return false; }
}

/** The other roads as points 20 apart: f(x, z, limit): distance to the edge of the nearest one, minus on it, or Infinity if none is nearer than the limit. only: just these kinds (1: pit lane and other racing roads, 0: paved, 2: dirt, 3: sidewalks). */
export function laneEdge(T, only) {
  const pts = [], half = [];
  for (const [kind, w, flat] of T.circuit.lanes) if (only === undefined || only.includes(kind)) pairs(flat).forEach((b, i, l) => {
    const a = l[i - 1]; if (!a) return;
    const m = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 20); for (let k = 0; k <= m; k++) { pts.push([a[0] + (b[0] - a[0]) * k / m, a[1] + (b[1] - a[1]) * k / m]); half.push(w); }
  });
  const lanes = pointTree([pts]), widest = half.reduce((a, b) => Math.max(a, b), 0);
  return (x, z, limit = 200) => { const i = nearestPoint(lanes, x, z, (limit + widest) ** 2); return i < 0 ? Infinity : Math.sqrt(nearestPoint.best) - half[i]; };
}

/** A proving ground has crossovers. Has a car that was at point a of the lap and is now at b left out more than 100 m of it? Both: indexes of T.pts. */
export const shortcut = (T, a, b) => { if (!T.circuit?.grounds) return false; const n = T.pts.length, on = (b - a + n) % n; return on < n / 2 && on * T.len / n > 1000; };
/** How many of its eight parts a lap must have touched to count. */
export const partsOf = T => (T.circuit?.grounds ? 8 : 5);

/** How far a point is from asphalt that racing cars may use: the track, the pit lane, other racing roads and paved areas, and in a town (T.cruise) every street. For T.survey.exact. */
export function circuitEdge(T) {
  const lane = laneEdge(T, T.cruise || T.circuit.core ? [0, 1, 3] : [1]), land = T.circuit.map = landOf(T), hw = T.width / 2;
  if (T.circuit.grounds) return (x, z) => Math.min(roadQuery(null, T, x, z, Infinity).d - hw, mapEdge(T, x, z)); // DDC
  const { core } = T.circuit; // Michigan Central: every curb around the course is on the map of the edges, around it are streets
  if (core) return (x, z) => (x > core.x && z > core.z && x < core.x + core.w && z < core.z + core.h ? mapEdge(T, x, z) : Math.min(lane(x, z, 430), land.off(4, x, z)));
  return (x, z) => { const d = roadQuery(null, T, x, z, Infinity).d - hw; return d < 0 ? d : Math.min(d, lane(x, z, Math.min(d, 300) + 130), land.off(4, x, z)); };
}

/** Where a circuit crosses itself (Suzuka), T.circuit.deck: the upper road, { at: its first control point, h: heights, c: slopes to the side, for every control point }. hint: where on the lap the car was, which says on which of the two roads it is. Returns { i: where on the lap it is now, h: height of the bridge, or undefined beside it, part: how much of it counts, less than 1 at its ends }. */
export function onDeck(T, x, y, hint) {
  const { at, h, c } = T.circuit.deck, P = T.pts, n = P.length, each = n / T.ctrl.length;
  let i = 0, best = Infinity;
  for (let k = -30; k <= 30; k++) { const j = (((hint | 0) + k) % n + n) % n, d = (P[j][0] - x) ** 2 + (P[j][1] - y) ** 2; if (d < best) { best = d; i = j; } }
  if (best > 40000) i = roadQuery(null, T, x, y, Infinity).mi;
  const dx = x - P[i][0], dy = y - P[i][1], t = T.tan[i], q = T.nrm[i], u = (i + (dx * t[0] + dy * t[1]) / T.len * n) / each - at, side = dx * q[0] + dy * q[1], k = Math.floor(u);
  const on = k >= 0 && k < h.length - 1 && Math.abs(side) <= T.width / 2 + 20, w = clamp(Math.min(u, h.length - 1 - u) / 2, 0, 1); // the first and the last 10 m run into the ground without a step
  return { i, part: w * w * (3 - 2 * w), h: on ? h[k] + (h[k + 1] - h[k]) * (u - k) + side * (c[k] + (c[k + 1] - c[k]) * (u - k)) : undefined };
}
