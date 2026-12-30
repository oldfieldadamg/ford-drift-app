// Wheelbase and track of the real cars, mm: [wheelbase, track in front, track behind], middle of tyre to middle of tyre. The published figures of app/data/real-cars.json (a test compares them).
// Up to 6.9 both came from the outline of the 3D model, 57% of its length and 78% of its width with the mirrors: the AE86 hatch drove 18% too wide and the BEAMS coupe 9% too narrow, so the coupe slid with 7% more grip on the same chassis.
// A welded differential makes both rear wheels turn alike, and the wider the car the more that holds it back from turning.
import { V4PU } from './drivetrain.js';
import { clamp } from './util.js';

export const SIZE = {
  mustang: [2718, 1626, 1638],
  ford_mustang_dark_horse_2024: [2718, 1580, 1623],
  ford_mustang_mach1_2021: [2720, 1582, 1648],
  ford_shelby_gt500_2020: [2720, 1618, 1633],
  ford_mustang_gtd_2025: [2720, 1725, 1735],
  ford_gt_2017: [2710, 1694, 1662],
  ford_gt40_1968: [2413, 1461, 1486],
  chevrolet_corvette_c8: [2722, 1648, 1586],
  porsche_911_turbo_s_2021: [2450, 1583, 1600],
  porsche_911_gt3rs_992_2023: [2457, 1630, 1582],
  nissan_silvia_s13_1992: [2475, 1465, 1460],
  toyota_ae86_trueno: [2400, 1355, 1345],
  toyota_ae86_trueno_coupe_beams: [2400, 1415, 1406], // rims that stand 21 mm further out on each side than the hatch's
  bmw_525i_e34_1990: [2761, 1470, 1495],
  f150_raptor_r: [3693, 1887, 1877],
  ford_bronco_4dr_2022: [2949, 1699, 1699],
  redbull_rb22_2026: [3400, 1620, 1525], // track: estimate, the 1,900 mm the rules allow less one tyre of 280 mm in front and 375 behind
};

/** Wheelbase L and track tw (the mean of both axles), metres. The player's own cars, and the cartoon car, have only their outline to go by; v4.8's recordings drive with it too (as48). */
export function sizeOf(car, as48) {
  const real = !as48 && SIZE[car.id];
  if (real) return { L: real[0] / 1000, tw: (real[1] + real[2]) / 2000 };
  return { L: clamp((car.len || 52) * V4PU * 0.57, 1.8, 3.6), tw: clamp((car.wid || 22) * V4PU * 0.78, 1.2, 2.1) };
}
