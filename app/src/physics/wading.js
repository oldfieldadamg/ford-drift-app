// A truck in the water of the game: joins water.js to the run. Spray, splashes, grip under water, and what the player is told.
import { engBurst, v26Sub } from './events.js';
import { clamp } from './util.js';
import { createRipples, createWade, createWaves } from './water.js';

const V4PU = 0.22 * 0.44704, METRE = 1 / V4PU; // as in low-range.js
const SLICK = 0.75; // grip on a stony river bed against dry earth: as in the game's other water (V48_LIQ)
const AFLOAT = 2; // third gear: with nothing to hold the wheels an automatic would run up to its last
const SPRAY = [0.86, 0.9, 0.92], INCH = 0.0254;

/** The truck s gets its water, and the run its waves. */
export function enter(c, T, s) {
  s.water = createWade(s.truck, METRE);
  const waves = c.water?.waves || createWaves(T.water);
  c.water ||= { waves, ripples: createRipples(waves), whole: 0, deepest: 0, dry: 0, hiss: 0, in: false };
  c.water.wade = s.water;
}

/** After each step of the crawler. */
export function wade(sim, c, T, s, dt) {
  const { water } = c, { waves, ripples } = water, w = s.water, { X, Y, Z, hubs, truck } = s, { wheels } = truck, flat = Math.hypot(X[0], X[1]) || 1, cos = X[0] / flat, sin = -X[1] / flat, px = s.x, pz = -s.y;
  const near = T.water.depth(px, pz) > 0 || [-3, 3].some(d => T.water.depth(px + d * cos, pz + d * sin) > 0), some = () => sim.env.random() - 0.5;
  w.level = near ? T.water.level : -Infinity;
  const [cx, cz] = T.water.current(px, pz);
  w.fx = cx; w.fy = -cz;
  waves.follow(px, pz);
  ripples.follow(px, pz);
  const R = wheels.radius / METRE, v = Math.hypot(s.vx - w.fx, s.vy - w.fy), at = hubs.map((h, i) => {
    const f = (i < 2 ? wheels.front : wheels.back) / METRE - s.origin, l = (i % 2 ? 1 : -1) * wheels.side / METRE, d = h.u + R - truck.cg, deep = near ? w.wheels[i] : 0, a = i < 2 ? s.steer : 0, spin = Math.abs(h.turn * R - s.speed());
    h.grip = deep > 0.05 ? SLICK : 1;
    return { x: px + X[0] * f + Y[0] * l + Z[0] * d, z: pz - X[1] * f - Y[1] * l - Z[1] * d, deep, cos: cos * Math.cos(a) + sin * Math.sin(a), sin: sin * Math.cos(a) - cos * Math.sin(a), spin, spray: deep > 0.02 ? Math.min(6, Math.max(0, v - 1.2) * 0.9 + Math.max(0, spin - 0.5) * 0.6) : 0, turn: h.turn * R, side: i % 2 ? -1 : 1 };
  });
  const deep = Math.max(...at.map(o => o.deep)), load = hubs.reduce((sum, h) => sum + h.load, 0), weight = truck.mass * 9.81;
  const body = Math.max(clamp(1.6 - 2 * load / weight, 0, 1), clamp((v - 2.2) / 3, 0, 1)); // slowly the water finds its way under and around the body, and only the wheels leave a wake. Afloat, or fast, the whole truck does
  water.whole += clamp(body - water.whole, -dt, dt);
  waves.step(dt, near ? { x: px, z: pz, cos, sin, wade: w, bottom: s.z + Z[2] * w.floor - T.water.level, whole: water.whole, wet: deep > 0 } : null);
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
  if (water.floats > 1 && water.floats - dt <= 1) v26Sub(sim, 'Floating: the current has the truck. RECOVER puts it back on the road', '#ffc83d', 4);
}

/** Drops and mist from the wheels. */
function splash(sim, c, T, wheels, { v, cos, sin, s, some }, dt) {
  const level = T.water.level * METRE, random = sim.env.random;
  for (const o of wheels) {
    if (o.deep < 0.03) continue;
    const spin = Math.max(0, Math.abs(o.turn) - Math.abs(s.speed()) - 0.5), under = Math.min(1, Math.max(0.12, 2.2 - 2.2 * o.deep / (2 * s.truck.wheels.radius / METRE))), hard = (v + spin * 0.7) * under, x = o.x * METRE, y = o.z * METRE;
    let n = Math.min(3, dt * Math.max(0, hard - 1.2) * 14);
    for (n = Math.floor(n) + (random() < n % 1 ? 1 : 0); n > 0; n--) { // drops: up and out to the side, a spinning wheel throws them back
      const out = o.side * (0.5 + random()) * hard * 0.24, back = -spin * 0.35 * random() * Math.sign(o.turn), up = (0.8 + random() * 1.2) * Math.min(6, 0.5 + hard * 0.42), t = (up + Math.sqrt(up * up + 2 * 9.81 * 0.4)) / 9.81;
      const fx = cos * (s.speed() * 0.45 + back) - sin * out + some(), fy = sin * (s.speed() * 0.45 + back) + cos * out + some();
      sim.env.emit('clod', { x: x + some() * 4, y: y + some() * 4, h: level + 0.5, vx: fx * METRE, vy: fy * METRE, vh: up * METRE, t: c.soil?.t || 0, land: t + 0.35, size: 0.14 + random() * random() * 0.42, turn: random(), tint: SPRAY });
    }
    if (hard > 2 && c.parts.length < 300 && random() < dt * Math.min(14, hard * 1.6)) {
      const out = o.side * hard * 4.5;
      c.parts.push({ x: x + some() * 6, y: y + some() * 6, h: level + 3, vx: c.vx * 0.2 - sin * out, vy: c.vy * 0.2 + cos * out, vh: 6 + Math.min(30, hard * 3) * random(), l: 0, m: 0.4 + random() * 0.45, r: 2 + Math.min(8, hard) * (0.3 + random() * 0.5), c: SPRAY, a: 0.68 });
    }
  }
}
