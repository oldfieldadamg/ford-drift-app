// The other car of a tandem run. It has the player's car, tires, gears and brakes, and is held to what they can do: no rail, only forces. Who drives it: lead.js and chase.js.
// The formulas and where they come from: docs/tandem.md.
import { V4PU, v4pEnv, v4pModelOf, v4pState, v4pTick } from '../physics/drivetrain.js';
import { driftLine } from '../physics/drift-line.js';
import { SQUAT, squatLean, squatStep } from '../physics/squat.js';
import { ONE_G } from '../physics/terrain.js';
import { trackQuery } from '../physics/track.js';
import { FRONT, pushShare, slideGrip, v46Geo } from '../physics/tyres-sim.js';
import { v45Lock } from '../physics/tyres.js';
import { clamp, lerp, wrapPi } from '../physics/util.js';
import { v26Grip } from '../physics/weather.js';

const FEEL = {
  tyre: 0.09,   // s: a tire's force needs a moment to build up, and the body to lean on it
  foot: 0.22,   // s from no gas to full gas, or from the gas to the brake
  bite: 0.4,    // s: how gradually the clutch takes up a start from a standstill
  yaw: 6,       // 1/s: how firmly the driver steers the nose to the angle they want
  slides: 0.1,  // radians: from here on the car slides
  tight: 55,    // units: the smallest circle it drives when slow, 5.4 m
};

/** car: one of sim.CARS. It stands at { x, y, a }. */
export function createDriftCar(sim, c, car, { x, y, a, i = 0 }) {
  const geo = v46Geo(sim, { car });
  return {
    name: 'Tandem', car, tandem: true, x, y, a, vx: 0, vy: 0, av: 0, v: 0, beta: 0, i, gi: i, on: true, P: sim.P, state: 'go', brk: false, hand: false,
    along: 0, across: 0, bite: 0, foot: 0, // what the tires do now, units/s2; 0 to 1; how long the brake light has been wanted
    geo, wheelbase: geo.L / V4PU, rear: geo.a / geo.L, steer: 0, each: true, turn0: 0, turn1: 0, turn2: 0, turn3: 0, w: 0, // w: speed of the rear tread, units/s
    M: v4pModelOf(sim, car), E: v4pEnv(sim, car, c), S: v4pState(), pitch: 0, roll: 0, rollV: 0, spin: 0, dist: 0, lap: 0, straight: 0, // straight: how hard it could speed up now, units/s2
  };
}

/** The grip under a car here, as a share of its weight: what the player's own tires have in a slide. */
export function gripHere(sim, c, T, b) {
  const q = trackQuery(sim, T, b.x, b.y);
  b.i = b.gi = q.mi;
  const { lo, hi } = driftLine(T).edges, [x, y] = T.pts[q.mi], [nx, ny] = T.nrm[q.mi], off = (b.x - x) * nx + (b.y - y) * ny;
  b.on = off > lo[q.mi] - 14 && off < hi[q.mi] + 14;
  b.pushes = pushShare(sim, c);
  return slideGrip(sim, c, sim.P.grip * v26Grip(sim, c, b.on, false), b.v) * (b.on ? 1 : 0.6);
}

/**
 * What a sliding rear-drive car can do in a corner. The rear tires slide, so their force is always the full grip of their axle, and wheelspin only turns it: from sideways (free rolling) to straight ahead along the car.
 * The front tires have to balance it, or the car would spin. With the angle p between the rear force and the way across the road that leaves
 *   across = mu g (f cos(p + angle) + r cos p),   along = mu g r sin p
 * f, r: share of the weight in front and behind, f times what the front tires of the player's car hold more than the rear ones (FRONT). The angle opens the nose into the corner, so it costs cornering and gives push.
 * across: how hard it turns, units/s2, plus to the left of its way (along T.nrm). beta: how far the nose points that way. Returns { most: across at the very most, up, down: the range of along, spin: p + angle }.
 */
export function reach({ rear: r, pushes = 1 }, mu, beta, across) {
  const g = mu * ONE_G, f = (1 - r) * FRONT, open = beta * across >= 0 ? Math.min(Math.abs(beta), 1.2) : 0, s = f * Math.sin(open), k = f * Math.cos(open) + r;
  const all = Math.hypot(s, k), tilt = Math.atan2(s, k), used = Math.min(1, Math.abs(across) / (g * all)), p = Math.min(Math.acos(used) - tilt, Math.PI / 2 - open);
  const grip = lerp(pushes, 1, clamp(Math.abs(beta) / 0.52, 0, 1)); // straight on, tires that spin push less than they hold sideways
  return { most: g * all, up: g * r * Math.sin(p) * (p > 0 ? grip : 1) - 0.06 * Math.abs(across), down: -0.95 * g * Math.sqrt(Math.max(0.02, 1 - used * used)), spin: p + open };
}

/** What the driven tires push at most when it drives straight, units/s2: more weight leans on the rear ones the harder it does. */
export function traction({ M, geo, rear, pushes = 1 }, mu) {
  const slip = mu * pushes, rises = slip * geo.h / geo.L;
  return (M.drive === 'awd' ? slip : slip * rear / Math.max(0.4, 1 - rises)) * ONE_G;
}
/** The most it can push when it drives straight: traction or the engine, whichever is less. Changes gear as it goes. */
function push(b, mu, dt) {
  const { M, E, S } = b;
  S.v = b.v * V4PU;
  const sliding = Math.abs(b.beta) > FEEL.slides, engine = v4pTick(M, S, 1, dt, { ...E, mu: 60, muCap: 0, noDown: sliding, noUp: sliding && S.v < 0.95 * M.vr[S.g] });
  return Math.min(traction(b, mu), engine / V4PU);
}

/** One step. want: { along, across, beta }: units/s2 along and across its way, and the angle of the nose to that way; hand: the handbrake turns it in. mu: from gripHere(). */
export function moveDriftCar(sim, b, mu, want, dt) {
  const v = Math.hypot(b.vx, b.vy), slow = v < 6, way = slow ? b.a : Math.atan2(b.vy, b.vx), beta = slow ? 0 : wrapPi(b.a - way), g = mu * ONE_G;
  b.v = v;
  b.beta = beta;
  b.bite = v < 2 && want.along <= 0 ? 0 : Math.min(1, b.bite + (1 - b.bite) * dt / FEEL.bite + dt * 0.2);
  // Its driver asks, the tires answer: never more than their grip, and never at once.
  const wide = reach(b, mu, beta, want.across), tight = Math.min(wide.most * 0.99, v * v / FEEL.tight);
  const across = b.across + (clamp(want.across, -tight, tight) - b.across) * Math.min(1, dt / FEEL.tyre), can = reach(b, mu, beta, across), sliding = Math.abs(beta) > FEEL.slides;
  b.straight = push(b, mu, dt);
  const straight = b.straight * b.bite, free = clamp((Math.abs(beta) - 0.06) / 0.14, 0, 1), up = lerp(straight * Math.sqrt(Math.max(0, 1 - (across / can.most) ** 2)), Math.max(can.up, -0.5 * g), free), asked = clamp(want.along, can.down, up);
  const quick = g / FEEL.foot * dt;
  b.along += clamp((asked - b.along) * Math.min(1, dt / FEEL.tyre), -quick, quick);
  b.across = across;
  const faster = Math.max(0, v + b.along * dt), to = way + (v > 4 ? across / v : 0) * dt;
  b.vx = faster * Math.cos(to);
  b.vy = faster * Math.sin(to);
  // The nose: the front tires can turn it no harder than their grip on the arm of the wheelbase.
  const most = g / b.wheelbase, turn = v > 4 ? across / v : 0, off = wrapPi(way + want.beta - b.a);
  b.av += clamp(FEEL.yaw * FEEL.yaw * off + 2 * FEEL.yaw * (turn + (want.betaV || 0) - b.av), -most, most) * dt;
  if (slow) b.av = turn;
  b.a = slow ? b.a + across / Math.max(v, 1) * dt * (v > 1 ? 1 : 0) : b.a + b.av * dt;
  b.x += b.vx * dt;
  b.y += b.vy * dt;
  look(sim, b, mu, can, want, dt);
}

/** What one sees of it: wheels, front wheels, lean, brake lights. */
function look(sim, b, mu, can, want, dt) {
  const { geo } = b, ca = Math.cos(b.a), sa = Math.sin(b.a), ahead = b.vx * ca + b.vy * sa, aside = -b.vx * sa + b.vy * ca, front = geo.a / V4PU, back = geo.b / V4PU, g = mu * ONE_G, wheel = 3.74;
  // Front wheels point where the front axle goes, and a little into the corner to hold it there: that is the counter-steer.
  const lock = v45Lock(sim), angle = ahead > 8 ? Math.atan2(aside + b.av * front, ahead) + 0.12 * clamp(b.across / g, -1, 1) : 0;
  b.steer += (clamp(angle / lock, -1, 1) - b.steer) * Math.min(1, 14 * dt);
  // The rear tread turns as fast as the way its force points asks for: tan(p + angle) times how fast the axle slides sideways.
  const slides = Math.abs(aside - b.av * back), spins = Math.abs(b.beta) > FEEL.slides ? slides * Math.tan(clamp(can.spin, 0, 1.2)) * clamp(1 + b.along / g, 0, 1) : b.along > 0.6 * b.straight && b.v < 160 ? 14 * b.bite : 0;
  b.w += ((b.hand ? 0 : Math.max(0, ahead + spins)) - b.w) * Math.min(1, (b.hand ? 30 : 10) * dt);
  for (let i = 0; i < 4; i++) b[`turn${i}`] += (i < 2 ? ahead : b.w) * dt / wheel;
  b.spin += ahead * dt / wheel;
  // Body on its springs.
  const ax = (b.along * Math.cos(b.beta) + b.across * Math.sin(b.beta)) * V4PU, ay = (b.across * Math.cos(b.beta) - b.along * Math.sin(b.beta)) / ONE_G;
  squatStep(b, ax, dt);
  b.pitch = squatLean(b, geo);
  const lean = clamp(-ay * 0.055, -0.12, 0.12), hz = 2 * Math.PI * SQUAT.hz;
  b.rollV += ((lean - b.roll) * hz * hz - b.rollV * 2 * 0.5 * hz) * dt;
  b.roll += b.rollV * dt;
  // The brake light: only for real braking, and not for less than a moment.
  const foot = b.along < -0.22 * ONE_G && want.along < -0.22 * ONE_G - (b.brk ? 0 : 0.1 * ONE_G);
  b.foot = clamp(b.foot + (foot ? dt : -dt), 0, 0.12);
  if (b.foot >= 0.05) b.brk = true; else if (b.foot <= 0) b.brk = false;
}
