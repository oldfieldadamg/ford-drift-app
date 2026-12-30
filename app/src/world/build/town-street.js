// What stands along Woodward and hangs over it, after street photos from 2017 and 2018 (docs/woodward.md): lights on wires, truss lamps in the median, road signs, power lines, billboards, a flag, bus shelters, trees in the median.
import { laneEdge, pairs } from '../../physics/circuit.js';
import { elevAt } from '../../physics/terrain.js';
import { roadQuery } from '../../physics/track.js';
import { capBeg, capEnd, loose } from './capture.js';
import { BLACK, CONCRETE, FEET, LAMP, M, METAL, PLAIN, STEEL, WHITE, WOOD, board, crossings, free, hang, post, rod, wire } from './town-kit.js';
import { hash } from './woods.js';

const HOUSING = [0.8, 0.56, 0.07], BULB = [0.95, 0.9, 0.78];

/** Two bars that meet at a lamp, `reach` out from the pole along (dx, dz) and a little higher than it, as a flat V. */
function truss(mesh, x, z, dx, dz, top, reach) {
  const end = [x + dx * reach, top + 0.75 * M, z + dz * reach], mid = [x + dx * reach * 0.42, z + dz * reach * 0.42];
  rod(mesh, [x, top - 1.05 * M, z], end, 1.1, STEEL); rod(mesh, [x, top, z], end, 0.9, STEEL); rod(mesh, [mid[0], top - 0.32 * M, mid[1]], [mid[0], top + 0.32 * M, mid[1]], 0.6, STEEL);
  const yaw = -Math.atan2(dz, dx), c = [end[0] + dx * 3, end[2] + dz * 3];
  mesh.box(c[0], end[1] + 0.5, c[1], 7.5, 1.5, 3, STEEL, METAL, yaw); mesh.box(c[0] + dx, end[1] - 0.6, c[1] + dz, 4.6, 0.8, 2.4, BULB, LAMP, yaw);
}

/** Yellow heads on a wire between two poles, over the far side of each crossing; where there is no place for the second pole, on an arm. X.signals: every lens, for render/signals.js: [x, y, z, direction it looks, colour 0 to 2, crossing, side]. */
export function drawSignals(X) {
  const { T, main, mid } = X, TALL = 9.4 * M, TIED = 8.1 * M, HIGH = 1.08 * M;
  T.circuit.signals.forEach((j, k) => [j.main, j.cross].forEach((list, side) => list.forEach(s => {
    const t = [Math.cos(s.turn), Math.sin(s.turn)], q = [-t[1], t[0]], [px, pz] = s.post, right = (px - s.x) * q[0] + (pz - s.z) * q[1], yaw = -s.turn, turn = s.turn + Math.PI, place = o => [px + q[0] * (o - right), pz + q[1] * (o - right)]; // o: across the lanes of who stops here
    // a pole that stands there already takes this wire as well
    const pole = (x, z, h) => { const was = X.masts.find(p => Math.hypot(p[0] - x, p[1] - z) < 9 * M); if (was) return was; main.lathe([[2.4, 0], [2.4, 3], [1.5, 4], [1.1, h], [0, h]], 6, STEEL, METAL, x, 0, z); post(X, x, z); X.masts.push([x, z]); return [x, z]; };
    const across = p => (p[0] - px) * q[0] + (p[1] - pz) * q[1] + right, along = p => Math.abs((p[0] - px) * t[0] + (p[1] - pz) * t[1]);
    const b = pole(px, pz, TALL), old = X.masts.filter(p => p !== b && across(p) < across(b) - 6 * M && across(p) < -s.half - 8 && across(p) > -s.half - 34 * M && along(p) < 9 * M).sort((c, d) => across(d) - across(c))[0];
    let left; if (!old) for (let o = -s.half - 14; o > -s.half - 34 * M && left === undefined; o -= 5) if (free(X, ...place(o), 8, 14)) left = o;
    const near = !old && left !== undefined && right - left < 52 * M && pole(...place(left), side ? TALL : 12 * M), other = old || near && across(near) < across(b) - 6 * M && near, wired = !!other, a = other || place(right - Math.max(5 * M, right + s.half * 0.7)), from = across(a), to = across(b), sag = (to - from) * 0.05;
    const at = o => (wired ? hang(TIED, TIED, sag, (o - from) / (to - from)) : TIED - 0.7 * M), on = o => { const k = (o - from) / (to - from); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
    if (wired) {
      if (!side && !old) for (const e of [-1, 1]) truss(mid, ...a, q[0] * e, q[1] * e, 11.4 * M, 3.4 * M); // these poles carry lamps as well
      wire(mid, [a[0], TIED, a[1]], [b[0], TIED, b[1]], sag, 0.42, 8); wire(mid, [a[0], TIED - 1.9 * M, a[1]], [b[0], TIED - 1.9 * M, b[1]], 0.35 * M, 0.3, 4);
    } else rod(main, [b[0], TIED - 0.7 * M, b[1]], [a[0], TIED - 0.7 * M, a[1]], 1.5, STEEL);
    const spots = [-0.36, 0.36].map(u => Math.max(from + 0.5 * M, u * s.half));
    for (const o of spots) {
      const c = on(o), top = at(o) - 0.3 * M, F = (u, v) => [c[0] - t[0] * u + q[0] * v, c[1] - t[1] * u + q[1] * v];
      mid.box(c[0], top + 0.15 * M, c[1], 0.6, 0.34 * M, 0.6, STEEL, METAL, yaw);
      // the one that looks at who stops here, and one beside it for the street across
      for (const [v, look] of [[0, 0], [0.5 * M, 1]]) {
        const b = F(0, v); mid.box(b[0], top - HIGH / 2, b[1], 2.4, HIGH, 0.36 * M, HOUSING, PLAIN, yaw + look * Math.PI / 2);
        for (let i = 0; i < 3; i++) {
          const y = top - (0.19 + i * 0.35) * M, h = look ? F(0, v + 2.6) : F(2.6, v); mid.box(h[0], y + 1.75, h[1], 2.8, 0.35, 3.5, HOUSING, PLAIN, yaw + look * Math.PI / 2);
          if (look) { const l = F(0, v + 1.26); mid.box(l[0], y, l[1], 0.1, 3, 3, BLACK, PLAIN, yaw + Math.PI / 2); } else { const l = F(1.35, v); X.signals.push([l[0], y + elevAt(T, ...l), l[1], turn, i, k, side]); }
        }
      }
    }
    if (!side && j.name) { const o = (spots[0] + spots[1]) / 2 + 0.2 * M, c = on(o), y = at(o) - 1.1 * M; sign(X, ['', '', 'noleft'], c[0], y, c[1], 0.76 * M, 0.76 * M, turn); }
    const name = side ? 'Woodward Ave' : j.name;
    if (name) { const o = to - 1.6 * M, c = on(o); sign(X, [name, '', 'street'], c[0], (wired ? at(o) : TIED) - 0.62 * M, c[1], 1.8 * M, 0.46 * M, turn); }
  })));
}

/** A board with a grey back. y above the ground. */
function sign(X, text, x, y, z, wide, high, turn) {
  const n = [Math.cos(turn), Math.sin(turn)], q = [-n[1], n[0]], P = (u, v) => [x - n[0] * 0.35 + q[0] * u, y + v, z - n[1] * 0.35 + q[1] * u], w = wide / 2;
  board(X, text, x, y + elevAt(X.T, x, z), z, wide, high, turn);
  X.near.quad(P(-w, 0), P(w, 0), P(w, high), P(-w, high), [0.5, 0.51, 0.51], PLAIN, [-n[0], 0, -n[1]]);
}
/** One on a post beside the road. */
function posted(X, text, [x, z], low, wide, high, turn) {
  const n = [Math.cos(turn), Math.sin(turn)]; X.near.box(x - n[0], (low + high) / 2, z - n[1], 0.7, low + high, 0.7, [0.42, 0.43, 0.4], METAL, -turn);
  sign(X, text, x, low, z, wide, high, turn); X.poles.push([x, z]); loose(X, 'sign', -turn - Math.PI / 2, () => {}, { own: true, box: [x, z, Math.max(wide / 2, 2), 1.6, low + high] });
}

/** Signs at the openings of the median, speed limits, street names ahead. */
export function drawRoadSigns(X, way) {
  const { T, hw } = X, half = way.long / 2, open = s => X.streets(...way.at(s, -hw - 2.5 * M), 60) < 0, list = [];
  for (let s = 0, from = null; s < way.long; s += M) { const on = open(s); if (on && from === null) from = s; if (!on && from !== null) { if (s - from > 4 * M && s - from < 80 * M) list.push([from, s]); from = null; } }
  const facing = s => { const d = way.dir(s); return Math.atan2(-d[1], -d[0]); }, put = (text, s, o, low, wide, high, back = 0) => { const p = way.at(s, o); if (free(X, ...p, 5, 9)) posted(X, text, p, low, wide, high, facing(s) + back); };
  for (const [a, b] of list) {
    const at = (a + b) / 2, north = at < half * 0.98, lit = T.circuit.signals.some(j => j.name && j.main.some(m => Math.abs(way.of(m.x, m.z) - at) < 60 * M));
    if (!lit && hash(a, b, 201) < 0.6) put([north ? 'SOUTH' : 'NORTH', '', 'route'], a - 3 * M, -hw - 1.7 * M, 2.4 * M, 1.15 * M, 1.15 * M);
    put(['', '', 'noleft'], b + 2 * M, -hw - 1.5 * M, 2.1 * M, 0.76 * M, 0.76 * M);
    put(['', '', 'dne'], a - 1.5 * M, -hw - 5.5 * M, 2.1 * M, 0.76 * M, 0.76 * M); put(['', 'right', 'oneway'], b + 1.5 * M, -hw - 4 * M, 2.1 * M, 0.92 * M, 0.42 * M);
  }
  for (const [s, o] of [[455, 1], [1420, 1], [1990, 1], [3390, 1], [4290, 1], [4900, 1]]) for (let k = 0; k < 8; k++) { const p = way.at((s + k * 6) * M, o * (hw + 1.6 * M)); if (free(X, ...p, 5, 9)) { posted(X, ['45', '', 'speed'], p, 2.1 * M, 0.76 * M, 0.95 * M, facing((s + k * 6) * M)); break; } }
  for (const j of T.circuit.signals) if (j.name) for (const m of j.main) for (let k = 0; k < 10; k++) { const s = way.of(m.x, m.z) - (150 - k * 6) * M, p = way.at(s, -hw - 2.4 * M); if (free(X, ...p, 6, 9)) { posted(X, [j.name.toUpperCase(), 'WEST', 'guide'], p, 2.3 * M, 2.6 * M, 1.3 * M, facing(s)); break; } }
}

/** Tall lamps in the median, trees between them, and what closes the streets where the town ends. */
export function drawPosts(X, way) {
  const { T, main, hw, rec } = X, half = way.long / 2, streets = laneEdge(T, [0]), crossed = crossings(T, way);
  /** The middle of the median: { x, z, dir across it, wide }, or nothing where there is none. */
  const middle = (s, room) => {
    const p = way.at(s, -hw - 4), q = way.dir(s), inner = [q[1], -q[0]]; let wide = 0;
    for (let d = 2 * M; d < 40 * M; d += 4) { const o = [p[0] + inner[0] * d, p[1] + inner[1] * d]; if (roadQuery(null, T, ...o, 400).d < hw) { wide = d; break; } }
    if (!wide || crossed.some(([a, b]) => s > a - 4 * M && s < b)) return null;
    const x = p[0] + inner[0] * wide / 2, z = p[1] + inner[1] * wide / 2;
    return streets(x, z, 100) < room || roadQuery(null, T, x, z, 400).d < hw + 1.5 * M ? null : { x, z, inner, yaw: -Math.atan2(q[1], q[0]), wide };
  };
  for (let s = 20 * M; s < half; s += 52 * M) {
    const m = [0, 6, -6, 12].map(d => middle(s + d * M, 10)).find(m => m && m.wide > 3 * M && !X.poles.some(p => Math.hypot(p[0] - m.x, p[1] - m.z) < 5 * M)); if (!m) continue;
    const { x, z, inner, yaw } = m, c = capBeg(X), top = 11 * M;
    X.lamps.push([x, z]);
    main.lathe([[2.2, 0], [2.2, 4], [1.3, 5], [0.8, top], [0, top]], 6, STEEL, METAL, x, 0, z);
    for (const e of [-1, 1]) truss(main, x, z, inner[0] * e, inner[1] * e, top - 1, 3.9 * M);
    capEnd(X, c, x, z, 'light', yaw);
  }
  /** One tree of the street, n: which random numbers it has. */
  const grow = (x, z, kind, tall, n, apart) => {
    if (X.lamps.some(p => Math.hypot(p[0] - x, p[1] - z) < apart) || X.poles.some(p => Math.hypot(p[0] - x, p[1] - z) < 5 * M) || X.signals.some(l => Math.hypot(l[0] - x, l[2] - z) < tall * 0.34 + 6)
      || X.boards.some(({ corners: [a, b] }) => Math.hypot((a[0] + b[0]) / 2 - x, (a[2] + b[2]) / 2 - z) < Math.max(5 * M, tall * 0.34 + Math.hypot(a[0] - b[0], a[2] - b[2]) / 2))) return;
    const g = 0.95 + 0.25 * hash(n, 5, 202);
    if (!X.groves) main.lathe([[tall * 0.3, tall * 0.18], [tall * 0.36, tall * 0.45], [0, tall]], 5, [0.17 * g, 0.29 * g, 0.12 * g], PLAIN, x, elevAt(T, x, z), z); // the simple tree of plant() in circuit.js
    else X.trees.push({ x, y: elevAt(T, x, z) - 2, z, kind, tall, turn: hash(n, 6, 202) * 6.283, tint: [1.22 * g, 1.22 * g, 1.16 * g, 0] });
    X.trunks.push([x, z, 3]); X.poles.push([x, z]);
  };
  // from 12 to 13 Mile the trees are old and stand close: oaks beside the cemetery, dark pines towards Webster Road, in the median and across the road
  const OLD = 1900 * M, aged = (s, u) => (u > (s < 760 * M ? 0.72 : 0.2) ? 'whitepine' : u > 0.1 ? 'maple' : 'redoak');
  for (let s = 30 * M; s < OLD; s += 9 * M) {
    const at = s + (hash(s, 2, 202) - 0.5) * 5 * M, m = middle(at, 22); if (!m || m.wide < 7 * M || hash(s, 1, 202) > 0.8) continue;
    const o = (hash(s, 3, 202) - 0.5) * (m.wide - 6 * M); grow(m.x + m.inner[0] * o, m.z + m.inner[1] * o, aged(s, hash(s, 7, 202)), (9 + 5 * hash(s, 4, 202)) * M, s, 4.5 * M);
  }
  X.across = () => { for (let s = 40 * M; s < 1040 * M; s += 11 * M) { // after the houses and their signs
    const p = way.at(way.long - 368 * M - s, hw + (7 + 22 * hash(s, 8, 202)) * M); if (hash(s, 9, 202) > 0.75 || !free(X, ...p, 3.2 * M, 6 * M) || X.inWall(...p, 4.5 * M)) continue;
    grow(...p, aged(s, hash(s, 10, 202)), (10 + 6 * hash(s, 11, 202)) * M, s + 1, 6 * M);
  } };
  // old pines, spread wide, and young maples that the city planted
  for (let s = OLD + 13 * M; s < half; s += 13 * M) {
    const u = hash(s, 1, 202); if (u > 0.42) continue;
    const at = s + (hash(s, 2, 202) - 0.5) * 7 * M, m = middle(at, 26); if (!m || m.wide < 7 * M) continue;
    const o = (hash(s, 3, 202) - 0.5) * (m.wide - 6 * M), pine = u < 0.17;
    grow(m.x + m.inner[0] * o, m.z + m.inner[1] * o, pine ? 'whitepine' : 'maple', (pine ? 7 + 4.5 * hash(s, 4, 202) : 5 + 3 * hash(s, 4, 202)) * M, s, 7 * M);
  }
  const closed = []; // barricades of three striped boards, before the road runs out of the world
  for (const [kind, w, flat] of T.circuit.lanes) if (kind === 0 && w >= 27) {
    const l = pairs(flat), over = p => p[0] < 420 || p[1] < 420 || p[0] > T.ww - 420 || p[1] > T.wh - 420 || roadQuery(null, T, ...p, 3500).d > 3250;
    l.forEach((b, i) => { const a = l[i - 1]; if (!a) return; const m = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 20); for (let k = 0; k < m; k++) { const P = v => [a[0] + (b[0] - a[0]) * v / m, a[1] + (b[1] - a[1]) * v / m], p = P(k); if (over(p) === over(P(k + 1)) || closed.some(c => Math.hypot(c[0] - p[0], c[1] - p[1]) < w)) continue; closed.push(p); barrier(X, p, Math.atan2(b[1] - a[1], b[0] - a[0]), w); } });
  }
  rec.b.push(...X.closed || []);
}
function barrier(X, [x, z], turn, half) {
  const { near: main, T } = X, q = [-Math.sin(turn), Math.cos(turn)], yaw = -turn, n = Math.max(2, Math.round(half * 2 / 26)), w = half * 2 / n;
  for (let i = 0; i < n; i++) {
    const o = -half + (i + 0.5) * w, c = [x + q[0] * o, z + q[1] * o];
    for (const s of [-1, 1]) main.box(c[0] + q[0] * s * w * 0.36, 7.5, c[1] + q[1] * s * w * 0.36, 0.8, 15, 0.8, WHITE, 0, yaw);
    for (const y of [4, 8.6, 13.2]) for (let k = 0; k < 6; k++) { const u = ((k + 0.5) / 6 - 0.5) * (w - 2); main.box(c[0] + q[0] * u, y, c[1] + q[1] * u, 1.1, 2.2, (w - 2) / 6, k % 2 ? [0.95, 0.4, 0.05] : WHITE, 0, yaw); }
  }
  (X.closed ||= []).push([x, z, 4, half, yaw]);
  for (const s of [0, Math.PI]) { const p = [x + Math.cos(turn + s) * 1.2, z + Math.sin(turn + s) * 1.2]; board(X, ['ROAD CLOSED', '', 'closed'], p[0], 15.5 + elevAt(T, ...p), p[1], 24, 6, turn + s); }
}

/** Wooden poles with three wires on top and two thicker cables below, along the outer side of parts of the road. */
export function drawPower(X, way) {
  const { main, near, hw } = X, TALL = 11.5 * M;
  for (const [from, to] of [[880, 1130], [1970, 2240], [2760, 3040], [3600, 3850], [4780, 5050], [5600, 5810], [6420, 6740], [8000, 8250]]) {
    let was = null;
    for (let s = from * M; s < to * M; s += 42 * M) {
      let p = null; for (const o of [5, 7, 3.4, 9, 12]) for (const d of [0, 5, -5]) { const c = way.at(s + d * M, hw + o * M); if (!p && free(X, ...c, 10, 20)) p = c; }
      if (!p) { was = null; continue; }
      const t = way.dir(s), q = [-t[1], t[0]], yaw = -Math.atan2(t[1], t[0]), h = TALL * (0.94 + 0.12 * hash(...p, 203));
      main.lathe([[1.7, 0], [1.1, h], [0, h]], 6, WOOD, PLAIN, p[0], 0, p[1]); post(X, ...p);
      near.box(p[0], h - 0.6 * M, p[1], 1.1, 1.2, 2.5 * M, WOOD, PLAIN, yaw);
      for (const v of [-1.1, 0.35, 1.1]) near.box(p[0] + q[0] * v * M, h - 0.45 * M, p[1] + q[1] * v * M, 0.7, 2.2, 0.7, [0.4, 0.42, 0.44], PLAIN, yaw);
      const can = hash(...p, 204) < 0.35; if (can) near.lathe([[0, 0], [2.6, 0], [2.6, 9], [0, 9.6]], 7, [0.55, 0.57, 0.58], PLAIN, p[0] + t[0] * 4, h - 3 * M, p[1] + t[1] * 4);
      if (was && Math.hypot(p[0] - was.p[0], p[1] - was.p[1]) < 70 * M) {
        for (const v of [-1.1, 0.35, 1.1]) wire(near, [was.p[0] + was.q[0] * v * M, was.h - 0.35 * M, was.p[1] + was.q[1] * v * M], [p[0] + q[0] * v * M, h - 0.35 * M, p[1] + q[1] * v * M], 0.9 * M, 0.26, 5);
        for (const d of [3.4, 4.1]) wire(near, [was.p[0], was.h - d * M, was.p[1]], [p[0], h - d * M, p[1]], 1.1 * M, 0.5, 5);
      }
      was = { p, q, h };
    }
  }
}

const ADS = [['RADIO 94.8', 'Oldies all night long', 'adnight'], ['LAKE SHORE DAYS', 'Sand, sun & sailboats', 'adsun'], ['GREAT LAKES TIRE', 'Next light on the right', 'adwhite'], ['CRUISE IN', 'Classic cars every week', 'adred']];
/** Billboards of 14 x 48 ft on rows of steel columns behind the shops' lots, seen from both sides. */
export function drawBillboards(X, way) {
  const { main, near, hw } = X; let made = 0;
  for (const s0 of [620, 1420, 2280, 2982, 3420, 5050, 5740, 6360, 7650, 8300]) {
    find: for (let d = 0; d < 90; d += 6) for (const o of [11, 14, 18, 23]) {
      const s = (s0 + d) * M, t = way.dir(s), c = way.at(s, hw + o * M), q = [-t[1], t[0]], feet = [-5.4, -1.8, 1.8, 5.4].map(v => [c[0] + q[0] * v * M, c[1] + q[1] * v * M]);
      if (!feet.every(f => free(X, ...f, 4 * M, 22))) continue;
      const yaw = -Math.atan2(t[1], t[0]), low = 6.4 * M, wide = 48 * FEET, high = 14 * FEET;
      for (const f of feet) { main.lathe([[2.1, 0], [2.1, low + high * 0.7]], 5, [0.3, 0.24, 0.2], METAL, f[0], 0, f[1]); post(X, ...f); }
      for (const f of [0, 1, 2]) rod(near, [feet[f][0], low * 0.45, feet[f][1]], [feet[f + 1][0], low - 4, feet[f + 1][1]], 0.8, [0.3, 0.24, 0.2]);
      main.box(c[0], low + high / 2, c[1], 4.4, high + 2.4, wide + 2.4, [0.78, 0.78, 0.75], PLAIN, yaw); main.box(c[0], low - 2.4, c[1], 16, 0.8, wide, [0.33, 0.3, 0.27], METAL, yaw);
      for (const e of [0, 1]) { const turn = Math.atan2(t[1], t[0]) + Math.PI * (1 - e), n = [Math.cos(turn), Math.sin(turn)], y = low + X.level(c); board(X, ADS[(made + e * 2) % ADS.length], c[0] + n[0] * 2.5, y, c[1] + n[1] * 2.5, wide, high, turn); }
      made++; break find;
    }
  }
}

/** The big flag of a car dealer, a shelter at the bus stop, hydrants. */
export function drawExtras(X, way) {
  const { main, near, hw } = X;
  for (const [s0, h] of [[560, 9], [2115, 21], [2900, 9], [4860, 9], [6670, 21], [8060, 12]]) for (let d = 0; d < 60; d += 5) {
    const s = (s0 + d) * M, p = way.at(s, hw + 8 * M); if (!free(X, ...p, 3 * M, 60)) continue;
    main.lathe([[1.8, 0], [0.7, h * M], [1.6, h * M + 1], [0, h * M + 3]], 6, [0.8, 0.81, 0.82], METAL, p[0], 0, p[1]); post(X, ...p);
    flag(X.mid, p, h * M, h * 0.24 * M, way.dir(s)); break;
  }
  for (const s0 of [300, 1090, 2005, 2830, 3780, 4885, 5760, 7560, 8240]) for (let d = 0; d < 40; d += 4) {
    const s = (s0 + d) * M, t = way.dir(s), q = [-t[1], t[0]], c = way.at(s, hw + 3 * M), P = (u, v, y) => [c[0] + t[0] * u * M + q[0] * v * M, y * M, c[1] + t[1] * u * M + q[1] * v * M], yaw = -Math.atan2(t[1], t[0]);
    if (![[-2, -0.8], [2, -0.8], [2, 0.8], [-2, 0.8]].every(([u, v]) => { const e = P(u, v, 0); return free(X, e[0], e[2], 12, 14); })) continue;
    const grey = [0.8, 0.82, 0.82]; for (const u of [-1.8, -0.6, 0.6, 1.8]) for (const v of [-0.65, 0.65]) if (v > 0 || Math.abs(u) > 1) rod(near, P(u, v, 0), P(u, v, 2.4), 0.8, grey);
    const r = P(0, 0, 2.5), b = P(0, 0.4, 0.5); near.box(r[0], r[1], r[2], 4 * M, 1.6, 1.7 * M, grey, PLAIN, yaw); near.box(b[0], b[1], b[2], 2.6 * M, 1, 0.4 * M, [0.3, 0.32, 0.33], METAL, yaw);
    near.quad(P(-1.8, 0.65, 0.9), P(1.8, 0.65, 0.9), P(1.8, 0.65, 1.05), P(-1.8, 0.65, 1.05), grey, PLAIN); near.box(c[0], 0.3, c[1], 4.6 * M, 1.4, 2.2 * M, [0.62, 0.61, 0.58], CONCRETE, yaw);
    loose(X, 'stall', yaw, () => X.rec.b.push([c[0], c[1], 1.9 * M, 0.75 * M, yaw]), { box: [c[0], c[1], 2.1 * M, 0.95 * M, 2.8 * M] }); X.poles.push([c[0], c[1]]); const e = way.at(s - 3.4 * M, hw + 1.7 * M); if (free(X, ...e, 6)) posted(X, ['', '', 'bus'], e, 2.1 * M, 0.5 * M, 0.5 * M, Math.atan2(-t[1], -t[0])); break;
  }
  for (let s = 340 * M; s < way.long; s += 137 * M) { const p = way.at(s, hw + 1.3 * M); if (free(X, ...p, 8, 14)) { near.lathe([[1.5, 0], [1.5, 0.8], [1.05, 1], [1.05, 6], [1.3, 6.2], [1.1, 7.2], [0, 7.8]], 7, [0.72, 0.14, 0.1], PLAIN, p[0], 0, p[1]); near.box(p[0], 4.7, p[1], 1.4, 1.4, 4, [0.72, 0.14, 0.1], PLAIN, 0); X.poles.push(p); } }
}
/** Stars and Stripes, high: its height, in a light wind: it falls in folds. */
function flag(mesh, [x, z], top, high, t) {
  const long = high * 1.9, parts = 8, red = [0.62, 0.08, 0.1], blue = [0.08, 0.12, 0.32], n = [-t[1], 0, t[0]];
  const P = (u, v) => { const w = Math.sin(u * 7.5 + v * 1.4) * 0.075 * long * u, drop = u * u * 0.34 * high; return [x + t[0] * u * long * 0.86 - t[1] * w, top - 1 - v * high - drop, z + t[1] * u * long * 0.86 + t[0] * w]; };
  for (let k = 0; k < parts; k++) for (let r = 0; r < 13; r++) { const u0 = k / parts, u1 = (k + 1) / parts, shade = 0.86 + 0.22 * Math.cos((k + 0.5) / parts * 7.5 + r / 13 * 1.4), c = (u0 < 0.39 && r < 7 ? blue : r % 2 ? WHITE : red).map(v => v * shade); mesh.quad(P(u0, r / 13), P(u1, r / 13), P(u1, (r + 1) / 13), P(u0, (r + 1) / 13), c, 6, n); }
  for (let r = 0; r < 5; r++) for (let k = 0; k < 6; k++) { const u = (k + 0.5) * 0.375 / 6, v = (r + 0.5) * 7 / 13 / 5, e = 0.014, p = [P(u - e, v), P(u, v - e * 2.2), P(u + e, v), P(u, v + e * 2.2)]; for (const s of [-1, 1]) mesh.quad(...p.map(a => [a[0] + n[0] * s * 0.25, a[1], a[2] + n[2] * s * 0.25]), WHITE, 6, n); }
}
