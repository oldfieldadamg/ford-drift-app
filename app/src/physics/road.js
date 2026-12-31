// Tarmac outside Drift: four wheels that can spin and lock, each with its own speed, load and brake, and the three systems a road car has against that.
// ABS and traction control watch the slip of the wheels, stability control watches how the car turns. All three only change brake pressure and engine torque: they never push the car.
// Figures, sources and what is our own choice: docs/driver-aids.md. SI units inside. Wheels: 0 front right, 1 front left, 2 back right, 3 back left.
import { each as eachFront } from './ackermann.js';
import { aidLevels, slipAt } from './aids.js';
import { v4pBrakeU } from './brakes.js';
import { strip } from './burnout.js';
import { curCar } from './cars.js';
import { camberFor, chassisOf, follows, gripFor, leanStep, pressFor } from './chassis.js';
import { bite, engineMass, hasEngine } from './clutch.js';
import { driftOn } from './drift-mode.js';
import { V4PU, V4P_CRR, V4P_G as G, V4P_RHO, v4pWd } from './drivetrain.js';
import { downforceArea, latLimit } from './grip.js';
import { squatPress, squatStep } from './squat.js';
import { pressOf } from './survey.js';
import { tightest } from './turning.js';
import { V41, v42SteerK, v45Lock } from './tyres.js';
import { v46Align, v46Drive, v46Geo } from './tyres-sim.js';
import { TURNS } from './tyre-kinds.js';
import { clamp, lerp } from './util.js';
import { v26Grip } from './weather.js';

export const ROAD = {
  sub: 1 / 480,    // s, one step of the wheels
  spx: 0.1,        // slip at which a tyre pushes or brakes hardest
  spy: 0.12,       // the same sideways: 7 degrees
  slide: 0.8,      // what a locked or spinning tyre keeps of its best grip
  fall: 4,         // it is down to that after this many times the best slip
  v0: 2.5,         // m/s: slip is measured against at least this speed
  wheel: 0.009,    // one wheel with its brake disc, as seen at the tread, over the car's mass
  centre: 0.2,     // share of the drive that can move between front and back with all-wheel drive. Left and right: chassis.js
  launch: 1.75,    // a tyre pulls away with at most this many times the grip of the published stop
  circle: 1.03,    // the published cornering figure is what a whole car holds on a circle, with the gas on and the front wheels turned. Its tyres need this much more
  even: 0.99,      // of that grip, so that launches with traction control come out as published
  pedal: 2, foot: 1.8, // the full pedal asks for this much more than the tyres can hold, front and rear, and how gently it begins
  trim: 0.06, hands: 0.06, feel: 0.15, // rad: how far the driver turns the front wheels past the angle of a steady bend; s: how quickly; rad for each rad/s that the nose turns too slowly or too fast
  push: 0.8, spare: 0.1, pushing: 0.81, // the last part of the steering turns the front wheels past their best slip, by up to this many times that slip: they are seen and heard to push, and hold a little less. Which share of the steering does this; rad/s: 720 degrees a second at a steering wheel of 15.5:1, as in NHTSA's rollover test
  tight: 9, fast: 27, // m/s: none of that in a hairpin, where the wheels are turned far anyway, and all of it from 60 mph on
  tilt: 4,         // a tilted phone is followed this many times as quickly: a key or a thumb jumps to its place, two hands take their time to turn it, as they do with a steering wheel
  eases: [0.8, 2], // slip of the rear tyres, in shares of their best (7 degrees), from which the counter-steer help also takes back what the driver steers into the bend, and where nothing of it is left: a tyre in front that is turned further into a sliding car's bend only turns it round
  powered: 0.45,   // so much less of that while the gas spins the rear wheels (from one to two times their best slip on): such a slide is the driver's own doing, and the driver aids decide how deep it gets
  over: 1.1, soft: 2.1, // full steering asks for this many times the limit; how quickly the wheels follow the hand, times the slider "Steering response"
};
export const AIDS = {
  abs: { high: [1.3, 1.15], low: 0.9, catch: 12, drop: 7, rise: 3.5, creep: [0.6, 1], back: [0.9, 0.92], from: 2 }, // slip (1 = best) at which the pressure is let go and built up again; m/s2 with which a wheel has to come back before the valves stop letting go; locking pressures per second: out, in, and in slowly; share of the pressure that locked the wheel to go back to at once; m/s. In pairs: front, rear. Rear brakes lock at less pressure, so the same flow of fluid builds it up sooner there
  tcs: { firm: 2, cut: 30, back: 14, brake: 1.6, least: 0.3 },           // the slip it holds the driven wheels at is slipAt() in aids.js; how quickly the engine follows, per second, down and up; difference between left and right it brakes
  esc: { yaw: 0.12, slide: 0.05, turn: 5, angle: 14, most: 0.9, from: 5, cut: 0.8, wide: 0.05, inner: 0.3, past: 1.3, trim: 0.15, swing: 0.4 }, // past, trim: slip of the front tyres (1 = best) from which the driver has turned them too far, and the share of the gas that costs; swing: s in which the tail may swing out to the slide its tyres need in a bend; rad/s and rad left alone, how hard it answers, most of the brake it may use on a wheel, m/s
};

/** Grip against slip, both 1 at their best. */
export const curve = (s, K = ROAD) => { if (s <= 1) return s * (2 - s); const t = Math.min(1, (s - 1) / K.fall); return 1 - (1 - K.slide) * t * t * (3 - 2 * t); };
const slipFor = q => (q <= 1 ? 1 - Math.sqrt(1 - q) : 1 + (q - 1)); // the slip that gives this share of the grip

/** What the systems of this car are set to: { abs, tcs, esc: levels, strong: how hard stability control answers, 1 as a road car's }. Null for a car without them. */
export function aidsOf(sim, car = sim.G?.car || curCar(sim)) {
  const all = aidLevels(sim, car);
  return all && { ...all, strong: Math.min(2, all.esc / 5) };
}
const NONE = { abs: 0, tcs: 0, esc: 0, strong: 0 };
export const roadOn = (sim, c) => (c.gm === 'ta' || c.gm === 'race' || c.gm === 'drag') && !driftOn(sim, c);

/** Grip of the tyres of this car on this surface: sideways, pulling away and braking, as shares of the load on them. */
export function gripOf(sim, c, gS, surface, g) {
  const car = c.car || curCar(sim), { P } = sim, { M, E } = c.v4pB, side = latLimit(car, P, gS, 0) / G;
  const stop = M.mub * E.mu * surface, front = P.drive === 'awd' ? clamp(+P.awdF || 0.4, 0.1, 0.9) : P.drive === 'fwd' ? 1 : 0;
  const pull = M.mu * E.mu * (E.go || 1) * surface * v4pWd(M, { drive: P.drive, awdF: P.drive === 'awd' ? P.awdF : 0 }); // the launch that fits the published times, in g
  return { side, stop: stop * Math.max(1, E.bk), go: launchGrip(pull, stop, front, g) };
}
/** Share of the drive that can change axles. */
export const moveOf = front => (front > 0 && front < 1 ? ROAD.centre : 0);
/** The grip that each tyre needs for this pull, in g, with so much of the drive in front. */
export function launchGrip(pull, stop, front, g) {
  const ahead = Math.max(0.1, g.b / g.L - pull * g.h / g.L), move = moveOf(front);
  return Math.min(pull * Math.max(1, (front - move) / ahead, (1 - front - move) / (1 - ahead)), stop * ROAD.launch) * ROAD.even; // the axle that runs out of grip first sets the pace
}

/** One frame. vf, vl: speed along and across the car in game units. Returns both, in the heading the frame began with. */
export function roadStep(sim, c, inp, vf, vl, gS, dt, X) {
  const K = ROAD, { P } = sim, car = c.car || curCar(sim), m = clamp(+P.mass || 1500, 500, 4500), g = v46Geo(sim, c), Iz = m * g.a * g.b * 1.05, line = !!c.dg?.line, holds = X.off ? null : strip(sim, c), aids = (!line && aidsOf(sim, car)) || NONE, ch = chassisOf(sim, c, car, g);
  const S = c.w46 ||= { w: Array(4).fill(vf * V4PU), p: [0, 0, 0, 0], abs: [null, null, null, null], gas: 1, turn: 0, trim: 0, far: 0, yaw: c.av || 0, ax: 0, ay: 0, push: 0 };
  if (c.w46air) { S.w.fill(vf * V4PU); c.w46air = false; }
  if (c.v4pB?.car !== car) v4pBrakeU(sim, c, car, vf, 0, 0); // looks the car's figures up
  const sf = X.off ? lerp(V41.offG, 0.9, X.ofr) : 1, wet = v26Grip(sim, c, !X.off, false), mu = gripOf(sim, c, gS, sf * wet, g);
  const press = X.press ? pressOf(c) : null, lift = downforceArea(car) * (P.air || 1) * 0.5 * V4P_RHO, cda = c.v4pB.M.cda * (c.v4pB.E.air || 1), full = mu.stop * (m * G + lift * (vf * V4PU) ** 2); // newtons that stop the car as hard as the tyres allow
  const split = P.drive === 'fwd' ? [1, 0] : line ? [0, 1] : P.drive === 'awd' ? [clamp(+P.awdF || 0.4, 0.1, 0.9), 1 - clamp(+P.awdF || 0.4, 0.1, 0.9)] : [0, 1], driven = () => S.w[0] * split[0] / 2 + S.w[1] * split[0] / 2 + S.w[2] * split[1] / 2 + S.w[3] * split[1] / 2;
  const hand = !!inp.hand && vf > 2, slipping = hasEngine(sim, c) && c.eng != null && !inp.clutch, apart = slipping || (inp.clutch && hasEngine(sim, c));
  X.vx = vf * V4PU;
  const open = inp.brake > 0.5 && !(inp.throttle > 0); // a hard stop opens the clutch: a driver's foot, a double clutch and a converter's lock-up all do. The wheels then lock and catch themselves without the engine
  const engine = c.v4p && hasEngine(sim, c) ? Math.min(engineMass(c), 0.3 * m) : 0.03 * m, own = K.wheel * m + (P.size?.kg || 0) * TURNS / 4, turning = apart || open ? 0 : engine;
  let Fd = v46Drive(sim, c, inp, driven(), dt, X, m);
  { const air = 0.5 * V4P_RHO * cda * X.vx ** 2 + V4P_CRR * m * G; if (Fd > air && !apart) Fd = air + (Fd - air) * (m + 4 * own + engine) / (1.06 * m) * clamp(driven() / Math.max(X.vx, K.v0), 1, 1 + K.spx); } // the published times leave 6% for turning parts; here they are counted one by one. They also have the slip of a gripping tyre in them
  if (inp.brake > 0 && X.vx > 0.5 && Fd > 0 && !(inp.throttle > 0)) Fd = 0;
  const braking = inp.brake > 0 && vf > 5, want = braking ? full * K.pedal * inp.brake ** K.foot * Math.min(1, c.v4pB.E.bk) ** 2.5 : 0, bias = clamp((+P.bbias || 65) / 100, 0.4, 0.9);
  // The hand asks for a share of what the tyres can hold; the front wheels are turned until they have the slip for it.
  const tight = tightest(car, P, g), lock = Math.max(v45Lock(sim), Math.atan(g.L * tight)), share = v42SteerK(sim, c), help = follows(ch, v46Align(sim)), rear = ch.rear * (hand ? clamp(Math.sqrt(Math.max(P.hbGrip, 0.05)), 0.45, 1.4) : 1);
  S.turn += (c.steer / share - S.turn) * (1 - Math.exp(-(inp.hands ? K.tilt : 1) * K.soft * P.yawResp * dt));
  const handbrake = hand ? 1.6 * mu.stop * m * G * g.a / g.L / 2 : 0, atY = [g.tw / 2, -g.tw / 2, g.tw / 2, -g.tw / 2], atX = [g.a, g.a, -g.b, -g.b];
  const held = line ? 1.6 * mu.stop * m * G / 2 : 0, holding = i => held && (i > 1) === (P.drive === 'fwd') ? held : 0; // the line lock of a burnout: the brakes hold the wheels that do not spin, on the Drag Strip (burnout.js)
  const spy = ch.firm.map(f => K.spy / f); // slip at which the tyres in front and behind hold best sideways: less for a harder tyre
  let u = vf * V4PU, w = vl * V4PU, av = c.av || 0, th = 0, { ax, ay } = S, slF = 0, slR = 0, dl = 0;
  const feel = { load: [0, 0, 0, 0], along: [0, 0, 0, 0], aside: [0, 0, 0, 0], rub: [0, 0, 0, 0], slip: [0, 0, 0, 0], round: [0, 0, 0, 0] }; // for the picture: what each tyre carries and holds, how much rubber it leaves, its slip against the one at which it holds most, how far its wheel went round
  const { hurt } = c, lit = { abs: 0, tcs: 0, esc: 0 }, n = clamp(Math.ceil(dt / K.sub), 1, 24), h = dt / n;
  for (let k = 0; k < n; k++) {
    const ct = Math.cos(th), st = Math.sin(th), bf = u * ct + w * st, bl = -u * st + w * ct, v = Math.hypot(bf, bl), q = v * v;
    // steering
    const most = ch.fit * mu.side * (G + lift * q / m), units = v / V4PU, rate = P.steerRate * share * clamp(units / 200, 0, 1) * (1 - 0.45 * clamp(units / P.maxSpeed, 0, 1)); // rad/s with full steering, as slow cars turn
    const bend = Math.min(Math.max(tight, units > 1 ? rate / v : 0), most * K.over / Math.max(q, 1)), ask = Math.min(K.over, bend * q / most) * Math.abs(S.turn), side = Math.sign(S.turn), slip = slipFor(ask) * spy[0];
    const geo = Math.atan(g.L * bend * S.turn), calm = clamp((bf - 2) / 4, 0, 1), usual = geo - side * slipFor(ask) * spy[1] / rear; // how the front of the car moves in this bend when nothing slides
    const front = bf > 0.5 ? Math.atan2(bl + av * g.a, bf) : 0, back = bf > 0.5 ? Math.abs(Math.atan2(bl - av * g.b, bf)) / spy[1] : 0, catching = help * clamp((back - 0.9) / 0.6, 0, 1); // the help only steers against a slide: the rest of the time the hand holds the wheel
    S.trim += (clamp(front - usual, -K.trim, K.trim) * calm - S.trim) * Math.min(1, h / K.hands); // a driver turns the wheels further at once, until the front tyres have the slip he wants
    const late = K.feel * (Math.min(bend, most / Math.max(q, 1)) * v * S.turn - av) * calm, room = Math.max(0, side * (front - usual - S.trim)), lead = side * clamp(side * late, -K.trim, room) * clamp((0.9 - back) / 0.3, 0, 1); // and feels the nose: a little further while it lags behind, but not past that slip, and back when it comes round too fast. Not once the tail slides: that is for the counter-steer help
    // Past the limit, if the driver turns on: the wheels follow, the tyres hold less. He does so once the car has settled into the bend, and not while the tail slides.
    const far = side * clamp((Math.abs(S.turn) - 1 + K.spare) / K.spare, 0, 1) * K.push * K.spy * clamp((bf - K.tight) / (K.fast - K.tight), 0, 1) * clamp((back - 0.35) / 0.15, 0, 1) * clamp((1.2 - back) / 0.3, 0, 1), step = K.pushing * h;
    S.far += clamp(far - S.far, -step, step);
    const spun = clamp(((S.w[2] + S.w[3]) / 2 - bf) / Math.max(bf, K.v0) / K.spx - 1, 0, 1), eased = side * av > 0 ? help * clamp((back - K.eases[0]) / (K.eases[1] - K.eases[0]), 0, 1) * (1 - K.powered * spun) : 0;
    dl = clamp(geo * (1 - calm) + calm * (side * slip * (1 - eased) + lerp(usual + S.trim + lead + S.far, clamp(front, -lock, lock), catching)), -lock, lock);
    const angles = eachFront(dl, ch.ackermann.share, g.tw / g.L), cds = [Math.cos(angles[0]), Math.cos(angles[1])], sds = [Math.sin(angles[0]), Math.sin(angles[1])]; // dl is the mean of both front wheels: each has its own angle, as the car's steering makes it (ackermann.js)
    // loads
    const down = m * G + lift * q, shift = m * squatPress(c, ch.squat) * g.h / g.L, Nf = clamp(down * g.b / g.L - shift, 0.05 * down, 0.95 * down), over = leanStep(ch, S, S.pull || 0, h), air = down / (m * G);
    const N = [];
    for (const [i, all, move] of [[0, Nf, over[0]], [2, down - Nf, over[1]]]) { const d = clamp(move, -all / 2, all / 2); N[i] = all / 2 - d; N[i + 1] = all / 2 + d; }
    if (press) for (let i = 0; i < 4; i++) N[i] = Math.max(0, N[i] + (press[i] - 1) * m * G * (i < 2 ? g.b : g.a) / g.L / 2); // crests and dips change what the weight presses, not what the air does
    // tyres
    let Fx = 0, Fy = 0, Mz = 0;
    const fw = [0, 0, 0, 0], keen = [1, 1, 1, 1], stiff = [0, 0, 0, 0], road = [0, 0, 0, 0], sx = [0, 0, 0, 0], sy = [0, 0, 0, 0];
    for (let i = 0; i < 4; i++) {
      const fr = i < 2, cd = fr ? cds[i] : 1, sd = fr ? sds[i] : 0, turned = (fr ? angles[i] : 0) + (hurt ? hurt.toe[i] : 0), cw = Math.cos(turned), sw = Math.sin(turned); // each wheel for itself: a crash may have bent one
      const vxp = bf - av * atY[i], vyp = bl + av * atX[i], vx = turned ? vxp * cw + vyp * sw : vxp, vy = turned ? -vxp * sw + vyp * cw : vyp, D = Math.max(Math.abs(vx), K.v0), rx = S.w[i] - vx;
      sx[i] = rx / D / K.spx; sy[i] = vy / D / spy[fr ? 0 : 1]; road[i] = vx;
      const s = Math.hypot(sx[i], sy[i]), each = keen[i] = gripFor(ch, i, N[i], air) * (hurt ? hurt.hold[i] : 1) * (holds ? holds[i] : 1), along = each * ch.along[fr ? 0 : 1] * (rx * (vx < 0 ? -1 : 1) > 0 ? mu.go / ch.cost.go : mu.stop / ch.cost.stop), across = each * pressFor(ch, i, N[i], air) * camberFor(ch, i, N[i], air, S.lean.p, sy[i] > 0 ? -1 : 1, sd, cd) * mu.side / ch.cost.side[fr ? 0 : 1] * K.circle * (fr ? 1 : rear), much = N[i] * curve(s);
      let fx = 0, fy = 0;
      if (s > 1e-6) { // while it grips the force follows the slip, once it slides it points against the way the rubber moves
        const slide = Math.hypot(rx, vy) || 1, t = clamp(s - 1, 0, 1), dx = sx[i] / s * (1 - t) + rx / slide * t, dy = sy[i] / s * (1 - t) + vy / slide * t, dd = Math.hypot(dx, dy) || 1;
        fx = much * along * dx / dd; fy = -much * across * dy / dd;
      }
      feel.load[i] += N[i] / n; feel.along[i] += fx / n; feel.aside[i] += fy / n; feel.slip[i] += s / n;
      if (s > 0.3 && (v > 1 || line && !holding(i))) feel.rub[i] += Math.hypot(fx, fy) / (m * G / 4) * Math.hypot(rx, vy) / Math.max(v, Math.abs(rx)) * Math.min(1, s) / n; // work of the sliding rubber per metre, over the wheel's share of the weight. Up to the best slip only the back of the contact patch slides
      fw[i] = fx; stiff[i] = 2 * along * N[i] / (K.spx * D);
      const pulls = hurt?.drag[i] ? fx - hurt.drag[i] * N[i] * clamp(vx, -1, 1) : fx, gx = turned ? pulls * cw - fy * sw : pulls, gy = turned ? pulls * sw + fy * cw : fy; // a flat tire or a torn wheel drags, and so turns the car to its side
      Fx += gx; Fy += gy; Mz += atX[i] * gy - atY[i] * gx;
    }
    slF = Math.max(Math.hypot(sx[0], sy[0]), Math.hypot(sx[1], sy[1])); slR = Math.max(Math.hypot(sx[2], sy[2]), Math.hypot(sx[3], sy[3]));

    // stability control: the turn the driver asks for against the turn the car makes
    const add = [0, 0, 0, 0], ease = [1, 1, 1, 1]; let calmGas = 1;
    S.yaw += (clamp(bend * v * S.turn, -most / Math.max(v, 3), most / Math.max(v, 3)) - S.yaw) * Math.min(1, 9 * h);
    if (aids.esc && !hand && bf > AIDS.esc.from) {
      const E = AIDS.esc, { strong } = aids, easy = 1 / Math.max(0.35, strong), beta = Math.atan2(bl, bf), usualSlide = spy[1] / rear;
      const spin = av - S.yaw, swing = Math.max(0, usualSlide - Math.abs(beta)) / E.swing, too = Math.max(0, Math.abs(spin) - E.yaw * easy - swing), out = Math.max(0, Math.abs(beta) - usualSlide - E.slide * easy), growing = beta * spin < 0; // the tail goes out: the nose turns into the bend, away from where the car goes
      let turn = 0;
      if (growing && Math.abs(av) > Math.abs(S.yaw) * 0.9) turn = -Math.sign(spin) * (E.turn * too + E.angle * out); else if (out > 0) turn = Math.sign(beta) * E.angle * out * 0.5;
      if (turn) {
        const i = turn > 0 ? 0 : 1, arm = g.tw / 2, force = Math.min(Math.abs(turn) * strong * Iz / arm, E.most * mu.stop * N[i]);
        add[i] = force; add[i + 2] = Math.max(0, Math.min(Math.abs(turn) * strong * Iz / arm - force, 0.3 * mu.stop * N[i + 2])); // the outer wheels, first the one in front
        ease[i ^ 1] = ease[(i ^ 1) + 2] = clamp(1 - Math.abs(turn) * strong / 2.5, 0.15, 1); // and when the driver brakes, less on the inner side: the outer tyres may have nothing left to give
        calmGas = clamp(1 - E.cut * Math.abs(turn) * strong / 2, 0, 1); lit.esc = Math.max(lit.esc, Math.min(1, force / (0.1 * m * G)));
      } else if (Math.abs(S.yaw) > 0.1 && Math.abs(S.turn) > 0.5 && slF > 0.85) { // it runs wide: less gas brings weight back to the front wheels, and the inner wheel behind pulls the nose in
        const way = Math.max(av / S.yaw, S.ay / v / S.yaw) / Math.cos(dl) / curve((Math.abs(sy[0]) + Math.abs(sy[1])) / 2), wide = clamp((1 - way - E.wide) / 0.15, 0, 1) * Math.min(1, strong), past = clamp(((Math.abs(sy[0]) + Math.abs(sy[1])) / 2 - E.past) / 0.3, 0, 1) * Math.min(1, strong), i = S.yaw > 0 ? 2 : 3;
        calmGas = 1 - Math.max(0.95 * wide, E.trim * past); add[i] = wide * E.inner * mu.stop * N[i]; if (Math.max(wide, past) > 0.4 && inp.throttle > 0) lit.esc = Math.max(lit.esc, wide, past);
      }
    }
    // traction control: engine torque falls to what the tyres pass on at the slip it wants, and a single spinning wheel gets the brake
    let Fe = slipping && c.eng != null ? Math.max(Fd, bite(c, inp.throttle, driven(), h) * m / (c.v4pM.kg * (c.v4pE.m || 1))) : Fd;
    let gas = calmGas;
    if (aids.tcs && Fe > 0) {
      const C = AIDS.tcs; let over = 0, pass = 0;
      for (const a of [0, 2]) {
        const part = split[a / 2]; if (!part) continue;
        const aim = slipAt(aids.tcs) * Math.max(C.least, Math.sqrt(Math.max(0, 1 - Math.min(Math.abs(sy[a]), Math.abs(sy[a + 1])) ** 2))), mean = (sx[a] + sx[a + 1]) / 2;
        const can = (Math.max(0, fw[a]) + Math.max(0, fw[a + 1])) / Math.max(0.05, part < 1 ? part - K.centre : 1); // the axle that passes on least counts
        const cap = can * (1 + C.firm * (1 - mean / aim)) + 0.02 * m * G; if ((mean > aim || S.gas < 0.98) && (!pass || cap < pass)) pass = cap;
        over = Math.max(over, mean / aim);
        for (const i of [a, a + 1]) { const j = i ^ 1; if (sx[i] - sx[j] > C.brake && sx[i] > aim) { add[i] += Math.min(0.5 * Fe * part, 0.4 * mu.stop * m * G / 4 * (sx[i] - sx[j] - C.brake)); lit.tcs = 1; } }
      }
      if (pass) { const c0 = clamp(pass / Fe, 0, 1); gas = Math.min(gas, c0); if (c0 < 0.93 && over > 0.8) lit.tcs = 1; }
    }
    S.gas += (gas - S.gas) * Math.min(1, (gas < S.gas ? AIDS.tcs.cut : AIDS.tcs.back) * h);
    if (Fe > 0) Fe *= S.gas; else S.gas = 1;

    // brakes, with ABS on each wheel: let go, wait, build up again
    for (let i = 0; i < 4; i++) {
      const C = AIDS.abs, corner = Math.max(i < 2 ? 0.7 : 0.45, Math.sqrt(Math.max(0, 1 - sy[i] ** 2))), ask = Math.max(want * (i < 2 ? bias : 1 - bias) / 2 * (aids.abs ? ease[i] : 1), 0) + add[i], s = -sx[i] * (road[i] < 0 ? -1 : 1), unit = Math.max(full * (i < 2 ? bias : 1 - bias) / 2 * keen[i] * ch.along[i < 2 ? 0 : 1] / ch.cost.stop, 1);
      let p = S.p[i], a = S.abs[i];
      if (!aids.abs || ask <= 0 || Math.abs(road[i]) < C.from) { a = null; p += clamp(ask - p, -20 * unit * h, 12.5 * unit * h); } else { // the pedal needs 0.08 s
        const e = +(i > 1), back = (S.s ? S.s[i] - s : 0) * K.spx * Math.max(Math.abs(road[i]), K.v0) / h, held = S.w[i] === 0 && s > C.high[e]; // m/s2 at the tread: how quickly the wheel catches up with the road
        S.top ||= [0, 0, 0, 0];
        if ((!a || a === 'rise') && s > C.high[e] * corner && back < 0) { a = 'drop'; S.top[i] = p; }
        else if (a === 'drop' && back > C.catch && !held) a = 'wait';
        else if (a === 'wait' && s > C.low * corner && back < C.catch * 0.4) a = 'drop'; // it no longer comes back: not enough let go
        if ((a === 'wait' || a === 'drop') && s < C.low * corner) a = 'rise';
        if (a === 'drop') p = Math.max(0, p - C.drop * unit * h);
        else if (a === 'rise') { p += (p < S.top[i] * C.back[e] ? C.rise : C.creep[e]) * unit * h; if (p >= ask) { p = ask; a = null; } }
        else if (!a) p += clamp(ask - p, -20 * unit * h, 12.5 * unit * h);
        if (a) lit.abs = 1;
        p = Math.min(p, ask);
        if (i === 3 && !add[2] && !add[3]) p = S.p[2] = Math.min(p, S.p[2]); // behind, both wheels get what the weaker one can take: it keeps the car straight
      }
      S.p[i] = p; S.abs[i] = a; (S.s ||= [0, 0, 0, 0])[i] = s;
    }
    // wheels: the two of an axle turn with the engine together and against each other through the differential. The tyre's force is taken at the end of the step, when road and wheel are both faster
    for (const a of [0, 2]) {
      const part = split[a / 2], drive = Fe * part, stop = i => S.p[i] + (i > 1 ? handbrake : 0) + holding(i), b = a + 1, before = [S.w[a], S.w[b]];
      const drag = i => clamp(S.w[i] / 0.15, -1, 1) * stop(i), fa = -fw[a] - drag(a), fb = -fw[b] - drag(b), soft = i => stiff[i] + (Math.abs(S.w[i]) < 0.15 ? stop(i) / 0.15 : 0);
      const mean = (S.w[a] + S.w[b]) / 2 + h * (drive + fa + fb + h * (stiff[a] + stiff[b]) * Fx / m) / (2 * own + turning * part + h * (soft(a) + soft(b)));
      let half = (S.w[a] - S.w[b]) / 2 + h * (fa - fb) / 2 / (own + h * (soft(a) + soft(b)) / 2);
      if (part) { const e = a / 2, d = ch.diff[e], share = drive < 0 ? d.coast : d.power, locks = share >= 1 ? Infinity : h * (d.preload + share * Math.abs(drive)) / 2 / (own + h * (soft(a) + soft(b)) / 2); half -= clamp(half, -locks, locks); }
      S.w[a] = mean + half; S.w[b] = mean - half;
      for (const [i, was] of [[a, before[0]], [b, before[1]]]) if (stop(i) > Math.abs(fw[i]) && S.w[i] * was < 0) S.w[i] = 0; // locked
    }
    if (split[0] && split[1]) { // the coupling in the middle moves drive to the axle that turns slower
      const give = a => h * (stiff[a] + stiff[a + 1]), f = 2 * own + turning * split[0] + give(0), r = 2 * own + turning * split[1] + give(2), most = h * K.centre * Math.abs(Fe) / f;
      const move = clamp((S.w[0] + S.w[1] - S.w[2] - S.w[3]) / 2 * r / (f + r), -most, most);
      S.w[0] -= move; S.w[1] -= move; S.w[2] += move * f / r; S.w[3] += move * f / r;
    }
    for (let i = 0; i < 4; i++) feel.round[i] += S.w[i] * h;
    S.push = fw[0] * (split[0] > 0) + fw[1] * (split[0] > 0) + fw[2] * (split[1] > 0) + fw[3] * (split[1] > 0);
    // air, rolling and grass
    if (v > 0.01) { const F = Math.min(0.5 * V4P_RHO * cda * q + V4P_CRR * ch.rolls * m * G * Math.min(1, v) + (X.off ? m * v * (1 - X.ofr) * V41.offDrag : 0), m * v / h * 0.5); Fx -= F * bf / v; Fy -= F * bl / v; }
    u += (Fx * ct - Fy * st) / m * h; w += (Fx * st + Fy * ct) / m * h; av += Mz / Iz * h; th += av * h;
    squatStep(c, Fx / m, h, ch.squat);
    S.pull = Fy / m;
    ax += (Fx / m - ax) * Math.min(1, h / 0.07); ay += (Fy / m - ay) * Math.min(1, h / 0.07);
    if (Math.abs(u) < 0.25 && Math.abs(w) < 0.25 && !(inp.throttle > 0) && !(inp.brake > 0)) { u *= 0.9; w *= 0.9; av *= 0.9; } // parked
  }
  Object.assign(S, { ax, ay });
  if (X.off || wet < 0.95) feel.rub.fill(0); // no black lines on grass or on a wet road
  const spin = driven() - (u * Math.cos(th) + w * Math.sin(th));
  c.av = av; c.a += th - av * dt; // step() adds av * dt
  for (let i = 0; i < 4; i++) c[`turn${i}`] = (c[`turn${i}`] || 0) + feel.round[i] / V4PU / 3.74;
  S.rest = m * G / 4; S.load = feel.load; S.slip = feel.slip; // for the meters, see ui/tyre-meters.js
  Object.assign(c, { feel, each: true, d46: dl, fronts: eachFront(dl, ch.ackermann.share, g.tw / g.L), gS, ls: 1, wr: (S.w[2] + S.w[3]) / 2 / V4PU, wf: (S.w[0] + S.w[1]) / 2 / V4PU, tg: slR > 1.8 || hand ? 0 : 1, v4pspin: spin > 3 && inp.throttle > 0.3, s46r: slR, s46f: slF });
  const old = c.aids || { abs: 0, tcs: 0, esc: 0 }, fade = dt / 0.25; // for the lamps
  c.aids = { abs: Math.max(lit.abs, old.abs - fade), tcs: Math.max(lit.tcs, old.tcs - fade), esc: Math.max(lit.esc, old.esc - fade) };
  return [u / V4PU, w / V4PU];
}
