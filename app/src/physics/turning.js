// How tight a car turns at walking pace with the wheels all the way over. Makers publish the circle that its outer front wheel draws, from curb to curb.
// Up to 6.8 full steering stood for a turn rate (steerRate) and gave every road car a circle of 16 to 20 m. Faster than about 16 mph the tyres set the limit, not the lock, so nothing changes there.
import { clamp } from './util.js';

/** Turning circle, metres. "Estimate": no published figure found. */
export const CIRCLE = {
  mustang: 11.6,                        // the Dark Horse's
  ford_mustang_dark_horse_2024: 11.5,   // 37.8 ft: Ford, 2026
  ford_mustang_mach1_2021: 12.2,        // carexpert.com.au
  ford_shelby_gt500_2020: 12.7,         // 41.6 ft: truecar.com
  ford_mustang_gtd_2025: 12.7,          // estimate, the GT500's: tires of 325 mm in front leave as little room
  ford_gt_2017: 12.2,                   // Ford, technical specifications for Europe
  ford_gt40_1968: 11.5,                 // estimate
  chevrolet_corvette_c8: 11.6,          // 38 ft without magnetic shocks: corvsport.com
  porsche_911_turbo_s_2021: 10.9,       // Porsche, with its rear steering
  porsche_911_gt3rs_992_2023: 10.5,     // Porsche, with its rear steering
  nissan_silvia_s13_1992: 9.4,          // 4.7 m to the outer wheel: 221616.com, Nissan's catalog
  toyota_ae86_trueno: 9.6,              // estimate
  toyota_ae86_trueno_coupe_beams: 9.6,  // estimate
  bmw_525i_e34_1990: 11,                // estimate
  f150_raptor_r: 15.2,                  // 50 ft on 37-inch tires: Ford, 2024
  ford_bronco_4dr_2022: 12.15,          // four doors, Sasquatch: Ford, 2022
  redbull_rb22_2026: 18,                // estimate: 22 degrees at the front wheels
};
const USUAL = 0.57; // radians, 33 degrees in the middle of the front axle: for the player's own cars

/** The bend of the middle of the rear axle with full lock, 1/m. g: from v46Geo(). P: from effParams(): its "Steering lock" slider and parts turn the wheels further. */
export function tightest(car, P, g) {
  const own = CIRCLE[car?.id] / 2, bend = own ? 1 / (Math.sqrt(own * own - g.L * g.L) - g.tw / 2) : Math.tan(USUAL) / g.L;
  return bend * clamp(P.steerRate / (+car?.base?.steerRate || P.steerRate), 0.5, 1.4);
}
