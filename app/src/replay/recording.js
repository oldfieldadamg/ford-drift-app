// Remembers a Drift run for the drone replay: the car, the lead car, smoke, tyre marks and whatever was knocked over. No three.js and no page here.
import { FIELDS } from '../render/pose.js';
import { smokeAt } from '../physics/smoke.js';
import { clamp, wrapPi } from '../physics/util.js';

export const RATE = 30; // pictures kept per second; the player blends between them
const EVERY = 4; // steps of the physics (core/loop.js) per picture
const KEEP = 300 * RATE, DROP = 30 * RATE; // of a longer run the last five minutes stay
const SHORT = 10 * RATE, LESS = 2 * RATE; // outside Drift only the end, for the picture behind the results (src/bookend-shots.js)
export const JUMP = 60; // further than a car goes between two pictures: it was put back on the road

const NUMBERS = ['slip', 'gear', 'gas', 'steer', 'wr', 'tg', 'v4px', 'revs', 'snapT'], FLAGS = ['rolling', 'hand', 'braking', 'boosting', 'on', 'drifting', 'v4p']; // for the sound, the lights and the crowd
const THING = ['x', 'y', 'tilt', 'dir', 'spin', 'yb', 'ry', 'piv', 'broken'], PUFF = ['x', 'y', 'h', 'vx', 'vy', 'vh', 'm', 'r', 'a'], SMOKE = [...PUFF, 'x0', 'y0', 'h0', 'g', 'sx', 'sy', 'wx', 'wy', 'lx', 'ly'];
const pick = (from, names) => Object.fromEntries(names.map(n => [n, from[n]]));
const LONGEST = 5; // seconds: no puff of smoke lives longer

export function createRecording() {
  let frames, marks, puffs, moves, bits, bends, things, last, seen, sub, dropped, run;
  function clear() { frames = []; marks = []; puffs = []; moves = []; bits = []; bends = new Map(); things = last = undefined; seen = new WeakSet(); sub = dropped = 0; run = undefined; }
  clear();
  const now = () => (dropped + frames.length) / RATE, listOf = state => state.cones.concat(state.props || []);
  const place = t => t.x + t.y * 7 + (t.tilt || 0) * 11 + (t.spin || 0) * 13 + (t.yb || 0) * 17 + (t.ry || 0) * 19 + (t.broken || 0) * 23;

  function look(state) {
    const all = listOf(state);
    if (!things) { things = all.map(t => pick(t, THING)); last = all.map(place); }
    for (let i = things.length; i < all.length; i++) { const { home } = all[i]; things.push({ ...pick(all[i], THING), x: home.x, y: home.y, yb: home.yaw || 0, tilt: 0, broken: undefined }); last.push(NaN); } // what came loose stood there until now
    all.forEach((t, i) => { const at = place(t); if (at !== last[i]) { last[i] = at; moves.push({ t: now(), i, to: pick(t, THING) }); }
      if (t.broken === 2) { let own = bends.get(i); if (!own) bends.set(i, own = { i, way: [] }); const was = own.way.at(-1); if (!was || was.X.some((v, k) => Math.abs(v - t.nodes[k]) > 0.01)) own.way.push({ t: now(), X: Float32Array.from(t.nodes) }); } // what bends: all its points while they move
    });
    (state.bits || []).forEach((b, n) => { // pieces: every place while they move
      const own = bits[n] ||= { of: b.of, k: b.k, hx: b.hx, hy: b.hy, hz: b.hz, chip: b.chip, tyre: b.tyre, trunk: b.trunk, way: [] }, was = own.way.at(-1);
      if (!was || was.x !== b.x || was.y !== b.y || was.h !== b.h || was.q.some((v, k) => v !== b.q[k])) own.way.push({ t: now(), x: b.x, y: b.y, h: b.h, q: [...b.q] });
    });
    for (let i = state.parts.length - 1; i >= 0 && !seen.has(state.parts[i]); i--) { // new smoke is always at the end
      const p = state.parts[i];
      seen.add(p);
      puffs.push(p.x0 != null ? { t: now() - p.l, ...pick(p, SMOKE), c: p.c } : { t: now() - p.l, ...pick(p, PUFF), x: p.x - p.vx * p.l, y: p.y - p.vy * p.l, h: p.h - p.vh * p.l, c: p.c });
    }
  }
  function drop(some) { // the oldest pictures. Things stay where they were knocked by then
    dropped += some;
    frames.splice(0, some);
    const from = dropped / RATE;
    for (const m of moves) if (m.t < from) things[m.i] = m.to;
    moves = moves.filter(m => m.t >= from);
    marks = marks.filter(m => m.t >= from);
    for (const b of [...bits, ...bends.values()]) { const k = b.way.findLastIndex(w => w.t < from); if (k > 0) b.way.splice(0, k); }
    puffs = puffs.filter(p => p.t >= from - LONGEST);
  }
  return {
    clear,
    /** What the tyres leave behind, an event from sim.js. kind: mark, rut or clod. The ends of ruts that only go along with the wheels are left out. */
    mark(kind, d) { if (run && (kind !== 'rut' || d.keep || d.end)) marks.push({ t: now(), kind, d }); },
    /** After every step of a run. pose: the player's car as it is drawn. lead: { pose, braking } of the car in front in tandem. others: the poses of all other cars. */
    add(pose, state, clutch, lead, others = []) {
      run = state;
      if (++sub < EVERY) return;
      sub = 0;
      const waits = state.cd > 0 || (state.sp < 8 && !(state.gas > 0.1)); // nothing to see
      if (waits && frames.length) { for (const p of state.parts) seen.add(p); return; }
      if (waits) return;
      const f = { ...pick(pose, FIELDS), ...pick(state, NUMBERS), clutch };
      for (const k of FLAGS) f[k] = !!(k === 'rolling' ? pose : state)[k];
      f.own = pose.own;
      f.each = pose.each;
      const before = frames.at(-1);
      if (before) f.a = before.a + wrapPi(f.a - before.a); // never jumps by a whole turn
      if (pose.tow) { f.tow = { ...pick(pose.tow, FIELDS), own: true }; if (before?.tow) f.tow.a = before.tow.a + wrapPi(f.tow.a - before.tow.a); } // a trailer
      if (lead) f.lead = { ...pick(lead.pose, FIELDS), rolling: lead.pose.rolling, each: lead.pose.each, braking: lead.braking };
      if (others.length) f.others = others.map(o => ({ ...pick(o, FIELDS), rolling: o.rolling }));
      look(state);
      frames.push(f);
      const drift = state.gm === 'drift';
      if (frames.length > (drift ? KEEP : SHORT)) drop(drift ? DROP : LESS);
    },
    /** A run to look at from the drone. */
    get whole() { return run?.gm === 'drift'; },
    get seconds() { return Math.max(0, frames.length - 1) / RATE; },
    /** Everything a player needs. Times count from the first picture. */
    get film() {
      const from = dropped / RATE, shift = list => list.map(e => ({ ...e, t: e.t - from }));
      return { frames, state: run, marks: shift(marks), puffs: shift(puffs).sort((a, b) => a.t - b.t), moves: shift(moves), bits: bits.map(b => ({ ...b, way: shift(b.way) })), bends: [...bends.values()].map(b => ({ ...b, way: shift(b.way) })), things: things || [], seconds: Math.max(0, frames.length - 1) / RATE };
    },
  };
}

const mix = (a, b, t, names, out) => { for (const n of names) out[n] = a[n] + (b[n] - a[n]) * t; return out; };
const poseBetween = (a, b, t, out) => { mix(a, b, t, FIELDS, out); out.rolling = b.rolling; out.own = !!a.own && !!b.own; out.each = !!a.each && !!b.each; if (!a.rolling) { out.phi = b.phi; out.yc = b.yc; } out.tow = b.tow ? poseBetween(a.tow || b.tow, b.tow, t, out.tow || {}) : null; return out; };
/** Picture number and the share of the way to the next one. Over a jump the later one counts. */
export function between(frames, seconds) {
  const at = clamp(seconds * RATE, 0, frames.length - 1), i = Math.min(Math.floor(at), Math.max(0, frames.length - 2)), a = frames[i], b = frames[i + 1] || a;
  return { a, b, i, t: Math.hypot(b.x - a.x, b.y - a.y) > JUMP ? 1 : at - i };
}

/** Shows a film at any moment. onMark(kind, mark), onStart(): the tyre marks, ruts and thrown earth are drawn again as the car goes. */
export function createPlayback(film, { onMark = () => {}, onStart = () => {} } = {}) {
  const { frames, state: run } = film, cones = run.cones.length, live = run.cones.concat(run.props || []), things = live.map(t => ({ ...t }));
  // Whatever is not recorded comes from the run itself, as it was at the end.
  const state = Object.assign(Object.create(run), { cones: things.slice(0, cones), props: things.slice(cones), bits: [], parts: [], filming: true, cd: 0, ghost: null, soil: { t: 0 } }), pose = {}, lead = {}, others = [], pool = [];
  let time = -1, nextMark = 0, nextMove = 0, firstPuff = 0;
  function rewind() {
    nextMark = nextMove = firstPuff = 0;
    film.things.forEach((t, i) => Object.assign(things[i], t));
    onStart();
  }
  const pieces = (film.bits || []).map(b => ({ ...b, at: 0, q: [0, 0, 0, 1] }));
  /** The pieces that are there by then, between two of their recorded places. */
  function fly(t) {
    state.bits.length = 0;
    for (const b of pieces) {
      const { way } = b; if (way[0].t > t) continue;
      if (way[b.at].t > t) b.at = 0;
      while (b.at + 1 < way.length && way[b.at + 1].t <= t) b.at++;
      const p = way[b.at], n = way[b.at + 1], f = n && n.t - p.t < 2.5 / RATE ? (t - p.t) / (n.t - p.t) : 0; // one that lay still starts at once
      if (f) { const same = p.q[0] * n.q[0] + p.q[1] * n.q[1] + p.q[2] * n.q[2] + p.q[3] * n.q[3] < 0 ? -1 : 1; let l = 0; for (let k = 0; k < 4; k++) { b.q[k] = p.q[k] + (n.q[k] * same - p.q[k]) * f; l += b.q[k] ** 2; } l = Math.sqrt(l); for (let k = 0; k < 4; k++) b.q[k] /= l; } else for (let k = 0; k < 4; k++) b.q[k] = p.q[k];
      b.x = f ? p.x + (n.x - p.x) * f : p.x; b.y = f ? p.y + (n.y - p.y) * f : p.y; b.h = f ? p.h + (n.h - p.h) * f : p.h;
      state.bits.push(b);
    }
  }
  const bent = (film.bends || []).map(b => ({ ...b, at: 0, X: new Float32Array(b.way[0].X) }));
  function bend(t) {
    for (const b of bent) {
      const { way, X } = b; if (way[0].t > t) continue; if (way[b.at].t > t) b.at = 0; while (b.at + 1 < way.length && way[b.at + 1].t <= t) b.at++;
      const p = way[b.at], n = way[b.at + 1], f = n && n.t - p.t < 2.5 / RATE ? (t - p.t) / (n.t - p.t) : 0; for (let k = 0; k < X.length; k++) X[k] = f ? p.X[k] + (n.X[k] - p.X[k]) * f : p.X[k];
      things[b.i].nodes = X;
    }
  }
  function smoke(t) {
    const { puffs } = film, parts = state.parts;
    while (firstPuff < puffs.length && puffs[firstPuff].t < t - LONGEST) firstPuff++;
    parts.length = 0;
    for (let i = firstPuff; i < puffs.length && puffs[i].t <= t; i++) {
      const p = puffs[i], l = t - p.t;
      if (l >= p.m) continue;
      const q = pool[parts.length] ||= {};
      q.x0 = q.g = undefined;
      if (p.x0 != null) smokeAt(Object.assign(q, p), l); else { q.x = p.x + p.vx * l; q.y = p.y + p.vy * l; q.h = p.h + p.vh * l; q.l = l; q.m = p.m; q.r = p.r; q.a = p.a; q.c = p.c; }
      parts.push(q);
    }
  }
  return {
    state, pose,
    /** Moves to this moment. Returns { pose, state, lead: the car in front or undefined, others: the poses of all other cars }. */
    show(seconds) {
      const t = clamp(seconds, 0, film.seconds);
      if (t < time || time < 0) rewind();
      time = t;
      const { a, b, t: k } = between(frames, t);
      poseBetween(a, b, k, pose);
      mix(a, b, k, ['slip', 'gas', 'steer'], state);
      for (const n of ['gear', 'wr', 'tg', 'v4px', 'revs', 'snapT', 'hand', 'braking', 'boosting', 'on', 'drifting', 'v4p']) state[n] = b[n];
      for (const n of ['x', 'y', 'a', 'vx', 'vy', 'sp', 'gh', 'z']) state[n] = pose[n];
      while (nextMark < film.marks.length && film.marks[nextMark].t <= t) { const { t: at, kind, d } = film.marks[nextMark++]; onMark(kind, kind === 'clod' ? { ...d, t: at } : d); }
      state.soil.t = t;
      while (nextMove < film.moves.length && film.moves[nextMove].t <= t) { const m = film.moves[nextMove++]; Object.assign(things[m.i], m.to); }
      fly(t); bend(t); smoke(t);
      if (b.lead) { const from = a.lead && Math.hypot(b.lead.x - a.lead.x, b.lead.y - a.lead.y) < JUMP ? a.lead : b.lead; poseBetween(from, b.lead, k, lead); }
      others.length = b.others?.length || 0;
      b.others?.forEach((to, n) => { const from = a.others?.[n]; others[n] = poseBetween(from && Math.hypot(to.x - from.x, to.y - from.y) < JUMP ? from : to, to, k, others[n] || {}); });
      return { pose, state, others, clutch: b.clutch, lead: b.lead && { pose: lead, braking: b.lead.braking } };
    },
  };
}
