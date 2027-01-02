// A lap out of the recording of a run (physics/tape.js), closed into a loop without a seam, and as text for the player's storage. docs/tandem.md, "Your own lap as the lead car".
import { HZ, TICK } from '../physics/tape.js';
import { clamp, lerp, wrapPi } from '../physics/util.js';

const M = 10.17, MPH = 0.22, DEG = 180 / Math.PI;
const AROUND = 15 * HZ; // samples before and after the line in which the two passes of it may be joined
const JOIN = 2 * HZ;    // samples over which one pass turns into the other
const FITS = { side: 7 * M, turn: 50 / DEG, pace: Math.log(1.5) }; // no further apart than this: a join would look like a car that is pushed aside
const SPUN = 110, SLIDES = 15; // degrees

const slipOf = (at, i, n) => { const j = Math.min(n - 1, i + 1), h = Math.max(0, i - 1), vx = (at.x[j] - at.x[h]) / ((j - h) * TICK), vy = (at.y[j] - at.y[h]) / ((j - h) * TICK), v = Math.hypot(vx, vy); return { v, slip: v > 40 ? Math.abs(wrapPi(at.a[i] - Math.atan2(vy, vx))) * DEG : 0 }; };

/** The laps of a run: [{ lap, t: s, slide: share of the time sideways, angle: degrees while it is, top: mph, spun, from, to, ok, why }]. ok: it can be kept. */
export function lapsOf(tape, T) {
  const out = [], run = { ...tape, u: even(tape.at.u) };
  tape.starts.forEach((a, k) => {
    const b = tape.starts[k + 1];
    if (!b || b.lap !== a.lap + 1) return;
    const from = a.at - tape.lost, to = b.at - tape.lost;
    if (from < 0 || tape.breaks.some(x => x - tape.lost > from && x - tape.lost <= to) || Math.abs(b.jumps - a.jumps) > 0.35 * T.len) return;
    let slides = 0, angle = 0, top = 0, spun = false, all = 0;
    for (let i = Math.ceil(from); i < to; i++) { const { v, slip } = slipOf(tape.at, i, tape.n); all++; top = Math.max(top, v * MPH); if (slip > SPUN) spun = true; if (slip > SLIDES) { slides++; angle += slip; } }
    const join = seam(run, T, from, to);
    out.push({ lap: a.lap + 1, t: (to - from) * TICK, slide: slides / Math.max(1, all), angle: slides ? angle / slides : 0, top, spun, from, to, ok: !!join, why: join ? '' : tape.n - to < 5 * HZ ? 'Drive on for a few seconds past the line to keep this one' : 'Its end does not meet its start', join });
  });
  return out.map((l, i) => Object.assign(l, { nr: i + 1 }));
}
/** The one that is offered first: no spin, then the most of it sideways. */
export const bestOf = laps => laps.filter(l => l.ok).sort((a, b) => a.spun - b.spun || b.slide - a.slide)[0];

/** How far along the road, without the small steps that come from counting along straight pieces between the points of its middle. */
function even(u) {
  const n = u.length;
  for (let round = 0; round < 3; round++) { const was = u; u = new Array(n); for (let i = 0; i < n; i++) { const r = Math.min(4, i, n - 1 - i); let sum = 0; for (let j = i - r; j <= i + r; j++) sum += was[j]; u[i] = sum / (2 * r + 1); } }
  return u;
}
/** The sample, with its fraction, where the car was at u, looked for from i on. */
const placeOf = (u, want, i, end) => { while (i < end && u[i + 1] < want) i++; return i < end ? i + (want - u[i]) / Math.max(1e-6, u[i + 1] - u[i]) : -1; };
const sample = (at, k, f, n) => { const i = Math.min(n - 2, Math.floor(f)); return at[k][i] + (k === 'a' ? wrapPi(at.a[i + 1] - at.a[i]) : at[k][i + 1] - at[k][i]) * (f - i); };

/** Where the lap closes best: the car came past the same places twice, once at its start and once at its end. { i: sample of the first pass where the join ends, j: sample of the second pass where it begins, u0, u1: along the road } or null. */
function seam({ at, u, n, breaks, lost }, T, from, to) {
  const len = T.len, clear = (a, b) => !breaks.some(x => x - lost > a && x - lost <= b);
  let best = null;
  const first = Math.max(0, Math.ceil(from) - AROUND), last = Math.ceil(from) + AROUND;
  for (let i = first; i < Math.min(last, n - JOIN - 2); i += 3) {
    const e = i + JOIN, D = u[e] - u[i];
    if (D < 8 * M || !clear(i, to)) continue;
    const near = Math.round(to) + Math.round(i - from) - 6 * HZ;
    let j0 = Math.max(e + 1, Math.min(n - 2, near));
    while (j0 > e + 1 && u[j0] > u[i] + len) j0--;
    const a = placeOf(u, u[i] + len, j0, n - 1), b = a < 0 ? -1 : placeOf(u, u[e] + len, Math.floor(a), n - 1);
    if (b < 0 || b - a < JOIN / 2 || b - a > JOIN * 2 || a - e < 4 * HZ || !clear(i, b)) continue;
    let straight = true, cost = 0;
    for (let k = i; k < e; k++) if (u[k + 1] <= u[k]) straight = false;
    for (let k = Math.floor(a); k < b; k++) if (u[k + 1] <= u[k]) straight = false;
    if (!straight) continue;
    for (let q = 0; q <= 4; q++) {
      const want = u[i] + D * q / 4, p = placeOf(u, want, i, n - 1), r = placeOf(u, want + len, Math.floor(a), n - 1);
      if (p < 0 || r < 0) { cost = Infinity; break; }
      const side = Math.hypot(sample(at, 'x', p, n) - sample(at, 'x', r, n), sample(at, 'y', p, n) - sample(at, 'y', r, n)) / FITS.side, turn = Math.abs(wrapPi(sample(at, 'a', p, n) - sample(at, 'a', r, n))) / FITS.turn;
      const vp = rateOf(u, p), vr = rateOf(u, r), pace = Math.abs(Math.log(Math.max(1, vp) / Math.max(1, vr))) / FITS.pace;
      if (side > 1 || turn > 1 || pace > 1) { cost = Infinity; break; }
      cost += side * side + turn * turn + pace * pace;
    }
    if (cost < (best?.cost ?? Infinity)) best = { cost, i: e, j: Math.ceil(a), u0: u[i], u1: u[e] };
  }
  return best;
}
const rateOf = (u, f) => { const i = Math.min(u.length - 2, Math.floor(f)); return (u[i + 1] - u[i]) * HZ; };

const OUT = ['x', 'y', 'a', 'd', 'steer', 'gas', 'brake'];
/** The lap as a loop: { n, x, y, a, d, steer, gas, brake, f }, one sample every TICK, and the last one is followed by the first. */
export function closed({ at, n }, T, { join: { i, j, u0, u1 } }) {
  const u = even(at.u), len = T.len, out = Object.fromEntries([...OUT, 'f'].map(k => [k, []]));
  for (let k = i; k <= j; k++) { for (const p of OUT) out[p].push(at[p][k]); out.f.push(at.f[k]); }
  // from the second pass over to the first one, at the speed between theirs
  const q0 = u[j] - len, way = u1 - q0, marks = [{ t: 0, q: q0 }], soft = q => { const w = clamp((q - q0) / way, 0, 1); return w * w * w * (w * (w * 6 - 15) + 10); };
  for (let t = 0, q = q0; q < u1 && t < 20; t += 0.005) { const w = soft(q); q += Math.max(5, lerp(rateOf(u, placeOf(u, q + len, j - 1, n - 1)), rateOf(u, placeOf(u, Math.max(q, u0), Math.max(0, i - JOIN - 1), n - 1)), w)) * 0.005; marks.push({ t: t + 0.005, q }); }
  const [was, end] = marks.slice(-2); Object.assign(end, { t: lerp(was.t, end.t, (u1 - was.q) / Math.max(1e-6, end.q - was.q)), q: u1 });
  const total = end.t, m = Math.max(2, Math.round(total / TICK));
  for (let k = 1, at0 = 0; k < m; k++) {
    const t = total * k / m; while (marks[at0 + 1].t < t) at0++;
    const q = lerp(marks[at0].q, marks[at0 + 1].q, (t - marks[at0].t) / Math.max(1e-6, marks[at0 + 1].t - marks[at0].t)), w = soft(q), r = placeOf(u, q + len, j - 1, n - 1), p = placeOf(u, q, Math.max(0, i - JOIN - 1), n - 1), s = name => sample(at, name, r, n), e = name => sample(at, name, p, n);
    for (const name of OUT) out[name].push(name === 'a' ? s('a') + wrapPi(e('a') - s('a')) * w : lerp(s(name), e(name), w));
    out.f.push(at.f[Math.round(w < 0.5 ? r : p)] || 0);
  }
  return { n: out.x.length, ...out };
}

/** Where the car is at t seconds of the loop: { x, y, vx, vy, a, av, d, steer, gas, brake, hand, clutch }. A smooth curve through the samples. */
export function poseAt(L, t) {
  const { n } = L, k = ((t * HZ) % n + n) % n, i = Math.floor(k) % n, f = k - Math.floor(k), h = (i + n - 1) % n, j = (i + 1) % n, g = (i + 2) % n;
  const curve = (p0, p1, p2, p3) => { const m1 = (p2 - p0) / 2, m2 = (p3 - p1) / 2, c = 3 * (p2 - p1) - 2 * m1 - m2, d = 2 * (p1 - p2) + m1 + m2; return [p1 + f * (m1 + f * (c + f * d)), (m1 + f * (2 * c + 3 * f * d)) * HZ]; };
  const [x, vx] = curve(L.x[h], L.x[i], L.x[j], L.x[g]), [y, vy] = curve(L.y[h], L.y[i], L.y[j], L.y[g]), a0 = L.a[i], a2 = a0 + wrapPi(L.a[j] - a0), [a, av] = curve(a0 + wrapPi(L.a[h] - a0), a0, a2, a2 + wrapPi(L.a[g] - a2)), mix = k2 => lerp(L[k2][i], L[k2][j], f);
  return { x, y, vx, vy, a, av, d: mix('d'), steer: mix('steer'), gas: mix('gas'), brake: mix('brake'), hand: !!(L.f[i] & 1), clutch: !!(L.f[i] & 2) };
}
/** Seconds of the loop where it comes closest to a place, going the way a points: some courses cross themselves. */
export function timeAt(L, x, y, a) {
  let best = Infinity, k = 0;
  const ca = Math.cos(a), sa = Math.sin(a);
  for (let i = 0; i < L.n; i++) { const j = (i + 1) % L.n, d = (L.x[i] - x) ** 2 + (L.y[i] - y) ** 2 + ((L.x[j] - L.x[i]) * ca + (L.y[j] - L.y[i]) * sa < 0 ? 1e7 : 0); if (d < best) { best = d; k = i; } }
  return k * TICK;
}

// As text: two bytes each for the way since the last sample in 2 mm, heading and front wheels, one each for steering, gas, brake and the two flags: 12 bytes a sample, 16 letters in base64.
const FINE = 0.02, BYTES = 12, TURN = 65536 / (2 * Math.PI);
export function pack(L) {
  const out = new DataView(new ArrayBuffer(L.n * BYTES)), whole = a => a.map(v => Math.round(v / FINE)), x = whole(L.x), y = whole(L.y);
  for (let i = 0, p = 0; i < L.n; i++, p += BYTES) {
    const h = i ? i - 1 : 0;
    out.setInt16(p, clamp(x[i] - x[h], -32768, 32767)); out.setInt16(p + 2, clamp(y[i] - y[h], -32768, 32767));
    out.setUint16(p + 4, Math.round(L.a[i] * TURN) & 65535); out.setInt16(p + 6, Math.round(clamp(L.d[i], -3, 3) * 10000));
    out.setInt8(p + 8, Math.round(clamp(L.steer[i], -1, 1) * 127)); out.setUint8(p + 9, Math.round(clamp(L.gas[i], 0, 1) * 255)); out.setUint8(p + 10, Math.round(clamp(L.brake[i], 0, 1) * 255)); out.setUint8(p + 11, L.f[i]);
  }
  const bytes = new Uint8Array(out.buffer);
  let text = '';
  for (let i = 0; i < bytes.length; i += 4096) text += String.fromCharCode(...bytes.subarray(i, i + 4096));
  return { x: x[0], y: y[0], n: L.n, d: btoa(text) };
}
/** The loop again, or null if it is damaged. */
export function unpack(w) {
  try {
    const text = atob(w.d), n = text.length / BYTES;
    if (n !== w.n || n < HZ || !Number.isFinite(w.x + w.y)) return null;
    const view = new DataView(Uint8Array.from(text, c => c.charCodeAt(0)).buffer), L = { n, ...Object.fromEntries([...OUT, 'f'].map(k => [k, new Array(n)])) };
    for (let i = 0, p = 0, x = w.x, y = w.y; i < n; i++, p += BYTES) {
      x += view.getInt16(p); y += view.getInt16(p + 2);
      L.x[i] = x * FINE; L.y[i] = y * FINE; L.a[i] = view.getUint16(p + 4) / TURN; L.d[i] = view.getInt16(p + 6) / 10000;
      L.steer[i] = view.getInt8(p + 8) / 127; L.gas[i] = view.getUint8(p + 9) / 255; L.brake[i] = view.getUint8(p + 10) / 255; L.f[i] = view.getUint8(p + 11);
    }
    return L;
  } catch { return null; }
}

/** What of the save belongs to this car, as it was driven: tune, parts, look, paint. */
export function setOf(save, id) {
  const tag = save.tuneTag?.[id], own = tag?.[0] === 'u' && save.presets?.[id]?.find(p => `u:${p.n}` === tag), all = { tune: id === 'mustang' ? save.tune : save.tuneBy?.[id], tag, preset: own || undefined, parts: save.parts?.[id], free: save.free?.[id], look: save.lookBy?.[id], color: id === 'mustang' ? save.color : save.colorBy?.[id], drive: save.driveBy?.[id], aid: save.aidBy?.[id] };
  return JSON.parse(JSON.stringify(all));
}
/** The player's save as it would be with that car as it was. The save itself stays as it is. */
export function saveWith(save, id, set = {}) {
  const with1 = (k, v) => { const all = { ...save[k] }; if (v === undefined) delete all[id]; else all[id] = v; return all; }, s = Object.create(save), put = (k, v) => Object.defineProperty(s, k, { value: v, writable: true, enumerable: true });
  for (const [k, from] of [['tuneTag', 'tag'], ['parts', 'parts'], ['free', 'free'], ['lookBy', 'look'], ['driveBy', 'drive'], ['aidBy', 'aid']]) put(k, with1(k, set[from]));
  if (set.preset) put('presets', with1('presets', [set.preset]));
  if (id === 'mustang') { put('tune', { ...set.tune }); if (set.color) put('color', set.color); } else { put('tuneBy', with1('tuneBy', { ...set.tune })); put('colorBy', with1('colorBy', set.color)); }
  return s;
}
