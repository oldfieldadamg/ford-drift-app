// Judged drift runs, scored as in Formula Drift 2026: line 40, angle 40, style 20. docs/drift-zones.md has the rules it follows and what is our own choice.
// Where the runs and their zones lie comes from drift-line.js. A run is judged from its start line to the end of its last zone, with one result at the end. What the car fills of each zone is kept for render/zones.js, which paints it.
import { driftLine } from './drift-line.js';
import { PUBLISHED } from './judged-courses.js';
import { toast, v26Sub } from './events.js';
import { clamp } from './util.js';

const M = 10.17; // units in a metre, as in drift-line.js, which cannot give it here: both are part of one ring of files
const DEG = 57.2958, SIDEWAYS = 18; // degrees from which on the car hangs to one side
const FULL = 0.42; // this share of a zone, from the edge of the road, counts in full, the rest less and less
const OVER = [0.25 * M, 1.2 * M]; // the rear tyre may hang this far over the edge, and from the second on it counts nothing
const QUICK = [0.9, 2.2]; // seconds from one side to the other: a perfect one, and one that counts nothing
const PASS = 0.6; // seconds without a slide that a box still takes: the car swings over there

export { driftLine };

/** T's judged layout: runs: [{ a, b, start, zones, swings, angle }]: points from and to, the slides from side to side in it, mean angle in degrees of the drift line. Zones: { a, b, side, kind, depth, k: place in the list of all }. all: also runs that are only worked out; without it those with the pros' own zones, which at Road Atlanta are one run of the lap. */
export function layoutOf(T, all = true) {
  const kept = all ? '_judged' : '_published';
  if (T[kept]) return T[kept];
  const L = driftLine(T), list = [], many = m => Math.round(m * M / L.spc);
  const real = PUBLISHED[T.key], runs = L.runs.filter(r => all || (real && r.b > real.from && r.a < real.to)).map(r => {
    const zones = r.gates.flatMap(z => {
      if (z.kind !== 'o') return [{ ...z, a: z.a - many(1.5), b: z.b + many(1.5) }];
      const long = z.b - z.a, parts = long > many(90) ? 3 : long > many(45) ? 2 : 1, each = Math.min(many(42), Math.round((long - (parts - 1) * many(6)) / parts)); // a long one is judged in pieces, as on the official drawings
      return Array.from({ length: parts }, (_, k) => { const a = parts > 1 ? Math.round(z.a + (long - each) * k / (parts - 1)) : z.a; return { ...z, a, b: a + each }; });
    }).map(z => { const i = L.id(Math.round((z.a + z.b) / 2)), zone = { side: z.side, kind: z.kind, a: z.a, b: z.b, k: list.length, depth: clamp(0.17 * (L.edges.hi[i] - L.edges.lo[i]), 2.6 * M, 4 * M) }; list.push(zone); return zone; });
    let time = 0, angle = 0, swings = 0, was = 0;
    for (let q = r.a; q < r.b; q++) { const i = L.id(q), t = L.ds[i] / L.speed[i]; time += t; angle += Math.abs(L.angle[i]) * t; }
    for (const z of r.gates) { if (was && was !== z.turn) swings++; was = z.turn; }
    return { a: r.a, b: r.b, start: r.start, zones, swings, angle: angle / time * DEG };
  });
  return (T[kept] = { line: L, runs, zones: list });
}

/** What a tyre earns that stands this far inside the edge (minus: outside), 0 to 1. */
export function credit(d, depth) {
  if (d < 0) return clamp(1 - (-d - OVER[0]) / (OVER[1] - OVER[0]), 0, 1);
  return clamp((depth - d) / (depth * (1 - FULL)), 0, 1);
}

const fresh = layout => layout.zones.map(z => new Float32Array(z.b - z.a + 1).fill(-1));
export function startJudging(c, T, all) {
  const layout = layoutOf(T, all);
  c.judged = layout.runs.length ? { layout, fill: fresh(layout), turned: 0 } : null; // fill: for each zone what each of its points earned, -1 where the car has not been. turned counts up with every change
  return layout.runs;
}

/** One zone's share, 0 to 1: a long one by how much of it is filled, a box by its best point. */
export const shareOf = (zone, fill) => (zone.kind === 'o' ? fill.reduce((s, v) => s + Math.max(0, v), 0) / fill.length : Math.max(0, ...fill));

/** deg: slip angle, tq: from trackQuery. */
export function judge(sim, c, T, dt, tq, deg) {
  const J = c.judged;
  if (!J || c.cd > 0) return;
  const { layout } = J, L = layout.line, n = T.pts.length, hw = T.width / 2;
  const rel = r => { let d = tq.mi - r.a; if (!T.open) d = ((d + n / 2) % n + n) % n - n / 2; return d; };
  if (!c.za) {
    if (tq.md > hw + 90) return;
    const run = layout.runs.find(r => { const d = rel(r); return d >= 0 && d * L.spc < 6 * M; });
    if (!run) return;
    for (const z of run.zones) J.fill[z.k].fill(-1);
    J.turned++;
    c.za = { run, k: layout.runs.indexOf(run), at: 0, t: 0, sum: 0, squares: 0, push: 0, late: null, side: 0, left: 0, swings: [], calm: c.drifting ? 0 : 99, last: null };
  }
  const A = c.za, { run } = A, side = slideOf(c);
  let at = tq.mi - run.a;
  if (!T.open) at = A.at + (((at - A.at + n / 2) % n + n) % n - n / 2);
  if (tq.md > hw + 90 || Math.abs(at - A.at) * L.spc > 25 * M || deg > 110) { c.za = null; v26Sub(sim, deg > 110 ? 'SPUN · RUN NOT JUDGED' : 'RUN NOT JUDGED', '#ff8a6a', 1.5); return; }
  A.at = at;
  // angle, gas and swings
  A.t += dt; if (c.gas > 0.25 && !c.hand && !c.braking && c.drifting) A.push += dt;
  const now = c.drifting ? Math.min(deg, 60) : 0;
  A.sum += now * dt; A.squares += now * now * dt;
  if (A.late == null && deg > SIDEWAYS + 2) A.late = A.t;
  A.calm = c.drifting ? 0 : A.calm + dt;
  if (deg > SIDEWAYS && deg < 90) { if (A.side && side !== A.side) A.swings.push(A.t - A.left); A.side = side; A.left = A.t; }
  // the zones: the outer rear tyre at the outside, the front bumper at an inner clip
  for (const z of run.zones) {
    const near = run.a + at;
    if (near < z.a - 40 || near > z.b + 40) continue;
    const f = z.kind === 'i' ? 0.47 : -0.3, b = z.kind === 'i' ? 0.42 : 0.46, { len, wid } = c.car, ca = Math.cos(c.a), sa = Math.sin(c.a);
    let best = -Infinity, q = near;
    for (const s of [-1, 1]) {
      const x = c.x + ca * f * len - sa * b * wid * s, y = c.y + sa * f * len + ca * b * wid * s;
      let j = near, along = Infinity;
      for (let k = near - 6; k <= near + 6; k++) { const i = L.id(k), d = Math.abs((x - T.pts[i][0]) * T.tan[i][0] + (y - T.pts[i][1]) * T.tan[i][1]); if (d < along) { along = d; j = k; } }
      const i = L.id(j), off = ((x - T.pts[i][0]) * T.nrm[i][0] + (y - T.pts[i][1]) * T.nrm[i][1]) * z.side;
      if (off > best) { best = off; q = j; }
    }
    const last = (A.last ||= {})[z.k] ?? q, fill = J.fill[z.k];
    A.last[z.k] = q;
    if (Math.max(q, last) < z.a || Math.min(q, last) > z.b) continue;
    const i = L.id(q), edge = z.side > 0 ? L.edges.hi[i] : -L.edges.lo[i], got = A.calm < (z.kind === 'o' ? 0.25 : PASS) ? credit(edge - best, z.depth) : 0;
    for (let k = Math.max(z.a, Math.min(q, last)); k <= Math.min(z.b, Math.max(q, last)); k++) if (got > fill[k - z.a]) { fill[k - z.a] = got; J.turned++; }
  }
  if (at >= run.b - run.a) finish(sim, c, J, A);
}
const slideOf = c => Math.sign(c.vx * -Math.sin(c.a) + c.vy * Math.cos(c.a)) || 1;

/** The three marks of a run: { line, angle, style, total }, out of 40, 40, 20 and 100. */
export function marksOf(J, { run, t, sum, squares, push, late, swings }) {
  const mean = sum / Math.max(0.01, t), quick = s => clamp((QUICK[1] - s) / (QUICK[1] - QUICK[0]), 0, 1);
  const line = 40 * run.zones.reduce((s, z) => s + shareOf(z, J.fill[z.k]), 0) / run.zones.length, angle = 40 * clamp(mean / (run.angle * 0.95), 0, 1);
  const start = late == null ? 0 : clamp(1.4 - late / 0.9, 0, 1); // sideways at the start line
  const flow = run.swings ? [...swings].sort((a, b) => a - b).slice(0, run.swings).reduce((s, v) => s + quick(v), 0) / run.swings : clamp(1.4 - Math.sqrt(Math.max(0, squares / Math.max(0.01, t) - mean * mean)) / 16, 0, 1) * clamp(mean / 20, 0, 1); // without a swing: how steady the angle is
  const gas = clamp((push / Math.max(0.01, t) - 0.4) / 0.4, 0, 1); // on the gas while it slides, and not on the brakes
  const marks = { line: Math.round(line), angle: Math.round(angle), style: Math.round(5 * start + 10 * flow + 5 * gas) };
  return { ...marks, total: marks.line + marks.angle + marks.style };
}

function finish(sim, c, J, A) {
  const m = marksOf(J, A), points = Math.round(m.total * m.total * 0.6 * Math.max(1, A.run.zones.length / 2) * sim.P.scoreMul), { runs } = J.layout;
  c.score += points; c.zres.push(m.total); c.za = null; c.lastRun = { ...m, k: A.k };
  if (!(c.bestRun?.total >= m.total)) c.bestRun = c.lastRun;
  toast(sim, `RUN${runs.length > 1 ? ` ${A.k + 1}` : ''}  ${m.total}/100`, '#e48cff');
  v26Sub(sim, `line ${m.line}/40 · angle ${m.angle}/40 · style ${m.style}/20 · +${points.toLocaleString()}`, '#f0c8ff', 3);
}
