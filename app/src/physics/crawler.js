// A truck at crawling speed: one stiff body in 3D on four wheels, each with a spring, a shock, end stops and a speed of its own, an engine with a torque converter, a gearbox, a transfer case and lockers.
// Tyres stretch before they slide, so the brakes hold on a slope and a wheel can climb a ledge. Skid plates, bumpers and roof touch the ground. Nothing here knows about the game: low-range.js joins the two.
// Metres, kilograms, seconds. x forward, y left, z up. Wheels: 0 front right, 1 front left, 2 back right, 3 back left, as in the rest of the driving model.
// The step is short: 1/960 s. The tyres are stiff and the wheels light.

import { brakeTorque, charge, opening, pressure } from './truck-pedals.js';
import { LANDS } from './hurt.js';
import { PRESSURES, rolls, stiffness } from './tyre-pressure.js';

const G = 9.81, AIR = 1.2, KM = 2 * Math.PI;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

/**
 * Published figures: Ford's specifications of the 2022 Bronco 4-door Badlands on 35-inch tyres and of the 2024 Raptor R.
 * mass, front: share of the weight on the front axle. torque: N m. power: W, 330 and 720 hp. low, axle, gears, reverse: ratios. clear: lowest point in metres. travel: of the wheels in all, front and back.
 * loose: the front anti-roll bar can be let go (free below), as the Badlands does. bar: stiffness of the anti-roll bars, as a share of the springs, see INBOARD.
 * lockers: axles that have one. front/back: from the axle to the bumper, and how high the bumper is, which gives Ford's approach and departure angles.
 * brakes, front and back: diameter of the discs and of the calipers' pistons, and how many pistons press.
 * Not published: height of the centre of gravity (cg), hz (how fast the body bobs, soft as trucks are), cda.
 * tyre: 315/70R17 and 37x12.50R17, metres: width, height of the sidewall, rim.
 * roof: of the game's model, where that is higher than the real truck, so that it does not lie deeper in the ground than it is drawn.
 * rails, winch: of what is fitted, see accessories.js: sliders [half their length, how far out, height, their middle], and where the rope comes out [in front of the axle, height].
 * wheels: where the game's model has them, in game units from its origin, so that the tyres touch what is drawn: Bronco 2.94 m between the axles (really 2.95), Raptor R 3.92 (really 3.69).
 */
export const CRAWLERS = {
  ford_bronco_4dr_2022: {
    mass: 2313, front: 0.53, cg: 0.8, torque: 563, power: 246e3, redline: 5800, low: 3.06, axle: 4.7, gears: [4.714, 2.997, 2.149, 1.769, 1.521, 1.275, 1, 0.853, 0.689, 0.636], reverse: 4.885,
    clear: 0.292, travel: [0.222, 0.259], bar: [1.7, 0.25], loose: true, hz: 1.35, lockers: ['back', 'front'], brakes: [[0.311, 0.051, 2], [0.308, 0.054, 1]], cda: 1.35, lock: 35, width: 1.94, tall: 1.9, bumpers: { front: [0.72, 0.52], back: [0.78, 0.5] }, tyre: { width: 0.315, side: 0.2205, rim: 0.4318 },
    wheels: { front: 16.37, back: -13.53, side: 8.64, radius: 4.557 },
  },
  f150_raptor_r: {
    holds: LANDS.holds.f150_raptor_r, mass: 2757, front: 0.56, cg: 0.85, torque: 868, power: 537e3, redline: 7000, low: 2.64, axle: 4.1, gears: [4.69, 2.98, 2.14, 1.76, 1.52, 1.27, 1, 0.85, 0.69, 0.63], reverse: 4.86,
    clear: 0.333, travel: [0.33, 0.358], bar: [1.2, 0.25], hz: 1.3, lockers: ['back'], brakes: [[0.35, 0.051, 2], [0.336, 0.054, 1]], cda: 1.5, lock: 33, width: 2.2, tall: 2, roof: 2.1, bumpers: { front: [1, 0.585], back: [1.35, 0.59] }, tyre: { width: 0.3175, side: 0.254, rim: 0.4318 },
    wheels: { front: 21.69, back: -18.18, side: 10.12, radius: 4.72 },
  },
};

/** The truck on the tyres it has now. size: from sizeOn() in tyre-kinds.js, kit: from kitOf() in parts.js. Taller tyres lift all of it and make every gear longer. One radius counts, the mean of both axles. */
export function shod(truck, size, kit) {
  const [f, w, d] = [size.tall, size.wide, size.rim].map(([front, back]) => (front + back) / 2), { tyre, wheels, bumpers } = truck;
  if (f === 1 && w === 1 && d === 1 && kit.rolls === 1) return truck;
  const whole = tyre.rim / 2 + tyre.side, up = whole * (f - 1), high = ([x, z]) => [x, z + up];
  const rim = tyre.rim * d, side = whole * f - rim / 2;
  return { ...truck, rolls: kit.rolls, lifted: up, clear: truck.clear + up, cg: truck.cg + up, tall: truck.tall + up, roof: truck.roof && truck.roof + up, bumpers: { front: high(bumpers.front), back: high(bumpers.back) }, tyre: { width: tyre.width * w, side, rim }, wheels: { ...wheels, radius: wheels.radius * f } };
}

const RAYS = 13, ARC = 1.45; // spokes that feel the ground, from -83 to 83 degrees around straight down
const STRETCH = 350e3; // N/m along the ground, at the pressure on the label. It goes with the root of the stiffness: the tread belt does its part without air
const FLAT = 0.2, MOST = 12e4; // metres a tyre gives at the most, and N it carries at the most: about five times the whole truck
const RELAX = 0.25; // metres a tyre rolls until its stretch is fresh again
const ROLLS = 0.018; // rolling resistance at the pressure on the label
const SLICK = 0.25; // friction of steel on stiff wet clay: the ridge between two ruts that a truck hangs on. Steel piles in clay: 0.2 to 0.35
const PLATE = 0.4; // friction of steel on ground
const UNSPRUNG = 0.14; // share of the mass that is wheels, hubs and axles
const BELLY = 9; // the first points are the bottom, then come the bumpers
const INBOARD = 0.6; // a solid back axle: its springs stand this far out, as a share of the wheels, so it swings further than it goes up and down. Together with bar it is set so that the Bronco reaches the ramp travel index Ford gives: 500, and 620 with the front bar let go
const DAMP = 0.6, STOP = 12, UP = 0.5; // UP: share of the wheel travel that is above the way the truck stands
const IDLE = 650, STALL = 2200, ENGINE = 0.25, TURBINE = 0.06, LOSS = 0.88; // turns per minute; turning masses of the engine and of the gearbox in kg m2; what the gears let through
const SHUT = 20; // N m that it takes to suck air past a shut throttle plate: 1 bar x 2.7 litres / 4 pi, the Bronco's engine
const SHIFT = 0.25; // seconds, with half the torque

/** truck: one of CRAWLERS. metre: game units in a metre. ground(x, y, dx, dy): height, with ruts that have gone along by dx, dy. firm(x, y): the same without ruts, for which way the ground pushes a bumper or a roof: the edge of its own small dent is no wall. */
export function createCrawler(truck, metre, ground, firm = ground) {
  const towed = !!truck.towed, wheelbase = (truck.wheels.front - truck.wheels.back) / metre, half = truck.wheels.side / metre, R = truck.wheels.radius / metre, m = truck.mass, grab = towed ? null : brakeTorque(truck);
  const a = wheelbase * (1 - truck.front), b = wheelbase * truck.front, origin = truck.wheels.back / metre + b; // origin: how far the centre of gravity is in front of the model's own middle
  const at = towed ? [[-b, -half], [-b, half]] : [[a, -half], [a, half], [-b, -half], [-b, half]], axle = towed ? [1, 1] : [0, 0, 1, 1], unsprung = truck.unsprung || UNSPRUNG, inboard = truck.inboard || INBOARD, ms = m * (1 - unsprung), mw = m * unsprung / at.length, rims = at.length * mw, each = towed ? m * (1 - truck.front) / 2 : m / 4, L = towed ? 0 : wheelbase + truck.bumpers.front[0] + truck.bumpers.back[0], W = truck.width, H = truck.tall;
  const [Ix, Iy, Iz] = truck.inertia || [m * (W * W + H * H) / 12, m * (L * L + H * H) / 12 * 0.9, m * (L * L + W * W) / 12 * 0.9];
  const w0 = KM * truck.hz, ks = at.map((_, i) => ms * (axle[i] ? a : b) / wheelbase / 2 * w0 * w0), cs = ks.map(k => 2 * DAMP * k / w0), sag = G / w0 / w0, hang = truck.cg - R, holds = (truck.holds || LANDS.holds.truck) * m * G / at.length;
  const up_ = at.map((_, i) => truck.travel[axle[i]] * UP), down = at.map((_, i) => truck.travel[axle[i]] * (1 - UP));
  const Iw = mw * R * R * 0.6, sinF = [], cosF = [];
  for (let i = 0; i < RAYS; i++) { const f = -ARC + 2 * ARC * i / (RAYS - 1); sinF.push(Math.sin(f)); cosF.push(Math.cos(f)); }
  const squeezed = c => c * (1 + Math.max(0, c - 0.09) * 25); // the rim comes nearer
  let spoke, kb, cb, rolling, psi;
  /** Air in all four tyres. The spokes together carry the truck as far down as such a tyre gives under a quarter of its weight. */
  function inflate(to) {
    psi = to;
    const K = stiffness(truck.tyre, to), load = each * G, give = load / K;
    spoke = load / cosF.reduce((sum, c) => sum + squeezed(Math.max(0, R - (R - give) / c)) * c, 0);
    kb = STRETCH * Math.sqrt(K / stiffness(truck.tyre, PRESSURES[0])); cb = 2 * Math.sqrt(kb * each) * 0.35;
    rolling = ROLLS * rolls(to) * (truck.rolls || 1);
  }
  inflate(PRESSURES[0]);

  // What can touch the ground: [forward, left, up from the centre of gravity]
  const low = truck.clear - truck.cg, sill = half * 0.84, roof = (truck.roof || truck.tall) - truck.cg, points = [];
  let bottom;
  if (towed) { for (const [f, l, u] of truck.points) points.push([f - origin, l, u - truck.cg]); bottom = truck.under; } else {
    const { front: nose, back: tail } = truck.bumpers;
    for (const x of [0, a * 0.5, -b * 0.5]) points.push([x, 0, low], [x, sill, low + 0.12], [x, -sill, low + 0.12]);
    for (const y of [-0.7, 0, 0.7]) points.push([a + nose[0], y, nose[1] - truck.cg], [-b - tail[0], y, tail[1] - truck.cg]);
    bottom = points.length;
    for (const x of [a * 0.35, -b * 0.8]) for (const s of [-1, 1]) points.push([x, s * W * 0.42, roof], [x * 1.4, s * W / 2, roof * 0.35]);
    if (truck.rails) { const [long, out, up, mid] = truck.rails; for (const x of [mid - origin - long * 0.9, mid - origin, mid - origin + long * 0.9]) points.push([x, out, up - truck.cg], [x, -out, up - truck.cg]); } // sliders: they take the rock instead of the sill
  }
  const steel = points.length; // all of these, and then the tyres:
  for (const [x, y] of at) points.push([x, y + Math.sign(y) * 0.13, -hang]); // the outside of each wheel, for a truck on its side: spokes only feel what is under them

  const hubs = at.map(() => ({ u: 0, du: 0, turn: 0, angle: 0, sx: 0, sy: 0, load: 0, slip: 0, push: 0, grip: 1, way: [0, 0, 1], give: 0, aside: 0, ahead: 0, wall: null, ploughs: 0, drift: [0, 0], held: 0, mud: false, falls: 0, leans: 0, over: 0 })); // over: what a landing on the stops brought beyond what the suspension holds, m/s since it was last read, see hurt.js. // drift: m that it slid sideways since the ruts were pressed last, with its furrow under it. wall: from wallOf() in plough.js. ploughs: N that it pushes with, to the left. mud: it stands in soft mud, which is no wall in front of it, but holds it back: held, N
  const s = {
    truck, hubs, points, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, wx: 0, wy: 0, wz: 0, q: [1, 0, 0, 0], origin,
    rpm: IDLE, gear: 0, shifting: 0, range: 'low', back: false, manual: false, lockers: { front: false, back: false }, free: false, grip: 0.85, soft: 0, steer: 0, brake: 0, abs: 1, load: 0, drive: 0, water: null, bed: null, most: towed ? 0 : truck.gears.length - 1, // most: the highest gear it may use now, counted from 0
    // load: share of its full torque that the engine makes. drive: N m that all wheels get from it together
    // bed(deep, point): soft mud under the truck: { up, drag } N, the most that it carries and what holds the bottom there, and under: how deep the mud is, m, down to where it is solid. null on firm ground
    // water: from createWade in water.js, where there is some.
    // soft: N that it takes to press ruts, for all wheels. grip of a wheel (hubs): a share of the truck's, where the ground under it is different
    rope: null, // of the winch, from winch.js
    ball: null, // what pulls at the tow ball or at the coupler: from hitch() in trailer.js
    blow: { v: 0, n: [0, 0, 1], way: [0, 0, 0] }, belly: 0, // the hardest hit of nose, tail, sides or roof since it was last read: m/s straight into the ground, which way that pushes and how the place moved, both [forward, left, up] in the truck. belly: the same speed for the bottom
    touch: 0, knock: 0, // how hard the body presses on the ground, N, and the fastest hit since it was last read, m/s
    rub: { power: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, under: false }, // where steel grates over the ground hardest since it was last read: W, the place, how it slides there, m/s, and whether that is the bottom of the truck
    X: [1, 0, 0], Y: [0, 1, 0], Z: [0, 0, 1],
  };
  function axes() {
    const [w, x, y, z] = s.q, { X, Y, Z } = s;
    X[0] = 1 - 2 * (y * y + z * z); X[1] = 2 * (x * y + w * z); X[2] = 2 * (x * z - w * y);
    Y[0] = 2 * (x * y - w * z); Y[1] = 1 - 2 * (x * x + z * z); Y[2] = 2 * (y * z + w * x);
    Z[0] = 2 * (x * z + w * y); Z[1] = 2 * (y * z - w * x); Z[2] = 1 - 2 * (x * x + y * y);
  }

  s.turnTo = (X, Y, Z) => { s.q = quaternion(X, Y, Z); axes(); };
  /** Puts the truck on the ground, standing or rolling. x, y: of the model's middle. yaw: to the left. speed: m/s forwards. */
  if (!towed) s.place = (x, y, yaw, speed = 0) => {
    const c = Math.cos(yaw), n = Math.sin(yaw), h = at.map(([f, l]) => { const g = f + origin; return ground(x + c * g - n * l, y + n * g + c * l); });
    const up = (h[0] + h[1] - h[2] - h[3]) / 2 / wheelbase, left = (h[1] + h[3] - h[0] - h[2]) / 4 / half, base = (h[0] + h[1] + h[2] + h[3]) / 4 + up * (a - b) / -2;
    const X = unit([c, n, up]), side = unit([-n, c, left]), Z = unit(cross(X, side)), Y = cross(Z, X);
    s.turnTo(X, Y, Z);
    s.x = x + c * origin + Z[0] * truck.cg; s.y = y + n * origin + Z[1] * truck.cg; s.z = base + truck.cg * Z[2];
    [s.vx, s.vy, s.vz] = X.map(v => v * speed);
    s.wx = s.wy = s.wz = 0;
    hubs.forEach((w, i) => Object.assign(w, { u: clamp(h[i] - (base + up * at[i][0] + left * at[i][1]), -down[i], up_[i]), du: 0, turn: speed / R, sx: 0, sy: 0, load: 0, slip: 0 }));
    s.gear = 0; s.shifting = 0; s.back = false; s.touch = 0; s.knock = 0;
    s.rpm = Math.max(IDLE, speed / R * ratio() * 60 / KM);
  };

  const ratio = () => (s.range === 'low' ? truck.low : 1) * truck.axle * (s.back ? -truck.reverse : truck.gears[s.gear]);
  /** Shifts by itself: up only on the gas, so that the engine goes on braking on the way down. */
  function choose(gas, turbine) {
    if (s.manual || s.back || s.shifting > 0) return;
    const { gears, redline } = truck, first = s.range === 'low' ? 2200 : 1500, up = first + gas * (redline - 400 - first); // low range is for control: it stays in its gear longer
    if (gas > 0.02 && s.gear < s.most && turbine > up) s.gear++;
    else if (s.gear > 0 && turbine * gears[s.gear - 1] / gears[s.gear] < Math.max(1300, up * 0.72)) s.gear--;
    else return;
    s.shifting = SHIFT;
  }

  const tq = at.map(() => 0), dif = [0, 0], hit = new Float64Array(points.length);
  let Fx, Fy, Fz, Mx, My, Mz;
  const push = (fx, fy, fz, rx, ry, rz) => { Fx += fx; Fy += fy; Fz += fz; Mx += ry * fz - rz * fy; My += rz * fx - rx * fz; Mz += rx * fy - ry * fx; };

  /** Force of spring, shock and end stops at place i. At the back they stand closer together than the wheels, on one stiff axle. */
  function coil(i) {
    const h = hubs[i], o = hubs[i ^ 1], k = axle[i] ? (1 + inboard) / 2 : 1, u = h.u * k + o.u * (1 - k), du = h.du * k + o.du * (1 - k);
    let f = ks[i] * Math.max(0, u + sag) + cs[i] * du;
    if (u > up_[i]) f += STOP * ks[i] * (u - up_[i]) + cs[i] * 2 * Math.max(0, du);
    if (u < -down[i]) f += STOP * ks[i] * (u + down[i]) + cs[i] * 2 * Math.min(0, du);
    return f;
  }

  /** gas, brake: how far the pedals are pressed, 0 to 1. In reverse the gas drives backwards. steer: radians to the left, of the middle of the front axle. */
  s.step = (dt, gas, brake, steer) => {
    const { X, Y, Z, x, y, z, vx, vy, vz, wx, wy, wz } = s;
    s.steer = steer; s.brake = brake;
    Fx = 0; Fy = 0; Fz = -ms * G; Mx = My = Mz = 0;

    // Engine, converter, gears
    let mean = 0, r = 0, drive = 0;
    if (!towed) {
      mean = (hubs[0].turn + hubs[1].turn + hubs[2].turn + hubs[3].turn) / 4; r = ratio();
      const turbine = mean * r * 60 / KM, K = STALL / Math.sqrt(truck.torque * 0.62);
      choose(gas, turbine);
      if (s.shifting > 0) s.shifting -= dt;
      const cut = s.rpm > truck.redline ? 0 : s.shifting > 0 ? 0.5 : 1, rubs = 15 + s.rpm * 0.008;
      const most = truck.power / Math.max(s.rpm, 300) * 60 / KM + rubs; // no more than its published power leaves the engine
      const fuel = Math.min(most, (s.load = charge(opening(gas, s.range), s.rpm, truck.redline)) * truck.torque * Math.min(1, 0.55 + 0.45 * s.rpm / 3000)) * cut + (s.rpm < IDLE + 50 ? (IDLE + 50 - s.rpm) * 1.2 : 0), drag = rubs + SHUT * (1 - s.load);
      const slip = turbine / Math.max(s.rpm, 1), pump = slip < 0.95 ? (s.rpm / K) ** 2 * Math.min(1, (1 - Math.max(slip, -1)) * 3.2) : 0, more = slip < 0.85 ? 2 - 1.177 * Math.max(0, slip) : 1; // the converter doubles the torque of a truck that stands
      const hold = slip > 1 ? -Math.min(140, (turbine - s.rpm) * 0.5) : 0; // the wheels turn the engine: it brakes
      s.rpm = Math.max(300, s.rpm + (fuel - drag - pump - hold) / ENGINE * dt * 60 / KM);
      drive = s.drive = (pump * more + hold) * r * LOSS;
    }

    // Steering: the inner wheel turns more, so that both roll around the same point
    const t = Math.tan(steer), left = Math.atan(t / (1 - t * half / wheelbase)), right = Math.atan(t / (1 + t * half / wheelbase));
    const e = 0.9; let gx0 = ground(x - e, y) - ground(x + e, y), gy0 = ground(x, y - e) - ground(x, y + e), gz0 = 2 * e; const gl = Math.hypot(gx0, gy0, gz0); gx0 /= gl; gy0 /= gl; gz0 /= gl; // the lie of the ground under the truck
    const square = Z[0] * gx0 + Z[1] * gy0 + Z[2] * gz0, upright = clamp((square - 0.5) * 4, 0, 1); // 1 up to 41 degrees from square to the ground. Further over, the ground pushes a tyre away from it, not along its spokes: they lie flat when the truck is on its side
    for (let i = 0; i < hubs.length; i++) {
      const h = hubs[i], st = towed ? 0 : i === 0 ? right : i === 1 ? left : 0, cs_ = Math.cos(st), sn = Math.sin(st);
      const fx = X[0] * cs_ + Y[0] * sn, fy = X[1] * cs_ + Y[1] * sn, fz = X[2] * cs_ + Y[2] * sn, f = at[i][0], l = at[i][1], d = h.u - hang;
      const ax = X[0] * f + Y[0] * l + Z[0] * d, ay = X[1] * f + Y[1] * l + Z[1] * d, az = X[2] * f + Y[2] * l + Z[2] * d, hx = x + ax, hy = y + ay, hz = z + az;
      let nx = 0, ny = 0, nz = 0, cx = 0, cy = 0, cz = 0, sum = 0, bx = Z[0], by = Z[1], bz = Z[2], lean = 1, deep = false; // b: the way the spokes push
      if (upright < 1) {
        const g = fx * gx0 + fy * gy0 + fz * gz0, u = 1 - upright;
        bx = Z[0] * upright + (gx0 - fx * g) * u; by = Z[1] * upright + (gy0 - fy * g) * u; bz = Z[2] * upright + (gz0 - fz * g) * u;
        const l = Math.hypot(bx, by, bz) || 1; bx /= l; by /= l; bz /= l; lean = Math.max(0, bx * Z[0] + by * Z[1] + bz * Z[2]);
      }
      const [ox, oy] = h.drift;
      if (square > 0.05 && ground(hx, hy, ox, oy) > hz - 2.2 * R) for (let k = 0; k < RAYS; k++) { // how far each spoke is pushed in
        const dx = fx * sinF[k] - Z[0] * cosF[k], dy = fy * sinF[k] - Z[1] * cosF[k], dz = fz * sinF[k] - Z[2] * cosF[k];
        let hi = R, over = ground(hx + dx * R, hy + dy * R, ox, oy) - hz - dz * R, lo = 0, under = -1;
        if (over <= 0) continue;
        under = ground(hx, hy, ox, oy) - hz;
        const sunk = under >= 0; // the hub itself is in the ground
        deep ||= under > FLAT - R; // so far down that the rim is on the rock: metal on rock does not spring back
        if (!sunk) for (let n = 0; n < 3; n++) { const q = clamp(lo + (hi - lo) * under / (under - over), lo + 0.1 * (hi - lo), hi - 0.1 * (hi - lo)), g = ground(hx + dx * q, hy + dy * q, ox, oy) - hz - dz * q; if (g > 0) { hi = q; over = g; } else { lo = q; under = g; } }
        const q = sunk ? 0 : lo + (hi - lo) * under / (under - over), c = clamp(R - q, 0, FLAT) * lean, force = spoke * squeezed(c);
        nx -= (fx * sinF[k] - bx * cosF[k]) * force; ny -= (fy * sinF[k] - by * cosF[k]) * force; nz -= (fz * sinF[k] - bz * cosF[k]) * force; cx += (hx + dx * q) * force; cy += (hy + dy * q) * force; cz += (hz + dz * q) * force; sum += force;
      }
      tq[i] = 0; h.push = 0; h.load = 0; h.slip = 0; h.uses = 0; h.ploughs = 0;
      if (h.mud && upright === 1 && nz > 1) { // mud is no wall: what it does to the tyre's front is "held". The tyre stands on the ground under the mud
        const e = 0.3, px = cx / sum, py = cy / sum, gx = (firm(px - e, py) - firm(px + e, py)) / (2 * e) + h.falls * fx - h.leans * fy, gy = (firm(px, py - e) - firm(px, py + e)) / (2 * e) + h.falls * fy + h.leans * fx;
        nx = gx * nz; ny = gy * nz;
      }
      const press = Math.hypot(nx, ny, nz);
      if (sum > 0 && press > 1) {
        cx /= sum; cy /= sum; cz /= sum; nx /= press; ny /= press; nz /= press;
        const ux = vx + wy * az - wz * ay + Z[0] * h.du, uy = vy + wz * ax - wx * az + Z[1] * h.du, uz = vz + wx * ay - wy * ax + Z[2] * h.du, into = ux * nx + uy * ny + uz * nz;
        const N = Math.min(MOST, Math.max(0, press - Math.min(2500 * into, 0.6 * press + 1000))) * (into > 0 && (deep || upright < 1) ? Math.max(0, 1 - (deep ? 1 : 1 - upright) * into / 0.5) : 1), fn = fx * nx + fy * ny + fz * nz; // a tyre squeezed from the side or past its rim does not throw the truck back
        let tx = fx - nx * fn, ty = fy - ny * fn, tz = fz - nz * fn; const tl = Math.hypot(tx, ty, tz) || 1; tx /= tl; ty /= tl; tz /= tl;
        const lx = ny * tz - nz * ty, ly = nz * tx - nx * tz, lz = nx * ty - ny * tx, rx = cx - x, ry = cy - y, rz = cz - z;
        const px = vx + wy * rz - wz * ry + Z[0] * h.du, py = vy + wz * rx - wx * rz + Z[1] * h.du, pz = vz + wx * ry - wy * rx + Z[2] * h.du, arm = Math.max(0.2, Math.abs((hx - cx) * nx + (hy - cy) * ny + (hz - cz) * nz));
        const sx = h.turn * arm - (px * tx + py * ty + pz * tz), sy = -(px * lx + py * ly + pz * lz), most = s.grip * h.grip * N, fresh = Math.min(1, Math.abs(h.turn * arm) * dt / RELAX);
        h.sx = (h.sx + sx * dt) * (1 - fresh); h.sy = (h.sy + sy * dt) * (1 - fresh * 0.6); // the rubber stretches, and fresh rubber rolls in
        let along = kb * h.sx + cb * sx, across = kb * h.sy + cb * sy; const asks = Math.hypot(along, across); h.uses = most > 0 ? Math.min(2, asks / most) : 0; // of all the grip it has now
        if (asks > most) { // it slides
          const k = most / asks, held = Math.hypot(h.sx, h.sy) * kb; along *= k; across *= k;
          if (held > most) { h.sx *= most / held; h.sy *= most / held; }
        }
        tq[i] = -along * arm - clamp(h.turn * 20, -1, 1) * ((rolling + (s.drags ? s.drags[i] : 0)) * N + s.soft / hubs.length) * arm;
        h.load = N; if (h.u > up_[i] && N > holds) h.over += (N - holds) / (m / at.length) * dt; h.slip = Math.hypot(sx, sy);
        if (h.mud) { h.drift[0] += ux * dt; h.drift[1] += uy * dt; } else { h.drift[0] -= lx * sy * dt; h.drift[1] -= ly * sy * dt; }
        // For the picture: which way the ground pushes the tyre and how far, and how far it is pulled to the left and forwards
        const wx_ = Y[0] * cs_ - X[0] * sn, wy_ = Y[1] * cs_ - X[1] * sn, wz_ = Y[2] * cs_ - X[2] * sn, tilt = clamp(gx0 * wx_ + gy0 * wy_ + gz0 * wz_, -0.5, 0.5), rest = Math.sqrt(1 - tilt * tilt);
        h.way[0] = nx * rest + wx_ * tilt; h.way[1] = ny * rest + wy_ * tilt; h.way[2] = nz * rest + wz_ * tilt;
        h.give = clamp(R - ((hx - cx) * nx + (hy - cy) * ny + (hz - cz) * nz), 0, FLAT); h.aside = across / (0.5 * kb); h.ahead = along / (0.82 * kb);
        const gx = nx * N + tx * along + lx * across, gy = ny * N + ty * along + ly * across, gz = nz * N + tz * along + lz * across, strut = gx * Z[0] + gy * Z[1] + gz * Z[2];
        push(gx - Z[0] * strut, gy - Z[1] * strut, gz - Z[2] * strut, rx, ry, rz); // across the strut: straight into the body
        if (h.wall) { // the earth that it ploughs up sideways, see plough.js: against the way it slides, half as high as it stands in it
          const v = -sy, f = -Math.sign(v) * (h.wall.still * Math.min(1, Math.abs(v) / 0.3) + h.wall.fast * v * v), d = h.wall.deep / 2;
          h.ploughs = f; push(lx * f, ly * f, lz * f, rx + nx * d, ry + ny * d, rz + nz * d);
        }
        if (h.held) { const on = ux * tx + uy * ty + uz * tz, f = -h.held * clamp(on / 0.3, -1, 1); push(tx * f, ty * f, tz * f, rx, ry, rz); }
        const ox = cx - hx, oy = cy - hy, oz = cz - hz; Mx += (oy * Z[2] - oz * Z[1]) * strut; My += (oz * Z[0] - ox * Z[2]) * strut; Mz += (ox * Z[1] - oy * Z[0]) * strut;
        h.push = strut; // along it: moves the hub
      } else h.sx = h.sy = 0;
      const spring = coil(i) * (axle[i] ? (1 + inboard) / 2 : 1) + (axle[i] ? coil(i ^ 1) * (1 - inboard) / 2 : 0) + (!axle[i] && s.free ? 0 : truck.bar[axle[i]]) * ks[i] * (h.u - hubs[i ^ 1].u) / 2;
      push(Z[0] * spring, Z[1] * spring, Z[2] * spring, ax, ay, az);
      h.push = (h.push - spring) / mw - G * Z[2];
    }

    // The body on the ground
    s.touch = 0;
    for (let i = 0; i < points.length; i++) {
      const p = points[i], rx = X[0] * p[0] + Y[0] * p[1] + Z[0] * p[2], ry = X[1] * p[0] + Y[1] * p[1] + Z[1] * p[2], rz = X[2] * p[0] + Y[2] * p[1] + Z[2] * p[2], qx = x + rx, qy = y + ry, deep = ground(qx, qy) - z - rz;
      if (deep <= 0) { hit[i] = 0; continue; }
      const e = 0.05; let nx = firm(qx - e, qy) - firm(qx + e, qy), ny = firm(qx, qy - e) - firm(qx, qy + e), nz = 2 * e; const nl = Math.hypot(nx, ny, nz); nx /= nl; ny /= nl; nz /= nl;
      const ux = vx + wy * rz - wz * ry, uy = vy + wz * rx - wx * rz, uz = vz + wx * ry - wy * rx, un = ux * nx + uy * ny + uz * nz, bed = i < bottom && s.bed ? s.bed(deep, i) : null, solid = bed ? Math.max(0, 1.5e5 * (deep - bed.under) * nz - 1.4e4 * un * (deep > bed.under)) : 0, N = bed ? solid + Math.min(bed.up, Math.max(0, 1.5e5 * deep * nz - 1.4e4 * un)) : Math.max(0, 1.5e5 * deep * nz - 1.4e4 * un), sx = ux - nx * un, sy = uy - ny * un, sz = uz - nz * un, k = (bed ? bed.drag + SLICK * solid : PLATE * N) / Math.max(Math.hypot(sx, sy, sz), 0.05);
      push(nx * N - sx * k, ny * N - sy * k, nz * N - sz * k, rx, ry, rz);
      s.touch += N;
      if (!hit[i]) {
        hit[i] = 1; s.knock = Math.max(s.knock, -un);
        if (!towed && i < BELLY) s.belly = Math.max(s.belly, bed ? 0 : -un);
        else if (!towed && !bed && -un > s.blow.v) { const own = (p, q, r) => [X, Y, Z].map(k => k[0] * p + k[1] * q + k[2] * r); s.blow = { v: -un, n: own(nx, ny, nz), way: own(ux, uy, uz) }; }
      }
      const power = k * (sx * sx + sy * sy + sz * sz);
      if (i < steel && !bed && power > s.rub.power) Object.assign(s.rub, { power, x: qx, y: qy, z: z + rz + deep, vx: sx, vy: sy, vz: sz, under: i < bottom && s.Z[2] > 0.5 });
    }
    const v = Math.hypot(vx, vy, vz), wind = 0.5 * AIR * truck.cda * v; Fx -= wind * vx; Fy -= wind * vy; Fz -= wind * vz;
    if (s.rope) { const [f, u] = truck.winch, p = f + a, h = u - truck.cg; s.rope.pull(s, x + X[0] * p + Z[0] * h, y + X[1] * p + Z[1] * h, z + X[2] * p + Z[2] * h, push, dt); }
    if (s.ball) s.ball(push);
    if (s.water) { s.water.press(s, push); for (let i = 0; i < hubs.length; i++) tq[i] += s.water.churn[i]; }

    // Wheels: the transfer case turns both axles alike. Left and right may differ, unless the axle is locked
    const lift = (Fx * Z[0] + Fy * Z[1] + Fz * Z[2]) / ms;
    if (towed) for (let i = 0; i < 2; i++) dif[i] = less(hubs[i].turn + tq[i] / Iw * dt, brake * truck.brake / Iw * dt); // each wheel by itself, with a brake of its own
    else {
      const fast = vx * X[0] + vy * X[1] + vz * X[2], slips = 1 - mean * R / fast; // ABS, in high range from 4 mph: the pressure goes down while the wheels lag behind and comes back when they have caught up. All four at once, since the transfer case joins the axles
      s.abs = s.range === 'high' && brake > 0 && Math.abs(fast) > 1.8 ? clamp(s.abs + (slips > 0.18 ? -9 : slips < 0.1 ? 3 : 0) * dt, 0.05, 1) : 1;
      const all = 4 * Iw + TURBINE * r * r, bar = brake > 0 ? pressure(brake) * s.abs : 0, front = grab[0] * bar, back = grab[1] * bar;
      let com = mean + (drive + tq[0] + tq[1] + tq[2] + tq[3]) / all * dt;
      dif[0] = s.lockers.front ? 0 : (hubs[0].turn - hubs[1].turn) / 2 + (tq[0] - tq[1]) / 2 / Iw * dt;
      dif[1] = s.lockers.back ? 0 : (hubs[2].turn - hubs[3].turn) / 2 + (tq[2] - tq[3]) / 2 / Iw * dt;
      if (bar > 0) { com = less(com, 2 * (front + back) / all * dt); dif[0] = less(dif[0], front / Iw * dt); dif[1] = less(dif[1], back / Iw * dt); }
      drive = com;
    }
    for (let i = 0; i < hubs.length; i++) {
      const h = hubs[i];
      h.turn = towed ? dif[i] : drive + (i % 2 ? -1 : 1) * dif[i >> 1];
      h.angle += h.turn * dt;
      h.u += (h.du + h.push * dt) * dt;
      h.du = clamp(h.du + (h.push - lift) * dt, -6, 6); // seen from the body, which moves too
    }

    // The body
    // Along the struts only the body moves; across them it takes the wheels and axles along, with their mass and their weight
    const up = (Fx * Z[0] + Fy * Z[1] + Fz * Z[2]) / ms, side = rims * G * Z[2], ax = (Fx + side * Z[0] - up * ms * Z[0]) / m, ay = (Fy + side * Z[1] - up * ms * Z[1]) / m, az = (Fz + side * Z[2] - rims * G - up * ms * Z[2]) / m;
    s.vx += (up * Z[0] + ax) * dt; s.vy += (up * Z[1] + ay) * dt; s.vz += (up * Z[2] + az) * dt;
    s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt;
    let p = wx * X[0] + wy * X[1] + wz * X[2], q = wx * Y[0] + wy * Y[1] + wz * Y[2], o = wx * Z[0] + wy * Z[1] + wz * Z[2];
    const mp = Mx * X[0] + My * X[1] + Mz * X[2] - (Iz - Iy) * q * o, mq = Mx * Y[0] + My * Y[1] + Mz * Y[2] - (Ix - Iz) * o * p, mo = Mx * Z[0] + My * Z[1] + Mz * Z[2] - (Iy - Ix) * p * q;
    p += mp / Ix * dt; q += mq / Iy * dt; o += mo / Iz * dt;
    s.wx = X[0] * p + Y[0] * q + Z[0] * o; s.wy = X[1] * p + Y[1] * q + Z[1] * o; s.wz = X[2] * p + Y[2] * q + Z[2] * o;
    const Q = s.q, [e0, e1, e2, e3] = Q, k = dt / 2, a0 = s.wx, a1 = s.wy, a2 = s.wz;
    Q[0] = e0 - k * (a0 * e1 + a1 * e2 + a2 * e3); Q[1] = e1 + k * (a0 * e0 + a1 * e3 - a2 * e2); Q[2] = e2 + k * (a1 * e0 + a2 * e1 - a0 * e3); Q[3] = e3 + k * (a2 * e0 + a0 * e2 - a1 * e1);
    const n = Math.hypot(Q[0], Q[1], Q[2], Q[3]); Q[0] /= n; Q[1] /= n; Q[2] /= n; Q[3] /= n;
    axes();
  };

  s.inflate = inflate;
  Object.defineProperty(s, 'psi', { get: () => psi });
  /** Speed forwards along the truck, m/s. */
  s.speed = () => s.vx * s.X[0] + s.vy * s.X[1] + s.vz * s.X[2];
  /** Where the model's own origin is: its middle, at the height of the ground it stands on. */
  s.middle = () => [0, 1, 2].map(i => [s.x, s.y, s.z][i] - s.X[i] * origin - s.Z[i] * truck.cg);
  return s;
}

const less = (v, by) => (Math.abs(v) < by ? 0 : v - Math.sign(v) * by);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
/** The turn of a body whose forward, left and up are these. Worked out from its largest part, or it would divide by nothing when the truck points backwards. */
function quaternion(X, Y, Z) {
  const size = [1 + X[0] + Y[1] + Z[2], 1 + X[0] - Y[1] - Z[2], 1 - X[0] + Y[1] - Z[2], 1 - X[0] - Y[1] + Z[2]], k = size.indexOf(Math.max(...size)), h = Math.sqrt(size[k]) / 2, d = 1 / (4 * h);
  const x = Y[2] - Z[1], y = Z[0] - X[2], z = X[1] - Y[0], xy = X[1] + Y[0], xz = Z[0] + X[2], yz = Y[2] + Z[1];
  return [[h, x * d, y * d, z * d], [x * d, h, xy * d, xz * d], [y * d, xy * d, h, yz * d], [z * d, xz * d, yz * d, h]][k];
}
