// The SSR Longchamp XR-4: a flat machined star between black windows, flush with a polished ring, and a lip like a bowl. Our own shape, measured in photos of 14 inch wheels: docs/wheels.md.
// No three.js here. Millimetres and directions as in te37.js.
import { FROM } from './brake-room.js';
import { TAU, Skin, barrel, nut, outside, shallow, smooth, start, studs, valve } from './kit.js';
import { badge, star } from './pieces.js';

const { max, min, cos, sin, round } = Math;
const MEASURED = 195.3, HIGH = 40; // mm: the edge of the rim in the photos, and how far the face stands before the mounting face
const HOLE = 13.4, CAP = 35.5;

export function xr4(size) {
  const o = start(size), { R, z, pad, total, seg, lugs, pcd, fine, car, room, paint, lip, dark, steel, stickers } = o, cut = new Skin(), bolts = new Skin();
  const r1 = 109 + (R - MEASURED) * 0.6, rb = r1 + 10.4, ring = r1 + 21, n = lugs === 5 ? 5 : 6, sunk = max(8, min(max(11, pad - HIGH), shallow(room, FROM, ring, () => 23))), face = z(sunk) + 0.4, depth = min(26, pad - 1 - sunk), step = fine > 0.6 ? 4 : 8;
  // Six spokes and four nuts: a quarter of the wheel with a spoke at its end. Five and five, six and six: half a spoke.
  const unit = lugs === 5 ? TAU / 10 : lugs === 6 ? TAU / 12 : TAU / 4, r = pcd / 2, holes = lugs === 4 ? [{ a: 0, r, q: HOLE }, { a: unit, r, q: HOLE }] : [{ a: 0, r, q: HOLE }], turned = lugs === 4 ? 0 : TAU / 4;
  const [half, less] = lugs === 5 ? [38, 0.19] : [39.4, 0.21];
  star(cut, paint, { n, unit, first: lugs === 4 ? unit : 0, r0: CAP + 1, r1: r1 + 0.4, wide: [half, less], valley: lugs === 5 ? 16 : 9, holes, h: face, drop: depth, turned, step, Skin });
  paint.turn([[r1, face], [r1 - 0.5, face - 0.7], [r1 - 1.4, face - depth]], seg(108), { flip: false }); // the ring's own wall
  cut.turn([[46, face - 0.1], [45.2, face + 1.3], [CAP + 1, face + 1.3]], seg(56)); // around the cap
  for (let k = 0; k < lugs; k++) { // black drillings; where one cuts through the edge of the star, it stands free as a tube
    const a = turned + k * TAU / lugs, x = r * cos(a), y = r * sin(a), floor = face - min(18, depth - 4);
    paint.turn([[HOLE + 4.6, face - depth], [HOLE + 4, face - 3.6], [HOLE + 2.8, face - 2.2], [HOLE + 0.9, face - 1.4], [HOLE, face - 0.5], [HOLE - 0.3, floor], [7, floor]], seg(28), { x, y });
    nut(steel, { x, y, h: floor, a, seg, high: 24 });
  }
  studs(bolts, { n: 2 * round((lugs === 5 ? 10 : 8) * (rb / 119) / 2), r: rb, h: face, sides: 6, turned: TAU / 4, section: [[5.8, -0.2], [5.7, 4], [5, 4.6], [3.3, 4.7], [3.2, 6.6], [2.6, 7.2], [0.01, 7.2]] });

  const deep = sunk - 0.4, wide = R - ring, bowl = Array.from({ length: fine > 0.6 ? 17 : 13 }, (_, k) => { const u = k / (fine > 0.6 ? 16 : 12); return [wide * (0.34 + 0.66 * u), 7 + (deep - 7) * (1 - 0.8 * (1 - u) ** 1.28)]; });
  const list = [...(car ? [] : [[8.5, 11]]), [4.5, 10], [1.2, 6], [0, 2.8], [0.6, 1], [2.4, 0], [6, 0.3], [11.4, 0.9], [13.2, 2], [14.4, 4.6], [15.6, 6.6], ...bowl].filter(([i, y], k, l) => k < 9 || i > l[k - 1][0] && y >= l[k - 1][1] - 0.1);
  lip.turn([...smooth(list, 2), [wide + 2.2, deep], [R - r1 - 0.3, deep], [R - r1, deep + 0.3]].map(([i, d]) => [R - i, z(d)]), seg(144));
  barrel(paint, { R, z, total, room, seg: seg(72), from: [[R - r1 + 0.5, sunk + depth - 1], [R - r1 - 6, sunk + depth + 4], [46, sunk + 40], [32, sunk + 52], [26, sunk + 62]].filter(([, y]) => y < total - 22) });
  if (!car) outside(paint, { R, z, total, seg: seg(96) });
  valve(dark, { at: [R - wide * 0.52, Math.max(13, 7 + (deep - 7) * 0.44)], axis: [0, 0.75, 0.66], z, seg, long: 0.55 });

  const foot = face + 1, most = z(2) - foot, high = min(31, max(5, most)) / 31; // the black cap, a dome with the badge on its flat top
  dark.turn([[CAP + 1, foot - 1], ...smooth([[CAP, 0], [CAP - 0.6, 7], [CAP - 3, 15], [CAP - 8, 22.5], [CAP - 15, 28], [CAP - 20.5, 30.4], [CAP - 22.5, 31]], 3).map(([q, up]) => [q, foot + up * high]), [0.01, foot + 31 * high]], seg(48), { flip: true });
  badge(stickers, { r: 14, h: foot + 31 * high + 0.3, seg: seg(40) });
  return { ...o, cut, more: [['metal', bolts, [0.5, 0.5, 0.51]]], shape: { hub: pad - sunk, sunk, rim: 'pieces' }, pad: size.et, P: 72 };
}
