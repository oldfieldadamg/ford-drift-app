// The lab checks every real Hybrid III has to pass before it may sit in a crash test (49 CFR 572, Subpart E), done with ours. Each returns what the rule measures.
import { FT, G, LBF } from '../src/crash/dummy/units.js';
import { FIT, createFigure, PARTS } from '../src/crash/dummy/figure.js';
import { createSolver } from '../src/crash/dummy/solver.js';
import { squeeze } from '../src/crash/dummy/cabin.js';
import { filtered, hic } from '../src/crash/dummy/injury.js';

const DT = 1 / 20000, deg = 180 / Math.PI;
const line = (points, t) => { for (let i = 1; i < points.length; i++) if (t <= points[i][0]) { const [a, p] = points[i - 1], [b, q] = points[i]; return p + (q - p) * (t - a) / (b - a); } return points.at(-1)[1]; };

/** The head alone falls 14.8 in onto a steel plate, forehead first. Returns { peak: g at its middle, side: g sideways }. */
export function headDrop() {
  const s = createSolver({ dt: DT }), f = createFigure(s, { only: ['head'] }), h = f.of.head, v = Math.sqrt(2 * 9.81 * 14.8 * 0.0254);
  // tipped forward by 62 degrees, as it hangs in its sling: the forehead below its middle
  const q = 62 / deg; s.Q.set([Math.sin(q / 2), 0, 0, Math.cos(q / 2)], h * 4); s.ready(); const low = f.lowest(); s.P[h * 3 + 1] -= low; s.V[h * 3 + 1] = -v;
  const a = [], side = [], floor = f.plate({ at: [0, 0, 0], n: [0, 1, 0] });
  for (let i = 0; i < 0.02 / DT; i++) { s.begin(); floor(); s.end(); a.push(Math.hypot(s.A[h * 3], s.A[h * 3 + 1] + 9.81, s.A[h * 3 + 2]) / G); side.push(Math.abs(s.A[h * 3]) / G); }
  return { peak: Math.max(...filtered(a, DT, 1000)), side: Math.max(...side) };
}

/** Head and neck hang from a pendulum that is stopped short. way: 'flexion' or 'extension'. Returns { angle: most, degrees, at: ms, moment: at the top of the neck, N m, when: ms, home, calm: when angle and moment are back at 0, ms }. */
export function neckSwing(way) {
  const bend = way === 'flexion', v0 = (bend ? 23 : 19.9) * FT, s = createSolver({ dt: DT, gravity: 9.81 }), f = createFigure(s, { only: ['neck1', 'neck2', 'neck3', 'head'], upsideDown: true });
  const pulse = bend ? [[0, 0], [0.003, 21], [0.007, 25.5], [0.010, 25], [0.020, 20.1], [0.030, 15.5], [0.038, 5], [0.043, 0]] : [[0, 0], [0.003, 17], [0.007, 19.5], [0.010, 19.2], [0.020, 16.5], [0.030, 13.5], [0.042, 5], [0.047, 0]];
  // The pendulum's foot runs on a circle, so head and neck come down turning with it and turn on when it stops. dir: toward the face (flexion) or the back of the head
  const sum = []; { let a = 0; for (let t = 0; t < 0.05; t += DT) { a += line(pulse, t) * G * DT; sum.push(a); } } const scale = v0 / sum.at(-1), dir = bend ? 1 : -1, foot = f.base, ARM = 1.75, at = [...s.P.subarray(foot * 3, foot * 3 + 3)], pivot = [at[0], at[1] + ARM, at[2]]; let swung = 0;
  for (const b of f.list) { s.W[b * 3] = -v0 * dir / ARM; s.V[b * 3 + 2] = v0 * dir / ARM * (pivot[1] - s.P[b * 3 + 1]); }
  const angle = [], moment = [], r = dir;
  for (let i = 0; i < 0.2 / DT; i++) {
    const v = Math.max(0, v0 - sum[Math.min(i, sum.length - 1)] * scale) * dir, o = foot * 3; swung += v / ARM * DT; s.P[o + 1] = pivot[1] - ARM * Math.cos(swung); s.P[o + 2] = pivot[2] + ARM * Math.sin(swung); s.V[o + 1] = v * Math.sin(swung); s.V[o + 2] = v * Math.cos(swung); s.W[o] = -v / ARM;
    s.Q.set([0, Math.sin(swung / 2) * 1, Math.cos(swung / 2), 0], foot * 4); s.begin(); s.end(); angle.push(f.nod() * deg * r); moment.push(f.cells().neck.My * r);
  }
  const m = filtered(moment, DT, 600), top = l => { let k = 0; l.forEach((q, i) => { if (q > l[k]) k = i; }); return k; }, a = top(angle), b = top(m);
  const zero = (l, from) => { let i = from; while (i < l.length && l[i] > 0) i++; return i * DT * 1000; };
  return { angle: angle[a], at: a * DT * 1000, moment: m[b], when: b * DT * 1000, home: zero(angle, a), calm: zero(m, b) };
}

/** Head and neck swing sideways on the same pendulum, as 49 CFR 572.113 asks of the Hybrid III neck in NHTSA's side impact dummy SID/HIII: 7 m/s, stopped within 40 ms. Returns { angle: most between head and pendulum, degrees, home: ms from there until it is back at 0, moment: at the top of the neck, N m, calm: ms from its peak until it is 0, lag: ms the angle peaks after the moment }. */
export function neckSide(v0 = 7.01, speed = [[0, 0], [0.01, 2.25], [0.02, 4.6], [0.03, 6.4], [0.04, 7.01], [1, 7.01]]) { // m/s lost: the middle of the rule's corridor
  const ARM = 1.75, s = createSolver({ dt: DT, gravity: 9.81 }), f = createFigure(s, { only: ['neck1', 'neck2', 'neck3', 'head'], upsideDown: true });
  const foot = f.base, o = foot * 3, h = f.of.head * 4, pivot = [s.P[o], s.P[o + 1] + ARM, s.P[o + 2]], tilt = [], moment = []; let swung = 0;
  for (const b of f.list) { s.W[b * 3 + 2] = v0 / ARM; s.V[b * 3] = v0 / ARM * (pivot[1] - s.P[b * 3 + 1]); }
  for (let i = 0; i < 0.25 / DT; i++) {
    const v = Math.max(0, v0 - line(speed, i * DT)); swung += v / ARM * DT; s.P[o] = pivot[0] + ARM * Math.sin(swung); s.P[o + 1] = pivot[1] - ARM * Math.cos(swung); s.V[o] = v * Math.cos(swung); s.V[o + 1] = v * Math.sin(swung); s.W[o + 2] = v / ARM;
    s.Q.set([0, 0, Math.cos(swung / 2), -Math.sin(swung / 2)], foot * 4); s.begin(); s.end(); const [x, y, z, w] = s.Q.subarray(h, h + 4), lean = Math.atan2(2 * (z * w - x * y), 2 * (x * x + z * z) - 1) - swung; tilt.push(Math.atan2(Math.sin(lean), Math.cos(lean)) * deg * -1); moment.push(f.cells().neck.Mx);
  }
  const top = l => { let k = 0; l.forEach((q, i) => { if (Math.abs(q) > Math.abs(l[k])) k = i; }); return k; }, zero = (l, k) => { let e = k; while (e < l.length && l[e] * l[k] > 0) e++; return (e - k) * DT * 1000; }, m = filtered(moment, DT, 600), a = top(tilt), b = top(m);
  return { angle: Math.abs(tilt[a]), at: a * DT * 1000, home: zero(tilt, a), moment: Math.abs(m[b]), calm: zero(m, b), lag: (a - b) * DT * 1000 };
}

/** A probe of 51.5 lb and 6 in across hits the middle of the chest of the sitting dummy at 22 ft/s. Returns { force: N, sink: mm, spring: share of the work that is not given back }. */
export function chestHit() {
  const s = createSolver({ dt: DT, gravity: 0 }), f = createFigure(s, { arms: 'forward' }), probe = s.body({ name: 'probe', mass: 51.5 * LBF / 9.80665, inertia: [0.2, 0.2, 0.2], at: [0, 0, 0] }), v = 22 * FT;
  const hit = f.probe(probe, { r: 0.0762, at: f.sternum() }); s.V[probe * 3 + 2] = -v; const force = [], sink = []; let into = 0, out = 0, last = 0;
  for (let i = 0; i < 0.08 / DT; i++) { s.begin(); const F = hit(); s.end(); force.push(F); const d = f.cells().chest; sink.push(d); if (d > last) into += F * (d - last); else out += F * (last - d); last = d; }
  return { force: Math.max(...filtered(force, DT, 180)), sink: Math.max(...filtered(sink, DT, 180)) * 1000, spring: 1 - out / into };
}

/** A probe of 11 lb and 3 in across hits the knee at 6.9 ft/s, the thigh held fast. Returns { force: N }. */
export function kneeHit() {
  const s = createSolver({ dt: DT, gravity: 0 }), f = createFigure(s, { only: ['thighL'] }), b = f.of.thighL, probe = s.body({ name: 'probe', mass: 11 * LBF / 9.80665, inertia: [0.01, 0.01, 0.01], at: [0, 0, 0] });
  s.hold(b); const hit = f.probe(probe, { r: 0.038, at: f.kneecap('L') }); s.V[probe * 3 + 2] = -6.9 * FT; const force = [];
  for (let i = 0; i < 0.02 / DT; i++) { s.begin(); force.push(hit()); s.end(); }
  return { force: Math.max(...filtered(force, DT, 600)) };
}

/** What it takes to lift the thigh of the sitting dummy toward its chest. Returns N m for an angle in degrees. */
export function hipLift(angle) { const s = createSolver({ dt: DT, gravity: 0 }), f = createFigure(s, {}); return f.hipMoment(angle / deg); }

/** All parts together, lb. */
export const weight = () => Object.values(PARTS).reduce((sum, p) => sum + p.mass, 0) / 0.45359237;

/** The 10 lb headform of NHTSA's head impact tests meets a surface of the cabin. s: one of STUFF, or the window; breaks: N at which it is gone. Returns { hic: over at most 36 ms, free: HIC(d), what it stands for in a whole dummy (FMVSS 201), out: how fast it goes on, m/s }. */
export function headform(s, mph, breaks = Infinity) {
  const m = { deep: 0, F: 0 }, a = [], kg = 4.54, dt = 1 / 20000; let x = 0, v = mph * 0.44704, gone = false;
  for (let i = 0; i < 1200; i++) { const N = gone || x <= 0 ? 0 : squeeze(m, x, FIT.head, s, dt) * Math.max(0.2, Math.min(1.5, 1 + (s.back <= 4 ? 0.35 : 0.06) * v)); if (N > breaks) gone = true; a.push(N / kg / 9.80665); v -= N / kg * dt; x += v * dt; }
  const h = hic(a, dt, 0.036).value; return { hic: h, free: 0.75446 * h + 166.4, out: v };
}
