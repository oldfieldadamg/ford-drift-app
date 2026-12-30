// Tandem with a car that drives by itself: ahead of the player or behind. Loaded with the first tandem run (tandem.js opens it). docs/tandem.md.
import { createDriftCar, gripHere, traction } from './drift-car.js';
import { driveLine, lineAt, nearest, speeds, startOf } from './drift-plan.js';
import { CATCH, air, driveChase, startChase } from './chase.js';
import { driveLead, startLead } from './lead.js';
import { v4pTick, V4PU, v4pState } from '../physics/drivetrain.js';
import { colorOf, curCar, lookOf } from '../physics/cars.js';
import { v27HitFx, v27Pair } from '../physics/collide.js';
import { addMark, v26Sub } from '../physics/events.js';
import { v38Smoke } from '../physics/step.js';
import { ONE_G, terrainAt } from '../physics/terrain.js';
import { mounted, sizesOf } from '../physics/tyre-size.js';
import { clamp, hex3, wrapPi } from '../physics/util.js';

const M = 10.17, APART = 130; // units between the middles of both cars at the start: about 8 m from bumper to bumper, as Drift Masters lines them up
const LOST = 18 * M; // beside the line: the player is off the road
const PIECE = 6; // units: length of a piece of its tire marks
const LIGHT = 0.4; // of the player's weight in a hit, so the player keeps going

export function spawn(sim, c, T, chases) {
  const car = c.car || curCar(sim), [r, g, bl] = hex3(colorOf(sim, car)), line = driveLine(T);
  // Both wait before the first corner of the course, one behind the other, with room to get up to speed.
  const s = startOf(T, line), mine = lineAt(line, s), at = s + (chases ? -APART : APART), p = lineAt(line, at), index = q => Math.floor(line.at[q.i]);
  Object.assign(c, { x: mine.x, y: mine.y, a: Math.atan2(mine.ty, mine.tx), gi: index(mine), prog: index(mine) });
  sim.cam.yaw = c.a;
  const b = Object.assign(createDriftCar(sim, c, car, { x: p.x, y: p.y, a: Math.atan2(p.ty, p.tx), i: index(p) }), { col: r + g + bl > 1.6 ? hex3('#1d8fe0') : hex3('#f2f2f2'), s: at, off: 0, side: 0, sideV: 0, sideA: 0, p });
  b.chases = chases;
  c.bots.push(b);
  c.v39 = { b, tan: 0, best: 0, cur: 0, on: false, line, s: s, mu: 0, plan: null };
  c.v39.me = { s, off: 0, offV: 0, v: 0, a: 0, jolt: 0, beta: 0, betaV: 0, moved: false, sides: new Float32Array(line.n).fill(NaN), paces: new Float32Array(line.n) };
  startLead(sim, b);
  startChase(sim, b);
  return b;
}

/** The player pressed RECOVER: both line up again where they are, as at the start. Without that they would stand in the other car's way. */
function again(sim, c, tv) {
  const { b, line, me } = tv, s = nearest(line, c.x, c.y), at = s + (b.chases ? -APART : APART), p = lineAt(line, at);
  Object.assign(b, { x: p.x, y: p.y, a: Math.atan2(p.ty, p.tx), vx: 0, vy: 0, av: 0, v: 0, beta: 0, along: 0, across: 0, bite: 0, w: 0, steer: 0, brk: false, s: at, p, i: Math.floor(line.at[p.i]), off: 0, side: 0, sideV: 0, sideA: 0, last: null, state: 'go', passed: false, holds: true, keeps: undefined, beside: undefined, lets: 0 });
  Object.assign(me, { s, v: 0, a: 0, jolt: 0, beta: 0, betaV: 0, moved: false });
  startLead(sim, b);
  b.late = 0.05; // nobody counts down here: it goes as the player goes
  startChase(sim, b);
}

/** What the engine gives at each speed, units/s2, in its best gear: measured once per run. */
function engineOf(b) {
  const S = v4pState(), list = [];
  let v = 1, t = 0;
  for (; t < 40 && v < 90; t += 1 / 30) { S.v = v; const a = v4pTick(b.M, S, 1, 1 / 30, { ...b.E, mu: 60, muCap: 0 }); list[Math.floor(v)] = Math.max(a, 0.2); v += Math.max(a, 0.2) / 30; }
  for (let i = 1; i < 90; i++) if (list[i] === undefined) list[i] = list[i - 1] ?? 5;
  // While it changes gear nothing pulls. That is over at once and belongs to no speed: a plan that finds next to no push at 50 mph never gets past it.
  const pulls = list.map((a, i) => i < 1 || i > 88 ? a : Math.max(a, Math.min(Math.max(list[i - 1] ?? a, list[i - 2] ?? 0), Math.max(list[i + 1] ?? 0, list[i + 2] ?? 0))));
  return u => (pulls[clamp(Math.floor(u * V4PU), 1, 89)]) / V4PU;
}

export function step(sim, c, T, dt) {
  const tv = c.v39, { b, line } = tv;
  b.P = sim.P;
  if (c.resetT !== tv.resetT) { tv.resetT = c.resetT; again(sim, c, tv); }
  const mu = gripHere(sim, c, T, b);
  if (b.on && Math.abs(mu - tv.mu) > 0.04 * mu) { // the plan holds for the grip there is
    b.pull = b.pull || engineOf(b);
    tv.mu = mu;
    const most = traction(b, mu), pull = v => Math.min(b.pull(v), most), top = sim.P.maxSpeed * 0.75;
    tv.plan = speeds(line, b, { mu, share: 0.95, brake: 0.55, pull, top });
    tv.quick = speeds(line, b, { mu, share: 0.98, brake: 0.85, pull, top, slides: CATCH }); // with less angle, to catch up
  }
  watch(c, line, tv.me, b, dt);
  tv.gap = b.s - tv.me.s;
  // A lead car that the player has passed goes on behind them, until they let it by again.
  const passed = !b.chases && c.cd <= 0 && b.state === 'go' && tv.gap < (b.passed ? 3 : -3) * M;
  if (passed && !b.passed) Object.assign(b, { copy: b.beta, copyV: 0, keeps: undefined, wait: 0 });
  b.passed = passed;
  if (b.chases || passed) driveChase(sim, c, line, b, tv, mu, dt, tv.me);
  else driveLead(sim, c, line, b, tv.plan, mu, dt, tv.me);
  b.dist = b.s;
  tv.air = Math.abs(tv.gap) < 40 * M ? air(b, c.x - b.x, c.y - b.y, b.a, c.a) : Math.abs(tv.gap); // between the two cars, units
  touch(sim, c, b);
  score(sim, c, b, dt);
  smoke(sim, c, b, dt);
  lines(sim, c, T, b);
}

/** What the driver of the other car sees of the player. */
function watch(c, line, me, b, dt) {
  me.lost = (me.lost || 0) - dt;
  if (Math.abs(me.off) > LOST && me.lost <= 0) { // far off the road the nearest place may be somewhere else
    me.lost = 0.2;
    const u = nearest(line, c.x, c.y), lap = Math.round((me.s - u) / line.len);
    me.s = u + lap * line.len;
  } else me.s = nearest(line, c.x, c.y, me.s);
  const p = lineAt(line, me.s), v = Math.hypot(c.vx, c.vy), along = c.vx * p.tx + c.vy * p.ty, soft = Math.min(1, dt / 0.1);
  me.off = (c.y - p.y) * p.tx - (c.x - p.x) * p.ty;
  me.offV = c.vy * p.tx - c.vx * p.ty;
  const a = clamp((along - me.v) / dt, -1.6 * ONE_G, 1.6 * ONE_G), was = me.a;
  me.a += (a - me.a) * soft;
  me.jolt += ((me.a - was) / dt * 0.25 - me.jolt) * Math.min(1, dt / 0.25);
  me.v = along;
  const beta = v > 25 ? wrapPi(c.a - Math.atan2(c.vy, c.vx)) : 0, turns = clamp(wrapPi(beta - me.beta) / dt, -6, 6);
  me.beta = beta;
  me.betaV += (turns - me.betaV) * soft;
  if (c.cd <= 0 && v > 3) me.moved = true;
  if (v > 5) for (let i = p.i, k = 0; k < 4 && (!k || i !== me.i); k++, i = (i + line.n - 1) % line.n) { me.sides[i] = me.off; me.paces[i] = c.on && Math.abs(beta) < 1 && Math.abs(me.jolt) < ONE_G ? along : 0; } // where and how fast they went
  me.i = p.i;
}

function touch(sim, c, b) {
  const { P } = b;
  b.P = { ...P, mass: (P.mass || 1900) * LIGHT };
  const hard = c.v39.hit = v27Pair(sim, c, b); // how hard the two met in this step, units/s
  b.P = P;
  if (hard) v27HitFx(sim, c, hard, true);
}

function score(sim, c, b, dt) { // tandem: close together while both are sideways
  const tv = c.v39, near = Math.hypot(c.x - b.x, c.y - b.y) < 340, on = near && (b.chases || tv.gap > 0) && (c.slip || 0) > 15 && Math.abs(b.beta) > 0.2 && c.on && b.state === 'go';
  if (on) { tv.tan += dt; tv.cur += dt; tv.best = Math.max(tv.best, tv.cur); } else if (tv.cur > 0) { if (tv.cur > 2) v26Sub(sim, `TANDEM ${tv.cur.toFixed(1)} s`, '#9fd0ff', 1.4); tv.cur = 0; }
  tv.on = on;
}

/** Its rear tires as [{ x, z, half }], units: x forward, z to the right, half the section width on their rims. It has the player's car, so they stand where the player's do as they are drawn (c.feet, from stage.js); without a picture about there. */
function treads(sim, c, b) {
  const drawn = c.feet?.filter(f => f.of > 1);
  if (drawn?.length) return drawn;
  if (b.treads) return b.treads;
  const { car } = b, { now, unit } = sizesOf(car.id, car.pkg?.mesh?.wheels || [], lookOf(sim, car)), half = mounted(now.back) / 2 * unit.back;
  return b.treads = [-1, 1].map(side => ({ x: -(car.len || 52) * 0.3, z: side * ((car.wid || 22) / 2 - 2), half }));
}

/** The lines of its sliding rear tires. */
function lines(sim, c, T, b) {
  const { x, y, a, last } = b, slides = b.on && Math.abs(b.beta) > 0.15 && b.v > 60;
  if (!slides) { b.last = null; return; }
  if (last && Math.hypot(x - last.x, y - last.y) < PIECE) return;
  const ca = Math.cos(a), sa = Math.sin(a), dark = clamp(0.22 + Math.abs(b.beta) * 0.23, 0.2, 0.5), feet = treads(sim, c, b);
  const here = { x, y, at: feet.map(f => { const p = [x + ca * f.x - sa * f.z, y + sa * f.x + ca * f.z]; return [...p, T.elev ? terrainAt(T, p[0], p[1], b.i).e : 0]; }) };
  if (last?.at.length === feet.length) here.at.forEach((p, k) => { const q = last.at[k]; addMark(sim, q[0], q[1], p[0], p[1], dark, q[2], p[2], feet[k].half); });
  b.last = here;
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
