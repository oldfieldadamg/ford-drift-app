// The cabin around the dummy, moved by a finished crash film: seat, floor, dash, wheel, roof, glass, door and belt anchors hang on the points of the soft body, just as the picture of the car does. The dummy feels the car, the car does not feel the dummy
// (its weight is already in the car's). Occupant simulations of the industry work the same way when they are fed with a measured crash pulse and intrusion.
import { drawnFrom, groupsOf, holders, turns } from '../hang.js';
import { STUFF, TOP, seatAt, wheelAt } from './cabins.js';
import { FRESH, netOf } from './lining.js';
import { outline } from './shell.js';

/** The floor below the hips, and which way the car's left, top and front are: 12 numbers. body: numbers of its five places in pos. */
function floorOf(pos, { a, b, c, d, e }) { const at = k => [pos[k * 3], pos[k * 3 + 1], pos[k * 3 + 2]], [A, B, C, D, E] = [a, b, c, d, e].map(at), un = v => { const l = Math.hypot(...v); return v.map(q => q / l); }, x = un([0, 1, 2].map(i => B[i] - D[i])), z0 = [0, 1, 2].map(i => C[i] - E[i]), y = un([z0[1] * x[2] - z0[2] * x[1], z0[2] * x[0] - z0[0] * x[2], z0[0] * x[1] - z0[1] * x[0]]); return [...A, ...x, ...y, x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]]; }

/**
 * The seats are frames of steel bolted to the floor: they go where the floor below them goes and keep their shape. Hung on the sheet metal around them, like all else, they folded up as soon as the center pillar came in. What comes in from the side shoves the driver's seat inward and crushes it:
 * half and half, by up to a third of its width (own choice). Puts their places into raw; returns for each picture how both seats have moved, as 24 numbers: where a place of the car at rest goes, left seat and right seat, each [three axes, origin].
 */
function benches(raw, still, { body, places, knots, net, seat, x, edge }) {
  const low = seat.pan[0][1] - 0.05, high = seat.back.at(-1)[1], back = seat.back.at(-1)[0], front = seat.pan[1][0], beside = knots.filter((_, i) => { const k = net.knots[i]; return k[1] > low && k[1] < high && k[2] > back && k[2] < front; }), wide = 2 * edge, home = floorOf(still, body);
  const inside = (o, f) => { const l = beside.map(i => [0, 1, 2].reduce((q, a) => q + (o[i * 3 + a] - f[a]) * f[3 + a], 0)).sort((p, q) => p - q); return l[Math.floor(l.length / 5)]; }, free = Math.min(x + edge - home[0], inside(still, home));
  return raw.map(o => {
    const f = floorOf(o, body), need = Math.max(0, free - inside(o, f)), less = Math.min(wide / 3, need / 2), goes = (scale, shift) => { const l = p => { const d = [0, 1, 2].map(a => p[a] - home[a]), [u, v, q] = [0, 1, 2].map(k => d[0] * home[3 + k * 3] + d[1] * home[4 + k * 3] + d[2] * home[5 + k * 3]), u2 = u * scale + shift; return [0, 1, 2].map(a => f[a] + f[3 + a] * u2 + f[6 + a] * v + f[9 + a] * q); }, O = l([0, 0, 0]); return [...[[1, 0, 0], [0, 1, 0], [0, 0, 1]].flatMap(e => l(e).map((v, a) => v - O[a])), ...O]; };
    const s = 1 - less / wide, inner = x - edge - home[0], both = [goes(s, inner * (1 - s) - (need - less)), goes(1, 0)];
    places.forEach((p, i) => { if (!p.seat) return; const m = both[p.seat === 'seat' ? 0 : 1]; for (let a = 0; a < 3; a++) o[i * 3 + a] = m[a] * p.at[0] + m[3 + a] * p.at[1] + m[6 + a] * p.at[2] + m[9 + a]; }); return both.flat();
  });
}

const SMOOTH = 0.0016; // s: the points of the soft body rattle; this much is averaged away
/** Where every place is, picture by picture, smoothed over time: each place on the straight line that fits its neighbors best, so that a place moving evenly stays where it is, also where the pictures change from 1 to 4 ms apart. */
export function smoothed(raw, times, v0) {
  const K = raw.length, n = raw[0].length / 3;
  return raw.map((_, k) => {
    const o = new Float64Array(n * 3), near = []; let s0 = 0, s1 = 0, s2 = 0;
    for (let j = k - 5; j <= k + 5; j++) { const t = j < 0 ? j * 0.001 : j < K ? times[j] : 2 * times[K - 1] - times[2 * K - 2 - j], d = (t - times[k]) / SMOOTH, e = Math.exp(-0.5 * d * d); if (e < 1e-4) continue; s0 += e; s1 += e * d; s2 += e * d * d; near.push([j, t, d, e]); }
    const all = s0 * s2 - s1 * s1, L = raw[K - 1];
    for (const [j, t, d, e] of near) { const h = all > 1e-9 ? e * (s2 - s1 * d) / all : e / s0, F = raw[j < 0 ? 0 : j < K ? j : 2 * K - 2 - j]; for (let i = 0; i < n * 3; i++) o[i] += h * (j < 0 ? F[i] + v0[i % 3] * t : j < K ? F[i] : 2 * L[i] - F[i]); }
    return o;
  });
}

/** Which round places of the dummy can meet which kind of surface; a missing kind meets all but the first two lists of the seat. */
const MEETS = {
  cushion: ['seat', 'hip', 'thigh', 'belly', 'elbow', 'hand', 'heel', 'shin', 'knee', 'skull', 'face', 'shoulder'], rest: ['back', 'seat', 'shoulder', 'arm', 'elbow', 'chest', 'face', 'skull', 'forehead', 'knee'], head: ['skull', 'forehead', 'face'],
  floor: ['heel', 'sole', 'toes', 'shin', 'knee', 'hand', 'elbow', 'face', 'skull', 'forehead', 'seat', 'hip', 'back', 'shoulder', 'chest'], 
};

/** film: of crash(); cab: a line of CABINS; open, openR: when the driver's and the passenger's window are gone, s. */
export function createCabin(film, cab, { open = 0, openR = Infinity } = {}) {
  const { rest, group, frames, times } = film, of = groupsOf(group), knows = turns(rest, group, of, film.flat), places = [], sheets = [], index = new Map();
  /** A place that moves with the car; returns its number. */
  const place = (x, y, z, g = 'shell') => { const key = [x, y, z, g].join(); if (!index.has(key)) { index.set(key, places.length); if (/^seat/.test(g)) { places.push({ seat: g, at: [x, y, z] }); return places.length - 1; } const by = holders(rest, of.get(g), x, y, z), from = drawnFrom(rest, knows, by, x, y, z), near = from.find(q => q[0] === by.who[0]) || from[0];
    near[1] += 1 - from.reduce((q, h) => q + h[1], 0); // the smallest shares are left out: the nearest point takes them, or the place would fall behind the car, by 1 ft in 60
    places.push(from); } return index.get(key); };
  /** A flat piece of cabin: middle a, and halfway along its two sides b and c; it faces the way (b - a) x (c - a). */
  const sheet = (stuff, name, m, u, v, g) => { const s = STUFF[stuff]; sheets.push({ name, stuff, ...s, u: Math.hypot(...u), v: Math.hypot(...v), a: place(...m, g), b: place(m[0] + u[0], m[1] + u[1], m[2] + u[2], g), c: place(m[0] + v[0], m[1] + v[1], m[2] + v[2], g), at: [0, 0, 0], e: [0, 0, 0], f: [0, 0, 0], n: [0, 0, 0], sp: [0, 0, 0], wu: [0, 0, 0], wv: [0, 0, 0], h: 0, k2: 0, from: 0, until: 1e9 }); return sheets.at(-1); };
  /** From a side view: the surface between two points [z, y] that faces the driver, x0 to x1 wide. faces: a point [z, y] on its open side. */
  const across = (stuff, name, p, q, x0, x1, faces, g) => { const m = [(x0 + x1) / 2, (p[1] + q[1]) / 2, (p[0] + q[0]) / 2], u = [(x1 - x0) / 2, 0, 0], v = [0, (q[1] - p[1]) / 2, (q[0] - p[0]) / 2], ny = -v[2], nz = v[1], side = ny * (faces[1] - m[1]) + nz * (faces[0] - m[2]); return sheet(stuff, name, m, side > 0 ? u : u.map(k => -k), v, g); };
  const { x } = cab, seat = seatAt(cab), { hip } = seat, chest = [hip[1], hip[0] + 0.3], w = seat.wide, W2 = Math.max(w, cab.edge || 0); // the backrest, as wide as it is drawn
  across('cushion', 'seat', ...seat.pan, x - w, x + w, [seat.pan[0][0], 3], 'seat'); seat.back.slice(1).forEach((p, i) => across('rest', 'seat back', seat.back[i], p, x - W2, x + W2, [3, p[1]], 'seat')); across(cab.oneShell ? 'rest' : 'head', 'headrest', ...seat.head, x - 0.14, x + 0.14, [3, seat.head[0][1]], 'seat');
  const NAMES = { oldDash: 'dashboard', dash: 'dashboard', bolster: 'knee panel', oldBolster: 'knee panel', glass: 'windshield', rearWall: 'rear wall' };
  for (const [stuff, wide, line] of cab.fixed) line.slice(1).forEach((p, i) => { const all = stuff === 'roof' || stuff === 'rearWall' || (stuff === 'floor' && Math.abs(p[1] - line[i][1]) < 0.01); across(stuff, NAMES[stuff] || stuff, line[i], p, all ? -w * 2.6 : x - wide, all ? w * 2.6 : x + wide, chest); });
  // ---- the driver's side: door, window until it breaks, roof rail, center pillar; and the tunnel and the far door
  const d = cab.door, up = (stuff, name, xx, y0, y1, z0, z1, dir, g) => sheet(stuff, name, [xx, (y0 + y1) / 2, (z0 + z1) / 2], [0, (y1 - y0) / 2, 0], [0, 0, (z1 - z0) / 2 * dir], g); // dir -1: faces the middle of the car from the left
  const door = [0.1, 0.3, 0.5, 0.7, 0.9].map(k => place(d.x + 0.12, (d.low + d.top) / 2, d.z[0] + (d.z[1] - d.z[0]) * k, 'doorL')); // the sensor behind the door's skin: a pole dents it in one place only. What the dummy meets is the net of lining.js
  const net = netOf(film.car), pane = sheet('door', 'side window', net.pane.m, net.pane.u, net.pane.v.map(k => -k), 'doorL'); pane.ghost = true; pane.until = open;
  up('door', 'far door', -d.x, d.low, d.top + 0.1, d.z[0], d.z[1], 1, 'doorR');
  const curtain = cab.modern ? (() => { const { m, lean } = net.pane, y0 = d.top - 0.06, y1 = cab.rail.y, y = (y0 + y1) / 2, z0 = cab.pillar.z - 0.04, z1 = d.z[1] - 0.15; return sheet('curtain', 'curtain airbag', [m[0] + lean * (y - m[1]) - 0.115, y, (z0 + z1) / 2], [lean * (y1 - y0) / 2, (y1 - y0) / 2, 0], [0, 0, (z0 - z1) / 2]); })() : null; // it hangs along the window
  if (curtain) { curtain.from = Infinity; curtain.blown = true; }
  { const { stack } = cab.console; if (stack) up('console', 'center console', stack[0], cab.floor, stack[1], stack[2], stack[3], 1); }
  cab.console.top.slice(1).forEach((q, i) => { const p = cab.console.top[i], { edge } = cab.console; up('console', 'center console', edge, cab.floor, (p[1] + q[1]) / 2, p[0], q[0], 1); across('console', 'center console', p, q, -edge, edge, [p[0], 9]); });
  for (const [stuff, wide, line] of cab.fixed) if (/dash|bolster|glass|floor/i.test(stuff)) line.slice(1).forEach((p, i) => { if (stuff !== 'floor' || Math.abs(p[1] - line[i][1]) > 0.01) across(stuff, NAMES[stuff] || stuff, line[i], p, -x - wide, -x + wide, chest); }); // the passenger's side, for a driver without a belt
  across('cushion', 'far seat', ...seat.pan, -x - w, -x + w, [seat.pan[0][0], 3], 'seatR'); seat.back.slice(1).forEach((p, i) => across('rest', 'far seat', seat.back[i], p, -x - W2, -x + W2, [3, p[1]], 'seatR'));
  const paneR = sheet('door', 'far window', net.pane.m.map((v, i) => (i ? v : -v)), net.pane.u.map((v, i) => (i ? v : -v)), net.pane.v, 'doorR'); paneR.k = 1.2e5; paneR.most = 1200; paneR.until = openR;
  // ---- wheel and belt anchors
  const W = cab.wheel, ax = W.axis, wp = wheelAt(W), wheel = { a: place(...wp), b: place(wp[0] + ax[0] * 0.12, wp[1] + ax[1] * 0.12, wp[2] + ax[2] * 0.12), c: place(wp[0] + W.r, wp[1], wp[2]), r: W.r, tube: W.tube, hub: W.hub, at: [0, 0, 0], axis: [0, 0, 0], side: [0, 0, 0], sp: [0, 0, 0], in: 0, v: 0, push: 0, stroke: W.stroke, gives: W.gives, kg: 4.5 };
  const belt = Object.fromEntries(Object.entries({ ...cab.belt, buckle: seat.buckle }).map(([k, p]) => [k, place(...p, k === 'buckle' ? 'seat' : undefined)])), body = { a: place(0, cab.floor + 0.1, hip[1]), b: place(0.3, cab.floor + 0.1, hip[1]), c: place(0, cab.floor + 0.1, hip[1] + 0.4), d: place(-0.3, cab.floor + 0.1, hip[1]), e: place(0, cab.floor + 0.1, hip[1] - 0.4) };
  // ---- the outside, for whoever leaves through a window
  const fix = p => { const key = `point ${p}`; if (!index.has(key)) { index.set(key, places.length); places.push([[p, 1]]); } return index.get(key); }, skin = { ...outline(rest, group, cab.floor, fix, place), panes: [pane, paneR] };
  // ---- the net of the driver's side comes last: it is looked up less often
  const main = places.length, knots = net.knots.map(k => place(...k));
  // ---- where every place is, picture by picture, smoothed over time
  const n = places.length, K = frames.length, where = F => { const o = new Float64Array(n * 3); for (let i = 0; i < n; i++) if (!places[i].seat) for (const [p, h] of places[i]) for (let a = 0; a < 3; a++) o[i * 3 + a] += h * F[p * 3 + a]; return o; }, raw = frames.map(where), v0 = film.v, seats = benches(raw, where(rest), { body, places, knots, net, seat, x, edge: cab.edge || w });
  const track = smoothed(raw, times, v0);
  const pos = new Float64Array(n * 3), vel = new Float64Array(n * 3); let at = 0;
  const lining = { from: Infinity, late: 0, pos, vel, knots: [...new Map(net.knots.map((k, i) => [knots[i], { i: knots[i], glass: k[4] === 'g' }])).values()], tris: net.tris.map(q => ({ ...q, a: knots[q.a], b: knots[q.b], c: knots[q.c] })), now(t) { if (t < 0) { this.late = 0; return this; } if (!(t >= this.from && t < this.from + FRESH)) { curve(main, n, t); this.from = t; } this.late = t - this.from; return this; } };
  /** Where all is at a time, and how fast: a smooth curve through the pictures (Catmull-Rom). still: the car stands as at the start. */
  const curve = (from, to, t) => {
    while (at < K - 2 && times[at + 1] <= t) at++; while (at > 0 && times[at] > t) at--;
    const k0 = Math.max(0, at - 1), k3 = Math.min(K - 1, at + 2), a = track[k0], b = track[at], c = track[at + 1], e = track[k3], h = times[at + 1] - times[at], s = Math.max(0, Math.min(1, (t - times[at]) / h)), h0 = times[at + 1] - times[k0], h1 = times[k3] - times[at], s2 = s * s, s3 = s2 * s;
    for (let i = from * 3; i < to * 3; i++) { const m0 = (c[i] - a[i]) / h0 * h, m1 = (e[i] - b[i]) / h1 * h; pos[i] = (2 * s3 - 3 * s2 + 1) * b[i] + (s3 - 2 * s2 + s) * m0 + (3 * s2 - 2 * s3) * c[i] + (s3 - s2) * m1; vel[i] = ((6 * s2 - 6 * s) * (b[i] - c[i]) + (3 * s2 - 4 * s + 1) * m0 + (3 * s2 - 2 * s) * m1) / h; }
  };
  const move = (t, still) => {
    if (still) { pos.set(track[0]); vel.fill(0); lining.from = Infinity; } else curve(0, main, t);
    for (const q of sheets) { const { a, b, c, at: A, e, f, n: N, sp, wu, wv } = q; for (let i = 0; i < 3; i++) { A[i] = pos[a * 3 + i]; e[i] = (pos[b * 3 + i] - A[i]) / q.u; f[i] = (pos[c * 3 + i] - A[i]) / q.v; sp[i] = vel[a * 3 + i]; wu[i] = (vel[b * 3 + i] - sp[i]) / q.u; wv[i] = (vel[c * 3 + i] - sp[i]) / q.v; } const x1 = e[1] * f[2] - e[2] * f[1], y1 = e[2] * f[0] - e[0] * f[2], z1 = e[0] * f[1] - e[1] * f[0], l = Math.hypot(x1, y1, z1) || 1; N[0] = x1 / l; N[1] = y1 / l; N[2] = z1 / l; }
    { const { a, b, c, axis, side } = wheel; let l = 0, m = 0; for (let i = 0; i < 3; i++) { axis[i] = pos[b * 3 + i] - pos[a * 3 + i]; l += axis[i] ** 2; } l = Math.sqrt(l); for (let i = 0; i < 3; i++) axis[i] /= l; for (let i = 0; i < 3; i++) { side[i] = pos[c * 3 + i] - pos[a * 3 + i]; m += side[i] * axis[i]; } let s = 0; for (let i = 0; i < 3; i++) { side[i] -= m * axis[i]; s += side[i] ** 2; } s = Math.sqrt(s); for (let i = 0; i < 3; i++) { side[i] /= s; wheel.at[i] = pos[a * 3 + i] - axis[i] * wheel.in; wheel.sp[i] = vel[a * 3 + i] - axis[i] * wheel.v; } }
  };
  const stands = () => floorOf(pos, body);
  return { modern: cab.modern, seats, sheets, curtain, skin, lining, pane, door, wheel, belt, body, pos, vel, move, stands, places: (F, i) => [0, 1, 2].map(a => places[i].reduce((q, [p, h]) => q + h * F[p * 3 + a], 0)), meets: (s, b) => (MEETS[s.stuff] ? MEETS[s.stuff].includes(b.what) : !['seat', 'back'].includes(b.what) || /door|console|window|windshield|roof|pillar|curtain/.test(s.name)), end: times[K - 1] };
}

/** The force between a round place of the dummy and a surface, from how deep they are in each other. m: { deep, F }: the deepest so far. Both give way, the softer one more; past its limit the surface folds and keeps the shape. */
export function squeeze(m, d, kb, s, dt) {
  const k = kb * s.k / (kb + s.k), at = s.most / k, flat = kb * s.hard / (kb + s.hard), most = s.cap || (s.most > 1e8 ? 2e4 : TOP * s.most), load = x => Math.min(most, (x < at ? k * x : s.most + s.up * (x - at)) + (x > s.deep ? flat * (x - s.deep) : 0)) + (x > s.thick ? flat * (x - s.thick) : 0);
  if (d >= m.deep) { m.deep = d; return m.F = load(d); }
  const F = Math.max(0, m.F - Math.max(k * s.back, m.deep > s.deep ? flat : 0) * (m.deep - d));
  if (s.back <= 4) { m.deep += (Math.max(0, d) - m.deep) * Math.min(1, dt / 0.06); m.F = load(m.deep); } // foam comes back by itself
  return F;
}
