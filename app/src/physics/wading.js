// A truck in the water of the game: joins water.js to the run, for crawler.js (enter, wade) and for the model of high range (wadeHigh). Spray, splashes, grip under water, and what the player is told.
import { engBurst, v26Sub } from './events.js';
import { clamp } from './util.js';
import { CRAWLERS } from './crawler.js';
import { gear } from './parts.js';
import { createRipples, createWade, createWaves } from './water.js';

const V4PU = 0.22 * 0.44704, METRE = 1 / V4PU; // as in low-range.js
const SLICK = 0.75; // grip on a stony river bed against dry earth: as in the game's other water (V48_LIQ)
const AXLE = 0.32; // as in jumps.js
const AFLOAT = 2; // third gear: with nothing to hold the wheels an automatic would run up to its last
const SPRAY = [0.86, 0.9, 0.92], INCH = 0.0254;

/** The truck s gets its water, and the run its waves. */
export function enter(c, T, s, tow) {
  if (tow) { tow.water = createWade(tow.truck, METRE); return; }
  s.water = createWade(s.truck, METRE);
  const waves = c.water?.waves || createWaves(T.water);
  c.water ||= { waves, ripples: createRipples(waves), whole: 0, deepest: 0, dry: 0, hiss: 0, in: false };
  c.water.wade = s.water;
}

/** A truck or car of the other model (jumps.js) as water.js wants it: the crawler's numbers where there are some, or worked out from its size. */
function stand(sim, c) {
  const { len = 48, wid = 22 } = c.car || {}, truck = CRAWLERS[c.car?.id] ? gear.equipped(CRAWLERS[c.car.id], c.car.id, sim.P.kit) : { mass: clamp(+sim.P.mass || 1500, 500, 4500), front: 0.55, cg: 0.75, clear: 0.24, width: wid / METRE, gears: [1], bumpers: { front: [0.8, 0.5], back: [0.8, 0.5] }, wheels: { front: len * AXLE, back: -len * AXLE, side: wid * 0.39, radius: 3.74 } };
  const base = (truck.wheels.front - truck.wheels.back) / METRE, [L, W] = [base + truck.bumpers.front[0] + truck.bumpers.back[0], truck.width];
  return { truck, origin: truck.wheels.back / METRE + base * truck.front, hubs: [0, 1, 2, 3].map(() => ({ u: 0, turn: 0, load: 0, grip: 1 })), X: [1, 0, 0], Y: [0, 1, 0], Z: [0, 0, 1], turns: truck.mass * (L * L + W * W) / 12 * 0.9, half: [len * AXLE / METRE, wid * 0.39 / METRE], speed() { return this.vx * this.X[0] + this.vy * this.X[1] + this.vz * this.X[2]; } };
}
/** In high range: the same water on the model of jumps.js, after its step. tread: how fast the treads run, m/s, one for each wheel, or nothing: as the road goes by. lock: angle of the front wheels to the right. */
export function wadeHigh(sim, c, T, dt, tread, lock) {
  const { body } = c.wheels || {};
  if (!body) return;
  let s = c.water?.high;
  if (!s) { s = stand(sim, c); enter(c, T, s); c.water.high = s; }
  c.water.wade = s.water;
  // The crawler counts y to the left and nose down as a positive turn, the game y to the right and nose up
  const { X, Y, Z, truck, hubs } = s, ca = Math.cos(c.a), sa = Math.sin(c.a), up = Math.atan(body.a), over = Math.atan(body.r), R = truck.wheels.radius / METRE;
  X[0] = ca * Math.cos(up); X[1] = -sa * Math.cos(up); X[2] = Math.sin(up);
  Y[0] = sa * Math.cos(over); Y[1] = ca * Math.cos(over); Y[2] = -Math.sin(over);
  Z[0] = X[1] * Y[2] - X[2] * Y[1]; Z[1] = X[2] * Y[0] - X[0] * Y[2]; Z[2] = X[0] * Y[1] - X[1] * Y[0];
  s.x = c.x / METRE + X[0] * s.origin + Z[0] * truck.cg; s.y = -c.y / METRE + X[1] * s.origin + Z[1] * truck.cg; s.z = body.z / METRE + X[2] * s.origin + Z[2] * truck.cg;
  s.vx = c.vx / METRE; s.vy = -c.vy / METRE; s.vz = body.v / METRE;
  s.wx = -body.q * X[0] - body.w * Y[0]; s.wy = -body.q * X[1] - body.w * Y[1]; s.wz = -c.av;
  s.steer = -lock;
  hubs.forEach((h, i) => {
    const w = c.wheels[i], front = i < 2;
    h.u = (w.z - body.z - (front ? 1 : -1) * s.half[0] * METRE * body.a - (i % 2 ? -1 : 1) * s.half[1] * METRE * body.r) / METRE;
    h.turn = (tread ? tread[i] : (c.vx * ca + c.vy * sa) / METRE) / R;
    h.load = c.air ? 0 : w.load * truck.mass * 9.81 * (front ? truck.front : 1 - truck.front) / 2;
  });
  let Fx = 0, Fy = 0, Fz = 0, Mx = 0, My = 0, Mz = 0;
  if (s.water.level > -Infinity) s.water.press(s, (fx, fy, fz, rx, ry, rz) => { Fx += fx; Fy += fy; Fz += fz; Mx += ry * fz - rz * fy; My += rz * fx - rx * fz; Mz += rx * fy - ry * fx; });
  const k = dt / truck.mass, along = Mx * ca - My * sa, across = Mx * sa + My * ca; // turning the body forwards and sideways: SPIN and TURN of jumps.js
  c.vx += Fx * k * METRE; c.vy -= Fy * k * METRE; c.av -= Mz / s.turns * dt;
  body.v += Fz * k * METRE; body.w -= across * k / (0.85 * s.half[0] ** 2); body.q -= along * k / (0.8 * s.half[1] ** 2);
  wade(sim, c, T, s, dt);
}

/** After each step of the crawler. */
export function wade(sim, c, T, s, dt, tow) {
  const { water } = c, { waves, ripples } = water, w = s.water, { X, Y, Z, hubs, truck } = s, { wheels } = truck, flat = Math.hypot(X[0], X[1]) || 1, cos = X[0] / flat, sin = -X[1] / flat, px = s.x, pz = -s.y;
  const near = T.water.depth(px, pz) > 0 || [-3, 3].some(d => T.water.depth(px + d * cos, pz + d * sin) > 0), some = () => sim.env.random() - 0.5;
  const level = T.water.levelAt?.(px, pz) ?? T.water.level;
  w.level = near ? level : -Infinity; water.level = level;
  const [cx, cz] = T.water.current(px, pz);
  w.fx = cx; w.fy = -cz;
  if (tow) {
    const [ax, az] = T.water.current(tow.x, -tow.y), its = tow.water;
    its.level = [0, 2.5, -1].some(d => T.water.depth(tow.x + d * tow.X[0], -tow.y - d * tow.X[1]) > 0) ? T.water.levelAt?.(tow.x, -tow.y) ?? T.water.level : -Infinity; its.fx = ax; its.fy = -az;
    tow.hubs.forEach((h, i) => { h.grip = (h.dry ?? 1) * (its.wheels[i] > 0.05 ? SLICK : 1); });
  }
  waves.follow(px, pz);
  ripples.follow(px, pz);
  const R = wheels.radius / METRE, v = Math.hypot(s.vx - w.fx, s.vy - w.fy), at = hubs.map((h, i) => {
    const f = (i < 2 ? wheels.front : wheels.back) / METRE - s.origin, l = (i % 2 ? 1 : -1) * wheels.side / METRE, d = h.u + R - truck.cg, deep = near ? w.wheels[i] : 0, a = i < 2 ? s.steer : 0, spin = Math.abs(h.turn * R - s.speed());
    h.grip = (h.dry ?? 1) * (deep > 0.05 ? SLICK : 1);
    return { x: px + X[0] * f + Y[0] * l + Z[0] * d, z: pz - X[1] * f - Y[1] * l - Z[1] * d, deep, cos: cos * Math.cos(a) + sin * Math.sin(a), sin: sin * Math.cos(a) - cos * Math.sin(a), spin, spray: deep > 0.02 ? Math.min(6, Math.max(0, v - 1.2) * 0.9 + Math.max(0, spin - 0.5) * 0.6) : 0, turn: h.turn * R, side: i % 2 ? -1 : 1 };
  });
  const deep = Math.max(...at.map(o => o.deep)), load = hubs.reduce((sum, h) => sum + h.load, 0), weight = truck.mass * 9.81;
  const body = Math.max(clamp(1.6 - 2 * load / weight, 0, 1), clamp((v - 2.2) / 3, 0, 1)); // slowly the water finds its way under and around the body, and only the wheels leave a wake. Afloat, or fast, the whole truck does
  water.whole += clamp(body - water.whole, -dt, dt);
  waves.step(dt, near ? { x: px, z: pz, cos, sin, wade: w, bottom: s.z + Z[2] * w.floor - level, whole: water.whole, wet: deep > 0 } : null);
  ripples.step(dt, at, R, sim.env.random);
  s.most = near && load < 0.3 * weight ? AFLOAT : truck.gears.length - 1;
  if (s.gear > s.most && !s.back) { s.gear = s.most; s.shifting = 0.25; }

  if (deep > 0.03) {
    if (!water.in && v > 1.5) engBurst(sim, 700 + 60 * v, 0.5, 0.35 + Math.min(0.5, v * 0.05), Math.min(0.55, 0.08 + v * 0.05)); // it goes in
    water.hiss -= dt * v;
    if (water.hiss < 0) { water.hiss = 0.8 + sim.env.random() * 0.8; engBurst(sim, 500 + sim.env.random() * 900 + 40 * v, 0.7, 0.18, Math.min(0.2, 0.03 + v * 0.02)); }
    Object.assign(water, { in: true, dry: 0, deepest: Math.max(water.deepest, deep), fastest: Math.max(water.fastest || 0, s.speed()) });
    splash(sim, c, T, at, { v, cos, sin, s, some }, dt);
  } else if (water.in && (water.dry += dt) > 0.6) {
    if (water.deepest > 0.12) v26Sub(sim, `Through ${Math.round(water.deepest / INCH)} inches of water at up to ${Math.round(water.fastest * 2.237)} mph`, '#9fd8ff', 3);
    Object.assign(water, { in: false, deepest: 0, fastest: 0 });
  }
  const floats = near && load < 0.12 * weight && w.lift > 0.6 * weight;
  water.floats = floats ? (water.floats || 0) + dt : 0;
  if (water.floats > 1 && water.floats - dt <= 1) v26Sub(sim, T.water.still && !T.water.flows?.(px, pz) ? 'Floating: gas makes the tires paddle, and the front wheels steer a little' : 'Floating: the current has the truck. RECOVER puts it back on the road', '#ffc83d', 4);
}

/** Drops and mist from the wheels. */
function splash(sim, c, T, wheels, { v, cos, sin, s, some }, dt) {
  const level = c.water.level * METRE, random = sim.env.random;
  const beside = o => { const l = (o.z * METRE - c.y) * cos - (o.x * METRE - c.x) * sin, out = Math.max(0, (c.car.wid || 22) / 2 - l * o.side); return [-sin * o.side * out, cos * o.side * out]; }; // from the middle of the wheel to the side of the truck: under the truck the water has nowhere to go
  for (const o of wheels) {
    if (o.deep < 0.03) continue;
    const spin = Math.max(0, Math.abs(o.turn) - Math.abs(s.speed()) - 0.5), under = Math.min(1, Math.max(0.12, 2.2 - 2.2 * o.deep / (2 * s.truck.wheels.radius / METRE))), hard = (v + spin * 0.7) * under, [bx, by] = beside(o), x = o.x * METRE + bx, y = o.z * METRE + by;
    let n = Math.min(3, dt * Math.max(0, hard - 1.2) * 14);
    for (n = Math.floor(n) + (random() < n % 1 ? 1 : 0); n > 0; n--) { // drops: up and out to the side, a spinning wheel throws them back
      const out = o.side * (0.5 + random()) * hard * 0.24, back = -spin * 0.35 * random() * Math.sign(o.turn), up = (0.8 + random() * 1.2) * Math.min(6, 0.5 + hard * 0.42), t = (up + Math.sqrt(up * up + 2 * 9.81 * 0.4)) / 9.81;
      const ahead = some(), wide = out + o.side * Math.abs(some()); // never back into the truck
      const fx = cos * (s.speed() * 0.45 + back) - sin * wide + ahead * cos, fy = sin * (s.speed() * 0.45 + back) + cos * wide + ahead * sin;
      sim.env.emit('clod', { x: x + cos * some() * 5, y: y + sin * some() * 5, h: level + 0.5, vx: fx * METRE, vy: fy * METRE, vh: up * METRE, t: c.soil?.t || 0, land: t + 0.35, size: 0.14 + random() * random() * 0.42, turn: random(), tint: SPRAY });
    }
    if (hard > 2 && c.parts.length < 300 && random() < dt * Math.min(14, hard * 1.6)) {
      const out = o.side * hard * 4.5;
      c.parts.push({ x: x + cos * some() * 6, y: y + sin * some() * 6, h: level + 3, vx: c.vx * 0.2 - sin * out, vy: c.vy * 0.2 + cos * out, vh: 6 + Math.min(30, hard * 3) * random(), l: 0, m: 0.4 + random() * 0.45, r: 2 + Math.min(8, hard) * (0.3 + random() * 0.5), c: SPRAY, a: 0.68 });
    }
  }
}
