// What shines on each car, and when. For tools/lamps.mjs; how the real cars do it, with sources: docs/lamps.md.
// pick: triangles of the model. The first line that fits decides: of (materials, else what the model calls a lamp), x, y, z (game units; z without its sign: both sides), hue (HUES), job (JOBS in
//   app/src/core/lamp-jobs.js; without one it stays dark, as turn signals and reflectors do), paint (its light), ahead: moved outwards so far [x, z], for a lamp just behind a clear cover. What no line fits stays dark.
// draw: lamps that the model only has as a picture or not at all, laid onto its surface as seen from the front, the back or the side (on). disc: [z, y, radius, half height], bar: [z, y, z, y, thickness],
//   poly: [[z, y] ...]. Both sides of the car, with once: only as it stands there.
import { JOBS } from '../../app/src/core/lamp-jobs.js';

const { BEAM, TAIL, STOP, DAY, MARK, BACK, DUAL, RAIN } = JOBS;
const LED = [235, 242, 255], WARM = [255, 236, 200], AMBER = [255, 118, 0], RED = [222, 10, 8];
const AHEAD = [0.09, 0.115]; // from the Dark Horse SC's light bars to just outside the clear cover, which would grey their light
const ANY = [0, 2, 3, 10, 11, 12, 15]; // whatever is not paint

export const HUES = {
  amber: (r, g, b) => r > 130 && g > 0.25 * r && g < 0.72 * r && b < 0.45 * r,
  orange: (r, g, b) => r > 130 && g > 0.12 * r && g < 0.72 * r && b < 0.45 * r,
  glow: (r, g) => r > 240 && g > 180,
  red: (r, g, b) => r > 80 && g < 0.3 * r && b < 0.35 * r,
  pale: (r, g, b) => Math.min(r, g, b) > 110,
  bright: (r, g, b) => Math.min(r, g, b) > 80,
};

export const CARS = {
  /* 2024 on: by day only the C of the headlights, white. With the lights it turns amber, as do the three lamps in the grille and those in the fenders. */
  f150_raptor_r: {
    pick: [
      { job: DUAL, of: ANY, x: [24, 32], y: [13.3, 13.85], z: [6.1, 9.9], hue: 'bright', paint: AMBER },
      { job: DUAL, of: ANY, x: [24, 32], y: [10.05, 13.3], z: [9.15, 9.85], hue: 'bright', paint: AMBER },
      { job: MARK, of: ANY, x: [29, 32], y: [13.3, 13.9], z: [0, 3.5], hue: 'orange', paint: AMBER },
      { job: MARK, of: ANY, x: [29, 32], y: [13.3, 13.9], z: [0, 3.5], hue: 'pale', paint: AMBER },
      { job: MARK, of: ANY, x: [20, 30], y: [9.3, 10.7], z: [10.8, 11.6], hue: 'orange', paint: AMBER },
      { job: MARK, of: ANY, x: [20, 30], y: [9.3, 10.7], z: [10.8, 11.6], hue: 'pale', paint: AMBER },
      { job: MARK, of: ANY, x: [-30, -15], y: [8.8, 10], z: [11, 11.9], hue: 'pale', paint: RED },
      { job: TAIL, of: [3], y: [13.7, 14], hue: 'red', paint: RED },
      { job: TAIL, of: [3], z: [9.5, 10.6], y: [10.1, 13.45], hue: 'red', paint: RED },
      { job: TAIL, of: [3], z: [8.95, 9.2], hue: 'red', paint: RED },
      { job: BACK, of: ANY, x: [-31.5, -27], y: [10.1, 13.6], z: [9.15, 9.6], hue: 'pale', paint: LED },
    ],
    draw: [
      { job: BEAM, paint: LED, disc: [8.32, 12.5, 0.46, 0.26] },
      { job: BEAM, paint: LED, disc: [8.32, 10.92, 0.46, 0.26] },
      { job: MARK, paint: RED, on: 'back', bar: [1.55, 21.2, 1.95, 21.2, 0.22] },
      { job: MARK, paint: RED, on: 'back', once: true, bar: [-0.2, 21.34, 0.2, 21.34, 0.14] },
      { job: STOP, paint: RED, on: 'back', once: true, bar: [0, 21.2, 1.25, 21.2, 0.3], front: true, lift: 0.08 },
      { job: STOP, paint: RED, on: 'back', once: true, bar: [-1.25, 21.2, -0.62, 21.2, 0.3], front: true, lift: 0.08 },
    ],
  },
  ford_bronco_4dr_2022: {
    pick: [
      { job: MARK, x: [15, 30], z: [8, 9], hue: 'amber', paint: AMBER },
      { job: DAY, x: [15, 30], hue: 'pale', paint: LED },
      { job: STOP, of: [3], y: [15, 18], paint: RED },
      { job: TAIL, of: [3], y: [9, 14], paint: RED },
      { job: BACK, of: ANY, x: [-23, -19], y: [10.1, 12.7], z: [7, 7.8], hue: 'pale', paint: LED },
    ],
    draw: [{ job: BEAM, paint: LED, bar: [6.3, 11.08, 7.35, 11.08, 0.36] }, { job: BEAM, paint: LED, bar: [6.3, 9.98, 7.35, 9.98, 0.36] }],
  },
  // The SC's brow is amber in all of Ford's photos of it, standing and driving; its bars are part of the model (tools/dark-horse/lamp.mjs).
  mustang: {
    pick: [{ job: DAY, of: [2], x: [18, 25], y: [7, 8.4], z: [5.8, 9.35], hue: 'glow', paint: [255, 116, 40], ahead: AHEAD }, { job: DAY, of: [2], x: [18, 25], y: [7, 8.4], z: [5.8, 9.35], hue: 'amber', paint: [255, 80, 0], ahead: AHEAD }, { job: BEAM, of: [10], x: [19, 24], y: [6.8, 7.6], z: [6.2, 8.8], hue: 'pale', paint: LED }, { job: MARK, of: [2], x: [19, 21], paint: AMBER }, { job: TAIL, of: [3], hue: 'red', paint: RED }],
    draw: [
      { job: STOP, paint: RED, on: 'back', once: true, bar: [-2.4, 13.55, 2.4, 13.55, 0.2], glass: true, lift: 0.12 },
      { job: BACK, paint: LED, on: 'back', once: true, bar: [-1.6, 3.88, 1.6, 3.88, 0.18] },
    ],
  },
  ford_mustang_dark_horse_2024: {
    pick: [{ job: MARK, of: [2], x: [19, 21], paint: AMBER }, { job: TAIL, of: [3], hue: 'red', paint: RED }],
    draw: [
      { job: DAY, paint: LED, bar: [6.2, 7.47, 7, 7.5, 0.13] }, { job: DAY, paint: LED, bar: [7.12, 7.5, 7.93, 7.53, 0.13], along: [22.66, 22.08] }, { job: DAY, paint: LED, bar: [8.08, 7.53, 8.78, 7.5, 0.13], along: [21.95, 21.2] },
      ...[6.75, 7.55, 8.35].map(z => ({ job: BEAM, paint: LED, disc: [z, 7.17, 0.2, 0.13], level: [7.5, 7.5, 0.25] })),
      { job: STOP, paint: RED, on: 'back', once: true, bar: [-2.4, 13.55, 2.4, 13.55, 0.2], glass: true, lift: 0.12 },
      { job: BACK, paint: LED, on: 'back', once: true, bar: [-1.7, 3.72, 1.7, 3.72, 0.2] },
    ],
  },
  ford_mustang_mach1_2021: {
    pick: [{ job: MARK, of: [3], z: [8.4, 10], y: [3.5, 5.5], paint: RED }, { job: STOP, of: [3], x: [-14, -5], paint: RED }, { job: TAIL, of: [3], y: [7, 10], paint: RED }],
    draw: [
      ...[[6.72, 6.44, 5.98, 7.04], [6.46, 6.43, 5.72, 7], [6.2, 6.42, 5.46, 6.94]].map(b => ({ job: DAY, paint: LED, bar: [...b, 0.14], lift: 0.07 })),
      { job: BEAM, paint: LED, disc: [7.4, 6.93, 0.4] },
      { job: MARK, paint: AMBER, bar: [7.2, 4.55, 6.65, 4.5, 0.36], lift: 0.07 },
      { job: BACK, paint: LED, on: 'back', once: true, bar: [-1.1, 3.55, 1.1, 3.55, 0.35] },
    ],
  },
  ford_mustang_gtd_2025: {
    pick: [
      { job: DAY, of: [2], y: [6.55, 7.1], hue: 'pale', paint: LED }, { job: MARK, of: [2], x: [14, 20], hue: 'amber', paint: AMBER },
      { job: MARK, of: [3], z: [8.6, 10.5], y: [3, 5.6], paint: RED }, { job: STOP, of: [3], x: [-14, -5], paint: RED }, { job: TAIL, of: [3], y: [7, 10], paint: RED },
    ],
    draw: [...[[7.8, 6.47], [6.9, 6.44], [5.98, 6.38]].map(([z, y]) => ({ job: BEAM, paint: LED, disc: [z, y, 0.22, 0.14] })), { job: BACK, paint: LED, on: 'back', once: true, bar: [-1.4, 3.72, 1.4, 3.72, 0.18] }],
  },
  ford_shelby_gt500_2020: {
    pick: [{ job: MARK, of: [2], x: [18, 24], hue: 'amber', paint: AMBER }, { job: STOP, of: [3], x: [-14, -5], paint: RED }, { job: TAIL, of: [3], y: [7, 10], paint: RED }],
    draw: [
      ...[[7.14, 6.6, 6.58, 7.24], [6.88, 6.57, 6.24, 7.26], [6.6, 6.54, 5.88, 7.24]].map(b => ({ job: DAY, paint: LED, bar: [...b, 0.16], lift: 0.07 })),
      { job: BEAM, paint: LED, disc: [7.82, 7.15, 0.36] },
    ],
  },
  ford_gt_2017: {
    pick: [
      { job: MARK, of: [2], z: [10, 11], y: [3, 5.7], paint: AMBER }, { job: DAY, of: [2], y: [5.6, 7.8], hue: 'pale', where: (x, y, z) => !(z > 7.4 && z < 9.25 && y > 6.5 && y < 7.13 || z > 6.42 && z < 8.75 && y > 5.88 && y < 6.52), paint: LED }, // not the edges of the two lenses
      { job: MARK, of: [3], z: [10, 11], paint: RED }, { job: TAIL, of: [3], y: [5.7, 8.3], paint: RED },
    ],
    draw: [
      { job: BEAM, paint: LED, bar: [7.5, 6.8, 9.05, 6.82, 0.4], lift: 0.1 }, { job: BEAM, paint: LED, bar: [6.5, 6.17, 8.5, 6.17, 0.42], lift: 0.1 },
      { job: STOP, paint: RED, on: 'back', once: true, bar: [-1.55, 8.52, 1.55, 8.52, 0.13], front: true },
    ],
  },
  chevrolet_corvette_c8: {
    pick: [
      { job: BEAM, of: [2], x: [19.05, 19.6], y: [6.45, 7.05], z: [7.15, 8.12], paint: LED }, { job: DAY, of: [2], hue: 'bright', paint: LED },
      { job: MARK, of: ANY, x: [14, 20], y: [6.9, 7.9], z: [8.9, 9.6], hue: 'orange', paint: AMBER },
      { job: STOP, of: [3], z: [0, 3.3], y: [9, 9.6], paint: RED }, { job: TAIL, of: [3], z: [3.9, 9.5], hue: 'red', paint: RED },
      { job: MARK, of: ANY, x: [-24, -18], y: [7.8, 8.7], z: [9.4, 10.2], hue: 'orange', paint: RED },
      { job: BACK, of: ANY, x: [-24.5, -20], y: [8.4, 8.9], z: [4.2, 6.1], hue: 'pale', paint: LED },
    ],
  },
  /* The strip across the back is a tail light only; on braking the lamps below it come on. */
  porsche_911_gt3rs_992_2023: {
    pick: [{ job: MARK, of: [3], y: [7, 9], paint: RED }],
    draw: [
      ...[[6.5, 7.35], [7.44, 7.36], [6.5, 6.55], [7.44, 6.55]].map(([z, y]) => ({ job: DAY, paint: LED, disc: [z, y, 0.15, 0.13] })), { job: BEAM, paint: LED, disc: [6.95, 6.95, 0.33, 0.24] },
      { job: STOP, paint: RED, on: 'back', bar: [4.68, 7.84, 6.7, 7.78, 0.1] },
      { job: STOP, paint: RED, on: 'back', once: true, bar: [0, 9.72, 0, 10.3, 0.3], front: true },
    ],
  },
  porsche_911_turbo_s_2021: {
    pick: [
      { job: MARK, of: [2], z: [8.5, 9.6], y: [6, 6.6], paint: AMBER }, { job: DAY, of: [2], z: [6.24, 6.8], y: [6.9, 7.95], paint: LED }, { job: DAY, of: [2], z: [7.4, 8], y: [6.9, 7.95], paint: LED },
      { job: STOP, of: [3], y: [9, 10], paint: RED }, { job: TAIL, of: [3], y: [7.3, 7.9], z: [7.6, 7.9], paint: RED }, { job: STOP, of: [3], y: [7.55, 7.67], z: [4.6, 6.9], paint: RED }, { job: MARK, of: [3], y: [7.6, 8.4], paint: RED }, { job: TAIL, of: [3], y: [7.2, 7.8], paint: RED },
    ],
    draw: [{ job: BEAM, paint: LED, disc: [7.05, 7.4, 0.36, 0.24] }],
  },
  bmw_525i_e34_1990: {
    pick: [
      { job: BEAM, of: ANY, x: [19, 23], y: [5.4, 7.1], z: [5.15, 6.7], hue: 'pale', paint: WARM },
      { job: MARK, of: [3], y: [6.3, 7.14], z: [5.75, 8.2], paint: RED }, { job: STOP, of: [3], y: [7.14, 8], z: [5.75, 8.2], where: (x, y, z) => z > 5.75 + (y - 6.45) * 0.233, hue: 'red', paint: RED },
      { job: BACK, of: ANY, x: [-24, -21], y: [7.14, 7.9], z: [4.2, 5.6], hue: 'pale', paint: WARM },
    ],
  },
  nissan_silvia_s13_1992: {
    pick: [
      { job: BEAM, of: [2], z: [4.8, 6.45], y: [5.3, 6.4], hue: 'pale', paint: WARM }, { job: MARK, of: [2], z: [6.7, 8.2], y: [5.2, 6.5], hue: 'amber', paint: AMBER },
      { job: TAIL, of: [3], paint: RED },
    ],
    draw: [{ job: BACK, paint: WARM, on: 'back', bar: [2.6, 7.56, 4.8, 7.56, 0.42] }],
  },
  toyota_ae86_trueno: {
    pick: [
      { job: BEAM, of: [2], hue: 'pale', paint: WARM }, { job: MARK, of: ANY, x: [15, 23], y: [6.1, 6.9], z: [7.2, 8.2], hue: 'orange', paint: AMBER },
      { job: BACK, of: ANY, x: [-23, -21], y: [6.6, 7.7], z: [4.4, 5.5], hue: 'pale', paint: WARM }, { job: TAIL, of: [3], z: [3, 6.86], hue: 'red', paint: RED },
    ],
  },
  toyota_ae86_trueno_coupe_beams: {
    pick: [
      { job: BEAM, of: [2], x: [18, 20], hue: 'pale', paint: WARM },
      { job: BACK, of: ANY, x: [-22, -19], y: [7.4, 8], z: [2.8, 3.5], hue: 'pale', paint: WARM }, { job: TAIL, of: [3], x: [-22, -19], y: [7.9, 9.2], z: [3.9, 6.8], hue: 'red', paint: RED },
    ],
    draw: [{ job: MARK, paint: WARM, poly: [[6.1, 4.5], [6.95, 4.55], [6.95, 5.05], [6.1, 5.08]] }],
  },
  ford_gt40_1968: { pick: [{ job: BEAM, of: [2], y: [4, 6], hue: 'pale', paint: WARM }, { job: TAIL, of: [3], paint: RED }] },
  /* No brake light: FIA cars have none. */
  redbull_rb22_2026: { pick: [{ job: RAIN, of: [3], paint: RED }] },
  cartoon_sports_car_orig: {
    pick: [{ job: TAIL, of: [0, 2, 3], x: [-22, -16], y: [5.5, 7.3], z: [8.15, 9.1], hue: 'orange', paint: RED }, { job: TAIL, of: [0, 2, 3], x: [-22, -16], y: [5.5, 7.3], z: [8.15, 9.1], hue: 'red', paint: RED }],
    draw: [
      { job: BEAM, paint: WARM, disc: [8.05, 8, 1.05], front: true }, { job: BACK, paint: WARM, on: 'back', disc: [6.5, 6.35, 0.4], front: true },
    ],
  },
};
