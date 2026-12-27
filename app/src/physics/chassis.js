// Springs, anti-roll bars and differential of each car on asphalt outside Drift, and what a tyre makes of the load they put on it.
// A tyre pressed twice as hard does not grip twice as hard. So an axle that carries more of the lean grips less, and that is how springs, bars and weight decide which end of a car lets go first.
// Every car as it comes keeps its published figures: only what differs from that counts. Sources and what is our own choice: docs/suspension.md. SI units. Wheels as in road.js.
import { CAR, WR } from './car-data.js';
import { V4PU, V4P_G as G, v4pAutoCls, v4pModelOf, v4pWd } from './drivetrain.js';
import { v48Soft } from './cars.js';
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
// hz: how fast the car bobs on its front and rear springs. roll: degrees it leans for each g. psi: tyre pressure on the door, front and rear. diff: between the driven wheels; with all-wheel drive that is the one behind, and the one in front is open.
const SETUP = {
  mustang: { hz: [1.6, 1.75], roll: 1.8, psi: [33, 33], diff: 'torsen' },
  ford_mustang_mach1_2021: { hz: [1.5, 1.65], roll: 2.2, psi: [33, 33], diff: 'torsen' },
  ford_mustang_gtd_2025: { hz: [2, 2.2], roll: 1.2, psi: [33, 33], diff: 'electronic' },
  ford_gt_2017: { hz: [1.8, 1.9], roll: 1, psi: [30, 30], diff: 'electronic' },
  chevrolet_corvette_c8: { hz: [1.5, 1.6], roll: 1.8, psi: [30, 30], diff: 'electronic' },
  porsche_911_gt3rs_992_2023: { hz: [2.1, 2.3], roll: 1.2, psi: [33, 38], diff: 'electronic' },
  toyota_ae86_trueno: { hz: [1.3, 1.4], roll: 3.3, psi: [26, 26], diff: 'clutch' },
  cartoon_sports_car_orig: { hz: [1.4, 1.5], roll: 1.6, psi: [33, 38], diff: 'clutch' },
  f150_raptor_r: { hz: [1.2, 1.35], roll: 5, psi: [38, 38], diff: 'open' },
  ford_bronco_4dr_2022: { hz: [1.3, 1.45], roll: 5.5, psi: [39, 39], diff: 'open' },
  redbull_rb22_2026: { hz: [4, 4.2], roll: 0.2, psi: [28, 26], diff: 'race' },
};
const CLASS = { // the player's own cars
  economy: { hz: [1.3, 1.45], roll: 4, psi: [33, 33], diff: 'open' }, sports: { hz: [1.6, 1.75], roll: 2.5, psi: [33, 33], diff: 'torsen' }, super: { hz: [2, 2.2], roll: 1.6, psi: [33, 33], diff: 'electronic' }, hyper: { hz: [2.3, 2.5], roll: 1.2, psi: [33, 33], diff: 'electronic' }, truck: { hz: [1.2, 1.35], roll: 5, psi: [38, 38], diff: 'open' },
};
/** Differentials. power, coast: share of the drive that they can move to the slower wheel, on and off the gas. preload: what they always can, Nm. */
export const DIFFS = {
  open: { name: 'Open', power: 0.06, coast: 0.06, preload: 0 }, // only its friction
  torsen: { name: 'Torsen', power: 0.4, coast: 0.4, preload: 10 },
  clutch: { name: 'Clutch type', power: 0.4, coast: 0.3, preload: 40 },
  electronic: { name: 'Electronic', power: 0.45, coast: 0.3, preload: 20 },
  race: { name: 'Race', power: 0.55, coast: 0.4, preload: 75 },
  welded: { name: 'Welded', power: 1, coast: 1, preload: 0 }, // 1 holds the wheels together whatever happens
};

/**
 * Tyre pressure, r: against the one on the door. x: load on the tyre against the standing one.
 * Sideways the coefficients of a measured 205/60R15 (its grip falls with the square of the distance from the best pressure, which is 30% under the usual one at the standing load), and the best pressure rises with the load.
 * So the loaded outer tyres of a car at its limit are at their best close to the pressure on the door.
 */
export const AIR = {
  curve: 0.2811, best: 0.704, rises: 0.8, // sideways
  along: [-0.09603, 0.06518],             // braking and pulling away
  firm: 0.8, upTo: 0.3,                   // how much sooner a harder tyre answers the steering, and how far that was measured
  rolls: -0.4,                            // rolling resistance goes with the pressure to this power
};
const aside = (r, x) => { const at = p => 1 - AIR.curve * (p - AIR.best * x ** AIR.rises) ** 2; return r === 1 ? 1 : Math.max(0.5, at(r)) / Math.max(0.5, at(1)); };

// What the player can set on asphalt outside Drift, in the units they read. From and to are for damaged saves: the sliders are narrower, see setupDefs().
const LBIN = 175.127, LBFT = 1.35582, DEG = 57.2958;
const LIMITS = { psiF: [15, 60], psiR: [15, 60], sprF: [20, 4000], sprR: [20, 4000], arbF: [0, 9000], arbR: [0, 9000], lockP: [0, 1], lockC: [0, 1], preload: [0, 300] };
export const SETUP_KEYS = Object.keys(LIMITS);
const own = (tune, k, usual) => { const v = tune[k]; return v != null && Number.isFinite(+v) ? clamp(+v, ...LIMITS[k]) : usual; };

const stock = new WeakMap(); // per car: what never changes in a run

const setOf = car => SETUP[car.id] || CLASS[v4pAutoCls(car)];
/** Springs and bars with "Suspension softness" moved by d, as it did before each had a slider. Older tunes still have it. */
const softer = ({ spring, bar }, d) => ({ spring: spring.map(k => k * (1 - 0.25 * d) ** 2), bar: bar.map(k => k * (1 - 0.6 * d)) });

/** The car as it comes: its springs and bars as stiffness against leaning, Nm/rad, the load on its standing wheels, and the grip that its lean, its stops and its launch cost it. */
function factory(sim, car, drive) {
  let all = stock.get(car);
  if (!all) stock.set(car, all = {});
  if (all[drive]) return all[drive];
  const base = { ...CAR.base, ...car.base }, m = clamp(+base.mass || 1500, 500, 4500), front = clamp((+base.front || 53) / 100, 0.3, 0.7), g = v46Geo({ P: { front: front * 100, cgh: base.cgh } }, { car }), set = setOf(car);
  const spring = [m * front, m * (1 - front)].map((kg, i) => kg * (2 * Math.PI * set.hz[i]) ** 2 * g.tw ** 2 / 4);
  const share = clamp(front + (drive === 'fwd' ? -0.1 : CHASSIS.above), 0.3, 0.7), parts = [share, 1 - share]; // front-wheel drive needs its inner front wheel on the ground, so the back is stiffer
  const lean = m * G * g.h * (1 - CHASSIS.arms), whole = Math.max(lean / (set.roll / 57.3) + lean, spring[0] / parts[0], spring[1] / parts[1]);
  const car0 = { spring, bar: parts.map((p, i) => whole * p - spring[i]), wheel: [m * G * front / 2, m * G * (1 - front) / 2], tw: g.tw, cost: { side: [1, 1], stop: 1, go: 1 } };
  const M = v4pModelOf(sim, car), W = car0.wheel, moved = a => m * a * G * g.h / g.L / 2, axle = (i, add) => W[i] * ((W[i] + add) / W[i]) ** (1 - CHASSIS.sense), whichever = (f, r) => (axle(0, f) + axle(1, r)) / (W[0] + W[1]);
  const slow = Math.min(moved(M.mub), W[1] * 0.95), pull = Math.min(moved(Math.min(M.mu * v4pWd(M, { drive }), M.mub)), W[0] * 0.95); // a slow car's test says nothing about its grip
  car0.cost.stop = whichever(slow, -slow);
  car0.cost.go = drive === 'awd' ? whichever(-pull, pull) : drive === 'fwd' ? (1 - pull / W[0]) ** -CHASSIS.sense : (1 + pull / W[1]) ** -CHASSIS.sense;
  const now = { ...car0, ...softer(car0, clamp((+base.soft || 0) - v48Soft(car), -1, 1)), m, g, front, air: [1, 1] }, top = skidpad(car);
  car0.cost.side = [0, 1].map(i => pair(now, i, leanOn(now, top)[i], W[i] * 2) / (W[i] * 2));
  return (all[drive] = car0);
}

/** Every number of the set-up: what the tune says, or else what the car comes with. tune: also with soft, mass and so on. Springs in lb/in at the wheel, bars in lb-ft for each degree of lean, locks as shares, preload in Nm. */
export function setupOf(sim, car, tune, drive) {
  const s = factory(sim, car, drive), set = setOf(car), d = DIFFS[set.diff], now = softer(s, clamp((tune.soft == null || !Number.isFinite(+tune.soft) ? v48Soft(car) : +tune.soft) - v48Soft(car), -1, 1));
  const rate = now.spring.map(k => k * 2 / s.tw ** 2 / LBIN), bar = now.bar.map(k => k / DEG / LBFT);
  return { psiF: own(tune, 'psiF', set.psi[0]), psiR: own(tune, 'psiR', set.psi[1]), sprF: own(tune, 'sprF', rate[0]), sprR: own(tune, 'sprR', rate[1]), arbF: own(tune, 'arbF', bar[0]), arbR: own(tune, 'arbR', bar[1]), lockP: own(tune, 'lockP', d.power), lockC: own(tune, 'lockC', d.coast), preload: own(tune, 'preload', d.preload) };
}

const round = (v, step) => Math.round(v / step) * step;
/** The sliders of this car, like those of PARAM_DEFS. */
export function setupDefs(sim, car, drive) {
  const { sprF, sprR, arbF, arbR } = setupOf(sim, car, {}, drive), { psi } = setOf(car), fine = Math.max(sprF, sprR) > 400 ? 10 : 5, most = round(2 * Math.max(arbF, arbR), 50);
  const air = v => ({ min: round(v * 0.65, 1), max: round(v * 1.4, 1), step: 0.5, unit: ' psi' }); // the tyre was measured within 15% of its usual pressure: further away than this nobody knows
  const spring = v => ({ min: round(v * 0.5, fine), max: round(v * 2, fine), step: fine, unit: ' lb/in' }), bar = { min: 0, max: most, step: most > 1000 ? 20 : 10, unit: ' lb-ft/\u00b0' }, lock = { min: 0, max: 1, step: 0.05, f: 100, dstep: 5, unit: '%' };
  return [
    { k: 'psiF', label: 'Tyre pressure, front', ...air(psi[0]), desc: 'Lower: a softer answer to the steering, and a little more grip for braking. Too low or too high for the load costs grip in bends, so the nose runs wide' },
    { k: 'psiR', label: 'Tyre pressure, rear', ...air(psi[1]), desc: 'Lower: a little more grip to pull away. Too low or too high for the load costs grip in bends, so the tail gets loose' },
    { k: 'sprF', label: 'Front springs', ...spring(sprF), desc: 'Stiffness at the wheel. Stiffer: the car leans less, and more of the load goes to the outer front tyre, so the nose runs wide sooner' },
    { k: 'sprR', label: 'Rear springs', ...spring(sprR), desc: 'Stiffer: less lean, and the tail lets go sooner. Softer: more grip behind' },
    { k: 'arbF', label: 'Front roll bar', ...bar, desc: 'Ties the two front wheels together and only works in bends. The main tool for balance. Stiffer: the nose runs wide. Softer: it turns in better and the tail gets looser' },
    { k: 'arbR', label: 'Rear roll bar', ...bar, desc: 'The same behind. Stiffer turns a car that runs wide. Too stiff and the tail comes round' },
    { k: 'lockP', label: 'Lock on the gas', ...lock, desc: 'How much of the drive the differential can move to the wheel that grips. More: harder out of corners, and full gas swings the tail out. Less: the inner wheel spins. 100% is welded' },
    { k: 'lockC', label: 'Lock off the gas', ...lock, desc: 'More: calm when you lift off, but it turns in less. Less: the nose tucks in when you lift' },
    { k: 'preload', label: 'Preload', min: 0, max: 200 * LBFT, step: 5, f: 1 / LBFT, dstep: 5, unit: ' lb-ft', desc: 'Lock that is always there, also between gas and brake. More: steadier, and slower to turn in' },
  ];
}
/** What a tune says about the set-up, and nothing else. */
export const setupTune = tune => Object.fromEntries(SETUP_KEYS.map(k => [k, own(tune, k)]).filter(([, v]) => v !== undefined));
/** Which of DIFFS these numbers are, or ''. */
export const diffOf = ({ lockP, lockC, preload }) => Object.keys(DIFFS).find(k => Math.abs(DIFFS[k].power - lockP) + Math.abs(DIFFS[k].coast - lockC) < 0.005 && Math.abs(DIFFS[k].preload - preload) < 0.5) || '';

/** What moves from the inner to the outer wheel of each axle in a steady bend of a g, N. */
function leanOn({ spring, bar, m, g, front }, a) {
  const k = [spring[0] + bar[0], spring[1] + bar[1]], whole = m * G * asTested(a) * g.h, body = whole * (1 - CHASSIS.arms), tilt = body / Math.max(k[0] + k[1] - m * G * g.h * (1 - CHASSIS.arms), 1);
  return [0, 1].map(i => (k[i] * tilt + whole * CHASSIS.arms * (i ? 1 - front : front)) / g.tw);
}
/** Newtons that count for grip on an axle that carries all, with move of it going from one wheel to the other. */
function pair({ wheel, air }, i, move, all) {
  const d = Math.min(move, all / 2 * 0.98), one = N => N * (N / wheel[i]) ** -CHASSIS.sense * aside(air[i], N / wheel[i]);
  return one(all / 2 - d) + one(all / 2 + d);
}

/** Springs, bars, tyre pressures and differential of the car in this run, with the player's tune. */
export function chassisOf(sim, c, car, g) {
  const { P } = sim, now = c.chassis, front = g.b / g.L, m = clamp(+P.mass || 1500, 500, 4500);
  if (now && now.car === car && now.m === m && now.front === front && now.h === g.h && now.soft === P.softD && now.drive === P.drive && SETUP_KEYS.every(k => now.tune[k] === P[k])) return now;
  const s = factory(sim, car, P.drive), set = setOf(car), soft = clamp(+P.softD || 0, -1, 1), usual = softer(s, soft), t = setupOf(sim, car, { ...P, soft: soft + v48Soft(car) }, P.drive);
  const diff = { power: t.lockP, coast: t.lockC, preload: t.preload }, air = [t.psiF / set.psi[0], t.psiR / set.psi[1]];
  const made = {
    car, m, g, front, h: g.h, soft: P.softD, drive: P.drive, tune: Object.fromEntries(SETUP_KEYS.map(k => [k, P[k]])), wheel: s.wheel, cost: s.cost, air, inert: CHASSIS.body * m * g.tw ** 2,
    diff: [P.drive === 'fwd' ? diff : DIFFS.open, diff].map(d => ({ ...d, preload: d.preload / (WR * V4PU) })), // N at the treads
    spring: [t.sprF, t.sprR].map(k => k * LBIN * s.tw ** 2 / 2), bar: [t.arbF, t.arbR].map(k => k * LBFT * DEG),
    along: air.map(r => 1 + AIR.along[0] * (r - 1) + AIR.along[1] * (r - 1) ** 2), firm: air.map(r => 1 + AIR.firm * clamp(r - 1, -AIR.upTo, AIR.upTo)), rolls: front * air[0] ** AIR.rolls + (1 - front) * air[1] ** AIR.rolls,
  };
  const shock = 2 * CHASSIS.damp * (1 - 0.35 * soft) * Math.sqrt((usual.spring[0] + usual.spring[1] + usual.bar[0] + usual.bar[1]) * made.inert); // the shocks stay the same when springs and bars change
  made.stiff = made.spring[0] + made.spring[1] + made.bar[0] + made.bar[1];
  made.damp = usual.spring.map(k => shock * k / (usual.spring[0] + usual.spring[1]));
  made.sag = clamp((1 - Math.sqrt((made.spring[0] + made.spring[1]) / (s.spring[0] + s.spring[1]))) / 0.25, -1, 1); // how soft it is over hills: as "Suspension softness", for jumps.js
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
/** What its pressure makes of that in bends. */
export const pressFor = (ch, i, N, air) => aside(ch.air[i > 1 ? 1 : 0], Math.max(N / (ch.wheel[i > 1 ? 1 : 0] * air), 0.05));
