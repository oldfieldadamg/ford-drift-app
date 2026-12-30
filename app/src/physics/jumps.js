// The car on its suspension over hills, ramps, bumps and jumps: a body on four wheels, each with a spring, a shock, end stops and a tyre, and an anti-roll bar on each axle.
// Every wheel leaves the ground by itself, its spring stretches, and in the air the body keeps the turn it had. v4.8 lifted the whole car at once, later and with an extra kick (still in step.js, for the recordings).
// On dirt the tyres (dirt.js) push the body about, and get their grip from the load each wheel carries here.
// Forces and masses are per unit of the car's mass. Wheels: 0 front right, 1 front left, 2 back right, 3 back left, as in tyres-sim.js.
import { WR } from './car-data.js';
import { curCar, v48Road } from './cars.js';
import { V4PU } from './drivetrain.js';
import { shakeView, toast } from './events.js';
import { LANDS, pressed } from './hurt.js';
import { v26Land, v26TakeOff } from './score.js';
import { soilStep, softAt } from './soil.js';
import { ONE_G, jumpG, terrainAt } from './terrain.js';
import { clamp, lerp } from './util.js';

const BESIDE = 2.8; // units from the middle of a tyre to the ground beside it that it has not pressed
const METRE = 10.17, AXLE = 0.32; // AXLE: of the car's length, from its middle to each axle
const UP = 0.15, FLYING = 0.3; // a wheel this far off the ground has left it; with all wheels this far the car is in the air
const SPIN = 0.85; // how hard the body is to tip forwards: 1 if its weight sat over the axles
const TURN = 0.8; // the same to the side
const UNSPRUNG = 0.08, TYRE = 9; // mass of wheels and axle, front or rear; tyre stiffness against the spring's
const STOP = 12; // end stops are this much stiffer than the spring
const FOAM = 0.35; // a rubber end stop gives back only this share: or a car would be thrown up by every bump
const BOUNCE = 12; // units per second
const CALM = 1.2, LEVEL = 4; // per second: a driver steadies the car in the air with the gas pedal and the brake; to the side the game helps more
const LEAN = 0.6; // rad: most the body leans to the side; past that it is a rollover, which rollover.js does
const FELT = 1.6; // landings are felt as hard as with v4.8's gravity, though the car falls slower
const HOLDS = 0.68; // steepest slope on which locked wheels hold a parked car on dirt: the friction of dry earth
const HEAVY = 3; // a wheel slammed into the ground counts as at most this many times its standing load

// Shocks. in, out: how hard they resist when a wheel is pushed up and when it drops, 1 = no bounce at all. end: the same as in, at full compression, growing from the share of travel "from" on.
// Above the shock speeds fastIn and fastOut (m/s) the valves open, and the rest counts only by inMore and outMore.
const CAR_SHOCK = { in: 0.55, end: 0.55, out: 0.88, inMore: 1, outMore: 1 };
// Desert shocks, tuned in rows of 8 and 12 inch bumps at 20 to 60 mph: firm when pushed up, firmer near the end, and quick to let the wheel drop, so that it is down again before the next bump.
const DESERT_SHOCK = { in: 0.7, end: 1.2, out: 0.55, inMore: 0.55, outMore: 0.3 };
const FROM = 0.75, FAST_IN = 1.7, FAST_OUT = 0.3;

const ASITIS = { spring: [1, 1], shock: [1, 1], bar: [1, 1], more: [0, 0] };
const side = i => (i % 2 ? -1 : 1), front = i => i < 2;

/**
 * Springs, shocks and anti-roll bars of a car. P: from effParams, road: is it a road car, with a Rally kit when off-road. Travel in metres, from standing.
 * bodyK: 1 for a car, 2 for an SUV, 2.7 for a truck. The sliders for softness and ride height count from the drive mode the car has on this ground.
 * hz: how fast the body bobs on its springs. SUVs are as soft as trucks although they have less travel: stiffer springs bob in step with 12-inch bumps at 45 mph, and the body builds up to 28 inches.
 * bar: stiffness of the anti-roll bars against that of the springs, front and rear.
 */
export function springsOf(P, road) {
  const kind = clamp(((P.bodyK || 1) - 1) / 1.7, 0, 1), usual = P.v48off ? (road ? 0.3 : 0.15) : 0;
  const soft = clamp((P.softD || 0) - usual, -1, 1), up = ((+P.ride || 0) - (P.v48off && road ? 60 : 0)) / 1000;
  const bars = lerp(0.8, 0.35, kind) * (1 - 0.6 * soft), share = P.drive === 'fwd' ? 0.42 : lerp(0.56, 0.62, kind); // more of it in front: the front tyres let go first, which is safe. Front-wheel drive needs the opposite
  return {
    hz: (P.bodyK >= 2 ? lerp(1.3, 1.4, clamp((P.bodyK - 2) / 0.7, 0, 1)) : lerp(2, 1.4, kind)) * (1 - 0.25 * soft), shock: P.bodyK >= 2 ? DESERT_SHOCK : CAR_SHOCK, damp: 1 - 0.35 * soft,
    bump: Math.max(0.04, lerp(0.08, 0.18, kind) + 0.6 * up + 0.03 * soft) * METRE, droop: Math.max(0.04, lerp(0.08, 0.16, kind) - 0.2 * up + 0.02 * soft) * METRE,
    bar: [bars * share * 2, bars * (1 - share) * 2],
  };
}

/** How hard a shock resists, against the damping that would stop all bounce. used: share of the travel, speed: of the shock in m/s, up is positive. */
export function shockAt(s, used, speed) {
  const up = speed > 0, t = clamp((used - FROM) / (1 - FROM), 0, 1), fast = Math.abs(speed), knee = up ? FAST_IN : FAST_OUT;
  return (up ? lerp(s.in, s.end, t * t * (3 - 2 * t)) : s.out) * (fast > knee ? (knee + (fast - knee) * (up ? s.inMore : s.outMore)) / fast : 1);
}

/**
 * One step. ca, sa: which way the car points, vf: its speed forwards, beta: its slide.
 * push: { ax, ay } what the tyres do to the car, m/s2 (forwards, right), h, the height of its weight in metres, mass, front: share of it on the front wheels, turn: how fast the treads run, m/s, one for each wheel, lock: angle of the front wheels. Only on dirt; without it the body only follows the ground.
 * Sets z, vz, gp and gr (the wheels), bodyZ, bodyP and bodyR (the body against them), gh, air and wheels.
 */
export function jumpStep(sim, c, T, dt, { len, wid }, ca, sa, vf, beta, push) {
  const hl = len * AXLE, hw = wid * 0.39, at = [0, 1, 2, 3].map(i => [front(i) ? hl : -hl, side(i) * hw]);
  const firm = at.map(([x, y]) => terrainAt(T, c.x + ca * x - sa * y, c.y + sa * x + ca * y, c.gi)), sunk = push && !T.firm && soften(sim, c, T, dt, ca, sa, at, firm, push); // sunk: into soft ground. T.firm: nothing gives, for the silent test drive
  const ground = firm.map(({ h }, i) => h - (sunk ? sunk.deep[i] : 0)), middle = (ground[0] + ground[1] + ground[2] + ground[3]) / 4;
  const nose = (ground[0] + ground[1] - ground[2] - ground[3]) / 4 / hl, tilt = (ground[0] + ground[2] - ground[1] - ground[3]) / 4 / hw; // slope of the ground, up to the front and up to the right
  if (c.z == null) { c.z = c.gh = middle; c.vz = 0; c.wheels = null; }
  const wheels = c.wheels ||= ground.map(h => ({ z: h, v: 0, h, gap: 0, load: 1 }));
  const body = wheels.body ||= { z: middle, v: 0, a: nose, w: 0, r: tilt, q: 0 }; // a, w: nose up; r, q: right side up
  if (middle - c.z > 6 && middle - c.gh > 3) { c.x -= c.vx * dt; c.y -= c.vy * dt; c.vx *= -0.25; c.vy *= -0.25; return; } // drove into the side of a ramp

  const set = c.chassis?.over || ASITIS, G = jumpG(sim), { hz, shock, damp, bump, droop, bar } = springsOf(sim.P, v48Road(c.car || curCar(sim))), w = 2 * Math.PI * hz * Math.sqrt(G / ONE_G); // stiffer when the player sets more gravity: the car stands as low as before
  const share = 0.25, own = UNSPRUNG / 2, k0 = share * w * w, k = set.spring.map(x => k0 * x), bars = bar.map((x, i) => k0 * Math.max(0, x * set.bar[i] + set.more[i])), d = set.shock.map(x => 2 * damp * x * w * share), d0 = 0.55 * (d[0] + d[1]) / 2, load = share * G, kt = k0 * TYRE, dt2 = 0.2 * Math.sqrt(kt * own), stand = (share + own) * G, flat = stand / kt; // set: what the player set, against the car as it comes. flat: how far a tyre gives under the standing car
  const often = 480 * Math.max(1, ((k0 * STOP + kt) / own / 480 ** 2 + 2 * (2 * Math.max(...d) + 2 * d0 + dt2) / own / 480) / 2.5); // steps a second. Firmer shocks need more: above 4 a wheel, which weighs little, would swing up instead of coming to rest. Cars as they come have 1.4 to 2.2
  const fastest = Math.hypot(c.vx, c.vy) + 20, n = Math.max(1, Math.ceil(dt * often)), h = dt / n; // no ramp is steeper than 45 degrees: more than that is a car that was put somewhere else
  const from = wheels.map(a => a.h), rise = wheels.map((a, i) => clamp((ground[i] - a.h) / Math.max(dt, 1e-4), -fastest, fastest)), fall = wheels.map((a, i) => rise[i] - a.v);
  if (push && c.parked) { const down = G / ONE_G * 9.81 / (1 + nose * nose + tilt * tilt); push = { ...push, ax: nose * down, ay: tilt * down }; } // the tyres hold it on the slope, so it leans as it did when it rolled
  const tall = push ? push.h / V4PU * G / 9.81 : 0, dive = push ? -push.ax * tall : 0, roll = push ? push.ay * tall : 0; // the tyres push at the ground, below the weight: the nose dives, the body leans out. In step with the gravity
  // On a slope the tyres push along the slope. The upright part of that carries the car without pressing the wheels harder on the road, so only bends in the ground change their load.
  const slope = [ca * nose - sa * tilt, sa * nose + ca * tilt], was = wheels.speed, carry = T.survey && was && !c.air ? clamp(((c.vx - was[0]) * slope[0] + (c.vy - was[1]) * slope[1]) / Math.max(dt, 1e-4), -ONE_G / 2, ONE_G / 2) : 0;
  wheels.speed = [c.vx, c.vy];
  const sum = [0, 0, 0, 0], over_ = [0, 0, 0, 0], holds = LANDS.holds[c.car?.id] || LANDS.holds[(sim.P.bodyK || 1) >= 2 ? 'truck' : 'car']; let on = 0, down_ = 0;
  for (let s = 1; s <= n; s++) {
    let lift = 0, tip = -dive, over = roll;
    const press = wheels.map((a, i) => a.z - body.z - at[i][0] * body.a - at[i][1] * body.r);
    wheels.forEach((a, i) => {
      const [x, y] = at[i], p = press[i], speed = a.v - body.v - x * body.w - y * body.q;
      const e = front(i) ? 0 : 1;
      let force = Math.max(0, k[e] * p + load) + d[e] * shockAt(shock, p / bump, speed / METRE) * speed + bars[e] * (p - press[i ^ 1]) / 2;
      if (p > bump) force += (STOP * k0 * (p - bump) + 2 * d0 * Math.max(0, speed)) * (speed > 0 ? 1 : FOAM);
      if (p < -droop) force += STOP * k0 * (p + droop) + 2 * d0 * speed;
      const into = from[i] + (ground[i] - from[i]) * s / n - (a.z - flat), soften = a.v > rise[i] && into > 2 * flat ? (2 * flat + (into - 2 * flat) * FOAM) : into, tyre = into > 0 ? Math.max(0, kt * soften + dt2 * (rise[i] - a.v)) : 0;
      a.v += ((tyre - force) / own - G + carry) * h;
      sum[i] += Math.min(tyre / stand, HEAVY); on = Math.max(on, tyre / stand); if (p > bump && tyre > holds * stand) over_[i] += (tyre / stand - holds) * 9.81 * h; if (p > bump) down_ = Math.max(down_, -body.v / METRE);
      lift += force;
      tip += force * x;
      over += force * y;
    });
    body.v += (lift - G + carry) * h;
    body.w += tip / (SPIN * hl * hl) * h;
    body.q += over / (TURN * hw * hw) * h;
    if (c.air) { body.w *= Math.exp(-CALM * h); body.q *= Math.exp(-LEVEL * h); }
    body.z += body.v * h;
    body.a += body.w * h;
    body.r += body.q * h;
    if (Math.abs(body.r) > LEAN) { body.r = Math.sign(body.r) * LEAN; body.q = 0; }
    // However far the car fell: no wheel goes deeper than its axle, and the body no deeper than its end stops above that.
    let floor = 0, up = 0;
    wheels.forEach((a, i) => {
      const g = from[i] + (ground[i] - from[i]) * s / n;
      a.z += a.v * h;
      if (a.z < g - WR) { a.z = g - WR; a.v = Math.max(a.v, rise[i]); }
      floor += g / 4;
      up += rise[i] / 4;
    });
    if (body.z < floor - WR - bump) { body.z = floor - WR - bump; body.v = Math.max(body.v, up); }
  }
  wheels.fling = Math.max((wheels.fling || 0) - G * dt, ...rise, 0); // no faster up than a stone thrown by the steepest bit just driven over, but for a little spring
  body.v = Math.min(body.v, wheels.fling + BOUNCE);
  const flatter = push ? 1 / (1 + nose * nose + tilt * tilt) : 1; // on a slope less of the weight presses on the ground, and less of the grip points along the map: cosine squared. At 60% that is a quarter less
  wheels.forEach((a, i) => { a.h = ground[i]; a.deep = sunk ? sunk.deep[i] : 0; a.gap = a.z - ground[i]; a.load = sum[i] / n * flatter; });
  const [fr, fl, br, bl] = wheels.map(a => a.z);
  c.z = (fr + fl + br + bl) / 4;
  c.vz = body.v;
  c.gh = middle;
  c.gp = Math.atan((fr + fl - br - bl) / 4 / hl);
  c.gr = Math.atan((fr + br - fl - bl) / 4 / hw);
  c.bodyZ = body.z - c.z;
  c.bodyP = Math.atan(body.a) - c.gp;
  c.bodyR = Math.atan(body.r) - c.gr;
  const down = wheels.findIndex(a => a.gap <= UP);
  if (c.air && down >= 0) land(sim, c, Math.max(0, fall[down]) * clamp(+sim.save.opts.jLand || 1, 0.2, 3), sim.P.bodyK || 1, beta);
  else if (!c.air && wheels.every(a => a.gap > FLYING)) { c.air = true; c.airT = 0; v26TakeOff(c, beta); }
  if (c === sim.G && sim.mode === 'play' && !sim.as48) pressed(sim, c, over_, on, LANDS.takes.jumps, down_);
  c.parked = false;
  if (c.air) { c.airT += dt; c.maxAir = Math.max(c.maxAir || 0, c.airT); }
  else {
    slide(c, dt, ca, sa, nose, tilt, sum.reduce((a, b) => a + b) / n / 4, push, T);
    if (sunk && !c.parked) plough(c, dt, sunk, push.mass);
  }
}

/** What the wheels do to soft ground (soil.js). Returns { deep: how far each has sunk, and the forces of that on the car }. */
function soften(sim, c, T, dt, ca, sa, at, firm, { mass, front: share, turn, lock }) {
  const nose = Math.tan(c.gp || 0), tilt = Math.tan(c.gr || 0);
  return soilStep(sim, c, T, dt, at.map(([x, y], i) => {
    const w = c.wheels?.[i], a = front(i) ? lock || 0 : 0, cx = ca * Math.cos(a) - sa * Math.sin(a), cy = sa * Math.cos(a) + ca * Math.sin(a), vx = (c.vx - c.av * (sa * x + ca * y)) * V4PU, vy = (c.vy + c.av * (ca * x - sa * y)) * V4PU;
    return { x: c.x + ca * x - sa * y, y: c.y + sa * x + ca * y, on: firm[i], load: (w ? w.load : 1) * mass * 9.81 / 1000 * (front(i) ? share : 1 - share) / 2, turn: turn ? turn[i] : vx * cx + vy * cy, vx, vy, cx, cy, touches: !c.air && (!w || w.gap <= UP), push: c.w46?.shoves?.[i] || 0,
      falls: way => way * ((ca * nose - sa * tilt) * cy - (sa * nose + ca * tilt) * cx), // to that side, 1 is right
      beside(way) { const out = way * BESIDE, own = c.soil.wheels[i]; return Math.max(0, own.deep - softAt(c, this.x - cy * out, this.y + cx * out) / METRE); } }; // how deep it stands under the ground there
  }), [ca * nose - sa * tilt, sa * nose + ca * tilt]);
}
/** Pressing ruts slows the car down, and a wheel in a hole has to climb out of it. */
function plough(c, dt, { hold, climb }, mass) {
  const k = 1000 / mass / V4PU * dt;
  c.vx -= climb[0] * k;
  c.vy -= climb[1] * k;
  const v = Math.hypot(c.vx, c.vy), slower = v ? Math.max(0, 1 - hold * k / v) : 1;
  c.vx *= slower;
  c.vy *= slower;
}

/** Hills pull the car down the slope, forwards and to the side, with real gravity. What the tyres do about it is up to them. load: what the wheels carry against standing still. */
function slide(c, dt, ca, sa, nose, tilt, load, push, T) {
  const v = Math.hypot(c.vx, c.vy);
  if ((c.hillBrake ? v < 8 : v < 4 && !c.gas && !c.braking) && Math.hypot(nose, tilt) < (push ? HOLDS : 0.45)) { // parked: the brakes hold it
    c.parked = true;
    if (v < 1) c.vx = c.vy = 0; else if (push) { const k = Math.max(0, 1 - ONE_G * 0.3 * dt / v); c.vx *= k; c.vy *= k; }
    return;
  }
  const pull = -ONE_G * (push || T.survey ? Math.min(1.5, load) : 1) / (1 + nose * nose + tilt * tilt) * dt;
  c.vx += (ca * nose - sa * tilt) * pull;
  c.vy += (sa * nose + ca * tilt) * pull;
}

/** Is an axle off the ground, with both its wheels? */
export const lifted = c => !!c.wheels && [0, 2].some(i => c.wheels[i].gap > UP && c.wheels[i + 1].gap > UP);

function land(sim, c, hit, soft, beta) {
  hit *= FELT;
  const loss = clamp((hit - 140) / 900, 0, 0.35) / soft, some = () => sim.env.random() - 0.5;
  c.air = false;
  if (c.airT > 0.5) shakeView(sim, hit / 500); // a jump, not a hop over a bump
  c.vx *= 1 - loss;
  c.vy *= 1 - loss;
  if (c.airT > 0.5 && c.cd <= 0) v26Land(sim, c, loss, beta);
  else if (loss > 0.1) toast(sim, 'HARD LANDING', '#ff8a3d');
  for (let k = 0; k < 14 && c.parts.length < 400; k++) c.parts.push({ x: c.x + some() * 40, y: c.y + some() * 30, h: c.gh + 2, vx: c.vx * 0.1 + some() * 80, vy: c.vy * 0.1 + some() * 80, vh: 10 + sim.env.random() * 14, l: 0, m: 0.9 + sim.env.random() * 0.8, r: 8 + sim.env.random() * 8, c: [0.66, 0.55, 0.4], a: 1 });
}
