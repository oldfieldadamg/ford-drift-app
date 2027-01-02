// Offset of a wheel (ET, or inset: how far its mounting face lies outside its middle, mm), how each car's wheels are bolted on, and the shape a TE37 or TE37V has at each size. No three.js here.
// From RAYS' own size tables, see docs/te37.md: half the width less offset less "hub clearance" is nearly the same for every wheel with the same face.
import { STOCK, mounted, onRim } from './tyre-size.js';
import { clamp } from './util.js';

const HALF = 12.7; // mm: half an inch
/** How deep the floor around the centre bore lies behind the outer bead, mm, by rim diameter, for faces 1 to 5. 15, 17 and 18 inches from the table (no face 4 and 5 in 15, no 5 in 17), the others carried on from there. */
const DEPTH = { 12: [8, 16, 26, 36, 45], 15: [11, 21, 33, 45, 55], 17: [21, 37, 46, 61, 71], 18: [27, 42, 54.5, 70, 80], 20: [33, 48, 61, 75, 87], 24: [40, 57, 72, 88, 100] };
const FROM = [0, 8, 9, 9, 11], THIN = [20, 20, 20, 20, 14]; // inches: a face is made from this width on; mm: the least metal at its hub
/** The deep-rim TE37V: how far its spokes lie behind the edge of the rim, mm (rim types S, M, L and LL). */
const SUNK = [46, 56, 81, 93], UPTO = [36, 52, 56, 99], THICK = 49, BOWL = 18; // mm. UPTO: the thickest hub each of them has; THICK: the thickest of the S-plus; BOWL: how deep the TE37V's hub is hollowed

/** Depth of a face's floor, mm. face: 1 to 5. d: rim diameter in inches. */
export function faceDepth(face, d) {
  const at = Object.keys(DEPTH).map(Number), v = clamp(d, at[0], at.at(-1)), k = Math.max(1, at.findIndex(x => x >= v)), [a, b] = [at[k - 1], at[k]], t = (v - a) / (b - a);
  return DEPTH[a][face - 1] * (1 - t) + DEPTH[b][face - 1] * t;
}
const made = (face, d, j) => j >= FROM[face - 1] - (d < 17 && (face === 2 || face === 3) ? 1 : 0); // small wheels get faces 2 and 3 an inch earlier

/** TE37s in 14 and 15 inches have a shape of their own, measured in photos of a 14x7 +0: the spokes end behind the rim and run down to a deep hub. FLOOR: depth of the flat floor around the bore, mm; it stays up to there when the offset gets lower. LEAST: metal between floor and mounting face. */
const FLOOR = [82, 8], LEAST = 20, SMALL = 16; // FLOOR: at 7 inches, and for each inch more; SMALL: inches, below which they are made this way
const small = (d, style) => d < SMALL && style === 'te37', floorOf = (j, pad) => Math.min(FLOOR[0] + (j - 7) * FLOOR[1], pad - LEAST);

/**
 * The TE37 of this size, by style:
 * te37: { floor, hub } in 14 and 15 inches; above that { face: 1 to 5, hub } for the TE37 SAGA S-plus, and where the offset is too low for it what te37v gives.
 * te37v: { rim: S, M, L or LL, sunk, hub }, the deep-rim TE37V, in any size.
 * room: for the brake, from roomIn() in render/wheels/brake-room.js: the deep rims then are no deeper than it allows.
 * hub: metal between the floor around the bore and the mounting face, mm. sunk: how far the spokes lie behind the rim's edge.
 */
export function shapeOf(d, j, et, style = 'te37', room) {
  if (small(d, style)) { const pad = j * HALF + 12 - et, floor = floorOf(j, pad); return { floor, hub: pad - floor }; }
  let hub = Infinity, face = 0;
  for (let f = 5; f > 0 && style !== 'te37v'; f--) {
    if (!made(f, d, j)) continue;
    hub = j * HALF - faceDepth(f, d) - et;
    face = f;
    if (hub >= THIN[f - 1]) break;
  }
  if (hub <= THICK) return { face, hub: Math.max(8, hub) };
  const to = j * HALF + 12 - et - BOWL, most = room ? shallowest(room, d * HALF - 20) : Infinity, k = SUNK.findIndex((s, n) => to - s <= UPTO[n] || n === 3); // 12: from the bead to the edge of the rim
  let i = k;
  while (i > 0 && SUNK[i] > most) i--; // a large brake needs the spokes further out
  return { rim: ['S', 'M', 'L', 'LL'][i], sunk: Math.max(12, Math.min(SUNK[i], most)), hub: Math.max(8, to - Math.max(12, Math.min(SUNK[i], most))) };
}
const shallowest = (room, to) => { let least = Infinity; for (let r = 90; r < to; r += 5) least = Math.min(least, room(r) - 20); return least; };
/** The other wheels take every offset at which there is room for their disc: how far their mounting face lies behind the rim's edge, mm, at least and at most. */
const ROOM = { watanabe: [60, 240], rpf1: [48, 180], bbsrs: [50, 240], meister: [50, 240], equip01: [50, 240], equip03: [50, 240], equip40: [50, 240], xr4: [50, 240] };
/** The smallest and largest offset there is for a width, mm. */
export function offsets(d, j, style = 'te37') {
  const room = ROOM[style];
  if (room) return [Math.max(-60, Math.ceil(j * HALF + 12 - Math.min(room[1], j * HALF * 2 + 8))), Math.floor(j * HALF + 12 - room[0])];
  if (small(d, style)) return [Math.max(-50, Math.ceil(j * HALF + 12 - FLOOR[0] - (j - 7) * FLOOR[1] - 60)), Math.floor(j * HALF + 12 - LEAST - 10)];
  if (style === 'te37g') return [Math.max(-50, Math.ceil(j * HALF - faceDepth(j >= FROM[4] ? 5 : j >= FROM[1] - 1 ? 3 : 1, d) - THICK)), Math.floor(j * HALF - faceDepth(1, d) - THIN[0])];
  const top = style === 'te37v' ? j * HALF + 12 - BOWL - SUNK[0] - 10 : j * HALF - faceDepth(1, d) - 8;
  return [Math.max(-50, Math.ceil(j * HALF + 12 - BOWL - SUNK[3] - 72)), Math.floor(top)];
}

/** How the wheels of a car are bolted on: et: offset of its own wheels, front and back, mm; lugs: nuts; pcd: the circle they are on, mm; brake: how far the calipers stand out past the face that the wheel sits on, mm, where they do (brake-room.test.js compares it with the models; the F1 car's are the arms of its suspension); inner: how much further in than its own tire's inner side another one may stand, mm, before it meets a strut, an arm or the wheel well at any steering angle and travel (measured by wheel-room.js; its test compares them). Sources and guesses: docs/vehicle-specs.md. */
export const HUBS = {
  mustang: { et: [25, 46], inner: [11, 49], brake: [30, 16] }, ford_mustang_dark_horse_2024: { et: [24, 48], inner: [1, 52], brake: [25, 0] }, ford_mustang_mach1_2021: { et: [40, 52], inner: [7, 75], brake: [23, 16] }, ford_mustang_gtd_2025: { et: [30, 50], inner: [15, 74], brake: [53, 52] }, ford_shelby_gt500_2020: { et: [32, 48], inner: [3, 13], brake: [44, 42] }, ford_gt_2017: { et: [45, 40], inner: [7, 12], brake: [46, 63] }, ford_gt40_1968: { et: [0, 0], inner: [12, 14], brake: [11, 11] },
  chevrolet_corvette_c8: { et: [52, 64], inner: [10, 37], brake: [26, 34], pcd: 120 }, porsche_911_gt3rs_992_2023: { et: [45, 31], inner: [28, 54], brake: [34, 20], pcd: 130 }, porsche_911_turbo_s_2021: { et: [41, 67], inner: [7, 20], brake: [45, 7], pcd: 130 }, toyota_ae86_trueno: { et: [18, 18], inner: [0, 27], lugs: 4 }, bmw_525i_e34_1990: { et: [20, 20], inner: [3, 26], brake: [6, 6], pcd: 120 }, toyota_ae86_trueno_coupe_beams: { et: [-3, -3], inner: [0, 15], lugs: 4 }, nissan_silvia_s13_1992: { et: [45, 45], inner: [5, 200], brake: [8, 8], lugs: 4 },
  f150_raptor_r: { et: [30, 30], inner: [5, 40], brake: [0, 28], lugs: 6, pcd: 135 }, ford_bronco_4dr_2022: { et: [30, 30], inner: [5, 21], lugs: 6, pcd: 139.7 }, redbull_rb22_2026: { et: [30, 30], inner: [11, 14], brake: [29, 79] },
};
export const USUAL = { et: [35, 35], lugs: 5, pcd: 114.3 };
const SPOKE = 23, DEEP = 57; // mm: what a spoke needs between a caliper and the edge of the rim; DEEP: the same for a TE37 in 14 and 15 inches, whose spokes run down to a deep hub
/** The largest offset at which a car's caliper still leaves room for spokes, mm. d and style: of the wheel, where they are known. */
export function clearing(id, axle, j, d = SMALL, style) { const brake = known(HUBS, id)?.brake?.[end(axle)] || 0; return j * HALF + 12 - (brake && small(d, style) ? DEEP : SPOKE) - brake; }
const end = axle => (axle === 'front' ? 0 : 1), known = (from, id) => (Object.hasOwn(from, id) ? from[id] : undefined);
/** How much room there is beside a car's own tire on its inner side, mm; Infinity where nobody measured it, as on the player's own cars. */
const beside = (id, axle) => known(HUBS, id)?.inner?.[end(axle)] ?? Infinity;
/** The largest offset at which a tire still clears struts, arms and the inner wheel well of a car, mm. A wider tire needs a lower one. size: as in tyre-size.js; without a tire, { 0, 0, d, j }, the one the car would get for that rim. */
export function inside(id, axle, size) {
  const own = known(STOCK, id)?.[axle], room = beside(id, axle);
  return own && room < Infinity ? HUBS[id].et[end(axle)] + room + Math.floor((mounted(own) - mounted(size[0] ? size : onRim(own, size[2], size[3]))) / 2) : Infinity;
}
/** How far out a wheel without an offset of its own (the car's, or one of our plain styles) has to stand, as with a spacer, for a wider tire to clear the same things, mm. */
export const spacer = (id, axle, size) => Math.max(0, (known(HUBS, id)?.et[end(axle)] ?? 0) - inside(id, axle, size));
/** The smallest and largest offset of a wheel on a car. */
export function offsetsOn(id, axle, size, style) { const [low, high] = offsets(size[2], size[3], style); return [low, Math.max(low, Math.min(high, Math.floor(clearing(id, axle, size[3], size[2], style)), inside(id, axle, size)))]; }
/** A wheel of the player's choice on a car: { et: its offset, out: how far it stands further out than the car's own, both mm, lugs, pcd }. id: of the car. axle: front or back. size: as in tyre-size.js. wanted: { front, back } from the look, or nothing for the car's own offset, or for 0 on a small TE37. style: one of REAL_WHEELS. An offset that does not fit, as from an older save, becomes the nearest that does. */
export function mounting(id, axle, size, wanted, style) {
  const hub = { ...USUAL, ...known(HUBS, id) }, own = hub.et[end(axle)], et = clamp(wanted?.[axle] ?? (small(size[2], style) ? 0 : own), ...offsetsOn(id, axle, size, style));
  return { et, own, out: own - et, lugs: hub.lugs, pcd: hub.pcd };
}
