// The Work Meister S1 3P: five broad flat spokes, large rounded windows, a polished lip with a step and a ring of bolts. Our own shape, measured in photos of a 17 x 8 +3: docs/wheels.md.
// No three.js here. Millimetres and directions as in te37.js.
import { TAU, Skin, barrel, bolted, centre, clear, disc, drilled, nuts, outside, printed, read, shallow, smooth, start, studs, valve, window } from './kit.js';

const { hypot, max, min, round } = Math;
const HIGH = 40, FLOOR = 12; // mm: how far the ring of bolts stands before the mounting face, and how deep the hollow around the hub is

export function meister(size) {
  const o = start(size), { R, z, pad, total, seg, lugs, pcd, drill, bore, fine, car, paint, lip, dark, letters } = o, { room } = o, bolts = new Skin(), behind = r => read([[P, 38], [P + 20, 30], [r1, 22]], r);
  const P = max(77, pcd / 2 + drill + 4), r1 = R - 66, sunk = max(5, min(max(16, pad - HIGH), shallow(room, P, r1, r => behind(r) - 5))), ledge = R - 90, top = R - 78, low = P + 9, rb = R - 57, shape = [[P, 2], [P + 8, 0.6], [100, -3], [ledge - 18, -6.4], [ledge - 1.6, -5.4], [ledge, -4.4], [ledge + 1.6, -0.4], [ledge + 3, 0.8], [r1, 1.2]].filter(([r], k, l) => k === 0 || r > l[k - 1][0]);
  const curve = smooth(shape, 4), [front, back] = clear((x, y) => sunk + read(curve, hypot(x, y)), (x, y) => min(pad - 1, sunk + behind(hypot(x, y))), room, { thin: 12 });
  const at = t => low + (top - low) * t, line = window([[top, 0], [top, 24.4, 9], [ledge + 3.4, 24.35], [ledge - 1.8, 24.3], [at(0.66), 23.3], [at(0.51), 21.8], [at(0.36), 19.6], [at(0.21), 16.2], [at(0.09), 11.6], [at(0.02), 6], [low, 2], [low, 0]], fine > 0.6 ? 5 : 9);
  disc(paint, { n: 5, r0: P + 1.6, r1, front, back, z, fine, bare: car && fine <= 0.6, turned: TAU / 4, step: fine > 0.6 ? 6 : 12, rings: [ledge - 1.8, ledge, ledge + 1.8, ledge + 3.4], openings: [{ at: 1, line, soft: 3 }] });

  const floor = max(min(sunk + FLOOR, pad - 14), pad - HIGH + FLOOR), // the hub stays where the car needs it
     edge = front(P + 1.6, 0), deep = floor - edge, hollow = smooth([[0, 1.6], [0.8, 3.2], [1.8, deep - 2.4], [3.4, deep - 0.5], [6, deep], [40, deep]], 4), pocket = r => (r >= P ? edge + 1.6 * (1 - min(1, (r - P) / 1.6)) ** 2 : edge + read(hollow, P - r)), seat = min(pad - 8, floor + 9);
  drilled(paint, { pocket, z, P, outer: front(P + 3, 0), bore, pcd, lugs, drill, seat, seg, fine });
  centre(o, { z, bore, floor, pad, car, seg });
  nuts(o, { z, lugs, pcd, drill, seat, pad, car, seg });
  paint.turn([[P + 3, z(back(P + 2, 0) - 3)], [P + 2, z(pad - 1)], [P, z(pad)], [bore, z(pad)]], seg(48), { flip: true });

  const n = 5 * round(TAU * rb / 31.6 / 5);
  studs(bolts, { n, r: rb, h: z(sunk), sides: fine > 0.6 ? 12 : 6, turned: TAU / n / 2, section: [[5.6, -0.2], [5.5, 3.4], [4.6, 4.8], [2.9, 5], [2.5, 3.6], [0.01, 3.6]].filter((_, k) => fine > 0.6 || k !== 2) });
  bolted(lip, { R, z, to: [r1 + 0.6, sunk], seg, fine, car });
  barrel(paint, { R, z, total, room, seg: seg(72), from: [[R - top - 0.4, back(top, 0) - 2], [R - top - 1.4, back(top, 0) + 3], [44, sunk + 32], [32, sunk + 46], [26, sunk + 58]].filter(([, y]) => y < total - 22) });
  if (!car) outside(lip, { R, z, total, seg: seg(96) });
  valve(dark, { at: [R - 25.6, max(13, min(sunk - 6, 24))], axis: [0, 0.94, 0.34], z, seg, long: 0.6 });
  const long = min(62, ledge - P - 6);
  printed(letters, { a: TAU / 20, mid: (P + ledge) / 2 + 2, off: 6, long, high: long * 0.4, up: (x, y) => z(front(x, y)), uv: [0, 0, 1, 1] });
  return { ...o, more: [['metal', bolts, [0.5, 0.51, 0.53]]], shape: { hub: pad - floor, sunk, rim: 'pieces' }, pad: size.et, P };
}
