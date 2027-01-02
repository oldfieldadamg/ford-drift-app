// The Enkei RPF1: six pairs of thin spokes that open towards the rim, a flat lip and the maker's name on the cone behind it. Our own shape, measured in Enkei's photos of the 15 x 8 and the 18 inch wheel, which differ: docs/wheels.md.
// No three.js here. Millimetres and directions as in te37.js.
import { TAU, along, barrel, centre, clear, disc, drilled, mix, nuts, outside, read, smooth, start, valve, window } from './kit.js';

const { max, min } = Math;
/** Half the angle of the slot between twin spokes and of the large window between two pairs, in degrees, from the hub's end (0) to the rim's (1): at 15 and at 18 inches. */
const SLOT = { 15: [[0.11, 8.9], [0.23, 9.4], [0.47, 8.1], [0.71, 6.5], [0.95, 5.4], [1, 5.3]], 18: [[0.07, 8], [0.144, 8.7], [0.324, 8.2], [0.595, 7.4], [0.865, 6.5], [1, 5.9]] };
const WIDE = { 15: [[0.03, 4.4], [0.11, 7.3], [0.23, 11.2], [0.47, 15.6], [0.71, 18.3], [0.95, 20.1], [1, 20.3]], 18: [[0.02, 3.6], [0.05, 5.8], [0.144, 9.9], [0.324, 14.9], [0.5, 17.7], [0.595, 19.2], [0.865, 20.9], [1, 21.3]] };
/** The lip and the cone: [how far inside the edge, depth behind it]. */
const FLANGE = [[8.5, 11], [4.5, 10], [1.2, 6], [0, 2.8], [0.6, 1], [2.4, 0], [4.5, 0.2], [12, 0.8], [18.4, 1.4], [20, 2.4], [20.8, 4.6], [23, 11.6], [24.4, 13.6], [26.4, 14.3], [28.5, 14.9]];

/** size as for te37(). et moves the hub in and out: the lower it is, the more the spokes slope inwards. */
export function rpf1(size) {
  const o = start(size), { R, z, pad, total, seg, lugs, pcd, drill, bore, fine, car, paint, dark, letters } = o, { d } = size;
  const to15 = (18 - min(18, max(14, d))) / 3, P = max(mix(75, 72, to15), pcd / 2 + drill + 3), hub = min(50, max(17, 18 + (pad - 86) * 0.55)), floor = max(26, pad - hub), step = min(12, floor - 18);
  const top = R - mix(52, 44.5, to15), r1 = top + 6, low = P + 10, meets = 24.5; // the windows' two ends, the line where the cone begins, and its depth
  const slope = (x, y) => { const r = Math.hypot(x, y), t = min(1, max(0, (top - r) / (top - P - 2))); return r > top ? meets + 0.6 + (top - r) * 0.12 : mix(meets + 0.6, floor - step, 0.72 * t + 0.28 * t * t); };
  const thick = r => read([[P, 34], [P + 14, 27], [mix(P, top, 0.5), 23], [top - 12, 23], [top, 26]], r), [front, back] = clear(slope, (x, y) => { const r = Math.hypot(x, y); return max(slope(x, y) + 12, min(slope(x, y) + thick(r), pad - 1)); }, o.room, { thin: 15 });
  const cut = (table, corner) => { const list = u => [15, 18].map(k => read(table[k], u)), at = u => { const [a, b] = list(u); return mix(b, a, to15); };
    return window([[top, 0], [top, at(1), corner], ...[0.8, 0.6, 0.42, 0.28, 0.17, 0.09, 0.03].map(u => [mix(low, top, u), at(u)]), [low + 0.4, at(0.03) * 0.62], [low, 0]], fine > 0.6 ? 5 : 9); };
  const slot = cut(SLOT, 5), wide = cut(WIDE, 6), turned = TAU / 4 + TAU / 12;
  disc(paint, { n: 6, r0: P + 1.6, r1, front, back, z, fine, bare: car && fine <= 0.6, turned, step: fine > 0.6 ? 6 : 11, openings: [{ at: 0, line: slot, soft: 2 }, { at: 1, line: wide, soft: 2 }] });

  const hollow = smooth([[0, 1.8], [0.8, 3.6], [1.5, step - 2.2], [2.8, step - 0.6], [5, step], [40, step]], 4), rim = floor - step, pocket = r => (r >= P ? rim + 1.8 * (1 - min(1, (r - P) / 1.6)) ** 2 : rim + read(hollow, P - r)), seat = min(pad - 8, floor + 8);
  drilled(paint, { pocket, z, P, outer: front(P + 3, 0), bore, pcd, lugs, drill, seat, seg, fine });
  centre(o, { z, bore, floor, pad, car, seg });
  nuts(o, { z, lugs, pcd, drill, seat, pad, car, seg });
  paint.turn([[P + 3, z(back(P + 2, 0) - 3)], [P + 2, z(pad - 1)], [P, z(pad)], [bore, z(pad)]], seg(48), { flip: true });

  const cone = R - r1; // from the lip's step to the spokes
  paint.turn(smooth([...FLANGE.slice(car ? 1 : 0), [cone - 1.5, meets - 0.4]], fine > 0.6 ? 3 : 2).concat([[cone + 0.2, meets + 1.4]]).map(([i, depth]) => [R - i, z(depth)]), seg(144));
  barrel(paint, { R, z, total, room: o.room, seg: seg(72), from: [[R - top - 0.5, back(top, 0) - 3], [R - top - 2, back(top, 0) + 3], [mix(40, 44, to15), 62], [38, 72], [31, 84], [26.5, 96]] });
  if (!car) outside(paint, { R, z, total, seg: seg(144) });
  valve(dark, { at: [R - 34, 19], axis: [0, 0.5, 0.87], z, seg, long: 0.75 });
  const up = r => z(read([...FLANGE.slice(-1), [cone - 1.5, meets - 0.4]], R - r));
  for (const a of [32, 212]) along(letters, { r: R - mix(38.5, 36, to15), a: a / 360 * TAU, long: mix(56, 50, to15), high: 11.5, up, uv: [0, 0, 1, 1] });
  return { ...o, shape: { hub: pad - floor, floor }, pad: size.et, P };
}
