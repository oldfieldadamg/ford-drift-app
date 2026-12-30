// How hard the tyres can hold a car in a corner outside Drift: published skidpad figures, plus downforce.
import { TYRES } from './car-data.js';
import { v4pAutoCls, V4P_G, V4P_RHO } from './drivetrain.js';
import { DIRT } from './friction.js';
import { clamp } from './util.js';

/** Share of the real grip that the game gives (Adam's choice for 5.3). 1 = as published. */
export const GRIP = 1.25;

// g: skidpad figure. cla: downforce area in m2, so that downforce = cla x air pressure. "Estimate": no published test found.
export const TESTED = {
  mustang: { g: 1.11, cla: 0.71 },                   // Dark Horse SC with the Track Pack: MotorTrend; 620 lb at 180 mph (Ford)
  ford_mustang_gtd_2025: { g: 1.17, cla: 2.24 },     // Car and Driver; 422 kg at 200 km/h (fastestlaps.com)
  ford_shelby_gt500_2020: { g: 1.13, cla: 0.62 },  // Car and Driver, with the Carbon Fiber Track Pack; 550 lb at 180 mph (Ford)
  ford_mustang_dark_horse_2024: { g: 1.12, cla: 0.35 }, // Edmunds. Downforce: estimate, a little more than the Mach 1 for its wing
  ford_mustang_mach1_2021: { g: 1.06, cla: 0.3 },    // Car and Driver, with the Handling Package. Downforce: estimate
  porsche_911_gt3rs_992_2023: { g: 1.18, cla: 2.17 }, // fastestlaps.com; 409 kg at 200 km/h
  porsche_911_turbo_s_2021: { g: 1.1, cla: 0.33 }, // Car and Driver; at most 170 kg of downforce (Porsche), taken as at top speed
  chevrolet_corvette_c8: { g: 1.03, cla: 0.4 },      // Z51: Car and Driver. Downforce: estimate
  ford_gt_2017: { g: 1.11, cla: 1 },                 // fastestlaps.com. Downforce: estimate
  ford_gt40_1968: { g: 1.15, cla: 0.15 },            // estimate: race tires of 1968, hardly any downforce
  toyota_ae86_trueno: { g: 0.85, cla: 0 },           // estimate
  bmw_525i_e34_1990: { g: 0.8, cla: 0 },               // estimate: sedans on 205 mm tires of its time
  toyota_ae86_trueno_coupe_beams: { g: 0.85, cla: 0 }, // estimate, the hatch's
  nissan_silvia_s13_1992: { g: 0.84, cla: 0 },          // Motor Trend, July 1991: the 240SX, its sister with another engine
  f150_raptor_r: { g: 0.7, cla: 0 },                 // estimate
  ford_bronco_4dr_2022: { g: 0.7, cla: 0 },          // estimate
  cartoon_sports_car_orig: { g: 1, cla: 0 },         // estimate
  redbull_rb22_2026: { g: 1.8, cla: 4.5 },           // estimate
};
const CLASS = { economy: { g: 0.85, cla: 0 }, sports: { g: 0.98, cla: 0 }, super: { g: 1.06, cla: 0.6 }, hyper: { g: 1.15, cla: 1.5 }, truck: { g: 0.7, cla: 0 } }; // the player's own cars

/** Downforce area in m2. */
export const downforceArea = car => (TESTED[car.id] || CLASS[v4pAutoCls(car)]).cla;

/** The most a car corners as tested, times the game's share, in g, without downforce. */
export const skidpad = car => GRIP * (TESTED[car.id] || CLASS[v4pAutoCls(car)]).g;

/** The grip number of a car in its Sport / Track mode: the state in which it holds its tested figure. */
const testedGrip = car => clamp(1.2 * (+car.base?.grip || 2.1), 1.4, 14) * 1.15 * (1900 / clamp(+car.base?.mass || 1900, 300, 6000)) ** 0.08;

const TREAD = 0.92; // share of its grip that a car with a good off-road ability (dirtK = 1) keeps on dirt in v4.8's surface numbers: the case that has the real figure
const RUBBER = 0.47, SOFTER = 0.3; // P.grip against testedGrip() of a truck in its Off-road mode. Loose ground gives way before the rubber does, so stickier tyres help little there: our own choice
/** The grip number on dirt outside low range, for the player, opponents and the racing line. gS: P.grip times what the surface and the weather leave of it. The setting is in Settings > Developer. */
export const dirtGrip = (sim, car, P, gS) => DIRT * (P.kit?.loose || 1) * clamp(+sim.save.opts.dirtGrip || 1, 0.4, 2) * (Math.max(gS / P.grip, 0.05) / TREAD) ** 0.75 * clamp(P.grip / testedGrip(car) / RUBBER, 0.35, 2) ** SOFTER;

/**
 * The most sideways acceleration, in m/s2, at v m/s. Braking shares it: (sideways / limit)2 + (braking / limit)2 is at most 1.
 * P: from effParams. gS: P.grip times what the surface and the weather leave of it.
 */
export function latLimit(car, P, gS, v, k = GRIP) {
  const { g, cla } = TESTED[car.id] || CLASS[v4pAutoCls(car)];
  const tune = Math.sqrt(clamp(P.grip / testedGrip(car), 0.35, 2)), surface = Math.max(gS / P.grip, 0.05) ** 0.75;
  return k * g * tune * surface * (V4P_G + cla * (P.air || 1) * 0.5 * V4P_RHO * v * v / (+P.mass || 1500));
}

/** What a car as it comes held on the skidpad, g. */
export const heldInTest = car => (TESTED[car.id] || CLASS[v4pAutoCls(car)]).g;

const usualGrip = car => 1.4 * TYRES.drift.g * (1900 / clamp(+car.base?.mass || 1900, 300, 6000)) ** 0.08; // the grip number of a car in its Drift mode
/** Grip of the tyres in Drift on asphalt, g: the published figure, without the 25% on top that the other modes have. Engines, gears and brakes are the real ones there, and whether a car slides is decided between them and the tyres. gS: as above. */
export function driftGrip(car, P, gS, v) {
  const { g, cla } = TESTED[car.id] || CLASS[v4pAutoCls(car)], usual = P.tyre === TYRES.drift ? usualGrip(car) : testedGrip(car);
  return g * Math.sqrt(clamp(P.grip / usual, 0.35, 2)) * (P.kit?.grip || 1) * Math.max(gS / P.grip, 0.05) ** 0.75 * (1 + cla * (P.air || 1) * 0.5 * V4P_RHO * v * v / (+P.mass || 1500) / V4P_G);
}
