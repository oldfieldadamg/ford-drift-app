// Where the working gauges go in a car's own interior. Measured on the models, in units of the car: x forward, y up, z right.
// A car that is not in the list, such as one from the Workshop, gets them on the dash above the steering wheel's hub.
import { GLASS, ray, trianglesOf } from './interior.js';

export const WIDE = 768, HIGH = 288; // the real screens have 1920 x 720 dots, the same shape
/** Cars whose cabin is a model of its own, with the glass of its gauges in it: see cabin-model.js. */
const CABINS = ['porsche_911_turbo_s_2021', 'bmw_525i_e34_1990', 'ford_gt40_1968', 'nissan_silvia_s13_1992'];
/** Whether gauge-faces.js draws the real screen of a car. That file is only loaded for one of them. */
export const hasScreen = id => id === 'mustang' || id === 'f150_raptor_r' || CABINS.includes(id) || Object.hasOwn(SCREENS, id);

/** The screens of the cars in gauge-faces.js: at: its middle, w: its width, lean and turn: see screen() in gauges.js. */
const SCREENS = {
  ford_bronco_4dr_2022: { at: [6.4, 14.06, -4.01], w: 2.35, lean: 0.3 },
  ford_gt_2017: { at: [6.4, 7.68, -2.87], w: 2.5, lean: 0.25 },
  ford_mustang_gtd_2025: { at: [4.15, 8.9, -3.63], w: 3.2, lean: 0.05 },
  ford_mustang_mach1_2021: { at: [4.6, 9.08, -3.66], w: 3.1, lean: 0.2 },
  ford_shelby_gt500_2020: { at: [4.82, 9.15, -3.7], w: 2.95, lean: 0.2 },
  toyota_ae86_trueno: { at: [5.89, 8.63, 3.98], w: 3.06, lean: 0.15 },
};
/** On the standard dash: a tablet in front of the panel where the plain dials would be, high enough for the steering wheel. q: from seatFor(). */
const onDash = q => ({ at: [q.ex + 6, q.ey - 2.72, q.ez], w: 3.55, lean: 0.08 });
/** For screen(). q: the seat, for a car that has the standard dash. */
export function screenPlace(id, q) {
  const place = q ? onDash(q) : SCREENS[id];
  return place && { ...place, h: place.w * HIGH / WIDE };
}

/** rpm and mph: [x, y, z, radius] of the two dials. */
const PLACES = {
  cartoon_sports_car_orig: { rpm: [6.1, 11.12, -3.36, 0.66], mph: [6.1, 11.12, -4.86, 0.54] },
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
