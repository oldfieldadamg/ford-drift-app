// The BBS RS: a mesh of thin crossing spokes, a waffle plate with two rings of small pockets around a hexagonal nut, and a polished lip held by gold bolts. Our own shape, measured in photos of a 17 x 8.5 +13: docs/wheels.md.
// No three.js here. Millimetres and directions as in te37.js.
import { FROM } from './brake-room.js';
import { TAU, Skin, barrel, bolted, clear, disc, outside, printed, shallow, start, studs, valve, window } from './kit.js';

const { hypot, max, min, round } = Math;
const CROSSINGS = 17; // spokes that fork towards the rim
/** All radii as shares of the circle of bolts, angles in degrees to one side: the long window and the inner pocket lie between two forks, the triangle and the outer pocket on them. */
const LONG = [[0.935, 0], [0.935, 0.7, 0.012], [0.9, 2.3], [0.85, 3.6], [0.8, 4.8], [0.75, 6.1], [0.7, 7.3], [0.65, 7.8], [0.605, 7], [0.57, 5], [0.55, 3.1], [0.538, 1.2], [0.535, 0]];
const TRIANGLE = [[0.925, 0], [0.925, 7, 0.022], [0.9, 6.6], [0.85, 5.6], [0.8, 4.3], [0.755, 2.7], [0.735, 1.3], [0.729, 0]];
const OUTER = [[0.592, 0], [0.592, 0.8], [0.57, 2.6], [0.502, 6.8, 0.02], [0.472, 6], [0.438, 2], [0.43, 0]], INNER = [[0.446, 0], [0.446, 0.8], [0.43, 2.8], [0.392, 7, 0.02], [0.352, 6.9, 0.02], [0.339, 5.6], [0.339, 0]];
const HIGH = 56; // mm: how far the ring of bolts stands before the mounting face; the lip takes up the rest

export function bbsrs(size) {
  const o = start(size), { R, z, pad, total, seg, fine, car, paint, lip, dark, stickers } = o, gold = new Skin(), { room } = o, rb = R - 59.4, r0 = 0.29 * rb, r1 = 0.952 * rb, sunk = max(4, min(max(16, pad - HIGH), shallow(room, FROM, r1, r => (r < 0.6 * rb ? 29 : 20))));
  const face = (x, y) => sunk + 2.6 + 5 * min(1, max(0, (0.93 * rb - hypot(x, y)) / (0.4 * rb))), [front, back] = clear(face, (x, y) => min(pad - 1, face(x, y) + (hypot(x, y) < 0.6 * rb ? 30 : 17)), room, { thin: 12 });
  const step = fine > 0.6 ? 4 : 12, line = list => window(list.map(([r, a, q]) => (q === undefined ? [r * rb, a] : [r * rb, a, q * rb])), step), pocket = () => 4.4;
  disc(paint, { n: CROSSINGS, r0, r1, front, back, z, fine, bare: car && fine <= 0.6, step: fine > 0.6 ? 7 : 20, turned: TAU / 4, openings: [
    { at: 0, line: line(OUTER), soft: 0.7, floor: pocket }, { at: 0, line: line(TRIANGLE), soft: 0.8 },
    { at: 1, line: line(INNER), soft: 0.7, floor: pocket }, { at: 1, line: line(LONG), soft: 0.8 },
  ] });
  const f = front(r0, 0);
  dark.turn([[0.4935 * rb, z(front(0.49 * rb, 0)) + 0.12], [0.4895 * rb, z(front(0.49 * rb, 0)) + 0.12]], seg(72)); // the joint of the waffle plate
  paint.turn([[0.5 * rb, z(back(0.5 * rb, 0))], [0.45 * rb, z(pad - 1)], [40, z(pad)]], seg(36), { flip: true });

  // The nut: a round foot, six sides, and a black cap with the maker's letters.
  lip.turn([[r0 + 1.4, z(f)], [r0 + 1.2, z(f) + 2.4], [r0 - 0.6, z(f) + 4], [r0 - 4, z(f) + 4.6]], seg(48));
  const top = z(f) + 17, hex = [], base = [];
  for (let k = 0; k <= 48; k++) { const a = k / 48 * TAU, t = a % (TAU / 6) - TAU / 12, flat = min((r0 - 9) / Math.cos(t), r0 - 4.4); hex.push([flat * Math.cos(a), flat * Math.sin(a)]); base.push(a); }
  lip.sheet(hex.map(([x, y], k) => [[x, y, z(f) + 4], [x, y, top - 2.4], [x * 0.965, y * 0.965, top - 0.5], [39.4 * Math.cos(base[k]), 39.4 * Math.sin(base[k]), top], [38 * Math.cos(base[k]), 38 * Math.sin(base[k]), top - 1.6]]));
  dark.turn([[38.2, top - 1.4], [30, top - 1.1], [0.01, top - 0.9]], seg(48));
  printed(stickers, { a: 0, mid: 0, long: 58, high: 21, up: () => top - 0.8, uv: [0, 0, 1, 1], n: 1 });

  const bolts = 2 * round(TAU * rb / 32.2 / 2);
  studs(gold, { n: bolts, r: rb, h: z(sunk), sides: fine > 0.6 ? 12 : 6, turned: TAU / bolts / 2, section: [[6.4, -0.2], [6.3, 1.4], [4.8, 1.8], [4.7, 6.2], [3.7, 7], [2.4, 7.1], [2, 6.2], [0.01, 6.2]].filter((_, k) => fine > 0.6 || k % 2 === 1 || k === 0) });
  bolted(lip, { R, z, to: [r1 + 1, sunk], seg, fine, car });
  barrel(paint, { R, z, total, room, seg: seg(72), steps: 1, from: [[R - 0.935 * rb, sunk + 6], [R - 0.94 * rb, sunk + 20], [40, sunk + 24], [30, sunk + 40], [26, sunk + 54]].filter(([, y]) => y < total - 22) });
  if (!car) outside(lip, { R, z, total, seg: seg(96) });
  valve(dark, { at: [R - 25.6, max(13, min(sunk - 6, 24))], axis: [0, 0.94, 0.34], z, seg, long: 0.6 });
  return { ...o, more: [['metal', gold, [0.83, 0.58, 0.2]]], shape: { hub: pad - sunk, sunk, rim: 'pieces' }, pad: size.et, P: 0.45 * rb };
}
