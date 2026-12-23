// Where the working dials go in a car's own interior. Measured on the models, in units of the car: x forward, y up, z right.
// A car that is not in the list, such as one from the Workshop, gets them on the dash above the steering wheel's hub.
import { GLASS, ray, trianglesOf } from './interior.js';

/** rpm and mph: [x, y, z, radius] of the two dials. */
const PLACES = {
  cartoon_sports_car_orig: { rpm: [6.1, 11.12, -3.36, 0.66], mph: [6.1, 11.12, -4.86, 0.54] },
  ford_bronco_4dr_2022: { rpm: [5, 15.03, -4.43, 0.37], mph: [5, 15.03, -3.59, 0.37] },
  ford_gt_2017: { rpm: [6.4, 7.6, -3.34, 0.42], mph: [6.4, 7.6, -2.4, 0.42] },
  ford_mustang_gtd_2025: { rpm: [4.15, 8.87, -4.22, 0.52], mph: [4.15, 8.87, -3.04, 0.52] },
  ford_mustang_mach1_2021: { rpm: [4.6, 9.07, -4.3, 0.52], mph: [4.6, 9.07, -3.02, 0.52] },
  porsche_911_gt3rs_992_2023: { rpm: [4.7, 8.48, -3.36, 0.5], mph: [4.5, 8.4, -2.5, 0.33] },
};

/** id: of the car. inside: from findInterior(). Returns { rpm, mph }, or undefined for a car without a steering wheel to go by. */
export function gaugePlaces(id, model, { eye, wheel }) {
  if (Object.hasOwn(PLACES, id)) return PLACES[id];
  if (!wheel) return undefined;
  const { at: c, tris } = wheel, big = Math.max(wheel.big, 3), r = Math.min(0.5, big * 0.11), body = trianglesOf(model), rest = { ...body, kind: body.kind.map((k, t) => (tris.has(t) ? GLASS : k)) }; // looks through the wheel
  const up = c[1] + big * 0.3, sides = [-1.25, 1.25].map(s => c[2] + s * r);
  let x = c[0] + 3.5; // no further than this, also if there is no dash to be found
  for (const z of sides) for (const [dy, dz] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]]) {
    const d = [c[0] - eye[0], up + dy - eye[1], z + dz - eye[2]], far = ray(rest, eye, d, 3);
    if (far !== null && far > 0.6) x = Math.min(x, eye[0] + d[0] * far);
  }
  x -= 0.12;
  const k = (x - eye[0]) / (c[0] - eye[0]), place = z => [x, eye[1] + (up - eye[1]) * k, eye[2] + (z - eye[2]) * k, r * k]; // seen in the same place from the eye
  return { rpm: place(sides[0]), mph: place(sides[1]) };
}
