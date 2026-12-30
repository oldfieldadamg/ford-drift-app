// What makes a noise in a crash, and when: read from the finished film, its glass and pieces, and the dummy's ride. Nothing is drawn by chance that the film knows.
const G = 9.81;
/** Joules of sound for each joule of bending, rubbing and falling: steel struck by steel gives at most about 1.5e-4 of its energy to the air (Westcott and Jeyapalan). docs/crash.md, "Sound". */
export const HEARD = 1e-4;
/** How the energies of single buckles spread: many small ones, few large, as a power law whatever is crumpled (Cirio and others, 2016: with an exponent of 1 to 1.3). The largest takes a tenth of what its panel takes in the whole crash: own choice. */
export const SPREAD = 1.25; const LARGEST = 0.1;
const WORK = { rail: 9, apron: 5, cage: 6, beam: 8, front: 4, floor: 5, pillar: 7, roof: 4, rear: 5, skin: 1, inner: 1 }; // how much harder than sheet metal each place is to fold, about as its beams are in coupe.js
const PLASTIC = /^bumper/, SILENT = /^wheel/;

/** The pairs of neighbouring points within a panel or the shell: what is watched for folds. */
function pairsOf(film) {
  const { n, rest: R, group, zone } = film, list = [];
  for (let i = 0; i < n; i++) { if (SILENT.test(group[i]) || zone[i] === 'engine' || zone[i] === 'seat') continue; const near = [];
    for (let j = 0; j < n; j++) if (j !== i && group[j] === group[i]) near.push([Math.hypot(R[i * 3] - R[j * 3], R[i * 3 + 1] - R[j * 3 + 1], R[i * 3 + 2] - R[j * 3 + 2]), j]);
    near.sort((a, b) => a[0] - b[0]); for (const [long, j] of near.slice(0, 5)) if (long > 0.02 && (j > i || !near.slice(0, 5).some(q => q[1] === i))) list.push({ i, j, long, most: 0, hard: Math.max(WORK[zone[i]] || 2, WORK[zone[j]] || 2) }); }
  return list;
}

/**
 * film: of crash(). debris: { shards, bits, knocks } of debris(). ride: the dummy's, or null.
 * Returns { long: s, speed: m/s of car or cart before the touch, events: [{ t: s, what, E: joules of sound, x, z: metres, size }], boom: how the push on the whole car changes, g in each ms, slide: how fast the tires slide, m/s, each `step` seconds, open: s at which the first window goes }
 */
export function scoreOf(film, { shards = [], bits = {}, knocks = [] } = {}, ride = null) {
  let s = 7919; const rnd = () => (s = s * 48271 % 2147483647) / 2147483647, events = [], { times, frames, told } = film, long = film.long, put = (t, what, E, at, size = 0) => { if (E > 1e-7) events.push({ t, what, E, x: at ? at[0] : 0, z: at ? at[2] : 0, size }); };
  // ---- metal that folds: every pair of points that comes closer or further apart than ever before
  const pairs = pairsOf(film), folds = []; let sum = 0;
  for (let k = 1; k < frames.length; k++) { const F = frames[k], dt = times[k] - times[k - 1];
    for (const p of pairs) { const a = p.i * 3, b = p.j * 3, e = Math.abs(Math.hypot(F[a] - F[b], F[a + 1] - F[b + 1], F[a + 2] - F[b + 2]) / p.long - 1), more = e - p.most; if (more < 0.004) continue; p.most = e; const w = more * p.long * p.hard; sum += w; folds.push({ t: times[k] - dt * rnd(), w, dt, group: film.group[p.i], at: [F[a], F[a + 1], F[a + 2]], what: PLASTIC.test(film.group[p.i]) ? 'cover' : p.hard > 2 ? 'frame' : 'skin' }); } }
  const each = sum ? film.energy.bent / sum : 0;
  // a panel saves up what bends it until it snaps, and starts again: how much it takes each time follows the power law
  const panels = {}; for (const f of folds) (panels[f.what + f.group] ??= []).push(f);
  for (const l of Object.values(panels)) { const all = l.reduce((a, f) => a + f.w, 0), most = all * LARGEST, least = most * 1e-4, a = least ** (1 - SPREAD), b = most ** (1 - SPREAD), draw = () => (a + rnd() * (b - a)) ** (1 / (1 - SPREAD)); let saved = 0, next = draw();
    for (const f of l) { saved += f.w; for (let m = 0; saved >= next && m < 60; m++) { put(f.t + f.dt * (rnd() - 0.5), f.what, next * each * HEARD * (f.what === 'cover' ? 0.3 : 1), f.at); saved -= next; next = draw(); } } }
  // ---- what rubs and knocks against wall, cart, pole, barrier or floor
  // points that press on something tremble there: they rub no faster than the whole car moves past it
  const f = film.floor * 3, past = times.map((_, k) => { const a = Math.max(0, k - 2), b = Math.max(2, k), dt = times[b] - times[a], T = film.things, by = c => (frames[b][f + c] - frames[a][f + c] - ((T[b]?.[c] ?? 0) - (T[a]?.[c] ?? 0))) / dt; return Math.hypot(by(0), by(2)); }); let k0 = 0;
  for (const m of film.marks) { while (k0 + 1 < times.length && times[k0 + 1] <= m.t) k0++; const v = Math.min(Math.hypot(...m.v), past[k0] + 0.05), into = m.n ? Math.min(v, Math.abs(m.v[0] * m.n[0] + m.v[1] * m.n[1] + m.v[2] * m.n[2])) : 0; put(m.t, m.tyre ? 'tyre' : m.on === 'krail' || m.road ? 'grit' : 'rub', m.N * (0.4 * Math.sqrt(Math.max(0, v * v - into * into)) + into) * 0.004 * HEARD, [m.x, m.y, m.z]); }
  // ---- glass, lamps and trim: when they break, and when each piece comes down
  for (const k of knocks) put(k.t, { crack: 'screen', glass: 'pane', lens: 'lens', part: 'clip' }[k.kind], { crack: 0.4, glass: 0.5, lens: 0.05, part: 0.03 }[k.kind], null);
  for (const p of shards) { const m = p.s[0] * p.s[1] * p.s[2] * (p.clear ? 2500 : 1200) * 0.8; for (let a = 1; a <= p.arcs.length; a++) { const q = p.arcs[a - 1], end = a < p.arcs.length ? p.arcs[a] : [...p.rest.slice(0, 3), p.rest[3]], t = end[3], fall = q[5] - G * (t - q[3]), hit = end[1] < 0.02 ? Math.abs(fall) : 2; put(t, p.clear ? 'cube' : 'chip', m * hit * hit / 2 * 0.002, end, p.s[0]); } }
  for (const b of Object.values(bits)) if (b?.path) { const { path, step, from, box } = b, d = [0, 1, 2].map(a => box[a + 3] - box[a]), size = Math.max(...d); let v = 0; for (let i = 1; i < path.length / 7; i++) { const now = (path[i * 7 + 1] - path[(i - 1) * 7 + 1]) / step; if (v < -0.5 && now > v + 0.4) put(from + i * step, 'part', Math.min(3, 1200 * 0.003 * size * Math.max(0.05, size * 0.4)) * v * v / 2 * 2e-3, [path[i * 7], 0, path[i * 7 + 2]], size); v = now; } }
  // ---- belts, airbags, and the dummy against the cabin
  if (ride) { const { fired = {} } = ride; if (fired.belt) put(fired.belt, 'belt', 0.8, null); if (fired.front) put(fired.front, 'bag', 25, null); if (fired.side) put(fired.side, 'curtain', 15, null);
    for (const h of ride.hits || []) if (h.from > 0.001 && h.most > 400) put(h.at, /window|glass/i.test(h.on) ? 'tap' : 'thud', h.most * h.most / 4e5 * 2e-4, null); }
  // ---- the whole car pushes on what it hits: the faster that push changes, the louder and deeper the boom
  const { x, y, z } = told.trace, boom = new Float32Array(x.length); for (let i = 1; i < boom.length; i++) boom[i] = Math.hypot(x[i], z[i]) - Math.hypot(x[i - 1], z[i - 1]) + 0.3 * (y[i] - y[i - 1]);
  // ---- tires: they roll before the crash, and slide sideways or locked after it
  const step = 0.005, slide = new Float32Array(Math.ceil(long / step) + 1), at = new Array(film.hubs.length).fill(0);
  for (let k = 2; k < frames.length; k++) { const F = frames[k], P = frames[k - 2], dt = times[k] - times[k - 2]; let e = 0; film.hubs.forEach((h, q) => { void at[q]; const o = h.outer * 3, i = h.inner * 3; if (F[o + 1] > h.r + 0.03) return; let ax = [F[o] - F[i], 0, F[o + 2] - F[i + 2]]; const l = Math.hypot(...ax) || 1; ax = ax.map(c => c / l); const v = [(F[o] - P[o]) / dt, 0, (F[o + 2] - P[o + 2]) / dt], side = Math.abs(v[0] * ax[0] + v[2] * ax[2]), ahead = Math.abs(v[0] * ax[2] - v[2] * ax[0]), rolled = Math.abs(film.spins[k][q] - film.spins[k - 2][q]) / dt * h.r; e += Math.max(0, side - 0.4) + Math.max(0, ahead - rolled - 0.6) * 0.7; }); const i = Math.min(slide.length - 1, Math.round(times[k] / step)); slide[i] = Math.max(slide[i], e / 4); }
  for (let i = 1; i < slide.length; i++) if (!slide[i]) slide[i] = slide[i - 1] * 0.9;
  events.sort((a, b) => a.t - b.t);
  return { id: film.id, long, speed: film.mph * 0.44704, events, boom, slide, step, open: Math.min(Infinity, ...knocks.filter(k => k.kind === 'glass').map(k => k.t)) };
}
