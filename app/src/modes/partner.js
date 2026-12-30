// Tandem with a car that drives by itself: ahead of the player or behind. Loaded with the first tandem run (tandem.js opens it). docs/tandem.md.
import { createDriftCar, gripHere } from './drift-car.js';
import { driveLine, lineAt, nearest, speeds } from './drift-plan.js';
import { driveLead, startLead } from './lead.js';
import { v4pTick, V4PU, v4pState } from '../physics/drivetrain.js';
import { hex3 } from '../physics/util.js';
import { colorOf, curCar } from '../physics/cars.js';
import { v27HitFx, v27Pair } from '../physics/collide.js';
import { v26Sub } from '../physics/events.js';
import { v38Smoke } from '../physics/step.js';
import { ONE_G } from '../physics/terrain.js';
import { clamp } from '../physics/util.js';

const M = 10.17, APART = 130; // units between the middles of both cars at the start: about 8 m from bumper to bumper, as Drift Masters lines them up
const LIGHT = 0.4; // of the player's weight in a hit, so the player keeps going

export function spawn(sim, c, T, chases) {
  const car = c.car || curCar(sim), [r, g, bl] = hex3(colorOf(sim, car)), line = driveLine(T);
  const s = nearest(line, c.x, c.y);
  line.start = s;
  const at = s + (chases ? -APART : APART), p = lineAt(line, at), i = Math.floor(line.at[p.i]), road = T.pts[i], nrm = T.nrm[i], off = (road[0] - p.x) * nrm[0] + (road[1] - p.y) * nrm[1];
  const b = Object.assign(createDriftCar(sim, c, car, { x: p.x + nrm[0] * off, y: p.y + nrm[1] * off, a: Math.atan2(p.ty, p.tx), i }), { col: r + g + bl > 1.6 ? hex3('#1d8fe0') : hex3('#f2f2f2'), s: at, off, side: off, sideV: 0, sideA: 0, p });
  b.chases = chases;
  c.bots.push(b);
  c.v39 = { b, tan: 0, best: 0, cur: 0, on: false, line, s: s, mu: 0, plan: null };
  startLead(sim, b);
  return b;
}

/** What the engine gives at each speed, units/s2, in its best gear: measured once per run. */
function engineOf(b) {
  const S = v4pState(), list = [];
  let v = 1, t = 0;
  for (; t < 40 && v < 90; t += 1 / 30) { S.v = v; const a = v4pTick(b.M, S, 1, 1 / 30, { ...b.E, mu: 60, muCap: 0 }); list[Math.floor(v)] = Math.max(a, 0.2); v += Math.max(a, 0.2) / 30; }
  for (let i = 1; i < 90; i++) if (list[i] === undefined) list[i] = list[i - 1] ?? 5;
  return u => (list[clamp(Math.floor(u * V4PU), 1, 89)]) / V4PU;
}

export function step(sim, c, T, dt) {
  const tv = c.v39, { b, line } = tv;
  b.P = sim.P;
  const mu = gripHere(sim, c, T, b);
  if (b.on && Math.abs(mu - tv.mu) > 0.04 * mu) { // the plan holds for the grip there is
    b.pull = b.pull || engineOf(b);
    tv.mu = mu;
    tv.plan = speeds(line, b, { mu, share: 0.95, brake: 0.55, pull: b.pull, top: sim.P.maxSpeed * 0.75 });
  }
  const before = tv.s;
  tv.s = nearest(line, c.x, c.y, Math.abs(before - b.s) > line.len ? null : before);
  tv.gap = b.s - tv.s;
  const p = lineAt(line, tv.s), fast = c.vx * p.tx + c.vy * p.ty;
  driveLead(sim, c, line, b, tv.plan, mu, dt, { gap: tv.gap, fast });
  b.dist = b.s; b.t39 = 0;
  touch(sim, c, b);
  score(sim, c, b, dt);
  smoke(sim, c, b, dt);
}

function touch(sim, c, b) {
  const { P } = b;
  b.P = { ...P, mass: (P.mass || 1900) * LIGHT };
  const hard = v27Pair(sim, c, b);
  b.P = P;
  if (hard) v27HitFx(sim, c, hard, true);
}

function score(sim, c, b, dt) { // tandem: close together while both are sideways
  const tv = c.v39, near = Math.hypot(c.x - b.x, c.y - b.y) < 340, on = near && (b.chases || tv.gap > 0) && (c.slip || 0) > 15 && Math.abs(b.beta) > 0.2 && c.on && b.state === 'go';
  if (on) { tv.tan += dt; tv.cur += dt; tv.best = Math.max(tv.best, tv.cur); } else if (tv.cur > 0) { if (tv.cur > 2) v26Sub(sim, `TANDEM ${tv.cur.toFixed(1)} s`, '#9fd0ff', 1.4); tv.cur = 0; }
  tv.on = on;
}

function smoke(sim, c, b, dt) {
  if (Math.abs(b.beta) < 0.18 || b.v < 70 || c.parts.length >= 560) return;
  const r = sim.env.random, ca = Math.cos(b.a), sa = Math.sin(b.a), rl = -(b.car.len || 52) * 0.32, wide = (b.car.wid || 22) * 0.45, am = v38Smoke(sim, { sp: b.v, slip: Math.abs(b.beta) * 57 }) * 0.8, big = clamp(0.7 + 0.35 * am, 0.75, 1.5), em = am * Math.min(3, dt * 60);
  for (const side of [-1, 1]) {
    let n = Math.floor(em); if (r() < em - n) n++;
    const x = b.x + ca * rl - sa * wide * side, y = b.y + sa * rl + ca * wide * side;
    for (let k = 0; k < n; k++) c.parts.push({ x: x + (r() - 0.5) * 6, y: y + (r() - 0.5) * 6, h: 2 + (c.gh || 0), vx: b.vx * 0.15 + (r() - 0.5) * 50 * big, vy: b.vy * 0.15 + (r() - 0.5) * 50 * big, vh: 8 + r() * 10, l: 0, m: (0.8 + r() * 0.7) * big, r: (6 + r() * 6) * big, c: [0.88, 0.88, 0.9], a: 1 });
  }
}
