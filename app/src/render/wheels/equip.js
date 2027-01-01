// The Work Equip 01, 03 and 40: small three-piece wheels with four holes, a polished lip and a cap that stands far out. Our own shapes, measured in Work's photos of 15 inch wheels: docs/wheels.md.
// No three.js here. Millimetres and directions as in te37.js.
import { FROM } from './brake-room.js';
import { TAU, Skin, barrel, bolted, clear, disc, mix, nut, outside, read, rounded, shallow, smooth, start, studs, valve, window } from './kit.js';
import { badge, bar, bead, star } from './pieces.js';

const { max, min, hypot, cos, sin, round, abs, SQRT1_2 } = Math;
const MEASURED = 208; // mm: the edge of the rim in the photos
const A = 33.9, O = 23.9; // mm: how far the ring of bolts stands before the mounting face with Work's A disc and its deep-rim O disc, from Work's tables of rim depths and insets
const CAP = 31.5, BLACK = [0.012, 0.012, 0.013], ALLOY = [0.46, 0.46, 0.47];

/** Which of the two discs gives this size one of Work's rim depths, 32 mm and then half inches more; else the A disc. */
const discOf = pad => { const off = high => abs((pad - high - 32) / 12.7 - round((pad - high - 32) / 12.7)) * 12.7; return off(A) > 0.8 && off(O) <= 0.8 ? O : A; };

/** What all three have: rim, lip, bolts, cap, nuts. inner, bolts: how far inside the rim's edge the ring begins and its bolts sit. */
function rest(size, { inner, ring, bolts: count }) {
  const o = start(size), { R, z, pad, total, seg, fine, car, room, lip, dark, stickers } = o, r1 = R - inner, rb = R - ring, high = discOf(pad), most = shallow(room, FROM, r1, () => 24), sunk = max(8, min(max(12, pad - high), most));
  const bolts = new Skin(), alloy = new Skin(), stem = new Skin(), n = 4 * round(count * (rb / (MEASURED - ring)) / 4);
  studs(bolts, { n, r: rb, h: z(sunk), sides: fine > 0.6 ? 12 : 8, turned: TAU / 4, section: [[5.4, -0.2], [5.3, 1], [4.3, 1.5], [4.2, 5], [3.5, 6], [2.3, 6.1], [1.9, 4.6], [0.01, 4.6]] });
  bolted(lip, { R, z, to: [r1 - 0.6, sunk], seg, fine, car });
  barrel(alloy, { R, z, total, room, seg: seg(72), from: [[inner, sunk + 8], [inner - 1, sunk + 20], [44, sunk + 30], [32, sunk + 44], [26, sunk + 56]].filter(([, y]) => y < total - 22) });
  if (!car) outside(alloy, { R, z, total, seg: seg(96) });
  valve(stem, { at: [R - 25.6, max(13, min(sunk - 6, 24))], axis: [0, 0.94, 0.34], z, seg, long: 0.6 });
  const top = z(max(3, sunk - 26)), foot = z(sunk + 8); // the cap
  dark.turn([[CAP, foot], [CAP, top - 3.4], [CAP - 0.5, top - 1.6], [CAP - 1.7, top - 0.4], [CAP - 3, top], [CAP - 4, top - 0.3], [0.01, top - 0.3]], seg(56), { flip: true });
  badge(stickers, { r: CAP - 3.6, h: top, seg: seg(56) });
  /** A radius measured on the 15 inch wheel, on this one: the hub stays, the rest grows with the rim. */
  const s = r => (r <= 62 ? r : 62 + (r - 62) * (r1 - 62) / (MEASURED - inner - 62));
  return { ...o, r1, sunk, s, more: [['plain', bolts, BLACK], ['metal', alloy, ALLOY], ['metal', stem, [0.6, 0.6, 0.62]]], shape: { hub: pad - sunk, sunk, rim: 'pieces' }, pad: size.et, pad0: pad, P: 70, black: true };
}
/** Black nuts around the hub, the first in a diagonal. h(x, y): height of their seats. */
function four(o, h) {
  for (let k = 0; k < o.lugs; k++) {
    const a = TAU / 8 + k * TAU / o.lugs, x = o.pcd / 2 * cos(a), y = o.pcd / 2 * sin(a), seat = h(x, y);
    o.paint.turn([[17, seat - 0.6], [15.8, seat + 0.4], [14.4, seat + 0.5], [13.8, seat - 0.2], [13.6, seat - 2.4], [7, seat - 2.4]], o.seg(24), { x, y });
    nut(o.steel, { x, y, h: seat - 2.4, a, seg: o.seg, high: 24 });
  }
}
const diagonal = ([a, b, q]) => [(a + b) * SQRT1_2, (b - a) * SQRT1_2, q]; // from beside and along a spoke to along and beside the line between two

/** Four flat machined spokes over a black disc with square corners around the nuts. */
export function equip01(size) {
  const o = rest(size, { inner: 68.5, ring: 55, bolts: 16 }), { z, sunk, s, r1, room, fine, paint } = o, { pad0 } = o, cut = new Skin(), step = fine > 0.6 ? 5 : 10;
  const level = r => sunk + read([[s(118), 9.5], [s(131), 4], [s(136), 2.4]], r), [front, back] = clear((x, y) => level(hypot(x, y)), (x, y) => min(pad0 - 1, sunk + 33), room, { thin: 11 });
  const rim = s(131.6), corner = [23, Math.sqrt(rim * rim - 23 * 23)], arc = Math.atan2(corner[1], corner[0]) - TAU / 8, line = rounded([[rim, 0], ...[0.25, 0.5, 0.75].map(t => [rim * cos(arc * t), rim * sin(arc * t), 0.01]), diagonal([...corner, 7]), diagonal([37, 60.6, 5]), diagonal([50.6, 60.6, 0.01]), diagonal([54.6, 59.8, 0.01]), diagonal([57.7, 57.7])], step);
  disc(paint, { n: 4, r0: CAP - 1.5, r1: r1 + 1, front, back, z, fine, bare: fine <= 0.6, step: fine > 0.6 ? 7 : 14, rings: [s(131)], openings: [{ at: 1, line, soft: 1.8 }] });
  const inset = line.map((p, k) => { const a = line[max(0, k - 1)], b = line[min(line.length - 1, k + 1)], l = hypot(b[0] - a[0], b[1] - a[1]) || 1; return k === 0 ? [p[0] + 3.4, 0] : k === line.length - 1 ? [p[0] - 3.4, 0] : [p[0] + (b[1] - a[1]) / l * 3.4, p[1] + (a[0] - b[0]) / l * 3.4]; }); // a raised edge around each window
  for (let k = 0; k < 4; k++) for (const mirror of [false, true]) bead(paint, inset, { w: 1.9, high: 3.4, up: (x, y) => z(front(x, y)), turned: TAU / 8 + k * TAU / 4, mirror, Skin });
  const tip = r1 + 4.5, less = (23 - 11) / (tip - 42);
  star(cut, paint, { n: 4, unit: TAU / 8, r0: CAP - 1, r1: tip, wide: [23 + 42 * less, less], valley: 9, h: z(min(sunk - 2.4, front(70, 0) - 9)), drop: 12, ends: true, step, Skin });
  four(o, (x, y) => z(front(x, y)) + 0.6);
  return { ...o, cut };
}

/** Eight hollow spokes whose legs cross on their way to the hub. */
export function equip03(size) {
  const o = rest(size, { inner: 68.5, ring: 55, bolts: 16 }), { z, sunk, s, r1, room, fine, paint } = o, { pad0 } = o, step = fine > 0.6 ? 5 : 11;
  const level = r => sunk + read([[40, 8], [s(118), 8.5], [s(133), 4], [s(138), 2]], r), [front, back] = clear((x, y) => level(hypot(x, y)), () => min(pad0 - 1, sunk + 31), room, { thin: 11 });
  const slot = rounded([[s(127), 0], [s(127), 4.4, 3], [71, 10.8, 6], [61, 5.4, 4], [60, 0]], step), gap = window([[s(135), 0], [s(135), 12.4, 9], [s(93), 5.6, 7], [s(87), 1.5], [s(87), 0]], step);
  disc(paint, { n: 8, r0: CAP - 1.5, r1: r1 + 1, front, back, z, fine, bare: fine <= 0.6, step: fine > 0.6 ? 7 : 14, rings: [s(133)], openings: [{ at: 0, line: slot, soft: 1.8 }, { at: 1, line: gap, soft: 2 }] });
  const end = r1 - 0.5, leg = y => 8.6 + 0.173 * (140 - 62) * min(1, (end - y) / (end - 62)) + max(0, 62 - y) * 0.173, top = r => z(min(sunk - 1.5, front(max(40, r), 0) - 9));
  for (let k = 0; k < 8; k++) {
    const turned = k * TAU / 8 - TAU / 4, low = k % 2 ? 30 : 52; // the legs of every other spoke end beside the nuts
    for (const side of [-1, 1]) {
      const at = y => [side * leg(y), y, top(y)];
      bar(paint, at(end), at(62), { w0: 3.9, w1: 4, drop: 10, spread: 2.6, soft: 1.9, turned });
      bar(paint, at(62.5), at(low), { w0: 4, w1: 3.8, drop: 9, spread: 1.2, soft: 1.9, turned });
    }
    bar(paint, [-9, end - 2.6, top(end) - 0.05], [9, end - 2.6, top(end) - 0.05], { w0: 3.4, drop: 9, spread: 1.5, soft: 1.9, turned });
  }
  for (let k = 0; k < 8; k += 2) { // the flat piece around the cap where they meet, with two small pits
    const turned = k * TAU / 8 - TAU / 4, h = top(40) - 0.5, c = cos(turned), q = sin(turned);
    bar(paint, [0, 34, h], [0, 58, h], { w0: 15.5, w1: 21, drop: 8, spread: 0.5, soft: 0.3, turned });
    for (const side of [-1, 1]) {
      const at = [[13.6, 46.8], [13.6, 40.6], [7, 43.6]].map(([x, y]) => [side * x * c - y * q, side * x * q + y * c, h + 0.15]);
      paint.sheet([[at[0], at[1]], [at[2], at[2]]], { flip: side > 0, fix: () => [0, 0, 1] });
    }
  }
  paint.turn([[39, top(40) - 8], [37.6, top(40) - 0.9], [36.8, top(40) - 0.1], [CAP, top(40) - 0.1]], o.seg(56));
  for (let k = 0; k < o.lugs; k++) { // the round seats, which run on into the spoke behind them
    const a = TAU / 8 + k * TAU / o.lugs, h = z(front(50, 0)) + 2;
    for (const [far, q] of [[o.pcd / 2, 18.5], [o.pcd / 2 + 13, 15]]) paint.turn([[q + 1, h - 6], [q, h - 0.8], [q - 0.8, h], [0.01, h]], o.seg(28), { x: far * cos(a), y: far * sin(a) });
  }
  four(o, () => z(front(50, 0)) + 2.3);
  return { ...o, gloom: (x, y, h) => { const r = hypot(x, y); return r > 42 && r < 50 && abs(h - top(40) + 0.35) < 0.02 ? 0.2 : r > CAP && r < s(108) && h < top(r) - 3 ? 0.55 : 1; } }; // little light gets between the legs
}

/** Four broad spokes, each with a smooth hollow that the nut sits in. */
export function equip40(size) {
  const o = rest(size, { inner: 71, ring: 59, bolts: 12 }), { z, sunk, s, r1, room, fine, paint, pcd, lugs } = o, { pad0 } = o, step = fine > 0.6 ? 4 : 8, p = lugs === 4 ? pcd / 2 : 54;
  const [front, back] = clear((x, y) => { const r = hypot(x, y); return sunk - 1 - 2.6 * Math.exp(-(((r - 92) / 34) ** 2)) + 1.6 * max(0, (r - s(130)) / 8); }, () => min(pad0 - 1, sunk + 33), room, { thin: 20 });
  const rim = s(124.6), a = 33.4 / rim, arc = TAU / 8 - Math.asin(a), line = rounded([[rim, 0], ...[0.25, 0.5, 0.75].map(t => [rim * cos(arc * t), rim * sin(arc * t), 0.01]), [rim * cos(arc), rim * sin(arc), 9], diagonal([32.6, s(88)]), diagonal([39, s(69)]), diagonal([53, 53])], step);
  const pocket = rounded([[s(128), 0], [s(128), 21.6, 12], [s(100), 20.8], [p + 20, 19], [p + 6, 17.8], [p - 7, 16], [p - 14.4, 9.6], [p - 17, 0]], step), holes = Array.from({ length: 9 }, (_, k) => [47.5 + 5.8 * cos(k / 8 * Math.PI), 5.8 * sin(k / 8 * Math.PI)]);
  const room2 = pad0 - 8 - sunk, deep = r => min(room2, read(smooth([[p - 20, 17.5], [p + 12, 17], [s(92), 11.5], [s(112), 6.4], [s(128), 4]], 4), r));
  disc(paint, { n: 4, r0: CAP - 1.5, r1: r1 + 1, front, back, z, fine, bare: false, step: fine > 0.6 ? 6 : 11, openings: [{ at: 1, line: holes, soft: 2.6 }, { at: 1, line, soft: 3.4 }, { at: 0, line: pocket, soft: 3.6, floor: (x, y) => deep(hypot(x, y)) }] });
  for (let k = 0; k < lugs; k++) {
    const t = k * TAU / lugs, x = pcd / 2 * cos(t), y = pcd / 2 * sin(t), h = z(front(p, 0) + deep(p)) + 0.5;
    paint.turn([[16.4, h - 1.4], [15.2, h + 1.6], [14.2, h + 1.9], [13.4, h + 1.2], [13.2, h - 1]], o.seg(24), { x, y });
    o.dark.turn([[13.3, h + 0.1], [7, h + 0.1]], o.seg(20), { x, y });
    nut(o.steel, { x, y, h, a: t, seg: o.seg, high: 24 });
  }
  return o;
}
