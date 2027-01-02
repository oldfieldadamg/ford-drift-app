// The RS Watanabe R-type, the "eight spoke": round spokes that arch down from a deep machined rim to a flat hub plate, two by two around the nuts. Our own shape, measured in Watanabe's photos of a 14 x 8 -6: docs/wheels.md.
// No three.js here. Millimetres and directions as in te37.js.
import { TAU, Skin, barrel, centre, clear, mix, nut, outside, read, smooth, start, valve } from './kit.js';

const { max, min, cos, sin, round, abs } = Math;
/** How far the front of a spoke stands before the wheel's mounting face, by radius: all sizes have the same middle, and the rim takes up the rest, as Watanabe's table of widths and offsets shows (each half inch wider sits about 6 mm further out). */
const ARCH = [[46, 10], [48, 13], [51, 17.6], [55, 22], [61, 27.5], [69, 33.5], [78, 40], [90, 47], [108, 55.5], [130, 63.5], [158, 71]];
const PLATE = 11, TAB = 87; // mm: thickness of the hub plate, and how far out it reaches between two spokes
const WIDTHS = smooth([[46, 3], [47, 6.6], [49, 10], [52.5, 13], [58, 15.2], [68, 16.6], [84, 17.2], [100, 16.6], [125, 15.6], [158, 16]], 4); // half a spoke

/** size as for te37(). et only moves the middle in and out. */
export function watanabe(size) {
  const o = start(size), { R, z, pad, total, seg, lugs, pcd, bore, fine, car, paint, lip, dark, steel } = o, lipped = R - 36.6, tab = max(TAB, pcd / 2 + 22), arch = smooth(ARCH, 5), plate = max(8, pad - PLATE);
  const flat = min(1, max(0.25, (pad - 15) / 71)); // a wheel with little room keeps its spokes flatter
  const own = r => pad - min(read(arch, r), 9) - max(0, read(arch, r) - 9) * flat, [ahead] = clear(own, own, o.room, { thin: 20, least: 14 }), ridge = r => ahead(r, 0);
  // One spoke: rows from its nose on the plate out to the rim, each across from side to side. On the plate its foot runs out in a hollow curve, beyond it the sides go down to the open back.
  const spoke = new Skin(), quarter = fine > 0.6 ? 7 : 4, stops = [46, 46.7, 48, 50, 53, 57, 62, 68, 76, tab - 3, tab + 0.3, 95, 104, 116, 130, 145, 168, 190, 212].filter(r => r < lipped - 6 && (fine > 0.6 || ![46.7, 57, 68, 104, 130].includes(r)));
  spoke.sheet([...stops, lipped + 3].map(r => {
    const w = read(WIDTHS, r), high = min(w * 0.94, 60), deep = r < tab ? plate : min(pad - 1, o.room(r), ridge(r) + mix(34, 46, (r - tab) / (lipped - tab))), top = min(ridge(r), r < tab ? plate + 0.3 : Infinity), round2 = min(high, max(0.2, deep - top) * 0.72), half = [];
    for (let k = 0; k <= quarter; k++) { const a = k / quarter * TAU / 4; half.push([w * sin(a), top + round2 * (1 - cos(a))]); }
    const d = top + round2, foot = r < tab ? [[w + 0.3, 0.45], [w + 1.3, 0.8], [w + 3.2, 0.97], [w + 5.5, 1.06]] : [[w + 0.3, 0.45], [w + 0.4, 0.85], [w - 1.5, 0.97], [w - 6, 1]];
    for (const [y, t] of foot) half.push([y, mix(d, deep, t)]);
    return [...half.slice(1).reverse().map(([y, depth]) => [r, -y, z(depth)]), ...half.map(([y, depth]) => [r, y, z(depth)])];
  }), { flip: true });
  for (let k = 0; k < 8; k++) paint.add(spoke, TAU / 16 + k * TAU / 8);
  paint.turn([[bore + 2, z(plate)], [tab * 0.7, z(plate)], [tab - 1.4, z(plate)], [tab - 0.4, z(plate + 0.4)], [tab, z(plate + 1.4)], [tab, z(pad - 1.4)], [tab - 1.4, z(pad)], [bore, z(pad)]], seg(144));

  // The nuts sit in small raised cups on the plate, in the gaps between the spokes.
  const first = lugs === 4 ? TAU / 8 : -TAU / 4;
  for (let k = 0; k < lugs; k++) {
    const a = first + k * TAU / lugs, x = pcd / 2 * cos(a), y = pcd / 2 * sin(a), h2 = z(plate);
    paint.turn([[17.2, h2 - 1], [15.8, h2 + 1.6], [15, h2 + 4], [13.9, h2 + 4.8], [12.9, h2 + 4.6], [12.3, h2 + 3.6], [12, h2 + 0.7], [7.4, h2 + 0.4]], seg(24), { x, y });
    if (car) nut(steel, { x, y, h: h2 + 0.2, a, seg });
    else dark.turn([[7.6, h2 + 0.5], [0.01, h2 + 0.5]], seg(14), { x, y });
  }
  { // the maker's badge, on the plate between the two spokes at the bottom
    const free = [...Array(8).keys()].map(k => -TAU / 4 + k * TAU / 8), gap = a => min(...[...Array(lugs).keys()].map(k => { const d = a - first - k * TAU / lugs; return abs(d - TAU * round(d / TAU)); })), a = free.reduce((b, c) => (gap(c) > gap(b) + 0.05 ? c : b)), x = (tab - 13) * cos(a), y = (tab - 13) * sin(a), h2 = z(plate);
    paint.turn([[9.4, h2 - 0.6], [9, h2 + 0.9], [8.4, h2 + 1.1], [7.8, h2 + 0.7], [7.6, h2 + 0.2]], seg(24), { x, y });
    for (const [dx, dy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) paint.turn([[2.9, h2 - 0.2], [2.6, h2 + 0.9], [2, h2 + 1], [1.5, h2 + 0.3], [0.01, h2 + 0.1]], seg(12), { x: x + dx * 2.7, y: y + dy * 2.7 });
  }
  paint.turn([[bore + 2.2, z(plate)], [bore + 0.8, z(plate)], [bore, z(plate + 0.8)], [bore, z(pad)]], seg(48));
  if (car) centre({ paint: new Skin(), dark }, { z, bore, floor: plate - 2, pad, car, seg });

  // The rim: a flat edge, a step, and then as deep as the size leaves room for.
  const s = ridge(lipped) + 2, mid = max(24, s - 16);
  lip.turn(smooth([...(car ? [] : [[8.5, 11]]), [4.5, 10], [1.2, 6], [0, 2.8], [0.6, 1], [2.4, 0], [6, 0.3], [12.6, 1], [14.6, 2.4], [15.4, 5.2], [16.4, 9.4], [18.4, 11.4], [21, 12.8], [23, 15.4], [24.4, mid * 0.55 + 8.4], [26.4, mid], [29.4, s - 6], [33.6, s - 1.4], [36.6, s + 0.4]].filter(([, y], k, l) => y < s + 1 && (k < 8 || y > l[k - 1][1])), fine > 0.6 ? 3 : 2).map(([i, depth]) => [R - i, z(depth)]), seg(144));
  const b = ridge(lipped) + 46;
  barrel(paint, { R, z, total, room: o.room, seg: seg(72), from: [[36.4, s + 0.2], [37.2, s + 2.4], [38.4, s + 12], [39, b], [38, b + 8], [31, b + 20], [26.5, b + 32]].filter(([, y]) => y < total - 24) });
  if (!car) outside(lip, { R, z, total, seg: seg(144) });
  valve(dark, { at: [R - 27, max(20, s - 9)], axis: [0, 0.9, 0.44], z, seg, long: 0.6 });
  return { ...o, shape: { hub: PLATE, sunk: s, rim: 'deep' }, pad: size.et, P: tab };
}
