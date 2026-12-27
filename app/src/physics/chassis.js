// Springs, anti-roll bars and differential of each car on asphalt outside Drift, and what a tyre makes of the load they put on it.
// A tyre pressed twice as hard does not grip twice as hard. So an axle that carries more of the lean grips less, and that is how springs, bars and weight decide which end of a car lets go first.
// Every car as it comes keeps its published figures: only what differs from that counts. Sources and what is our own choice: docs/suspension.md. SI units. Wheels as in road.js.
import { CAR, WR } from './car-data.js';
import { V4PU, V4P_G as G, v4pAutoCls, v4pModelOf, v4pWd } from './drivetrain.js';
import { GRIP, skidpad } from './grip.js';
import { v46Geo } from './tyres-sim.js';
import { clamp } from './util.js';

// The game gives every car 25% more grip in bends than its test (GRIP). A Mustang would then corner with its inner front wheel in the air, and nothing on that axle would matter any more.
// So a car leans as at the pull of its test: at its limit it stands on its wheels as the real one does at the real limit, and springs, bars and weight do what they do there.
const asTested = a => a / GRIP;
export const CHASSIS = {
  sense: 0.2,             // grip per newton falls with the load to this power: 13% less at twice the load
  arms: 0.2,              // share of the lean that goes through the suspension arms at once, without moving the body
  above: 0.05,            // the front carries this much more of the lean than of the weight
  damp: 0.35,             // of critical damping
  body: 0.17,             // how hard the body is to roll, over mass and track width squared
};
// hz: how fast the car bobs on its front and rear springs. roll: degrees it leans for each g. diff: between the driven wheels; with all-wheel drive that is the one behind, and the one in front is open.
const SETUP = {
  mustang: { hz: [1.6, 1.75], roll: 1.8, diff: 'torsen' },
  ford_mustang_mach1_2021: { hz: [1.5, 1.65], roll: 2.2, diff: 'torsen' },
  ford_mustang_gtd_2025: { hz: [2, 2.2], roll: 1.2, diff: 'electronic' },
  ford_gt_2017: { hz: [1.8, 1.9], roll: 1, diff: 'electronic' },
  chevrolet_corvette_c8: { hz: [1.5, 1.6], roll: 1.8, diff: 'electronic' },
  porsche_911_gt3rs_992_2023: { hz: [2.1, 2.3], roll: 1.2, diff: 'electronic' },
  toyota_ae86_trueno: { hz: [1.3, 1.4], roll: 3.3, diff: 'clutch' },
  cartoon_sports_car_orig: { hz: [1.4, 1.5], roll: 1.6, diff: 'clutch' },
  f150_raptor_r: { hz: [1.2, 1.35], roll: 5, diff: 'open' },
  ford_bronco_4dr_2022: { hz: [1.3, 1.45], roll: 5.5, diff: 'open' },
  redbull_rb22_2026: { hz: [4, 4.2], roll: 0.2, diff: 'race' },
};
const CLASS = { // the player's own cars
  economy: { hz: [1.3, 1.45], roll: 4, diff: 'open' }, sports: { hz: [1.6, 1.75], roll: 2.5, diff: 'torsen' }, super: { hz: [2, 2.2], roll: 1.6, diff: 'electronic' }, hyper: { hz: [2.3, 2.5], roll: 1.2, diff: 'electronic' }, truck: { hz: [1.2, 1.35], roll: 5, diff: 'open' },
};
/** Differentials. power, coast: share of the drive that they can move to the slower wheel, on and off the gas. preload: what they always can, Nm. */
export const DIFFS = {
  open: { name: 'Open', power: 0.06, coast: 0.06, preload: 0 }, // only its friction
  torsen: { name: 'Torsen', power: 0.4, coast: 0.4, preload: 10 },
  clutch: { name: 'Clutch type', power: 0.4, coast: 0.3, preload: 40 },
  electronic: { name: 'Electronic', power: 0.45, coast: 0.3, preload: 20 },
  race: { name: 'Race', power: 0.55, coast: 0.4, preload: 75 },
};

const stock = new WeakMap(); // per car: what never changes in a run

/** The car as it comes: its springs and bars as stiffness against leaning, Nm/rad, the load on its standing wheels, and the grip that its lean, its stops and its launch cost it. */
function factory(sim, car, drive) {
  let all = stock.get(car);
  if (!all) stock.set(car, all = {});
  if (all[drive]) return all[drive];
  const base = { ...CAR.base, ...car.base }, m = clamp(+base.mass || 1500, 500, 4500), front = clamp((+base.front || 53) / 100, 0.3, 0.7), g = v46Geo({ P: { front: front * 100, cgh: base.cgh } }, { car }), set = SETUP[car.id] || CLASS[v4pAutoCls(car)];
  const spring = [m * front, m * (1 - front)].map((kg, i) => kg * (2 * Math.PI * set.hz[i]) ** 2 * g.tw ** 2 / 4);
  const share = clamp(front + (drive === 'fwd' ? -0.1 : CHASSIS.above), 0.3, 0.7), parts = [share, 1 - share]; // front-wheel drive needs its inner front wheel on the ground, so the back is stiffer
  const lean = m * G * g.h * (1 - CHASSIS.arms), whole = Math.max(lean / (set.roll / 57.3) + lean, spring[0] / parts[0], spring[1] / parts[1]);
  const car0 = { spring, bar: parts.map((p, i) => whole * p - spring[i]), wheel: [m * G * front / 2, m * G * (1 - front) / 2], cost: { side: [1, 1], stop: 1, go: 1 } };
  const M = v4pModelOf(sim, car), W = car0.wheel, moved = a => m * a * G * g.h / g.L / 2, axle = (i, add) => W[i] * ((W[i] + add) / W[i]) ** (1 - CHASSIS.sense), whichever = (f, r) => (axle(0, f) + axle(1, r)) / (W[0] + W[1]);
  const slow = Math.min(moved(M.mub), W[1] * 0.95), pull = Math.min(moved(Math.min(M.mu * v4pWd(M, { drive }), M.mub)), W[0] * 0.95); // a slow car's test says nothing about its grip
  car0.cost.stop = whichever(slow, -slow);
  car0.cost.go = drive === 'awd' ? whichever(-pull, pull) : drive === 'fwd' ? (1 - pull / W[0]) ** -CHASSIS.sense : (1 + pull / W[1]) ** -CHASSIS.sense;
  const now = { ...car0, m, g, front }, top = skidpad(car);
  car0.cost.side = [0, 1].map(i => pair(now, i, leanOn(now, top)[i], W[i] * 2) / (W[i] * 2));
  return (all[drive] = car0);
}

/** What moves from the inner to the outer wheel of each axle in a steady bend of a g, N. */
function leanOn({ spring, bar, m, g, front }, a) {
  const k = [spring[0] + bar[0], spring[1] + bar[1]], whole = m * G * asTested(a) * g.h, body = whole * (1 - CHASSIS.arms), tilt = body / Math.max(k[0] + k[1] - m * G * g.h * (1 - CHASSIS.arms), 1);
  return [0, 1].map(i => (k[i] * tilt + whole * CHASSIS.arms * (i ? 1 - front : front)) / g.tw);
}
/** Newtons that count for grip on an axle that carries all, with move of it going from one wheel to the other. */
function pair({ wheel }, i, move, all) {
  const d = Math.min(move, all / 2 * 0.98), one = N => N * (N / wheel[i]) ** -CHASSIS.sense;
  return one(all / 2 - d) + one(all / 2 + d);
}

/** Springs, bars and differential of the car in this run, with the player's tune. */
export function chassisOf(sim, c, car, g) {
  const { P } = sim, now = c.chassis, front = g.b / g.L, m = clamp(+P.mass || 1500, 500, 4500);
  if (now && now.car === car && now.m === m && now.front === front && now.h === g.h && now.soft === P.softD && now.drive === P.drive) return now;
  const s = factory(sim, car, P.drive), soft = clamp(+P.softD || 0, -1, 1), set = SETUP[car.id] || CLASS[v4pAutoCls(car)], diff = [DIFFS[P.drive === 'fwd' ? set.diff : 'open'], DIFFS[set.diff]];
  const made = { car, m, g, front, h: g.h, soft: P.softD, drive: P.drive, wheel: s.wheel, cost: s.cost, diff, preload: diff.map(d => d.preload / (WR * V4PU)), spring: s.spring.map(k => k * (1 - 0.25 * soft) ** 2), bar: s.bar.map(k => k * (1 - 0.6 * soft)), inert: CHASSIS.body * m * g.tw ** 2 };
  const whole = made.spring[0] + made.spring[1] + made.bar[0] + made.bar[1], c0 = 2 * CHASSIS.damp * (1 - 0.35 * soft) * Math.sqrt(whole * made.inert);
  made.stiff = whole;
  made.damp = made.spring.map(k => c0 * k / (made.spring[0] + made.spring[1]));
  made.fit = steady(made, skidpad(car));
  return (c.chassis = made);
}

/** The most a car can corner in a steady bend against the same car as it comes: which end gives up first, and by how much. top: what that one corners, g. */
export function balance(ch, top) {
  const all = [ch.front, 1 - ch.front].map(part => ch.m * G * part);
  return [0, 1].map(i => {
    let a = 1;
    for (let k = 0; k < 8; k++) a = (a + pair(ch, i, leanOn(ch, top * a)[i], all[i]) / all[i] / ch.cost.side[i]) / 2;
    return a;
  });
}
const steady = (ch, top) => Math.min(...balance(ch, top));

/** Leans the body on for h seconds in a bend of ay m/s2. Returns what moves from the inner to the outer wheel in front and behind, N. */
export function leanStep(ch, S, ay, h) {
  const r = S.lean ||= { p: 0, v: 0 }, { m, g, front } = ch, whole = m * asTested(ay) * g.h, kF = ch.spring[0] + ch.bar[0], kR = ch.spring[1] + ch.bar[1];
  r.v += (whole * (1 - CHASSIS.arms) + m * G * g.h * (1 - CHASSIS.arms) * r.p - (kF + kR) * r.p - (ch.damp[0] + ch.damp[1]) * r.v) / ch.inert * h;
  r.p += r.v * h;
  return [(kF * r.p + ch.damp[0] * r.v + whole * CHASSIS.arms * front) / g.tw, (kR * r.p + ch.damp[1] * r.v + whole * CHASSIS.arms * (1 - front)) / g.tw];
}

/** Grip of a wheel for each newton on it, against the standing wheel of the car as it comes. air: how much more downforce makes of the weight; it does not count, because the published figures it comes from do not either. */
export const gripFor = (ch, i, N, air) => Math.max(N / (ch.wheel[i > 1 ? 1 : 0] * air), 0.05) ** -CHASSIS.sense;
