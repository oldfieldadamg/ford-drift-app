// Springs, anti-roll bars and differential of each car, and what a tyre makes of the load they put on it.
// A tyre pressed twice as hard does not grip twice as hard. So an axle that carries more of the lean grips less, and that is how springs, bars and weight decide which end of a car lets go first.
// Every car as it comes keeps its published figures: only what differs from that counts. Sources and what is our own choice: docs/suspension.md. SI units. Wheels as in road.js.
import { factoryShare, gapOf, shareFor } from './ackermann.js';
import { CAR, WR } from './car-data.js';
import { V4PU, V4P_G as G, v4pAutoCls, v4pModelOf, v4pWd } from './drivetrain.js';
import { v27DriveOf, v48Soft } from './cars.js';
import { REACH } from './diff-type.js';
import { angleOn, driftOn } from './drift-mode.js';
import { skidpad } from './grip.js';
import { isFree, kitOf, locksApart, NONE, tuneIn, within } from './parts.js';
import { SQUAT } from './squat.js';
import { AS_SOLD } from './tyre-kinds.js';
import { SENSE, sizesOf } from './tyre-size.js';
import { v46Geo } from './tyres-sim.js';
import { clamp } from './util.js';

/** In Drift a car leans as if a bend pulled 20% less. That is left from 5.3 to 7.1, when bends outside Drift had 25% more grip than the cars' tests and all leaning was made smaller by it. Real would be 1; it stays because Adam likes how Drift drives (Dec 31). */
export const DRIFT_LEANS = 0.8;
export const CHASSIS = {
  sense: SENSE,             // grip per newton falls with the load to this power: 13% less at twice the load
  arms: 0.2,              // share of the lean that goes through the suspension arms at once, without moving the body
  springs: 0.9,          // of the stiffness against leaning that springs may give, the rest is the roll bar: our own choice
  settled: 1.02,          // the rear tyres of every car hold at least this much more than the front ones for their load: its maker chooses tyres, springs and bars so that the nose goes wide first. Our own choice, for cars with the engine behind the driver
  above: 0.05,            // the front carries this much more of the lean than of the weight
  damp: 0.35,             // of critical damping
  tips: 0.65,             // how far the wheels tip with the body, for each degree that it leans: the arms take the rest back. Not on an axle whose wheels sit on one beam
  body: 0.17,             // how hard the body is to roll, over mass and track width squared
};
// What each car leaves the factory with. The published figures behind it, with sources, and which of these are estimates: app/data/real-cars.json, written out in docs/vehicle-specs.md; vehicle-specs.test.js compares both.
// hz: how fast the car bobs on its front and rear springs, worked out from the stiffness of its springs where that is published ("Springs as they come" in docs/suspension.md). roll: degrees it leans for each g. psi: tyre pressure on the door, cold, front and rear. camber: degrees, front and rear; less than 0: the wheels lean in at the top. caster: degrees, in front; more than 0: the steering axis leans back at the top. beam: the rear wheels sit on one stiff axle, which does not lean with the body. diff: between the driven wheels; with all-wheel drive that is the one behind, and the one in front is open.
const SETUP = {
  mustang: { hz: [1.45, 1.55], roll: 1.8, psi: [33, 33], camber: [-1.2, -1.1], caster: 7.1, diff: 'torsen' },
  ford_mustang_dark_horse_2024: { hz: [1.35, 1.37], roll: 2, psi: [33, 33], camber: [-1.21, -1.14], caster: 7.1, diff: 'torsen' },
  ford_shelby_gt500_2020: { hz: [1.39, 1.53], roll: 1.9, psi: [32, 32], camber: [-1.06, -1.7], caster: 8.1, diff: 'torsen' },
  ford_mustang_mach1_2021: { hz: [1.31, 1.31], roll: 2.2, psi: [32, 32], camber: [-1, -1.5], caster: 6.9, diff: 'torsen' },
  ford_mustang_gtd_2025: { hz: [2, 2.2], roll: 1.2, psi: [32, 32], camber: [-1.8, -1.6], caster: 8, diff: 'electronic' },
  ford_gt_2017: { hz: [1.8, 1.9], roll: 1, psi: [30, 30], camber: [-1.2, -1.4], caster: 7, diff: 'electronic' },
  ford_gt40_1968: { hz: [1.9, 2], roll: 1.2, psi: [22, 25], camber: [-0.3, -0.2], caster: 6.25, diff: 'clutch' },
  chevrolet_corvette_c8: { hz: [1.5, 1.6], roll: 1.8, psi: [30, 30], camber: [-0.5, -0.5], caster: 7.4, diff: 'electronic' },
  porsche_911_gt3rs_992_2023: { hz: [2.7, 2.7], roll: 0.75, psi: [30, 32], camber: [-1.5, -1.5], caster: 8, diff: 'electronic' },
  porsche_911_turbo_s_2021: { hz: [1.75, 1.95], roll: 1.5, psi: [35, 42], camber: [-1.2, -1.8], caster: 8, diff: 'electronic' },
  toyota_ae86_trueno: { hz: [1.3, 1.55], roll: 3.3, psi: [27.5, 27.5], camber: [0.25, 0], caster: 2.75, beam: true, diff: 'clutch' },
  bmw_525i_e34_1990: { hz: [1.15, 1.35], roll: 3.8, psi: [32, 30], camber: [-0.2, -2.3], caster: 7.9, diff: 'open' },
  toyota_ae86_trueno_coupe_beams: { hz: [1.27, 1.55], roll: 3.3, psi: [27.5, 27.5], camber: [0.25, 0], caster: 2.75, beam: true, diff: 'clutch' }, // the hatch's: the car stands as high as it left the factory
  nissan_silvia_s13_1992: { hz: [1.35, 1.5], roll: 3.3, psi: [29, 29], camber: [-0.75, -1.2], caster: 6.75, diff: 'viscous' },
  f150_raptor_r: { hz: [1.2, 1.35], roll: 5, psi: [38, 38], camber: [-0.5, 0], caster: 3.5, beam: true, diff: 'open' },
  ford_bronco_4dr_2022: { hz: [1.3, 1.45], roll: 5.5, psi: [39, 39], camber: [0.1, 0], caster: 3.35, beam: true, diff: 'open', locker: true },
  redbull_rb22_2026: { hz: [4, 4.2], roll: 0.2, psi: [28, 26], camber: [-2.7, -1.5], caster: 10, diff: 'race' },
};
const CLASS = { // the player's own cars
  economy: { hz: [1.3, 1.45], roll: 4, psi: [33, 33], camber: [-0.5, -1], caster: 4, diff: 'open' }, sports: { hz: [1.6, 1.75], roll: 2.5, psi: [33, 33], camber: [-0.8, -1.4], caster: 6.5, diff: 'torsen' }, super: { hz: [2, 2.2], roll: 1.6, psi: [33, 33], camber: [-1.2, -1.4], caster: 7, diff: 'electronic' }, hyper: { hz: [2.3, 2.5], roll: 1.2, psi: [33, 33], camber: [-1.5, -1.5], caster: 7, diff: 'electronic' }, truck: { hz: [1.2, 1.35], roll: 5, psi: [38, 38], camber: [0, 0], caster: 3.5, beam: true, diff: 'open' },
};
/** Differentials. power, coast: share of the drive that they can move to the slower wheel, on and off the gas. preload: what they always can, Nm. */
export const DIFFS = {
  open: { name: 'Open', power: 0.06, coast: 0.06, preload: 0 }, // only its friction
  torsen: { name: 'Torsen', power: 0.4, coast: 0.4, preload: 10 },
  viscous: { name: 'Viscous', power: 0.06, coast: 0.06, preload: 90 }, // discs in thick oil: they pass on what the difference in speed shears off, not a share of the drive. One figure for a wheel that begins to spin: estimate
  clutch: { name: 'Clutch type', power: 0.4, coast: 0.3, preload: 40 },
  electronic: { name: 'Electronic', power: 0.45, coast: 0.3, preload: 20 },
  race: { name: 'Race', power: 0.55, coast: 0.4, preload: 75 },
  plates: { name: 'Clutch type', power: 0.5, coast: 0.25, preload: 50 }, // the part from the SHOP, as it comes: a 1.5-way
  welded: { name: 'Welded', power: 1, coast: 1, preload: 0 }, // 1 holds the wheels together whatever happens
};

/**
 * Tyre pressure, r: against the one on the door. x: load on the tyre against the standing one.
 * Sideways the coefficients of a measured 205/60R15 (its grip falls with the square of the distance from the best pressure, which is 30% under the usual one at the standing load), and the best pressure rises with the load.
 * So the loaded outer tyres of a car at its limit are at their best close to the pressure on the door.
 */
export const AIR = {
  curve: 0.2811, best: 0.704, rises: 0.8, // sideways
  far: 0.5,                               // sideways: this far from its best pressure the loss stops growing with the square and goes on in a straight line, so that 6 and 60 psi cost a fifth and not all of the grip. Our own choice: the tyre was measured within 15% of its usual pressure
  along: [-0.09603, 0.06518],             // braking and pulling away: a soft tyre lays more rubber down. Harder than at the lowest point of this curve nothing more is lost
  firm: 0.8, upTo: 0.3,                   // how much sooner a harder tyre answers the steering, and how far that was measured. A soft one goes on getting lazier
  rolls: -0.4,                            // rolling resistance goes with the pressure to this power
};
const aside = (r, x) => { const at = p => { const d = Math.abs(p - AIR.best * x ** AIR.rises); return Math.max(0.5, 1 - AIR.curve * (d < AIR.far ? d * d : AIR.far * (2 * d - AIR.far))); }; return r === 1 ? 1 : at(r) / at(1); };
const lowest = 1 - AIR.along[0] / 2 / AIR.along[1], pulls = r => { const d = Math.min(r, lowest) - 1; return 1 + AIR.along[0] * d + AIR.along[1] * d * d; };

/**
 * Camber: how far a tyre leans into the bend, seen from the road. It then pushes that way by itself: PVY3, PVY4 and PDY1, PDY2 of a published 245/40R18, for each radian. More on a loaded tyre, and nothing on one that hardly touches.
 * Beyond twice the load nothing is known, so nothing grows there.
 * No published tyre was measured far enough to show where that ends, but race cars stop near 3 degrees: from "most" on it falls again, and from twice that on in a straight line. Our own choice.
 * A tyre that leans out of the bend loses as much for each degree as it gains the other way, as published.
 * Leaning tyres stand more on one edge: braking and pulling away lose what gripFor() says about uneven load, with a tread of wide m on a tyre that gives by sinks m. Up to 10 degrees that is next to nothing, as in the published tyres. From there on the other edge is in the air, and the rest of the tread carries it all.
 */
export const CAMBER = { push: [0.32931, 0.69553], grip: [1.0489, -0.18033], most: 4 / 57.2958, upTo: 0.35, wide: 0.22, sinks: 0.019 };
export const leaning = (lean, x) => { const C = CAMBER, a = clamp(lean, -C.upTo, C.upTo), more = Math.min(x - 1, 1), counts = a < 0 ? a : a < 2 * C.most ? a * (1 - a / 2 / C.most) : 2 * C.most - a; return 1 + Math.max(0, C.push[0] + C.push[1] * more) / (C.grip[0] + C.grip[1] * more) * counts; };
const edge = deg => { const r = Math.abs(deg) / DEG * CAMBER.wide / 2 / CAMBER.sinks, whole = r => 1 - (1 - CHASSIS.sense) * CHASSIS.sense / 6 * r * r; return r < 1 ? whole(r) : whole(1) * r ** (-CHASSIS.sense / 2); };

/**
 * Caster: how far the axis that a front wheel turns on is tipped back. Turned by the steering, both front wheels then lean the way they are turned, by caster x sin(steering), and the axis' tip towards the middle of the car (king) stands both up from the camber they have straight ahead, by king x (1 - cos(steering)). From the formula for wheel alignment (Hunter), for small angles.
 * So more caster grips better in a bend, and in a slide, where the wheels are turned the other way, it takes away the camber that the leading wheel has: with 6 degrees of camber and 7 of caster that wheel stands flat at three quarters of the lock, as drift cars are set up.
 * trail: the road also pushes behind the axis, by radius x sin(caster) and what the tyre itself adds (tyre). That is the lever that turns the wheels into a slide by themselves: see follows().
 * usual: degrees, where nothing is known of a car. king, tyre: our own choice. turned: rad, how far the front wheels are turned in the steady bend that counts for the most a car can corner.
 */
export const CASTER = { usual: 6, king: 12 / 57.2958, radius: 0.33, tyre: 0.02, turned: 0.15 };
const trail = caster => CASTER.radius * Math.sin(caster) + CASTER.tyre;

// What the player can set, in the units they read. From and to are for damaged saves: the sliders are narrower, see setupDefs().
const LBIN = 175.127, LBFT = 1.35582, DEG = 57.2958;
const LIMITS = { psiF: [5, 70], psiR: [5, 70], sprF: [20, 4000], sprR: [20, 4000], arbF: [0, 9000], arbR: [0, 9000], lockP: [0, 1], lockC: [0, 1], preload: [0, 300], camF: [-12, 6], camR: [-12, 6], cast: [0, 15], ack: [-15, 30], dmpF: [0.03, 2], dmpR: [0.03, 2] };
export const SETUP_KEYS = Object.keys(LIMITS);
/** What a tune says about the differential. Since 7.2 it says all three or nothing (diff-type.js). */
export const LOCKS = ['lockP', 'lockC', 'preload'];
const own = (tune, k, usual) => { const v = tune[k]; return v != null && Number.isFinite(+v) ? clamp(+v, ...LIMITS[k]) : usual; };

const stock = new WeakMap(); // per car: what never changes in a run

const turned = deg => deg.map(d => -d / DEG); // rad, more than 0: the top leans in
/** m, how far behind that axis the road pushes at the front wheels: the lever that turns them when the driver lets go (let-go.js). ch: null where the car's set-up does not count. */
export const trailOf = ch => trail(ch ? ch.turns.caster : CASTER.usual / DEG);
const casterOf = set => set.caster ?? CASTER.usual;
const tipsOf = set => [CHASSIS.tips, set.beam ? 0 : CHASSIS.tips];
/** What kind of ground and driving counts now, or for the next run: { drift, dirt, kit: with the drift angle kit }. */
export function placeOf(sim, c = sim.mode === 'play' && sim.G) {
  const drift = driftOn(sim, c || null);
  return { drift, kit: drift && angleOn(sim, c || null), dirt: sim.TRACK_DEFS[c ? c.track : sim.save.track]?.surf === 'dirt' };
}
/** In front there is nothing to set. Open, but welded like the back in Drift, and locked where Ford's trucks lock their rear one if they have a front locker too (locker: true). Both are our own choice: all-wheel drive then slides and turns as it did in 5.9. */
const frontFor = (car, { drift, dirt }) => DIFFS[drift || (setOf(car).locker && dirt) ? 'welded' : 'open'];
/** The differential a car has there if the player says nothing: welded in Drift, as drifters do it. Ford's trucks lock theirs in the modes for mud, sand and rocks. part: the one from the SHOP, if it is fitted. */
export const diffFor = (car, { drift, dirt }, part) => DIFFS[drift || (dirt && (car.kind === 'truck' || car.kind === 'suv')) ? 'welded' : part || setOf(car).diff];
/** Up to 7.2 a tune kept only the sliders that were moved, and the part had 55%, 40% and 75 Nm for the others, in Drift too: such tunes drive as they did. */
const halfSaid = tune => LOCKS.some(k => tune[k] != null) && !LOCKS.every(k => tune[k] != null);
/** The line of SETUP, or CLASS, for a car. */
export const setOf = car => SETUP[car.id] || CLASS[v4pAutoCls(car)];
/** Tyre pressure on the door, psi, front and rear. */
export const doorPsi = car => setOf(car).psi;
/** Springs and bars with "Suspension softness" moved by d, as it did before each had a slider. Older tunes still have it. */
const softer = ({ spring, bar }, d) => ({ spring: spring.map(k => k * (1 - 0.25 * d) ** 2), bar: bar.map(k => k * (1 - 0.6 * d)) });

/** The car as it comes: its springs and bars as stiffness against leaning, Nm/rad, the load on its standing wheels, and the grip that its lean, its stops and its launch cost it. */
function factory(sim, car, drive) {
  let all = stock.get(car);
  if (!all) stock.set(car, all = {});
  if (all[drive]) return all[drive];
  const base = { ...CAR.base, ...car.base }, m = clamp(+base.mass || 1500, 500, 4500), front = clamp((+base.front || 53) / 100, 0.3, 0.7), g = v46Geo({ P: { front: front * 100, cgh: base.cgh } }, { car }), set = setOf(car);
  const share = clamp(front + (drive === 'fwd' ? -0.1 : CHASSIS.above), 0.3, 0.7), parts = [share, 1 - share]; // front-wheel drive needs its inner front wheel on the ground, so the back is stiffer
  const lean = m * G * g.h * (1 - CHASSIS.arms), whole = lean / (set.roll / 57.3) + lean; // what keeps it from leaning further than it does
  const spring = [m * front, m * (1 - front)].map((kg, i) => Math.min(kg * (2 * Math.PI * set.hz[i]) ** 2 * g.tw ** 2 / 4, CHASSIS.springs * whole * parts[i])); // its bounce is an estimate too: some of the work is left to the bar (GTD and Raptor R behind)
  const car0 = { spring, bar: parts.map((p, i) => whole * p - spring[i]), wheel: [m * G * front / 2, m * G * (1 - front) / 2], tw: g.tw, g, cost: { side: [1, 1], stop: 1, go: 1 } };
  const M = v4pModelOf(sim, car), W = car0.wheel, moved = a => m * a * G * g.h / g.L / 2, axle = (i, add) => W[i] * ((W[i] + add) / W[i]) ** (1 - CHASSIS.sense), whichever = (f, r) => (axle(0, f) + axle(1, r)) / (W[0] + W[1]);
  const slow = Math.min(moved(M.mub), W[1] * 0.95), pull = Math.min(moved(Math.min(M.mu * v4pWd(M, { drive }), M.mub)), W[0] * 0.95); // a slow car's test says nothing about its grip
  car0.cost.stop = whichever(slow, -slow);
  car0.cost.go = drive === 'awd' ? whichever(-pull, pull) : drive === 'fwd' ? (1 - pull / W[0]) ** -CHASSIS.sense : (1 + pull / W[1]) ** -CHASSIS.sense;
  const now = { ...car0, camber: turned(set.camber), turns: axis(set), tips: tipsOf(set), ...softer(car0, clamp((+base.soft || 0) - v48Soft(car), -1, 1)), m, g, front, air: [1, 1] }, top = skidpad(car);
  car0.lean = a => { const { move, tilt } = leanOn(now, a); return [0, 1].map(i => pair(now, i, move[i], W[i] * 2, tilt) / (W[i] * 2)); }; // what is left of each axle's grip in a steady bend of a g
  car0.cost.side = car0.lean(top);
  const worn = sizesOf(car.id, car.pkg?.mesh?.wheels || []).stock, press = [W[0] / worn.front[0], W[1] / worn.back[0]]; // N on each mm of tread
  car0.rear = Math.max(CHASSIS.settled, (press[1] / press[0]) ** -CHASSIS.sense * car0.cost.side[1] / car0.cost.side[0]); // how much more the rear tyres hold sideways than the front ones for their load: by their width, the weight on them and what leaning costs each axle
  return (all[drive] = car0);
}

/** Camber and caster of the front wheels, rad: now, and as the car comes. */
const axis = (set, camber = set.camber[0], caster = casterOf(set)) => ({ camber: -camber / DEG, caster: caster / DEG, was: { camber: -set.camber[0] / DEG, caster: casterOf(set) / DEG } });
const softOf = (tune, car) => clamp((tune.soft == null || !Number.isFinite(+tune.soft) ? v48Soft(car) : +tune.soft) - v48Soft(car), -1, 1);
const firmness = ({ spring, bar }) => spring[0] + spring[1] + bar[0] + bar[1];
/** Shocks of the car as it comes, or as "Suspension softness" in an older tune left them, against what stops all swinging on the car's own springs. */
const usualDamp = (s, now, tune, car) => CHASSIS.damp * (1 - 0.35 * softOf(tune, car)) * Math.sqrt(firmness(now) / firmness(s));

/** Every number of the set-up: what the tune says, or else what the car comes with there (place: from placeOf). tune: also with soft, mass and so on. kit: the parts that are fitted (parts.js). Springs in lb/in at the wheel, bars in lb-ft for each degree of lean, locks as shares, preload in Nm. */
export function setupOf(sim, car, tune, drive, place = placeOf(sim), kit = kitOf(sim, car)) {
  const all = numbers(sim, car, tune, drive, place, kit);
  if (kit === NONE || isFree(sim, car)) return all;
  const sold = soldWith(sim, car, drive);
  for (const k in all) all[k] = within(kit, k, all[k], sold[k], sold[k]);
  return all;
}
/** The same for the car as it left the factory: no parts, no tune, no angle kit, and its own differential. */
export const soldWith = (sim, car, drive) => numbers(sim, car, {}, drive, { drift: false, dirt: false, kit: false }, NONE);
function numbers(sim, car, tune, drive, place, kit) {
  const s = factory(sim, car, drive), set = setOf(car), d = kit.diff && halfSaid(tune) ? DIFFS.race : diffFor(car, place, kit.diff), soft = softer(s, softOf(tune, car)), now = { spring: soft.spring.map((k, i) => k * kit.spr[i]), bar: soft.bar.map((k, i) => k * kit.arb[i]) };
  const rate = now.spring.map(k => k * 2 / s.tw ** 2 / LBIN), bar = now.bar.map(k => k / DEG / LBFT);
  const usual = usualDamp(s, now, tune, car);
  const ack = gapOf(factoryShare(car, s.g), s.g.tw / s.g.L); // the angle kit starts with it too (Adam, Jan 1)
  return { psiF: own(tune, 'psiF', set.psi[0]), psiR: own(tune, 'psiR', set.psi[1]), sprF: own(tune, 'sprF', rate[0]), sprR: own(tune, 'sprR', rate[1]), arbF: own(tune, 'arbF', bar[0]), arbR: own(tune, 'arbR', bar[1]), lockP: own(tune, 'lockP', d.power), lockC: own(tune, 'lockC', d.coast), preload: own(tune, 'preload', d.preload), camF: own(tune, 'camF', set.camber[0]), camR: set.beam ? 0 : own(tune, 'camR', set.camber[1]), cast: own(tune, 'cast', casterOf(set)), ack: place.kit ? own(tune, 'ack', ack) : ack, dmpF: own(tune, 'dmpF', usual), dmpR: own(tune, 'dmpR', usual) };
}

/** How the wheels stand and what is in the tyres, for the picture: { camber: [front, rear], caster } in degrees, psi: [front, rear]. */
export function standsOf(sim, car) {
  const t = setupOf(sim, car, tuneIn(sim, car), v27DriveOf(sim, car));
  return { camber: [t.camF, t.camR], caster: t.cast, psi: [t.psiF, t.psiR] };
}

/** Degrees between the front wheels with true Ackermann, counted like the slider. */
export const trueAckermann = (sim, car, drive) => { const { g } = factory(sim, car, drive); return gapOf(1, g.tw / g.L); };

const round = (v, step) => Math.round(v / step) * step;
/** The sliders of this car, like those of PARAM_DEFS (easy: how far the simple set-up goes), but for the help, which is in ui/setup-help.js. */
export function setupDefs(sim, car, drive) {
  const { sprF, sprR, arbF, arbR } = setupOf(sim, car, {}, drive), { beam } = setOf(car), fine = Math.max(sprF, sprR) > 400 ? 10 : 5, most = round(2 * Math.max(arbF, arbR), 50);
  const air = { min: 6, max: 60, step: 0.5, unit: ' psi' }; // from what the strongest drift cars run behind to what slow ones do
  const sold = soldWith(sim, car, drive), spring = (v, was) => ({ min: Math.floor(Math.min(v * 0.5, was) / fine) * fine, max: Math.ceil(Math.max(v * 2, was) / fine) * fine, step: fine, unit: ' lb/in' }), bar = { min: 0, max: most, step: most > 1000 ? 20 : 10, unit: ' lb-ft/\u00b0' }, lock = { min: 0, max: 1, step: 0.05, f: 100, dstep: 5, unit: '%' }, tip = { min: -10, max: 5, step: 0.1, unit: '\u00b0', easy: [-4, 1] }, shock = { min: 0.1, max: 1, step: 0.05, f: 100, dstep: 5, unit: '%' };
  const apart = locksApart(car), limits = ([min, max]) => ({ min, max });
  const { dirt, kit: angled } = placeOf(sim), kit = kitOf(sim, car), free = isFree(sim, car);
  const allowed = d => { // the holes of a roll bar and the travel of a camber plate
    const [min, max] = [-1e6, 1e6].map(v => within(kit, d.k, v, sold[d.k], sold[d.k])), step = d.k.startsWith('arb') ? 5 : d.step;
    return free || max === 1e6 ? d : { ...d, step, min: Math.floor(min / step + 1e-6) * step, max: Math.ceil(max / step - 1e-6) * step }; // so that the car's own value stays within
  };
  return [
    { k: 'psiF', label: 'Tire pressure, front', ...air },
    { k: 'psiR', label: 'Tire pressure, rear', ...air },
    { k: 'camF', label: 'Camber, front', ...tip },
    !beam && { k: 'camR', label: 'Camber, rear', ...tip },
    { k: 'cast', label: 'Caster', min: 0, max: 12, step: 0.1, unit: '\u00b0' },
  ].filter(d => d && !dirt).concat(angled ? { k: 'ack', label: 'Ackermann at full lock', min: -10, max: 24, step: 0.5, unit: '\u00b0' } : []).concat([ // the drift angle kit's own knuckles set it. Of loose ground no figures were found for pressure, camber and caster
    { k: 'sprF', label: 'Front springs', ...spring(sprF, sold.sprF) },
    { k: 'sprR', label: 'Rear springs', ...spring(sprR, sold.sprR) },
    { k: 'arbF', label: 'Front roll bar', ...bar },
    { k: 'arbR', label: 'Rear roll bar', ...bar },
    { k: 'dmpF', label: 'Front shocks', ...shock },
    { k: 'dmpR', label: 'Rear shocks', ...shock },
    { k: 'lockP', label: 'Lock on the gas', ...lock, ...(!apart && limits(REACH.lockP)) },
    apart && { k: 'lockC', label: 'Lock off the gas', ...lock },
    { k: 'preload', label: 'Preload', ...limits(apart ? [0, 200 * LBFT] : REACH.preload), step: 5, f: 1 / LBFT, dstep: 5, unit: ' lb-ft' },
  ]).filter(Boolean).map(allowed);
}
/** What a tune says about the set-up, and nothing else. */
export const setupTune = tune => Object.fromEntries(SETUP_KEYS.map(k => [k, own(tune, k)]).filter(([, v]) => v !== undefined));

/**
 * What camber and caster make of a front wheel's grip, turned by the steering. side: 1 for the outer wheel, -1 for the inner one, as seen from where it pushes. out: how far the body tips it the other way, rad. x: load, see leaning(). sin, cos: of the steering, more than 0 towards where it pushes.
 * The car as it comes keeps the grip of its road test at every steering angle, which was measured with its caster: only what another setting changes counts.
 */
function steered({ camber, caster, was }, side, out, x, sin, cos) {
  const usual = leaning(side * was.camber - out, x);
  if (camber === was.camber && caster === was.caster) return usual;
  const at = a => leaning(side * (a.camber - CASTER.king * (1 - cos)) + a.caster * sin - out, x);
  return usual * at({ camber, caster }) / at(was);
}
/** How much of a slide the front wheels follow by themselves, with the car's caster. help: the share they follow as the car comes. The lever that turns them is longer or shorter, what holds them back stays. */
export const follows = ({ turns }, help) => { const by = trail(turns.caster) / trail(turns.was.caster); return by === 1 ? help : help * by / (help * by + 1 - help); };

/** A steady bend of a g. move: from the inner to the outer wheel of each axle, N. tilt: of the body, rad. */
function leanOn({ spring, bar, m, g, front }, a) {
  const k = [spring[0] + bar[0], spring[1] + bar[1]], whole = m * G * a * g.h, body = whole * (1 - CHASSIS.arms), tilt = body / Math.max(k[0] + k[1] - m * G * g.h * (1 - CHASSIS.arms), 1);
  return { tilt, move: [0, 1].map(i => (k[i] * tilt + whole * CHASSIS.arms * (i ? 1 - front : front)) / g.tw) };
}
/** Newtons that count for grip on an axle that carries all, with move of it going from one wheel to the other and the body leaning by tilt. */
function pair(ch, i, move, all, tilt) {
  const { wheel, air, camber, tips } = ch;
  const d = Math.min(move, all / 2 * 0.98), out = tilt * tips[i], one = (N, side) => N * (N / wheel[i]) ** -CHASSIS.sense * aside(air[i], N / wheel[i]) * (i ? leaning(side * camber[i] - out, N / wheel[i]) : steered(ch.turns, side, out, N / wheel[i], Math.sin(CASTER.turned), Math.cos(CASTER.turned)));
  return one(all / 2 - d, -1) + one(all / 2 + d, 1);
}

/** Springs, bars, tyre pressures and differential of the car in this run, with the player's tune. */
export function chassisOf(sim, c, car, g) {
  const { P } = sim, now = c.chassis, front = g.b / g.L, m = clamp(+P.mass || 1500, 500, 4500), drift = driftOn(sim, c), angled = drift && angleOn(sim, c);
  if (now && now.car === car && now.m === m && now.front === front && now.h === g.h && now.soft === P.softD && now.drive === P.drive && now.kit === P.kit && now.size === P.size && now.drift === drift && now.angled === angled && now.track === c.track && SETUP_KEYS.every(k => now.tune[k] === P[k])) return now;
  const s = factory(sim, car, P.drive), set = setOf(car), soft = clamp(+P.softD || 0, -1, 1), place = placeOf(sim, c), was = { soft: soft + v48Soft(car) }, t = setupOf(sim, car, { ...P, ...was, ...(c.second && { ack: undefined }) }, P.drive, place, P.kit), usual = setupOf(sim, car, was, P.drive, place, NONE);
  const { wide } = P.size || AS_SOLD; // a wider tyre carries the same load as a usual one carries less: that much further it is from its limit
  const diff = { power: t.lockP, coast: t.lockC, preload: t.preload }, air = [t.psiF / set.psi[0], t.psiR / set.psi[1]];
  const made = {
    car, m, g, front, h: g.h, soft: P.softD, drive: P.drive, kit: P.kit, size: P.size, drift, angled, track: c.track, ackermann: { share: angled ? shareFor(t.ack, g.tw / g.L) : factoryShare(car, g), kit: angled }, // the other car of a tandem run keeps parallel wheels: its save is the player's
     tune: Object.fromEntries(SETUP_KEYS.map(k => [k, P[k]])), wheel: s.wheel.map((N, i) => N * wide[i]), holds: wide.map(w => w ** CHASSIS.sense), cost: s.cost, rear: s.rear, air, camber: turned([t.camF, t.camR]), turns: axis(set, t.camF, t.cast), tips: tipsOf(set), inert: CHASSIS.body * m * g.tw ** 2,
    diff: [P.drive === 'fwd' ? diff : frontFor(car, place), diff].map(d => ({ ...d, preload: d.preload / (WR * V4PU) })), // N at the treads
    spring: [t.sprF, t.sprR].map(k => k * LBIN * s.tw ** 2 / 2), bar: [t.arbF, t.arbR].map(k => k * LBFT * DEG),
    along: air.map((r, i) => pulls(r) * edge([t.camF, t.camR][i]) / edge(set.camber[i])), firm: air.map(r => 1 + AIR.firm * clamp(r - 1, -1, AIR.upTo)), rolls: (front * air[0] ** AIR.rolls + (1 - front) * air[1] ** AIR.rolls) * (P.kit?.rolls || 1),
  };
  const critical = 2 * Math.sqrt(firmness(s) * made.inert), shocks = [t.dmpF, t.dmpR]; // the shocks stay the same when springs and bars change
  made.damp = shocks.map((d, i) => d * critical * s.spring[i] / (s.spring[0] + s.spring[1]));
  made.stiff = firmness(made);
  // nose up and down on the same springs and shocks, each axle with the square of its distance: against the car as it comes, for squat.js
  const arm = [(1 - front) ** 2, front ** 2], rock = l => l[0] * arm[0] + l[1] * arm[1];
  made.squat = { hz: SQUAT.hz * Math.sqrt(rock(made.spring) / rock(s.spring)), rate: 4 * Math.PI * SQUAT.hz * SQUAT.damp * rock(s.spring.map((k, i) => k * shocks[i] / CHASSIS.damp)) / rock(s.spring) };
  // for jumps.js, which has springs of its own: how many times as stiff everything is as with nothing set. A bar where there was none counts against the springs of its axle
  const times = k => ['F', 'R'].map(e => t[k + e] / usual[k + e]), bars = ['F', 'R'].map(e => [t, usual].map(x => x[`arb${e}`] * LBFT * DEG / (usual[`spr${e}`] * LBIN * s.tw ** 2 / 2)));
  made.over = { spring: times('spr'), shock: times('dmp'), bar: bars.map(([now, was]) => (was > 0.05 ? now / was : 1)), more: bars.map(([now, was]) => (was > 0.05 ? 0 : now - was)) };
  let cost, asked;
  made.costAt = a => { if (asked !== a) { asked = a; cost = s.lean(a * DRIFT_LEANS); } return cost; }; // of the car as it comes, for the Drift tyres, which hold more or less than those of the test
  made.fit = steady(made, skidpad(car));
  return (c.chassis = made);
}

/** The most a car can corner in a steady bend against the same car as it comes: which end gives up first, and by how much. top: what that one corners, g. */
export function balance(ch, top) {
  const all = [ch.front, 1 - ch.front].map(part => ch.m * G * part);
  return [0, 1].map(i => {
    let a = 1;
    for (let k = 0; k < 8; k++) { const { move, tilt } = leanOn(ch, top * a); a = (a + pair(ch, i, move[i], all[i], tilt) / all[i] / ch.cost.side[i]) / 2; }
    return a;
  });
}
const steady = (ch, top) => Math.min(...balance(ch, top));

/** Leans the body on for h seconds in a bend of ay m/s2. Returns what moves from the inner to the outer wheel in front and behind, N. */
export function leanStep(ch, S, ay, h) {
  const r = S.lean ||= { p: 0, v: 0 }, { m, g, front } = ch, whole = m * ay * g.h, kF = ch.spring[0] + ch.bar[0], kR = ch.spring[1] + ch.bar[1];
  r.v += (whole * (1 - CHASSIS.arms) + m * G * g.h * (1 - CHASSIS.arms) * r.p - (kF + kR) * r.p - (ch.damp[0] + ch.damp[1]) * r.v) / ch.inert * h;
  r.p += r.v * h;
  return [(kF * r.p + ch.damp[0] * r.v + whole * CHASSIS.arms * front) / g.tw, (kR * r.p + ch.damp[1] * r.v + whole * CHASSIS.arms * (1 - front)) / g.tw];
}

/** Grip of a wheel for each newton on it, against the standing wheel of the car as it comes. air: how much more downforce makes of the weight; it does not count, because the published figures it comes from do not either. */
export const gripFor = (ch, i, N, air) => Math.max(N / (ch.wheel[i > 1 ? 1 : 0] * air), 0.05) ** -CHASSIS.sense;
/** What its pressure makes of that in bends. */
export const pressFor = (ch, i, N, air) => aside(ch.air[i > 1 ? 1 : 0], Math.max(N / (ch.wheel[i > 1 ? 1 : 0] * air), 0.05));
/** What camber, caster and the lean of the body make of a wheel's grip in a bend. way: 1 when the tyre pushes to the right, -1 to the left. tilt: of the body, more than 0 to the left. sin, cos: of the steering, more than 0 to the right. */
export function camberFor(ch, i, N, air, tilt, way, sin = 0, cos = 1) {
  const e = i > 1 ? 1 : 0, side = i % 2 ? way : -way, out = way * ch.tips[e] * tilt, x = Math.max(N / (ch.wheel[e] * air), 0.05);
  return e ? leaning(side * ch.camber[1] - out, x) : steered(ch.turns, side, out, x, way * sin, cos);
}
