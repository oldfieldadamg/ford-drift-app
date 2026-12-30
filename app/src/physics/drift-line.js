// The line of a judged drift run, and where its zones lie. Not a racing line: a drift car stays outside all the way round a long bend, dips to the inside only in fast wide ones, and crosses the road where it changes sides.
// How the pros place zones, and how close these rules come to their drawings: docs/drift-zones.md. The tandem cars drive this line, score.js judges the zones, render/zones.js paints them.
import { smoothest } from './smooth-line.js';
import { v27Contact } from './collide.js';
import { PUBLISHED } from './judged-courses.js';
import { edgeAt } from './survey.js';
import { v30WallHit } from './touge.js';

export const M = 10.17; // units in a metre
const G = 9.81 * M, DEG = Math.PI / 180;
const CAR = 1.6 * M; // the middle of the car stays this far from the edge: its rear tyre is then on the edge at 45 degrees
const WIDE = 5 * M; // on measured ground the asphalt goes on beside the lane; this much of it may be used
const ROUND = 150 * M; // a gentler bend is a straight
const JOIN = 25 * M; // two bends to the same side closer than this are one
const TAIL = 0.9 * M; // what stands closer to the edge than this is in the way of the tail, which hangs over the edge that far at 45 degrees
const LEAST = 14, SMALL = 26, LONG = 105; // degrees a bend turns: less is no bend, a box at its outside, an outside zone all the way round
const SWEEP = 40 * M; // radius from which on a bend is a fast one
const NEAR = 95 * M; // bends closer than this take turns: after one with an inner clip comes one with an outside zone
const SPLIT = 170 * M; // a straight this long ends a run: nobody keeps a slide alive over it
const RUN = 900 * M; // and no run is longer than this
const BAND = 0.5 * M; // how exactly the line has to be at the edge
const BOX = 4 * M; // length of a box to touch and of an inner clip

const PACE = { side: 0.85 * G, top: 34 * M, straight: 55 * M, brake: 0.85 * G, scrub: 0.45 * G, go: 0.55 * G, power: 260 * M * M }; // a well-driven car on road tyres that slides: grip to the side, top speed sideways and straight, braking before and in a slide, pull, and watts for each kg
const TURN = 100 * DEG; // how quickly the car swings from one side to the other, a second

/** Things beside the road that can be knocked over but stop a car all the same, like street lamps, as shapes for v27Contact(). */
export const heavyOf = T => (T._cap || []).filter(p => p.D.m > 60).map(p => ({ t: 1, x: p.x, z: p.y, hx: p.D.hx, hz: p.D.hz, c: Math.cos(p.yb), s: Math.sin(p.yb) }));

/** How far the asphalt reaches beside each point of the middle, on both sides (lo is minus). */
export function edgesOf(T) {
  const n = T.pts.length, hw = T.width / 2, lo = new Float64Array(n).fill(-hw), hi = new Float64Array(n).fill(hw), core = T.circuit?.core;
  const inside = () => { for (let i = 0; i < n; i++) { const most = 0.85 / Math.max(1e-6, Math.abs(T.kap[i])); if (T.kap[i] > 0) hi[i] = Math.min(hi[i], most); else lo[i] = Math.max(lo[i], -most); } return { lo, hi }; }; // not past the centre of a hairpin
  const at = i => (T.open ? Math.max(0, Math.min(n - 1, i)) : ((i % n) + n) % n), spc = T.len / n, w = Math.round(40 * M / spc), r = Math.round(4 * M / spc);
  // side streets, worn edges and single posts make steps: what counts leans out by 1 m in 6 at most
  const even = (l, side) => { const m = l.map((_, i) => { let d = Infinity; for (let j = -w; j <= w; j++) d = Math.min(d, side * l[at(i + j)] + Math.abs(j) * spc / 6); return d; }); return m.map((_, i) => { let sum = 0; for (let j = -r; j <= r; j++) sum += m[at(i + j)]; return Math.min(side * l[i], sum / (2 * r + 1)) * side; }); };
  const heavy = heavyOf(T), wide = T.survey?.edge && (!T.circuit || (core && !core.yard && !core.speedway)); // in a yard or on a speedway's infield there is asphalt everywhere, the lane says how far the course reaches
  const solid = (x, y) => T.colG?.get(`${Math.floor(x / T.colC)},${Math.floor(y / T.colC)}`)?.some(k => v27Contact(k, x, y, 2.5)) || (T._walls && v30WallHit(T, x, -1e9, y)) || heavy.some(k => Math.abs(k.x - x) + Math.abs(k.z - y) < 60 && v27Contact(k, x, y, 2.5));
  for (let i = 0; i < n; i++) for (const [side, out] of [[1, hi], [-1, lo]]) {
    const spot = d => [T.pts[i][0] + T.nrm[i][0] * side * d, T.pts[i][1] + T.nrm[i][1] * side * d];
    let d = wide ? hw - 2 * M : hw;
    if (wide) while (d < hw + WIDE && edgeAt(T, ...spot(d + 4)) < 0) d += 4;
    for (let e = Math.min(d, hw) * 0.4; e < d + TAIL; e += 3) if (solid(...spot(e))) { d = e - TAIL; break; }
    out[i] = side * d;
  }
  if (lo.some(d => d !== -hw) || hi.some(d => d !== hw)) { lo.set(even(lo, -1)); hi.set(even(hi, 1)); }
  return inside();
}

/** The curve of a line beside the middle: place, length to the next point, bend (1 / radius) measured over reach units to both sides. */
export function shapeOf(T, off, reach = 35) {
  const n = off.length, id = i => (T.open ? Math.max(0, Math.min(n - 1, i)) : ((i % n) + n) % n), w = Math.max(3, Math.round(reach * n / T.len));
  const x = Float64Array.from(off, (o, i) => T.pts[i][0] + T.nrm[i][0] * o), y = Float64Array.from(off, (o, i) => T.pts[i][1] + T.nrm[i][1] * o), ds = new Float64Array(n), kap = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const j = id(i + 1), a = id(i - w), b = id(i + w), ux = x[i] - x[a], uy = y[i] - y[a], vx = x[b] - x[i], vy = y[b] - y[i];
    ds[i] = Math.max(0.01, Math.hypot(x[j] - x[i], y[j] - y[i]));
    kap[i] = a === i || b === i ? 0 : Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy) / ((Math.hypot(ux, uy) + Math.hypot(vx, vy)) / 2 || 1);
  }
  return { x, y, ds, kap };
}

/** The bends of the road, as a car sees them that takes it as straight as it can. s: side it turns to, a to b: points, turn: degrees, top: sharpest bend. */
function bendsOf(T, { kap, ds }, from, id, spc) {
  const n = kap.length, arcs = [];
  let cur;
  for (let q = 0; q < n; q++) {
    const i = id(from + q), k = Math.abs(kap[i]), s = k > 1 / ROUND ? Math.sign(kap[i]) : 0;
    if (!s) { cur = null; continue; }
    if (cur?.s !== s) arcs.push(cur = { s, a: from + q, turn: 0, top: 0 });
    cur.b = from + q; cur.turn += k * ds[i] / DEG;
    if (k > cur.top) { cur.top = k; cur.apex = from + q; }
  }
  const bends = [];
  for (const a of arcs) {
    const last = bends.at(-1);
    if (a.turn < LEAST) continue;
    if (last?.s === a.s && (a.a - last.b) * spc < JOIN) Object.assign(last, { b: a.b, turn: last.turn + a.turn, ...(a.top > last.top && { top: a.top, apex: a.apex }) });
    else bends.push(a);
  }
  return bends;
}

/** Where the line has to be at an edge: { a, b: first and last point, side: plus along T.nrm, kind: 'o' along the outside, 't' a box to touch, 'i' inner clip, turn: side the car turns to there, keep: which one stays if there is no room for all }. */
function gatesOf(T, bends, { id, spc, lo, hi }) {
  const gates = [], many = m => Math.round(m / spc), half = many(BOX / 2), n = T.pts.length, loop = !T.open && bends.length > 1;
  for (const b of bends) b.kind = b.turn > LONG ? 'along' : b.turn < SMALL ? 'touch' : '';
  const around = b => { const j = bends.indexOf(b), l = bends.length, before = bends[j - 1] || (loop && { ...bends[l - 1], a: bends[l - 1].a - n, b: bends[l - 1].b - n }), after = bends[j + 1] || (loop && { ...bends[0], a: bends[0].a + n, b: bends[0].b + n }); return { before, after }; };
  for (const b of [...bends].sort((p, q) => q.turn - p.turn)) if (!b.kind) {
    const { before, after } = around(b);
    b.kind = [before, after].some(o => o?.kind === 'clip' && o.s !== b.s && Math.max(o.a - b.b, b.a - o.b) * spc < NEAR) ? 'along' : 'clip';
  }
  for (const b of bends) {
    const out = -b.s, { after } = around(b), box = (i, side, keep, kind = 't') => gates.push({ a: i - half, b: i + half, side, kind, keep, top: b.top, turn: kind === 'i' ? side : -side });
    if (b.kind === 'along') {
      const l = b.b - b.a, zone = (a, e) => gates.push({ a: Math.round(a), b: Math.round(e), side: out, kind: 'o', keep: 5, top: b.top, turn: b.s }), a = b.a + Math.min(l * 0.22, many(22 * M)), e = b.b - Math.min(l * 0.18, many(18 * M));
      const mid = (a + e) / 2, by = many(BOX / 2 + crossing(hi[id(Math.round(mid))] - lo[id(Math.round(mid))], b.top) * 1.05);
      if (b.top < 1 / SWEEP && mid - by - a > many(25 * M)) { zone(a, mid - by); box(Math.round(mid), b.s, 4, 'i'); zone(mid + by, e); } else zone(a, e); // a sweeper long enough to come in once and go out again
    } else if (b.kind === 'touch') box(Math.round((b.a + b.b) / 2), out, 2);
    else {
      const mid = Math.round((b.a + b.b) * 0.3 + b.apex * 0.4), by = room => Math.round(crossing(room, b.top) * 0.9 / spc);
      box(mid, b.s, 4, 'i');
      box(Math.min(b.a - many(12 * M), mid - by(hi[id(b.a)] - lo[id(b.a)])), out, 3);
      box(Math.max(b.b + many(8 * M), mid + by(hi[id(b.b)] - lo[id(b.b)])), out, 1);
    }
    if (after?.s === b.s && (after.a - b.b) * spc < SPLIT) box(Math.round((b.b + after.a) / 2), b.s, 2.5); // two bends to the same side: a swing to the other edge between them
  }
  return gates.sort((p, q) => p.a - q.a);
}
/** Road it takes to get from one edge to the other: a slide to the side that starts and ends straight takes 2 sqrt(room / grip) seconds, at the speed the same grip allows in the bend. The grip cancels out. */
const crossing = (room, top) => Math.min(2 * Math.sqrt(room / Math.max(1e-6, top)), PACE.top * 2 * Math.sqrt(room / PACE.side));

/** Leaves out the gates that come too soon after another one to be reached. */
function withRoom(T, all, { id, spc, lo, hi }) {
  const n = T.pts.length, long = Math.round(20 * M / spc);
  let g = all.filter(q => !T.open || (q.a > 5 && q.b < n - 5));
  for (;;) {
    let worst;
    for (let j = T.open ? 1 : 0; j < g.length && g.length > 1; j++) {
      const u = g[(j || g.length) - 1], w = g[j], gap = w.a - u.b + (j ? 0 : n), mid = id(Math.round(u.b + gap / 2));
      const need = u.side === w.side ? Math.round(6 * M / spc) : Math.round(crossing(hi[mid] - lo[mid], Math.min(Math.max(u.top, w.top), 1 / (35 * M))) * 0.8 / spc);
      if (need > gap && !(worst?.lack >= need - gap)) worst = { u, w, lack: need - gap };
    }
    if (!worst) return g;
    let { u, w, lack } = worst;
    const spare = z => (z.kind === 'o' ? Math.max(0, z.b - z.a - long) : 0);
    if (spare(u) + spare(w) < lack) { const less = u.keep < w.keep ? u : w; g = g.filter(q => q !== less); continue; }
    const give = Math.max(lack - spare(w), Math.min(spare(u), Math.round(lack / 2))); // long zones give way
    u.b -= give; w.a += lack - give;
  }
}

/** The pros' own zones where they are known. key: the track's id, set by buildScene. */
function asPublished(T, gates, { kap }, id) {
  const known = PUBLISHED[T.key], n = T.pts.length;
  if (!known) return gates;
  const mid = z => id(Math.round((z.a + z.b) / 2)), free = gates.filter(z => mid(z) < known.from || mid(z) > known.to).map(z => { const by = Math.floor(((z.a + z.b) / 2) / n) * n; return { ...z, a: z.a - by, b: z.b - by }; });
  return [...free, ...known.gates.map(([kind, side, a, b, first]) => ({ kind, side, a, b, first, turn: kind === 'i' ? side : -side, keep: 9, top: Math.max(1e-6, ...Array.from({ length: b - a + 1 }, (_, k) => Math.abs(kap[id(a + k)]))) }))].sort((p, q) => p.a - q.a);
}

/** Judged runs: gates without a long straight between them. A loop starts after its longest gap. */
function runsOf(T, g, spc) {
  const n = T.pts.length;
  if (!g.length) return [];
  const gap = j => g[j].a - g[j - 1].b;
  if (!T.open && g.length > 1) {
    let at = 0, most = 0;
    g.forEach((z, j) => { const d = (j ? gap(j) : z.a + n - g.at(-1).b) * (z.kind === 'i' ? 0.4 : 1); if (d > most) { most = d; at = j; } }); // nobody starts a slide at an inner clip
    g = [...g.slice(at), ...g.slice(0, at).map(q => ({ ...q, a: q.a + n, b: q.b + n }))];
  }
  const cut = l => { // at straights, then at the longest gap near the middle until no run is too long
    const here = l.findIndex((z, j) => j && z.first);
    if (here > 0) return [...cut(l.slice(0, here)), ...cut(l.slice(here))];
    let at = 0, most = 0;
    const size = (l.at(-1).b - l[0].a) * spc;
    for (let j = 1; j < l.length; j++) { const d = (l[j].a - l[j - 1].b) * spc, mid = 1 - Math.abs(((l[j].a + l[j - 1].b) / 2 - l[0].a) * spc / size - 0.5); if (d > SPLIT ? d * 10 > most : size > RUN && d * mid > most) { most = d > SPLIT ? d * 10 : d * mid; at = j; } }
    return at ? [...cut(l.slice(0, at)), ...cut(l.slice(at))] : [l];
  };
  return cut(g).filter(l => l.length > 1 || l[0].kind === 'o').map(l => ({ gates: l }));
}

/** driftLine(T): for each point of T.pts
 *  off: place of the car's middle beside the road's, plus along T.nrm, in smooth curves;
 *  angle: drift angle in radians, plus with the nose turned to plus bends, 0 where the car drives straight between runs;
 *  speed: units a second of a well-driven car;
 *  runs: [{ a, b: points where judging starts and ends (b may be more than the length of a loop), start: where the car begins to slide, gates }];
 *  start: point where cars may wait for the first run, up to 100 m before its slide starts, less where another run ends there;
 *  marks: [{ i, what: 'initiation' | 'transition' | 'end' | 'narrow' }], narrow where two cars do not fit beside each other. Worked out once for each track. */
export function driftLine(T) {
  if (T._driftLine) return T._driftLine;
  const n = T.pts.length, spc = T.len / (T.open ? n - 1 : n), id = i => (T.open ? Math.max(0, Math.min(n - 1, i)) : ((i % n) + n) % n);
  const edges = T.edges || edgesOf(T), lo = Float64Array.from(edges.lo, v => v + CAR), hi = Float64Array.from(edges.hi, v => v - CAR);
  const straight = shapeOf(T, smoothest(T, lo, hi, { bend: 10 }));
  let from = 0;
  if (!T.open) for (let i = 1; i < n; i++) if (Math.abs(straight.kap[i]) < Math.abs(straight.kap[from])) from = i;
  const road = { id, spc, lo, hi }, runs = runsOf(T, T.gates?.(road) || withRoom(T, asPublished(T, gatesOf(T, bendsOf(T, straight, from, id, spc), road), straight, id), road), spc);
  const low = lo.slice(), high = hi.slice();
  for (const { gates } of runs) for (const z of gates) for (let q = z.a; q <= z.b; q++) { const i = id(q); if (z.side > 0) low[i] = Math.max(low[i], high[i] - BAND); else high[i] = Math.min(high[i], low[i] + BAND); }
  const off = smoothest(T, low, high), shape = shapeOf(T, off), marks = [], { kap, ds } = shape, sign = new Int8Array(n);
  const swing = (z, w, a) => { // from the side of gate z to that of gate w: where the line changes its bend, or half way. a: from here on it is not decided
      const mid = (z.b + w.a) / 2, clear = Math.min(12 * M / spc, (w.a - z.b) / 2); // both gates are taken at an angle
      let at = Math.round(mid), best = Infinity;
      for (let k = Math.ceil(z.b + clear); k < w.a - clear; k++) if (kap[id(k)] * z.turn >= 0 && kap[id(k + 1)] * z.turn < 0 && Math.abs(k - mid) < best) { best = Math.abs(k - mid); at = k; }
      for (let q = a; q <= at; q++) sign[id(q)] = z.turn;
      for (let q = Math.max(a, at + 1); q <= w.a; q++) sign[id(q)] = w.turn;
      marks.push({ i: id(at), what: 'transition' });
  };
  for (const r of runs) { // which way the car hangs: as each gate asks for, changed where the line changes its bend
    const many = m => Math.round(m / spc), first = r.gates[0], last = r.gates.at(-1);
    r.a = first.a - many(8 * M); r.b = last.b + many(2 * M);
    r.start = r.a - many(22 * M);
    if (T.open) { r.a = Math.max(1, r.a); r.start = Math.max(0, r.start); r.b = Math.min(n - 2, r.b); }
    for (let q = r.start; q <= first.b; q++) sign[id(q)] = first.turn;
    r.gates.forEach((z, j) => {
      const next = r.gates[j + 1], e = next ? next.a : r.b;
      if (next && next.turn !== z.turn) swing(z, next, z.a); else for (let q = z.a; q <= e; q++) sign[id(q)] = z.turn;
    });
    marks.push({ i: id(r.start), what: 'initiation' }, { i: id(r.b), what: 'end' });
  }
  runs.forEach((r, j) => { // where the next run comes at once the car stays sideways
    const next = runs[j + 1] || (T.open ? null : { start: runs[0].start + n, gates: [{ ...runs[0].gates[0], a: runs[0].gates[0].a + n }] });
    if (!next || (next.start - r.b) * spc > 45 * M) return;
    const z = r.gates.at(-1), w = next.gates[0];
    if (w.turn !== z.turn) swing(z, w, z.b); else for (let q = z.b; q <= w.a; q++) sign[id(q)] = z.turn;
  });
  const speed = paceOf(T, shape, sign), angle = anglesOf(T, shape, sign, speed);
  const close = i => hi[i] - lo[i] + 2 * CAR < 7.5 * M;
  for (let i = 0; i < n; i++) if (close(i) && !(i && close(i - 1))) marks.push({ i, what: 'narrow' });
  const before = T.open ? 0 : runs.length ? runs.at(-1).b - n : 0, start = runs.length ? id(Math.max(before, runs[0].start - Math.round(100 * M / spc))) : 0;
  return (T._driftLine = { off, angle, speed, runs, start, marks: marks.sort((p, q) => p.i - q.i), kap, ds, x: shape.x, y: shape.y, spc, id, edges });
}

/** Speed for each point: what the grip allows in the bend, then what pull and brakes allow before and after it. */
function paceOf(T, { kap, ds }, sign) {
  const n = kap.length, v = Float64Array.from(kap, (k, i) => Math.min(sign[i] ? PACE.top : PACE.straight, Math.sqrt(PACE.side / Math.max(1e-6, Math.abs(k))))), laps = T.open ? 1 : 2;
  if (T.open) v[0] = Math.min(v[0], 5 * M);
  for (let q = 1; q < n * laps; q++) { const i = q % n, h = (q - 1) % n; v[i] = Math.min(v[i], Math.sqrt(v[h] ** 2 + 2 * ds[h] * Math.min(PACE.go, PACE.power / Math.max(M, v[h])))); }
  for (let q = n * laps - 2; q >= 0; q--) { const i = q % n, j = (q + 1) % n; v[i] = Math.min(v[i], Math.sqrt(v[j] ** 2 + 2 * ds[i] * (sign[i] ? PACE.scrub : PACE.brake))); }
  return v;
}

/** Angle for each point: more in tight bends, and never changing faster than a car can swing. */
function anglesOf(T, { kap, ds }, sign, speed) {
  const n = kap.length, laps = T.open ? 1 : 2, want = Float64Array.from(sign, (s, i) => s * (32 + 14 * Math.min(1, 14 * M * Math.abs(kap[i]))) * DEG), most = Float64Array.from(ds, (d, i) => TURN * d / Math.max(8 * M, speed[i]));
  const follow = back => { // as late as it can be when driven one way; the average of both ways lies evenly around each change
    const a = want.slice();
    for (let q = 1; q < n * laps; q++) { const i = back ? n - 1 - q % n : q % n, h = back ? (i + 1) % n : (i + n - 1) % n, by = most[back ? i : h]; a[i] = Math.max(a[h] - by, Math.min(a[h] + by, want[i])); }
    return a;
  };
  const on = follow(false), back = follow(true);
  let a = on.map((v, i) => (v + back[i]) / 2);
  for (let pass = 0; pass < 2; pass++) a = a.map((v, i) => { // no jerks either
    const reach = Math.max(2 * M, 0.13 * speed[i]);
    let sum = v * ds[i], all = ds[i];
    for (const d of [-1, 1]) for (let q = i + d, s = 0; T.open ? q >= 0 && q < n : Math.abs(q - i) < n / 2; q += d) { const j = (q + n) % n; if ((s += ds[j]) > reach) break; sum += a[j] * ds[j]; all += ds[j]; }
    return sum / all;
  });
  return a;
}
