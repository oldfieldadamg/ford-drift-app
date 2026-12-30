// Who sits in the other car of a tandem run. They have a wheel and pedals and nothing else: thirty times a second they think a few ways of steering and pushing the pedals through for the next moment (imagine.js), and do the one that keeps the car best where they want it.
import { fills, lineAt, nearest } from './drift-plan.js';
import { HEAD, carNow, feels, imagine } from './imagine.js';
import { still } from './second-car.js';
import { V4PU } from '../physics/drivetrain.js';
import { clamp, wrapPi } from '../physics/util.js';
import { v26Grip } from '../physics/weather.js';

export const DRIVER = {
  every: 1 / 30,             // s between two decisions
  at: [0.16, 0.32, 0.52, 0.76], // s ahead: where they check how it would turn out
  turns: 0.2,                // s: the first move lasts this long, the second to the end
  off: 0.3, pace: 1.4, angle: 0.1, air: 0.25, wall: 0.1, // what counts as one mistake: m beside the line, m/s, radians, m too close to the other car, m nearer to a wall than `clear`
  clear: 0.25,
  swing: 0.7,                // radians/s at the end
  lost: 12,                  // above this sum of mistakes they think of other moves as well
  hands: 0.5, feet: 0.5,     // a change of steering or pedals that counts half a mistake
  quick: 9,                  // 1/s: hands and feet are not infinitely quick
};
const MARKS = DRIVER.at.map(t => Math.round(t / HEAD)), MANY = MARKS.length, ROWS = MANY * 5 + 5, SPOTS = [-0.33, 0, 0.33]; // the three circles that a car is made of for collide.js, along its length
// Moves every drifter knows, for a slide to the left: { first, then: steering; foot1, foot2: gas, below 0 brake }, s at the handbrake.
const MOVES = [[[1, 0.3, 0, 1], 0.28], [[1, 0, 0, 0.6], 0.16], [[1, 0, 1, 1], 0], [[1, 0.4, 0.4, 0.8], 0], [[0.4, 0, -0.5, 0.5], 0], [[-1, -0.4, 0.3, 0.5], 0], [[0, 0, 0, 0.3], 0]];

const FEET = [-1, -0.5, -0.2, 0.4, 1]; // and only another foot, with the steering as it is

/** Where a car is on the line: sets b.s, b.p, b.off, b.offV, b.v and b.beta. */
export function place(b, line) {
  b.s = nearest(line, b.x, b.y, b.s ?? null);
  const p = b.p = lineAt(line, b.s);
  b.i = Math.floor(line.at[p.i]);
  b.off = (b.y - p.y) * p.tx - (b.x - p.x) * p.ty;
  b.offV = b.vy * p.tx - b.vx * p.ty;
  b.v = Math.hypot(b.vx, b.vy);
  b.beta = b.v > 25 ? wrapPi(b.a - Math.atan2(b.vy, b.vx)) : 0;
}
/**
 * What the driver wants at each moment of DRIVER.at. how: { speed(s, t), side(s, t), angle(s, t): units/s, units beside the line, radians, at length s of the line t seconds from now; hurry: 1/s, how firmly they go to that side; other(t): { x, y, a } of a car to stay clear of, by `room` units; grip: units/s2, all its tires can do; exact: how many times as much a mistake in speed counts }.
 */
export function aims(b, line, { speed, side, angle, hurry = 2.6, other, room = 0, grip = 95, exact = 1, slow = 1 }) {
  let t = 0, s = b.s, off = b.off, offV = b.offV, v = b.v;
  const dt = 0.02, slower = Math.max(0.45, 0.92 * Math.sqrt(Math.max(0, 1 - (v * v * b.p.k / grip) ** 2))) * grip; // the corner takes its share of the grip
  return DRIVER.at.map(h => {
    for (; t < h - 1e-9; t += dt) {
      offV += clamp(hurry * hurry * (side(s, t) - off) - 2 * hurry * offV, -ASIDE, ASIDE) * dt; off += offV * dt;
      v = Math.max(0, v + clamp((speed(s + v / 4, t + 1 / 4) - v) * 4, -slower, QUICKER) * dt); s += Math.max(v, 20) * dt;
    }
    const q = lineAt(line, s), most = 0.1 + TURN * h, beta = angle(s, h), far = beta - b.beta;
    return { x: q.x, y: q.y, tx: q.tx, ty: q.ty, k: q.k, off, v, beta: b.beta + clamp(far, -most, most), turn: b.v * q.k + (angle(s + 10, h + 10 / Math.max(v, 30)) - beta) / 10 * v, other: other && other(h), room, exact, slow, wallLo: line.wallLo ? line.wallLo[q.i] : -Infinity, wallHi: line.wallHi ? line.wallHi[q.i] : Infinity };
  });
}
const ASIDE = 80, QUICKER = 100, TURN = 2.6; // units/s2 and radians/s: no driver plans with more

/** One step of the driver: sets b.pedals. goals: from aims(). */
export function drive(b, goals, dt) {
  const d = b.driver ||= { plan: [0, 0, 0, 0], left: 0, trust: 1, now: [0, 0], hand: 0, stuck: 0, back: 0, turn: DRIVER.turns }, way = wrapPi(Math.atan2(b.p.ty, b.p.tx) - b.a), end = goals[MANY - 1], most = DRIVER.quick * dt;
  let foot;
  if (b.v < 6 && end.v < 6) return rest(b, d); // nothing to do but stand
  d.stuck = b.v < 12 && end.v > 40 ? d.stuck + dt : 0;
  if (d.stuck > 1.6) { d.back = 1.1; d.stuck = 0; }
  if (Math.abs(b.beta) > 1.9 && b.v > 45) d.lost = true; // a spin: both feet in until it stands
  if (d.lost && (b.v < 30 || Math.abs(b.beta) < 0.8)) d.lost = false;
  if (d.back > 0) { d.back -= dt; d.plan = [-Math.sign(way) || 0, 0, -0.7, 0]; } // out of a corner backwards
  else if (d.lost) d.plan = [0, 0, -1, -1];
  else if (Math.abs(way) > 1.5 && b.v < 90) d.plan = [Math.sign(way), Math.sign(way), 1, 0.5]; // the wrong way round: round on the gas
  else {
    if ((d.turn -= dt) <= 0) { d.turn += DRIVER.turns; d.plan = [d.plan[1], d.plan[1], d.plan[3], d.plan[3]]; } // what they meant to do next they do now, or they would put it off for ever
    if ((d.left -= dt) <= 0) { d.left = Math.max(0, d.left + DRIVER.every); think(b, d, goals); }
  }
  d.now[0] += clamp(d.plan[0] - d.now[0], -most, most);
  d.now[1] += clamp(d.plan[2] - d.now[1], -most, most);
  foot = d.now[1];
  if (foot < 0 && b.v < 14 && !(d.back > 0)) foot = 0; // the brake is reverse gear on a car that stands
  const rolls = Math.abs(b.beta) > 1.7 && b.v > 14 && !(d.back > 0), hand = d.hand > 0 && !rolls; // rolling backwards after a spin: there the brake pedal is reverse gear and the lever holds nothing, but the gas stops the car, as it does for the player
  b.pedals = { steer: d.now[0], throttle: rolls ? 1 : hand ? 0 : Math.max(0, foot), brake: rolls ? 0 : brakes(foot), hand, clutch: false, boost: false };
  d.hand = Math.max(0, d.hand - dt);
}
const REST = 0.1, brakes = f => Math.max(0, -f - REST) / (1 - REST); // a foot that comes off the gas rests before it brakes
// How far to change one of the four to see what it does: never into the foot's rest, where nothing answers.
const probe = (u, foot) => !foot ? (u > 0 ? -0.08 : 0.08) : u > 0.9 ? -0.08 : u >= 0 ? 0.08 : u > -REST ? 0.08 - u : u > -0.9 ? -0.08 : 0.08;
function rest(b, d) { Object.assign(d, { plan: [0, 0, 0, 0], now: [0, 0], hand: 0, stuck: 0, back: 0, lost: false }); b.pedals = still(); }

function think(b, d, goals) {
  const { twin: sim } = b, car = carNow(sim, b, sim.P.grip * v26Grip(sim, b, b.on, false)), now = feels(b), end = goals[MANY - 1], most = DRIVER.quick * HEAD;
  const tries = (u, r, hand = d.hand) => {
    let [s, f] = d.now, sum = 0;
    imagine(car, now, (t, o) => {
      const first = t <= d.turn + 1e-6;
      s += clamp(u[first ? 0 : 1] - s, -most, most); f += clamp(u[first ? 2 : 3] - f, -most, most);
      o.hand = t <= hand; o.steer = s; o.gas = o.hand ? 0 : Math.max(0, f); o.brake = brakes(f);
    }, MARKS, (q, o) => {
      const g = goals[q], dx = o.x - g.x * V4PU, dy = o.y - g.y * V4PU, along = dx * g.tx + dy * g.ty, off = dy * g.tx - dx * g.ty - g.k / V4PU * along * along / 2, v = Math.hypot(o.u, o.v), beta = v > 1.5 ? -Math.atan2(o.v, o.u) : 0;
      r[q * 3] = (off - g.off * V4PU) / DRIVER.off;
      r[q * 3 + 1] = (v - g.v * V4PU) / DRIVER.pace * g.exact * (q === MANY - 1 && v < g.v * V4PU ? g.slow : 1);
      r[q * 3 + 2] = wrapPi(beta - g.beta) / DRIVER.angle;
      r[MANY * 3 + 5 + q] = g.other ? Math.max(0, g.room * V4PU - apart(b.car, o.x, o.y, o.a, g.other)) / DRIVER.air : 0;
      const full = fills(b.car, beta) + DRIVER.clear / V4PU;
      r[MANY * 4 + 5 + q] = Math.max(0, off / V4PU + full - g.wallHi, g.wallLo + full - off / V4PU) * V4PU / DRIVER.wall;
      if (q === MANY - 1) r[MANY * 3 + 4] = (o.r - end.turn) / DRIVER.swing;
    });
    const k = MANY * 3;
    r[k] = (u[0] - d.now[0]) / DRIVER.hands * 0.5; r[k + 1] = (u[2] - d.now[1]) / DRIVER.feet * 0.5;
    r[k + 2] = (u[1] - u[0]) / DRIVER.hands * 0.5; r[k + 3] = (u[3] - u[2]) / DRIVER.feet * 0.5;
    for (let i = 0; i < ROWS; i++) sum += r[i] * r[i];
    return sum;
  };
  const off = b.v < 14 && end.v > 25; // off you go: on a car that stands, more or less brake makes no difference, so it would never find the gas
  if (off) d.plan = d.plan.map((x, i) => i > 1 ? Math.max(x, 0.3) : x);
  let u = [...d.plan], r = new Float64Array(ROWS), cost = tries(u, r);
  if (cost > DRIVER.lost && !d.hand) { // far from what they want
    const way = Math.sign(end.beta) || 1, q = new Float64Array(ROWS);
    let best = cost * 0.8, pick = null, pull = 0;
    for (const [[s1, s2, f1, f2], hand] of MOVES) { const c = tries([s1 * way, s2 * way, f1, f2], q, hand); if (c < best) { best = c; pick = [s1 * way, s2 * way, f1, f2]; pull = hand; } }
    for (const f of FEET) { const w = [u[0], u[1], f, f], c = tries(w, q); if (c < best * 0.6) { best = c; pick = w; pull = 0; } }
    if (pick) { u = pick; d.hand = pull; d.turn = DRIVER.turns; cost = tries(u, r); d.pulls = (d.pulls || 0) + (pull > 0); }
  }
  d.trust = Math.min(d.trust, 8);
  // From there to the best way of steering nearby: Gauss-Newton, with a step that shrinks where the car does not answer in proportion.
  for (let round = 0; round < 2; round++) {
    const J = [];
    for (let i = 0; i < 4; i++) {
      const w = [...u], e = probe(u[i], i > 1), q = new Float64Array(ROWS);
      w[i] += e; tries(w, q);
      J.push(q.map((x, k) => (x - r[k]) / e));
    }
    const dot = (p, q) => { let s = 0; for (let k = 0; k < ROWS; k++) s += p[k] * q[k]; return s; };
    let better = false;
    for (let go = 0; go < 2 && !better; go++) {
      const A = J.map((p, i) => J.map((q, j) => dot(p, q) + (i === j ? d.trust * (1 + dot(p, p) * 0.3) : 0))), step = solve(A, J.map(p => -dot(p, r)));
      const w = u.map((x, i) => clamp(x + clamp(step[i], -0.6, 0.6), -1, 1)), q = new Float64Array(ROWS), c = tries(w, q);
      if (c < cost) { better = true; u = w; r = q; cost = c; d.trust = Math.max(0.05, d.trust * 0.4); } else d.trust = Math.min(1000, d.trust * 6);
    }
    if (!better) break;
  }
  d.plan = off && !d.hand ? u.map((x, i) => i > 1 ? Math.max(x, 0.3) : x) : u; d.cost = cost;
}
/** Air between this car at x, y (m) and another one, m. */
function apart({ len = 52, wid = 22 }, x, y, a, o) {
  const dx = o.x * V4PU - x, dy = o.y * V4PU - y, l = len * V4PU;
  if (dx * dx + dy * dy > 200) return 14;
  const cx = Math.cos(a) * l, cy = Math.sin(a) * l, ox = Math.cos(o.a) * l, oy = Math.sin(o.a) * l;
  let least = Infinity;
  for (const i of SPOTS) for (const j of SPOTS) least = Math.min(least, (dx + j * ox - i * cx) ** 2 + (dy + j * oy - i * cy) ** 2);
  return Math.sqrt(least) - wid * V4PU;
}
function solve(A, y) {
  const n = y.length;
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const f = A[j][i] / A[i][i]; for (let k = i; k < n; k++) A[j][k] -= f * A[i][k]; y[j] -= f * y[i]; }
  for (let i = n - 1; i >= 0; i--) { for (let k = i + 1; k < n; k++) y[i] -= A[i][k] * y[k]; y[i] /= A[i][i]; }
  return y;
}
