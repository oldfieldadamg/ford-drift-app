// How the driver of the other car in tandem thinks ahead: the car of physics/tyres-sim.js with one tire for each axle, a hundredth of the work. What it gets wrong the driver sees a moment later and corrects, as people do.
import { v4pBrakeU } from '../physics/brakes.js';
import { pull } from '../physics/clutch.js';
import { v40W } from '../physics/cars.js';
import { V4PU, V4P_CRR, V4P_G, V4P_RHO } from '../physics/drivetrain.js';
import { SQUAT } from '../physics/squat.js';
import { EASE, FAR, forDrift, pushShare, slideGrip, v46Align, v46Curve, v46Geo } from '../physics/tyres-sim.js';
import { v45Lock } from '../physics/tyres.js';
import { clamp, lerp } from '../physics/util.js';

const G = 9.81, STEP = 1 / 50;
/** Everything about car and road that stays the same for the next moment. */
export function carNow(sim, b, gS) {
  const { P } = sim, K = forDrift(sim, false), g = v46Geo(sim, b), m = clamp(+P.mass || 1500, 500, 4500), v = Math.hypot(b.vx, b.vy) * V4PU, mu = slideGrip(sim, b, gS, v / V4PU), M = b.v4pM, S = b.v4pS, E = b.v4pE;
  const wheels = b.w46 ? b.w46.w[P.drive === 'fwd' ? 0 : 1] : v, scratch = { v4pB: b.v4pB && { ...b.v4pB, r: 1 } }, gear = S?.g || 0, vk = E?.vk || 1, mass = M ? m / (M.kg * (E.m || 1)) : 1;
  const ch = b.chassis, how = ch?.squat;
  return {
    K, m, mu, a: g.a, b: g.b, L: g.L, h: g.h, Iz: m * g.a * g.b * 1.05 * v40W(sim), mx: pushShare(sim, b), lock: v45Lock(sim), help: v46Align(sim),
    front: P.drive === 'fwd' ? 1 : P.drive === 'awd' ? 0.4 : 0, rhb: clamp(Math.sqrt(Math.max(P.hbGrip, 0.05)), 0.45, 1.4),
    engine: M ? [0, 1].map(k => gear + k < M.N ? { top: M.vr[gear + k] * vk, at: Array.from({ length: 12 }, (_, i) => pull(b, gear + k, 1, Math.max(0.5, M.vr[gear + k] * vk * i / 11)) * mass) } : null) : [{ top: P.maxSpeed * V4PU, at: Array(12).fill(P.power * m * V4PU * 0.6) }, null],
    brake: m * v4pBrakeU(sim, scratch, b.car, Math.max(10, v / V4PU), 1, 1, 1) * V4PU * 1.15, cda: M ? M.cda * (E.air || 1) : 0.7, wheels, slows: M ? 0.07 * V4P_G * m : 0,
    hz: 2 * Math.PI * (how?.hz || SQUAT.hz), rate: how?.rate || 4 * Math.PI * SQUAT.hz * SQUAT.damp,
  };
}
const force = (e, w) => { if (w >= e.top * 0.995) return 0; const x = clamp(w / e.top * 11, 0, 10.99), i = x | 0; return e.at[i] + (e.at[i + 1] - e.at[i]) * (x - i); };

/**
 * Drives the car in the head. moves(t): sets u.steer, u.gas, u.brake, u.hand for the time t. marks: at which steps note(k, state) is told. Units: meters and radians, x and y as in the game times V4PU.
 */
export function imagine(c, s, moves, marks, note) {
  const { K, m, mu, a, b, L, h: high, Iz, mx, lock, help, front, rhb, engine, cda } = c, u = { steer: 0, gas: 0, brake: 0, hand: false }, o = { ...s }, last = marks[marks.length - 1];
  let way = Math.atan2(o.v, Math.max(o.u, 0.22)), pace = o.ax;
  const spin = m * K.wI0, drives = m * K.wI;
  for (let n = 1, q = 0; n <= last; n++) {
    moves(n * STEP, u);
    const goal = u.steer, rate = goal === 0 ? 12 : 8, spd = Math.hypot(o.u, o.v);
    const lag = 0.12 * (1 - spd / V4PU * 0.22 / 35), soft = lag > 0.001 ? 1 - Math.exp(-STEP / lag) : 1;
    o.steer += clamp((goal - o.steer) * soft, -rate * STEP, rate * STEP);
    // The front wheels: the help follows the slide, the hands add to it (v46Step).
    const hold = K.dHi * Math.PI / 180, reach = Math.min(lock, hold + (lock - hold) * clamp((12 - spd) / 9, 0, 1)), eye = lerp(a, -b, 1 - (1 - clamp((FAR - spd) / (FAR - 3), 0, 1)) ** EASE);
    const fv = o.u > 0.5 ? Math.atan2(o.v + o.r * eye, o.u) : 0, bs = o.u > 0.5 ? Math.abs(Math.atan2(o.v, o.u)) * 57.3 : 0, own = 1 - (1 - K.inSl) * clamp((bs - 10) / 30, 0, 1) * help;
    const d = clamp(help * clamp(fv, -lock, lock) * clamp((o.u - 0.5) / 3, 0, 1) + o.steer * reach * own, -lock, lock), cd = Math.cos(d), sd = Math.sin(d);
    // Loads: the body leans on its springs.
    const press = m * (o.sq * (1 - SQUAT.anti) + o.ax * SQUAT.anti + (1 - SQUAT.anti) * c.rate * o.sqV / (c.hz * c.hz)) * high / L, Nf = Math.max(0.1 * m * G, m * G * b / L - press), Nr = Math.max(0.1 * m * G, m * G * a / L + press);
    let Fx = 0, Fy = 0, Mz = 0;
    for (let i = 0; i < 2; i++) {
      const at = i ? -b : a, vxp = o.u, vyp = o.v + o.r * at, vx = i ? vxp : vxp * cd + vyp * sd, vy = i ? vyp : vyp * cd - vxp * sd, D = Math.max(Math.abs(vx), K.v0), w = i ? o.wr : o.wf, N = i ? Nr : Nf, grip = mu * (i ? (u.hand ? rhb : 1) : K.front);
      const kx = mx + (1 - mx) * clamp(Math.abs(Math.atan2(vy, Math.abs(vx) + 0.5)) * 57.3 / K.xA, 0, 1), rx = w - vx, sx = rx / D / K.spx, sy = vy / D / K.spy, sl = Math.hypot(sx, sy);
      let fx = 0, fy = 0;
      if (sl > 1e-6) {
        const F = grip * N * v46Curve(sl, K), rr = Math.hypot(rx, vy) || 1, tb = clamp(sl - 1, 0, 1), dx = sx / sl * (1 - tb) + rx / rr * tb, dy = sy / sl * (1 - tb) + vy / rr * tb, dd = Math.hypot(dx, dy) || 1;
        fx = F * dx / dd * kx; fy = -F * dy / dd;
      }
      // The wheels on their axle: engine, brakes and road pull at them.
      const share = i ? 1 - front : front, gear = o.up && engine[1] ? engine[1] : engine[0], stiff = 2 * grip * kx * N / (K.spx * D);
      let drive = share > 0 && !u.hand ? share * (u.gas * force(gear, w) - (u.brake > 0 ? 0 : (1 - u.gas) * c.slows * clamp(0.43 + w / gear.top, 0, 1.43))) : 0; // on the gas, or held back by the engine
      if (share > 0 && w >= gear.top * 0.985 && engine[1]) o.up = true;
      const mi = share > 0 && !u.hand ? drives : spin;
      let turn = w + STEP * (drive - fx + stiff * pace * (STEP - K.sub)) / (mi + STEP * stiff); // the last part: the road's speed under the tire changes meanwhile
      const B = (u.brake > 0 && o.u > 1 ? u.brake * c.brake * (i ? 1 - K.bias : K.bias) : 0) + (i && u.hand && o.u > 0.5 ? K.hb * mu * rhb * Nr : 0);
      if (B > 0) { // as hard as the brakes of v46Step bite with its shorter steps
        turn = Math.max(0, turn - STEP * B * (mi + K.sub * stiff) / (mi + K.sub * stiff * 0.25) / (mi + STEP * stiff));
        if (!(i && u.hand) && vx > 1) turn = Math.max(turn, vx - vx * K.spx * 0.9); }
      if (i) o.wr = turn; else o.wf = turn;
      const gx = i ? fx : fx * cd - fy * sd, gy = i ? fy : fx * sd + fy * cd;
      Fx += gx; Fy += gy; Mz += at * gy;
    }
    const drag = 0.5 * V4P_RHO * cda * spd + V4P_CRR * m * V4P_G / Math.max(spd, 1);
    Fx -= drag * o.u; Fy -= drag * o.v;
    let turning = o.r + Mz / Iz * STEP;
    const du = Fx / m + o.r * o.v, dv = Fy / m - o.r * o.u;
    o.sqV += ((o.ax - o.sq) * c.hz * c.hz - c.rate * o.sqV) * STEP; o.sq += o.sqV * STEP; o.ax = clamp(Fx / m, -2 * G, 2 * G);
    pace = du;
    o.u += (du + s.feelU) * STEP; o.v += (dv + s.feelV) * STEP;
    // The help that calms a slide (v46Step).
    const beta = o.u > 1 ? Math.atan2(o.v, o.u) : 0, deg = Math.abs(beta) * 57.3;
    if (o.u > 3 && help > 0) {
      if (deg > K.bDon) { const bdot = (beta - way) / STEP; if (bdot * beta > 0 || deg > K.bHi * 0.8) turning += K.bD * help * clamp(bdot, -3, 3) * STEP; }
      if (deg > K.bHi) turning += Math.sign(beta) * Math.min(1.5, (deg - K.bHi) / 25) * K.bBand * help / K.align * STEP;
    }
    way = beta;
    const most = mu * G / Math.max(spd, 4) + K.yawCap;
    if (Math.abs(turning) > most) turning -= (turning - Math.sign(turning) * most) * Math.min(1, 12 * STEP);
    o.r = turning + s.feelR * STEP;
    o.a += o.r * STEP;
    const ca = Math.cos(o.a), sa = Math.sin(o.a);
    o.x += (o.u * ca - o.v * sa) * STEP; o.y += (o.u * sa + o.v * ca) * STEP;
    if (n === marks[q]) note(q++, o);
  }
}
/** The car as its driver feels it now. */
export function feels(b) {
  const ca = Math.cos(b.a), sa = Math.sin(b.a), u = (b.vx * ca + b.vy * sa) * V4PU, v = (-b.vx * sa + b.vy * ca) * V4PU, S = b.w46;
  return { x: b.x * V4PU, y: b.y * V4PU, a: b.a, u, v, r: b.av || 0, steer: b.steer || 0, wf: S ? S.w[0] : u, wr: S ? S.w[1] : u, ax: b.sq?.now || 0, sq: b.sq?.a || 0, sqV: b.sq?.v || 0, up: false, feelU: 0, feelV: 0, feelR: 0 };
}
export const HEAD = STEP;
