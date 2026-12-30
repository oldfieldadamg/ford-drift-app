// Low range: the switch between the two models of a truck. In high range it drives as before (step.js, jumps.js, tyres-sim.js); in low range, and always on a rock trail (T.rocks) and at the river (T.crawl), crawler.js drives it.
// A transfer case only goes into low when the truck hardly moves, so the models change places while it stands. This file also has the driver's feet: soft gas, a hold on hills, and reverse on a new press of the brake.
import { CRAWLERS, createCrawler, shod } from './crawler.js';
import { v27Collide } from './collide.js';
import { v4pState } from './drivetrain.js';
import { engBurst, shakeView, toast, v26Sub } from './events.js';
import { LANDS, blow, pressed } from './hurt.js';
import { conesStep } from './pad.js';
import { v26Step } from './score.js';
import { FEAT, V48_LIQ, terrainAt, v48LiqStep } from './terrain.js';
import { ageParticles, clock, readInput, stageProgress } from './step.js';
import { trackQuery } from './track.js';
import { trailStep } from './trails.js';
import { NONE, gear } from './parts.js';
import { AS_SOLD } from './tyre-kinds.js';
import { CHANGES, PRESSURES } from './tyre-pressure.js';
import { DIRT, ROCK } from './friction.js';
import { v45Lock } from './tyres.js';
import { scrape } from './scrape.js';
import { belly, front } from './mud.js';
import { bellyOn, frontOn } from './snow.js';
import { bodyMarks } from './body-marks.js';
import { POWDER, SOILS, groundAt, numberOf, softAt, soilStep } from './soil.js';
import { enter, wade } from './wading.js';
import { clamp, wrapPi } from './util.js';
import { v26WxGrip } from './weather.js';

const V4PU = 0.22 * 0.44704, METRE = 1 / V4PU, RATE = 960, SLOW = 1.35; // V4PU: metres in a game unit, as in drivetrain.js, which is not loaded yet when this line runs. SLOW: 3 mph, the most at which the transfer case shifts
const STANDS = 0.25; // m/s
const TILT = 0.8; // steepest the truck may stand to go back to the other model: the upright part of its roof's direction
const PAST = 6 * Math.PI / 180; // at speed this much further than the bend the grip allows is as much as the front tyres can use

/** Does this car have a low range here? */
export const hasLow = (sim, c = sim.G, T = c && sim.TRACK_DEFS[c.track]) => !!T && !sim.as48 && (T.surf === 'dirt' || !!T.rocks) && c.gm !== 'drag' && Object.hasOwn(CRAWLERS, (c.car || {}).id);
/** low, high, or undefined without a transfer case. */
export const rangeOf = c => (c.low ? c.low.range : undefined);

const CELL = 0.8, SIDE = 32, KEEP = 1500; // game units: the ground is worked out every 8 cm, where a wheel comes by, and kept
/** Height of the ground at a point in metres (y to the left), from the same place as the picture. The heights stay with the track for the next run. Nothing else may: whatever the track holds on to stays in memory, and a run has 12 MB of soil and water. */
function hardOf(T, hint) {
  if (T.crawlGround?.elev !== T.elev) T.crawlGround = { elev: T.elev, tiles: new Map() };
  const own = T.crawlGround, { tiles } = own;
  let near = hint(), tile, ti, tj, under = T.endless?.under;
  const corner = (i, j) => {
    if (T.endless && T.endless.under !== under) { ti = undefined; if (own.under !== (under = T.endless.under)) { own.under = under; tiles.clear(); } } // into a cave or out of it: another ground at the same place
    const a = Math.floor(i / SIDE), b = Math.floor(j / SIDE);
    if (a !== ti || b !== tj) {
      const key = a * 65536 + b;
      tile = tiles.get(key);
      if (!tile) { if (tiles.size > KEEP) tiles.clear(); tiles.set(key, tile = new Float32Array(SIDE * SIDE).fill(NaN)); near = hint(); }
      ti = a; tj = b;
    }
    const k = (j - b * SIDE) * SIDE + i - a * SIDE, h = tile[k];
    return h === h ? h : tile[k] = terrainAt(T, i * CELL, j * CELL, near).h / METRE;
  };
  return (x, y) => {
    const fx = x * METRE / CELL, fy = -y * METRE / CELL, i = Math.floor(fx), j = Math.floor(fy), u = fx - i, v = fy - j;
    return (corner(i, j) * (1 - u) + corner(i + 1, j) * u) * (1 - v) + (corner(i, j + 1) * (1 - u) + corner(i + 1, j + 1) * u) * v;
  };
}

/** The same with the ruts of this run in it, see soil.js. */
function groundOf(c, T) {
  const hard = hardOf(T, () => c.gi);
  return (x, y, dx = 0, dy = 0) => hard(x, y) - (c.soil ? softAt(c, (x - dx) * METRE, (dy - y) * METRE) / METRE : 0);
}
/** The wheels of a truck or a trailer, as soil.js wants them. */
function feetIn(c, T, s, hard) {
  const { X, Y, Z, hubs, truck } = s, { wheels, towed } = truck, flat = Math.hypot(X[0], X[1]) || 1, up = truck.cg - wheels.radius / METRE, edge = truck.tyre.width / 2, side = edge + 0.12, R = wheels.radius / METRE;
  /** How deep the lower edge of a tyre stands in the ground beside it, m, square to the slope. way: 1 is to the right of the way it points, on the map. falls: from below. */
  const beside = (i, h, way, falls) => {
    if (!(h.load > 0)) return 0;
    const f = (!towed && i < 2 ? wheels.front : wheels.back) / METRE - s.origin, l = (i % 2 ? 1 : -1) * wheels.side / METRE, d = h.u - up - R + h.give, on = (k, out) => X[k] * f + Y[k] * (l - way * out) + Z[k] * d;
    return clamp((hard(s.x + on(0, edge), s.y + on(1, edge)) - softAt(c, (s.x + on(0, side)) * METRE, -(s.y + on(1, side)) * METRE) / METRE - s.z - on(2, edge)) / Math.hypot(1, falls), 0, R); // the ruts and heaps out there, on the slope as it is here
  };
  return hubs.map((h, i) => {
    const f = (!towed && i < 2 ? wheels.front : wheels.back) / METRE - s.origin, l = (i % 2 ? 1 : -1) * wheels.side / METRE, d = h.u - up, a = !towed && i < 2 ? s.steer : 0;
    const rx = X[0] * f + Y[0] * l + Z[0] * d, ry = X[1] * f + Y[1] * l + Z[1] * d, rz = X[2] * f + Y[2] * l + Z[2] * d, hx = (s.x + rx) * METRE, hy = -(s.y + ry) * METRE;
    const cx = (X[0] * Math.cos(a) - X[1] * Math.sin(a)) / flat, cy = -(X[1] * Math.cos(a) + X[0] * Math.sin(a)) / flat;
    const down = R - h.give, off = down * METRE * (Z[1] * cx + Z[0] * cy); // on a side slope it stands beside the place under its hub
    const x = hx - off * cy, y = hy + off * cx;
    return { x, y, on: terrainAt(T, x, y, c.gi), load: h.load / 1000, give: h.give, turn: h.turn * (wheels.radius / METRE - h.give), vx: s.vx + s.wy * rz - s.wz * ry, vy: -(s.vy + s.wz * rx - s.wx * rz), cx, cy, touches: h.load > 200, push: Math.abs(h.ploughs) / truck.mass / 9.81, falls: way => (hard(s.x + rx, s.y + ry) - hard(s.x + rx - way * cy, s.y + ry - way * cx)) / Math.hypot(cx, cy), beside(way) { return beside(i, h, way, this.falls(way)); } };
  });
}
/** Ruts under the wheels, holes under spinning ones, and what they cost. */
function soften(sim, c, T, s, dt) {
  const { X, Y, Z, hubs, truck } = s, { tow } = c, hard = hardOf(T, () => c.gi), under = feetIn(c, T, s, hard), all = tow ? hubs.concat(tow.hubs) : hubs;
  if (tow) under.push(...feetIn(c, T, tow, hard));
  const nose = Math.tan(c.gp), tilt = Math.tan(c.gr), ca = Math.cos(c.a), sa = Math.sin(c.a);
  const { hold } = soilStep(sim, c, T, dt, under, [ca * nose - sa * tilt, sa * nose + ca * tilt], !!T.ground); // its climb is left out: the wheels meet the walls of the ruts themselves
  s.soft = hold * 1000;
  if (tow) gear.dirt(sim, c, tow, under, dt);
  if (tow) { const [r, l] = c.soil.wheels.slice(4); tow.soft = (r.costs + l.costs) * 1000; s.soft -= tow.soft; }
  bodyMarks(c.car.id, s, c.soil.map, hard, (px, py) => groundAt(sim, T, px, py, terrainAt(T, px, py, c.gi)), numberOf, c.soil.scatter);
  all.forEach((h, i) => { const own = c.soil.wheels[i]; h.wall = own.wall; h.held = own.held; h.mud = own.pull !== undefined; h.falls = h.mud ? own.falls * own.stands : 0; h.leans = h.mud ? own.leans * own.stands : 0; h.drift[0] = h.drift[1] = 0; });
  s.bed = T.ground ? bedOf(c, s, T.ground) : null;
  const tread = sim.P.kit?.loose || 1; // on earth. On rock, sand and gravel no difference between treads was measured
  if (T.rocks) all.forEach((h, i) => { h.grip = c.soil.wheels[i].ground.deep ? DIRT / ROCK * tread : 1; });
  else if (T.ground) all.forEach((h, i) => { h.grip = h.dry = (c.soil.wheels[i].pull ?? (c.soil.wheels[i].grips || c.soil.wheels[i].ground.grip) * (isEarth(c.soil.wheels[i].ground.soil) && c.soil.wheels[i].ground.deep ? tread : 1)) / DIRT; });
}
const isEarth = soil => soil === SOILS.loam || soil === SOILS.red;
const NOTHING = { up: 0, drag: 0 }, PLACES = 9, ENDS = 15, BUMPER = 0.25, FIRST = [3, 4, 5]; // places under the truck in crawler.js that lie on the mud, and which of them are its front edge; the bumpers come after them, up to ENDS, m2 each
/** Deep runny mud or snow under a truck: it carries the skid plates only as far as it is strong, clings to them, and the front edge pushes it along. */
function bedOf(c, s, at) {
  const { wheels } = c.soil, wet = wheels.filter(w => (w.ground.soil.wet || w.ground.soil.snow) && w.ground.deep > 0.05);
  if (wet.length < 3) return null;
  const { soil } = wet[0].ground, { truck } = s, wide = truck.width * 0.8, each = 1000 * wide * (truck.wheels.front - truck.wheels.back) / METRE / PLACES, v = Math.max(0, s.speed());
  const under = Array.from({ length: ENDS }, (_, i) => { const p = s.points[i], [x, y] = [0, 1].map(k => s.X[k] * p[0] + s.Y[k] * p[1] + s.Z[k] * p[2]); return at((s.x + x) * METRE, -(s.y + y) * METRE).deep; }); // down to solid ground: a ridge between two ruts can hold the truck up
  return (deep, i) => {
    if (i >= ENDS) return null;
    const all = under[i], { up, drag } = soil.snow ? all > 0.02 ? bellyOn(Math.min(deep, all), all, soil.fresh) : NOTHING : belly(soil, Math.min(deep, all));
    if (i >= PLACES) return { under: under[i], up: up * 1000 * BUMPER, drag: drag * 1000 * BUMPER };
    return { under: under[i], up: up * each, drag: drag * each + (FIRST.includes(i) ? (soil.snow ? all > 0.02 ? frontOn(Math.min(deep, all), all, soil.fresh) : 0 : front(soil, deep, v) * deep) * 1000 * wide / 3 : 0) };
  };
}

/** At the start of a run. */
export function lowStart(sim, c, T) {
  if (hasLow(sim, c, T)) c.low = { range: T.rocks ? 'low' : 'high', ask: false, lockers: 0, gas: 0, brake: 0, hold: true, still: 0, pressed: 0, psi: PRESSURES[T.air || 0], air: T.air || 0, tows: tows(sim, c) };
  c.tow = null;
}
/** Does crawler.js drive the truck now? */
export const crawls = (c, T) => !!c.low && (c.low.range === 'low' || !!T.rocks || !!T.crawl || c.low.tows);
/** Does it pull the trailer here? On trails and against the clock. In drifts and races it stays at camp. */
export const tows = (sim, c) => c.gm === 'ta' && !!sim.P.kit?.on.includes('trailer');
/** The trailer was bought or left behind in the middle of a run. */
export function hook(sim, c, T) {
  const { low } = c, now = tows(sim, c);
  if (!low || low.tows === now) return;
  low.tows = now;
  if (!c.crawl) return;
  if (now) couple(c, T); else { c.tow = c.crawl.tow = c.crawl.ball = null; if (!crawls(c, T)) leave(c); }
}

/** The player asks for the other range. */
export function askRange(sim) {
  const c = sim.G, low = c?.low;
  if (sim.mode !== 'play' || !c) return;
  if (!low) { v26Sub(sim, 'Low range: Bronco or Raptor R, on dirt', '#cfe3ff', 2.5); return; }
  low.ask = !low.ask;
  if (low.ask && !tryRange(sim, c, sim.TRACK_DEFS[c.track])) v26Sub(sim, c.crawl && c.crawl.Z[2] < TILT ? 'Too steep here to change range' : `Slow down to 3 mph for ${low.range === 'low' ? 'high' : 'low'} range`, '#ffc83d', 2.5);
}
/** The next setting of the lockers: open, back, back and front, as far as the truck has them. */
export function nextLocker(sim) {
  const c = sim.G, low = c?.low;
  if (sim.mode !== 'play' || !low) return;
  if (!c.crawl) { v26Sub(sim, 'The lockers work in low range', '#cfe3ff', 2.5); return; }
  low.lockers = (low.lockers + 1) % (c.crawl.truck.lockers.length + 1);
  lock(c);
  toast(sim, ['DIFFS OPEN', 'REAR LOCKED', 'BOTH LOCKED'][low.lockers], low.lockers ? '#ffc83d' : '#cfe3ff');
}
function lock(c) { c.crawl.truck.lockers.forEach((axle, i) => { c.crawl.lockers[axle] = i < c.low.lockers; }); }

/** The next tyre pressure: road, trail, sand, and road again. It works in both ranges, also while the truck rolls, as with a system on board. */
export function nextPressure(sim) {
  const c = sim.G, low = c?.low;
  if (sim.mode !== 'play' || !low) return;
  low.air = (low.air + 1) % PRESSURES.length;
  toast(sim, `${low.air ? 'AIR DOWN' : 'AIR UP'}: ${PRESSURES[low.air]} PSI`, low.air ? '#ffc83d' : '#cfe3ff');
}
/** Air goes in or out. */
export function breathe(c, dt) {
  const { low } = c, to = PRESSURES[low.air];
  low.psi += clamp(to - low.psi, -CHANGES * dt, CHANGES * dt);
  if (c.crawl && c.crawl.psi !== low.psi) { c.crawl.inflate(low.psi); c.tow?.inflate(low.psi); }
}

/** Shifts if the truck is slow enough. Says whether it did. */
export function tryRange(sim, c, T) {
  const { low } = c;
  if (Math.hypot(c.vx, c.vy) * V4PU > SLOW || c.air || c.ro || c.crawl && !T.rocks && c.crawl.Z[2] < TILT) return false;
  low.ask = false;
  low.range = low.range === 'low' ? 'high' : 'low';
  if (c.crawl) c.crawl.range = low.range;
  if (!crawls(c, T)) leave(c);
  toast(sim, low.range === 'low' ? 'LOW RANGE' : 'HIGH RANGE', '#7fe08a');
  return true;
}

function take(sim, c, T) {
  const { P } = sim, s = c.crawl = createCrawler(gear.equipped(shod(CRAWLERS[c.car.id], P.size || AS_SOLD, P.kit || NONE), c.car.id, P.kit), METRE, groundOf(c, T), hardOf(T, () => c.gi)), { low } = c, r = s.truck.wheels.radius;
  s.place(c.x / METRE, -c.y / METRE, -c.a, clamp((c.vx * Math.cos(c.a) + c.vy * Math.sin(c.a)) * V4PU, -SLOW, SLOW));
  s.range = low.range;
  s.inflate(low.psi);
  if (T.water) enter(c, T, s);
  lock(c);
  for (const h of s.hubs) h.angle = c.spin * 3.74 / r; // 3.74: the wheel radius that c.spin counts with
  c.tow = null;
  if (low.tows) couple(c, T);
  Object.assign(low, { gas: 0, brake: 0, hold: true, still: 0, tipped: 0, lost: 0, scraped: 0 });
  Object.assign(c, { roll: 0, pitch: 0, heave: 0, rollV: 0, pitchV: 0, heaveV: 0, bodyZ: 0, bodyP: 0, bodyR: 0, wheels: null, air: false, ro: null, pl: null, pr: null, slip: 0, drifting: false, sq: null, lean: 0 });
}
/** The trailer behind the truck, straight or, where something is in its way, to one side. */
function couple(c, T) {
  c.tow = gear.tow(c.crawl, c.car.id, groundOf(c, T), hardOf(T, () => c.gi), T);
  c.tow.inflate(c.low.psi);
  if (T.water) enter(c, T, c.crawl, c.tow);
}
/** Back to the model of high range: it finds its own height and starts with its springs at rest. */
function leave(c) {
  c.rope = c.tow = null;
  c.spin = c.spinR = c.crawl.hubs[0].angle * c.crawl.truck.wheels.radius / 3.74;
  Object.assign(c, { crawl: null, z: null, vz: 0, wheels: null, w46: null, w46air: false, pvf: 0, v4pspin: false, v4px: null });
  if (c.v4pS) c.v4pS = v4pState();
}

const FIRM = 0.85; // of the brake pedal: pressed this far at a standstill, the brakes hold the truck by themselves. Less than that, they do what the foot does, so that the truck can be let down a slope bit by bit
const WAITS = 0.4; // seconds without pedals and without moving, after which a press of the brake is reverse
/** The pedals of the player, as a driver's feet press them. Returns { gas, brake }: how far each is down, 0 to 1. What that does: truck-pedals.js. */
function feet(low, s, inp, dt) {
  const v = s.speed(), crawl = low.range === 'low', slow = Math.abs(v) < STANDS;
  const pressed = inp.brake > 0 && !low.pressed;
  low.pressed = inp.brake > 0;
  if (pressed && slow && (low.hold || low.still > WAITS) && !(inp.throttle > 0) && !s.back) { s.back = true; s.gear = 0; } // standing: a new press of the brake is reverse. Not while the truck creeps down on the brake
  if (s.back && inp.throttle > 0 && slow) { s.back = false; low.gas = 0; }
  const go = s.back ? inp.brake : inp.throttle, stop = Math.max(s.back ? inp.throttle : inp.brake, inp.hand ? 1 : 0);
  low.still = Math.abs(v) < 0.1 && !(go > 0) && !(stop > 0) ? low.still + dt : 0;
  low.gas += clamp(go - low.gas, -6 * dt, (crawl ? 1.2 : 2.5) * dt);
  low.brake += clamp(stop - low.brake, -8 * dt, (crawl ? 3 : 5) * dt);
  if (s.rope && !(stop > 0)) low.hold = false; // the winch holds the truck
  else if (low.brake > FIRM && Math.abs(v) < 0.1 || s.Z[2] < 0.35 && !(go > 0)) low.hold = true; // as a truck's Auto Hold does. On its side the driver stands on the brake too
  if (low.hold && low.gas > 0.02 && !(stop > 0)) { // it lets go as soon as the engine carries the truck, so that it does not roll back
    const way = s.back ? -1 : 1;
    if (way * s.drive >= (s.truck.mass + (s.tow ? s.tow.truck.mass : 0)) * 9.81 * s.X[2] * way * s.truck.wheels.radius / METRE || low.gas > 0.9) low.hold = false;
  }
  return { gas: low.gas, brake: Math.max(low.brake, low.hold ? 1 : 0) };
}

/** One step of a run with crawler.js, in place of drive() and what goes with it. */
export function crawlStep(sim, c, T, dt) {
  if (!c.crawl) take(sim, c, T);
  const s = c.crawl, { low } = c, { truck, hubs } = s, inp = readInput(sim), wait = c.cd > 0;
  c.gas = inp.throttle;
  if (clock(sim, c, inp, dt)) return;
  if (wait) low.hold = true;
  const tq = trackQuery(sim, T, c.x, c.y), on = c.on = tq.d < T.width / 2 + 14;
  if (stageProgress(sim, c, T, tq, on, dt)) return;

  const pedals = feet(low, s, inp, dt);
  const want = inp.steer - c.steer, v = s.speed(), base = (truck.wheels.front - truck.wheels.back) / METRE;
  c.steer += clamp(want, -3.5 * dt, 3.5 * dt);
  const tread = sim.P.kit?.loose || 1;
  s.grip = (T.rocks ? ROCK : T.ground ? DIRT : DIRT * tread) * v26WxGrip(sim, c, on, true) * (c.liq ? V48_LIQ[c.liq].grip : 1);
  const lock = truck.lock * Math.PI / 180, useful = Math.min(lock, Math.atan(base * s.grip * 9.81 / Math.max(v * v, 0.1)) + PAST);
  s.drags = c.hurt?.drag;
  const angle = (c.hurt ? (c.hurt.toe[0] + c.hurt.toe[1]) / 2 : 0) + c.steer * (sim.save.opts.sss === false ? lock : useful + (lock - useful) * Math.abs(c.steer)); // full steering is full lock at every speed, as in a real truck; half of it stays near what the tyres can use
  s.manual = sim.save.opts.gears === 'manual';
  s.free = !!truck.loose && low.range === 'low' && Math.abs(v) < 8.9; // the front anti-roll bar, up to 20 mph
  const n = Math.max(1, Math.round(dt * RATE));
  const { tow } = c;
  if (tow) { tow.grip = s.grip; gear.beside(T, tow, dt / n); }
  const holds = tow && !(tow.rest > 0) ? pedals.brake : 0; // just hitched its wheels are free for a second, so that the truck sinks under its weight: locked ones would prop it up
  if (tow && tow.rest > 0) tow.rest -= dt;
  for (let i = 0; i < n; i++) { s.step(dt / n, pedals.gas, pedals.brake, -angle); if (tow) tow.step(dt / n, 0, holds, 0); }
  c.gas = pedals.gas && s.load; // for the sound: how hard the engine works, in reverse too

  show(c, T, s, angle / v45Lock(sim));
  soften(sim, c, T, s, dt);
  if (T.water) wade(sim, c, T, s, dt, tow);
  if (c.rope) gear.winchStep(sim, c);
  const was = [c.x, c.y, c.vx, c.vy, c.av], edge = 60;
  for (const [k, u, most] of [['x', 'vx', T.ww - edge], ['y', 'vy', T.wh - edge]]) if (c[k] < edge || c[k] > most) { c[k] = clamp(c[k], edge, most); c[u] = 0; }
  if (c.cones.length) conesStep(sim, c, dt);
  v48LiqStep(sim, c, T, dt);
  if (T.park) trailStep(sim, c, T, dt);
  if (T.endless) T.endless.step(sim, c, T, dt);
  v27Collide(sim, c, T, dt); // walls and things push the truck on the map
  s.x += (c.x - was[0]) / METRE; s.y -= (c.y - was[1]) / METRE; if (tow) { tow.x += (c.x - was[0]) / METRE; tow.y -= (c.y - was[1]) / METRE; } s.vx += (c.vx - was[2]) * V4PU; s.vy -= (c.vy - was[3]) * V4PU; s.wz -= c.av - was[4];
  c.sp = Math.hypot(s.vx, s.vy, s.vz) * METRE;

  Object.assign(c, { braking: pedals.brake > 0.05, hand: inp.hand, boosting: false, gear: s.back ? 0 : s.gear + 1, v4px: s.rpm / truck.redline, v4pspin: false, slip: 0, drifting: false, pvf: v * METRE });
  feel(sim, c, T, s, low, dt);
  v26Step(sim, c, T, dt, inp, tq, on, 0, v * METRE, true);
  if (sim.mode === 'play') ageParticles(c, dt);
}

/** Writes the truck into the state of the run, in game units. */
function show(c, T, s, steer) {
  const [x, y, z] = s.middle(), { X, Y, Z, hubs } = s, flat = Math.hypot(X[0], X[1]);
  c.x = x * METRE; c.y = -y * METRE; c.z = z * METRE;
  if (flat > 0.05) c.a += wrapPi(-Math.atan2(X[1], X[0]) - c.a); // a truck on its nose points nowhere on the map
  c.gp = Math.asin(clamp(X[2], -1, 1));
  c.gr = Math.atan2(-Y[2], Z[2]);
  c.vx = s.vx * METRE; c.vy = -s.vy * METRE; c.vz = s.vz * METRE; c.av = -s.wz;
  c.vsteer = steer;
  const q = terrainAt(T, c.x, c.y, c.gi), liq = (FEAT[q.ty] || {}).liq;
  c.gi = q.i; c.gh = q.h; c.fh = 0; c.liq = liq || null;
  c.spin = c.spinR = hubs[0].angle * s.truck.wheels.radius / 3.74;
  hubs.forEach((h, i) => { c[`hub${i}`] = h.u * METRE; c[`turn${i}`] = h.angle; });
}

/** What the driver feels, hears and sees of it: dust from spinning wheels, steel on rock, a truck on its side. */
function feel(sim, c, T, s, low, dt) {
  const some = () => sim.env.random() - 0.5, snow = c.soil?.wheels[0].ground.soil.snow, dust = snow ? POWDER : T.rocks || c.soil?.wheels[0].ground.soil === SOILS.red ? [0.72, 0.52, 0.38] : [0.62, 0.52, 0.36], ca = Math.cos(c.a), sa = Math.sin(c.a), { wheels } = s.truck;
  s.hubs.forEach((h, i) => {
    if (h.load < 300 || h.slip < 1.2 || s.water?.wheels[i] > 0.05 || c.parts.length > 300 || sim.env.random() > dt * 30 * Math.min(1, h.slip / 5)) return;
    const f = i < 2 ? wheels.front : wheels.back, l = (i % 2 ? -1 : 1) * wheels.side;
    if (c.soil?.wheels[i].ground.soil.sticky) { c.parts.push({ x: c.x + ca * f - sa * l, y: c.y + sa * f + ca * l, h: c.z + 3 + c.gp * f, vx: c.vx * 0.5 - ca * h.slip * 5 + some() * 16, vy: c.vy * 0.5 - sa * h.slip * 5 + some() * 16, vh: 8 + Math.min(20, h.slip * 3) * sim.env.random(), l: 0, m: 0.25 + sim.env.random() * 0.3, r: 2 + sim.env.random() * 3, c: SOILS.mud.tint, a: 0.7 }); return; } // mud does not raise dust, but a brown spray
    c.parts.push({ x: c.x + ca * f - sa * l, y: c.y + sa * f + ca * l, h: c.z + 1 + c.gp * f, vx: c.vx * 0.2 - ca * h.slip * 3 + some() * 12, vy: c.vy * 0.2 - sa * h.slip * 3 + some() * 12, vh: 5 + sim.env.random() * 8, l: 0, m: 0.5 + sim.env.random() * 0.6, r: 3 + sim.env.random() * 4, c: dust, a: snow ? 0.4 : 0.8 });
  });
  scrape(sim, c, T, s, dt);
  low.scraped = Math.max(0, low.scraped - dt);
  if (s.knock > 0.25 && !low.scraped) { low.scraped = 0.3; engBurst(sim, 140 + sim.env.random() * 90, 0.9, 0.16, Math.min(0.9, s.knock * 0.5)); shakeView(sim, (s.knock - 1) * 0.2); }
  s.knock = 0;
  pressed(sim, c, s.hubs.map(h => h.over), Math.max(...s.hubs.map(h => h.load)) / (s.truck.mass * 9.81 / 4), LANDS.takes.low, s.belly); s.hubs.forEach(h => { h.over = 0; }); s.belly = 0;
  if (s.blow.v > 0 && (low.blown = (low.blown || 0) + dt) > 0.06) { blow(sim, s.blow.n, s.blow.way); s.blow = { v: 0 }; low.blown = 0; } // the hardest corner of those that come down together
  if (c.tow) towed(sim, c, low, dt);
  const lost = !!s.truck.lockers[low.lockers] && Math.abs(s.speed()) < 0.2 && s.hubs.some(h => h.slip > 1.5); // a wheel turns in the air and the truck does not move
  low.lost = lost ? low.lost + dt : 0;
  if (low.lost > 2.5 && low.lost - dt <= 2.5) v26Sub(sim, 'A wheel spins in the air: lock the differentials (K, or LOCK)', '#ffc83d', 4);
  low.tipped = s.Z[2] < 0.45 && c.sp < 15 ? low.tipped + dt : 0;
  if (low.tipped > 0.8 && low.tipped - dt <= 0.8) v26Sub(sim, 'On its side: RECOVER puts it back on its wheels', '#ff8a3d', 4);
}

/** The trailer: its own knocks on rock, metal on metal where it folds against the truck, and on its side. */
function towed(sim, c, low, dt) {
  const { tow } = c, { link } = tow, fold = Math.max(0, link.knock - 0.15) * 1.5, bump = Math.max(tow.knock * 0.8, fold);
  if (bump > 0.25 && !low.scraped) { low.scraped = 0.3; engBurst(sim, 110 + sim.env.random() * 70, 0.8, 0.18, Math.min(0.8, bump * 0.45)); }
  if (link.knock > 0.05 && !(low.folded > 0)) { low.folded = 8; v26Sub(sim, 'Jackknifed: pull forward to straighten the trailer', '#ffc83d', 3.5); }
  low.folded = Math.max(0, (low.folded || 0) - dt);
  tow.knock = link.knock = 0;
  low.over = tow.Z[2] < 0.45 && c.sp < 15 && low.tipped <= 0 ? (low.over || 0) + dt : 0;
  if (low.over > 0.8 && low.over - dt <= 0.8) v26Sub(sim, 'The trailer is on its side: RECOVER puts it back on its wheels', '#ff8a3d', 4);
}

/** Gears by hand: 1 up, -1 down. */
export function shiftLow(c, dir) {
  const s = c.crawl;
  if (!s.manual || s.back) return;
  const g = clamp(s.gear + dir, 0, s.most);
  if (g !== s.gear) { s.gear = g; s.shifting = 0.25; }
}
