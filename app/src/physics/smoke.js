// Smoke of sliding tyres on asphalt: how much, where it leaves the tyre and how it moves on. render/smoke.js draws it. What it follows, with sources: docs/smoke.md
import { cooling } from './burnout.js';
import { CAR, WR } from './car-data.js';
import { curCar, lookOf } from './cars.js';
import { doorPsi } from './chassis.js';
import { v4pModelOf } from './drivetrain.js';
import { sizesOf, tall } from './tyre-size.js';
import { clamp } from './util.js';

const V4PU = 0.22 * 0.44704, METRE = 1 / V4PU; // metres in a game unit, as in drivetrain.js, which is not loaded yet when this line runs
export const SMOKE = {
  full: 32,               // kW of rubbing that goes into smoke at one tyre: thickness 1
  curve: 0.65, thick: 1.8, // thickness goes with this power of it, up to so much
  warm: 0.12, cool: 0.35, // s until the first smoke leaves the wheel arch, and until the last does
  wet: 0.4,               // of it on a wet road, which cools the rubber
  rate: 26, more: 16,     // puffs a second from one tyre, and so many more at full smoke
  most: 520,              // puffs in the air, with those of the car in front
  tread: 0.2, wake: 0.3,  // share of the tread's own speed that throws it out behind the tyre, and of the car's speed that its wake drags it along with
  drag: 2.4,              // 1/s: how fast the air stops it
  rise: 0.5,              // m/s that the warm cloud goes on rising
  life: [1.5, 2.4],       // s: a haze, and so much more for thick smoke
};

/** Heat of the tread, in SI units. What was measured where: docs/smoke.md */
export const HEAT = {
  smokes: 200, all: 200,   // \u00b0C where rubber starts to break down, and so much hotter all the work goes into it
  air: 25, first: 60,      // \u00b0C of the air, and of the tread when a run starts
  into: 0.5,               // share of the rubbing that goes into the tyre, the road has the rest
  store: 2450, sheds: 381, // J/K and W/K of one tread as wide and tall as this one, m2 of tread
  size: 0.275 * Math.PI * 0.69,
  rolls: 0.01,             // of the load times speed: heat from rolling alone
  grip: 1.07, fades: 0.004, // friction at 0 \u00b0C, and how much each degree takes
  soaks: 721,              // sqrt(conductivity x density x heat capacity) of tread rubber
  land: 0.7, across: 0.85, // share of the patch that is rubber and not groove, and tread width of the section width
  longest: 0.12,           // s that the same rubber stays under a locked wheel before it has worn off
  engine: 0.85,            // of the engine's power reaches the wheels
  evens: 0.25,             // s over which that power is evened out, about as long as engine and wheels go on turning by themselves
};

/**
 * How much rubber smokes, in W, and the tread's heat after dt. own: { at: \u00b0C of the whole tread }.
 * w: { v: m/s that it slides, roll: m/s of the tread around the wheel, load: N, force: N if known, or grips: 0 to 1, how much of its grip is used, tyre: { wide, tall: m, air: Pa }, cools: share of the usual cooling, if known }
 */
export function rubbed(own, w, dt) {
  const H = HEAT, { wide, tall, air } = w.tyre, size = wide * Math.PI * tall / H.size, grip = Math.max(0.4, H.grip - H.fades * own.at), force = w.force ?? grip * w.load * (w.grips ?? 1), work = force * w.v;
  own.at += (H.into * work + H.rolls * w.load * Math.abs(w.roll) - H.sheds * size * (w.cools ?? 1) * (own.at - H.air)) * dt / (H.store * size);
  if (!(work > 0)) return own.flash = 0;
  const long = w.load / (air * wide * H.across), under = Math.min(H.longest, long / Math.max(Math.abs(w.roll), 0.1)); // s that a piece of tread is on the road
  own.flash = 2 * H.into * (force / w.load) * air / H.land * w.v * Math.sqrt(under / Math.PI) / H.soaks; // a thick body whose surface is heated evenly for so long
  return work * clamp((own.at + own.flash - H.smokes) / H.all, 0, 1);
}

/** Where a puff is after so many seconds. Those without x0 fly straight on: dust, spray, splashes. Exact at any moment, so a replay needs no steps. */
export function smokeAt(p, l, out = p) {
  if (p.x0 == null) { out.x = p.x + p.vx * (l - p.l); out.y = p.y + p.vy * (l - p.l); out.h = p.h + p.vh * (l - p.l); } else {
    const gone = (1 - Math.exp(-SMOKE.drag * l)) / SMOKE.drag;
    out.x = p.x0 + p.vx * gone + p.wx * l; out.y = p.y0 + p.vy * gone + p.wy * l; out.h = p.h0 + p.vh * gone + SMOKE.rise * METRE * l;
  }
  out.l = l;
  return out;
}

/** How large a puff is: as wide as the tyre at first. It fills the wheel arch at once, stirred by the wheel, then it swells quickly, and more and more slowly. */
export const smokeSize = p => (p.x0 == null ? p.r * (1 + Math.max(0, p.l / p.m) * 1.8) : p.r * (0.1 + 0.13 * (1 - Math.exp(-14 * p.l)) + 0.32 * (1 - Math.exp(-1.5 * p.l)) + 0.15 * p.l));

/** One wheel. at: its middle [x, y], tread: how the rubber that touches the road moves over it, [x, y] in units/s, go: how the car moves there, thick: 1 is a strong car's smoke in a drift, ground: { h, sx, sy }: height of the road there and its slope. wide: of the tyre, m, along: the way its axle points. */
export function puff(random, at, tread, go, thick, ground, wide = 0.275, along = [0, 0]) {
  const v = Math.hypot(...tread) || 1, some = () => random() - 0.5, stir = (0.5 + 0.7 * thick) * METRE, side = some() * wide * METRE * 0.8, big = Math.sqrt(wide / 0.275), x = at[0] + tread[0] / v * WR * 0.75 + along[0] * side + some() * 1.6, y = at[1] + tread[1] / v * WR * 0.75 + along[1] * side + some() * 1.6, h = 1.2 + random();
  return {
    x, y, h: ground.h + h, x0: x, y0: y, h0: ground.h + h, g: ground.h, sx: ground.sx, sy: ground.sy,
    vx: go[0] * SMOKE.wake + tread[0] * SMOKE.tread + some() * 4 * stir, vy: go[1] * SMOKE.wake + tread[1] * SMOKE.tread + some() * 4 * stir, vh: (0.7 + random() * (1 + 2.6 * thick)) * METRE,
    lx: go[0] * 0.6 / (SMOKE.rate + SMOKE.more * thick), ly: go[1] * 0.6 / (SMOKE.rate + SMOKE.more * thick), // drawn out until it meets the next one
    wx: some() * METRE * 0.7, wy: some() * METRE * 0.7, l: 0, m: (SMOKE.life[0] + SMOKE.life[1] * Math.min(thick, 1.1)) * (0.75 + 0.45 * random()), r: (1.5 + 1.1 * thick) * big * (0.75 + 0.5 * random()) * METRE, c: WHITE, a: (0.15 + 0.85 * thick) * (0.35 + 1.1 * random()), // it comes in gusts
  };
}
const WHITE = [0.93, 0.93, 0.94], BREEZE = -3.2; // m/s across the Drag Strip, away from the other lane: a burnout stands still in its own smoke, and on a windless day nobody would see the car

/**
 * The smoke of one car in this step. parts: where it goes. own: what is kept between steps, an empty object at first.
 * car: { x, y, a, vx, vy, av, car, gh, gp, gr }, slides: for each wheel (front right, front left, back right, back left) what rubbed() needs and over: the speed of its tread over the road, forwards and to the right in units/s; or nothing where it is in the air
 */
export function smokeOf(sim, parts, own, car, slides, dt) {
  const shape = car.car || own.car || CAR;
  own.tread ||= [0, 1, 2, 3].map(() => ({ at: HEAT.first, thick: 0, due: 0 }));
  const kind = Math.sqrt(sim.P.smoke || 1) * (sim.save.wx.sky === 'rain' ? SMOKE.wet : 1);
  for (let i = 0; i < 4; i++) {
    const w = slides[i], t = own.tread[i], want = w ? Math.min(SMOKE.thick, (rubbed(t, w, dt) / 1000 / SMOKE.full) ** SMOKE.curve * kind) : 0;
    t.thick += (want - t.thick) * Math.min(1, dt / (want > t.thick ? SMOKE.warm : SMOKE.cool));
    if (want <= 0 || t.thick < 0.03) { t.due = 0; continue; }
    giveOff(sim.env.random, parts, t, i, car, shape, w.over, w.tyre.wide, dt, own.breeze);
  }
}
/** The puffs that leave tyre i in this step. t: { thick, due: part of a puff that is left over }, over: as in smokeOf(), wide: of the tyre, m. */
export function giveOff(random, parts, t, i, car, { len = 52, wid = 22 }, over, wide, dt, breeze) {
  const ca = Math.cos(car.a), sa = Math.sin(car.a), gp = car.gp || 0, gr = car.gr || 0, { thick } = t, f = len * (i < 2 ? 0.3 : -0.3), r = (i % 2 ? -1 : 1) * (wid / 2 - 2);
  t.due += (SMOKE.rate + SMOKE.more * thick) * dt;
  for (; t.due >= 1; t.due--) {
    if (parts.length >= SMOKE.most) continue;
    const back = random() * dt, x = car.x + ca * f - sa * r, y = car.y + sa * f + ca * r, go = [car.vx - car.av * (sa * f + ca * r), car.vy + car.av * (ca * f - sa * r)];
    parts.push(puff(random, [x - go[0] * back, y - go[1] * back], [ca * over[0] - sa * over[1], sa * over[0] + ca * over[1]], go, thick, { h: (car.gh || 0) + Math.tan(gp) * f + Math.tan(gr) * r, sx: Math.tan(gp) * ca - Math.tan(gr) * sa, sy: Math.tan(gp) * sa + Math.tan(gr) * ca }, wide, [-sa, ca]));
    if (breeze) parts.at(-1).wy += breeze * METRE;
  }
}

/** The tyres on a car, [front, back], and its engine's power in W. air: their pressure against that on the door. */
export function rubberOf(sim, car, air = [1, 1], more = 1) {
  const { now } = sizesOf(car.id, car.pkg?.mesh?.wheels || [], lookOf(sim, car)), psi = doorPsi(car);
  return { tyres: [now.front, now.back].map((size, i) => ({ wide: size[0] / 1000, tall: tall(size) / 1000, air: psi[i] * air[i] * 6895 })), engine: v4pModelOf(sim, car).hp * 745.7 * more };
}

/**
 * Rubbing takes energy, and there are only two places it can come from: the engine and what the car loses in speed and height. Drift helps weak cars to spin their wheels and keep their speed, more than their engines could; their smoke only gets what is really there.
 * own: keeps the car's energy between steps. m: kg, v: m/s, h: m, gas: 0 to 1. Gives each wheel v: how fast it slides, cut to that power.
 */
export function powered(own, slides, { m, v, h = 0, engine, gas }, dt) {
  const has = m * (v * v / 2 + 9.81 * h), lost = clamp(((own.energy ?? has) - has) / dt, -3e6, 3e6); // W, no more than the hardest braking: a crash is not rubbing
  own.energy = has;
  own.gives = (own.gives ?? 0) + (engine * HEAT.engine * gas + lost - (own.gives ?? 0)) * Math.min(1, dt / HEAT.evens);
  let asks = 0;
  for (const w of slides) if (w) { w.v = Math.hypot(...w.over) * V4PU; asks += (w.force ?? 0.7 * w.load * (w.grips ?? 1)) * w.v; }
  const part = clamp(own.gives / (asks || 1), 0, 1);
  for (const w of slides) if (w) w.v *= part;
  return slides;
}

/** What the four treads of the player's car do. vf, vl: its speed forwards and to the right. */
export function slidesOf(sim, c, vf, vl, inp, dt) {
  const S = c.w46, road = c.feel, own = c.smoke, car = own.car = c.car || curCar(sim), av = c.av || 0;
  if (!S?.load) return [];
  own.breeze = c.dg ? BREEZE : 0;
  if (own.for !== c.chassis || !own.rubber) { own.for = c.chassis; own.rubber = rubberOf(sim, car, c.chassis?.air, c.v4pE?.p); } // the chassis is made again when anything is tuned
  const turned = c.d46 || 0, cd = Math.cos(turned), sd = Math.sin(turned);
  return powered(own, [0, 1, 2, 3].map(i => {
    const load = S.load[i], front = i < 2, roll = (road ? S.w : S.each)?.[i] ?? S.w[i >> 1], grips = Math.min(1, S.slip[i]); // up to the best slip the force still grows
    if (!(load > 50)) return undefined;
    const x = vf - av * (i % 2 ? -1 : 1) * (car.wid / 2 - 2), y = vl + (front ? 1 : -1) * av * car.len * 0.3, r = roll / V4PU; // how this wheel moves over the road
    return { over: front ? [x - r * cd, y - r * sd] : [x - r, y], roll, load, force: road ? Math.hypot(road.along[i], road.aside[i]) : undefined, grips, tyre: own.rubber.tyres[i >> 1], cools: c.dg ? cooling(vf * V4PU, roll) : 1 };
  }), { m: +sim.P.mass || 1500, v: Math.hypot(vf, vl) * V4PU, h: (c.gh || 0) * V4PU, engine: own.rubber.engine, gas: inp.throttle }, dt);
}
