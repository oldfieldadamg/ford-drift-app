// The sizes in which each wheel is really made: rim diameter x width in inches, offset in mm and the bolt pattern it is drilled for. From the makers' own tables where there are any; the sources are in docs/wheels.md. Loaded with the garage's page or with the first of these wheels.
import { onRim } from './tyre-size.js';
import { HUBS, clearing, inside, offsets } from './wheel-offset.js';

/** One line for each bolt pattern, one part for each rim diameter: width and offset. */
const MADE = {
  te37: `
4x114.3 14 7+0
4x100 13 6+38|14 5+45 6+38|15 5+45 5.5+45 6+42 6+36 6.5+36 7+35 7+25 8+35 8+25|16 5.5+45 6+42 6+36 6.5+48 6.5+45 6.5+38 7+48 7+35 7+25 7.5+33 8+35 8+25|17 7+45 7.5+38
5x100 17 7.5+44 8.5+45|18 7.5+48 8+45 8.5+45 9.5+43
5x108 20 8.5+43
5x112 18 8.5+42|19 8.5+45 8.5+38 8.5+22 9.5+38 9.5+25 9.5+15 10.5+33|20 8.5+36 8.5+25 9+27 9+20 9.5+25 10.5+32 10.5+15
5x114.3 15 7+35 8+35|17 7.5+48 7.5+44 8+38 9+22|18 7.5+48 8+45 8.5+50 8.5+42 8.5+35 9+45 9+35 9.5+45 9.5+38 9.5+30 9.5+22 10+35 10.5+24 10.5+15 11+13|19 8.5+42 8.5+38 9+35 9.5+45 9.5+40 9.5+35 9.5+22 9.5+12 10+30 10.5+22 10.5+15|20 8.5+45 8.5+36 9+37 9.5+38 9.5+29 10+30 10.5+22 11+28 12+48 12+20
5x120 18 9+50 9.5+45 9.5+20 10.5+30|19 8.5+36 9+23 9.5+55 9.5+45 10+34|20 8.5+45 8.5+38 9+44 9+38 9+22 9.5+20 10+38 10.5+34 10.5+22
5x130 19 8.5+50 9+46 10+40 10.5+47|20 8.5+50 9+55 9+45 9.5+25 10+40 11+70 11+50 12+58
6x139.7 17 6.5+37 8+20 8+0 8.5-10|18 8+38 8+36 8+30 8+20 8+0 8.5+52 8.5+44 8.5+22 9+50 9+15 9+0|20 8.5+45 8.5+20 9+53 9.5+20 9.5+0`,
  te37v: `
4x100 15 7.5+25 8+25 8+0|16 7.5+25 8+25
4x114.3 14 7+0|15 7+18 7.5+6 8+0 8.5-5 9-15 9.5-20 10-25|16 7.5+25 7.5+6 8+25 8+0
5x100 17 9+36
5x114.3 17 8.5+30 9+20 9+6 9-10 9.5+15 9.5+1 9.5-15 10-5 10-20 10.5-25|18 9.5+15 9.5+0 10+0 10-25 10.5+15 10.5+0 10.5-25 11-30`,
  te37g: `
4x100 15 6+40
5x100 15 7+40 7+35
5x114.3 15 6.5+40 7+35`,
  watanabe: `
4x114.3 13 8-6 8.5-13 9-19 9.5-25 10-32 10.5-38 11-44 11.5-51 12-57|14 8-6 8.5-13 9-19 9.5-25 10-32 10.5-38 11-44 11.5-51 12-57|15 8+0 8.5-6 9-13 9.5-19 10-25 10.5-32 11-38 11.5-44 12-51|16 8+0 8.5-6 9-13 9.5-19|17 8+0 8.5-6 9-13 9.5-19
5x114.3 15 8+0 8.5-6 9-13 9.5-19 10-25 10.5-32 11-38 11.5-44 12-51|16 8+0 8.5-6 9-13 9.5-19|17 8+0 8.5-6 9-13 9.5-19|18 9.5-19 10.5-32 12-51
6x139.7 15 8+0 8.5-6 9-13 9.5-19 10-25 10.5-32 11-38 11.5-44 12-51|16 8+0 8.5-6|17 8+0 8.5-6|18 7.5+38`,
  rpf1: `
4x100 14 7+28 7+19|15 7+41 7+35 8+28|16 7+43 7+35 8+38|17 7+43 7+35
4x114.3 16 7+43
5x100 16 7+35|17 7.5+48 8+45 8+35 9+45|18 8+45 8+35
5x112 17 7.5+48|18 8+35 9+35
5x114.3 16 7+43 7+35 7+30 8+38|17 7+45 7.5+48 8+45 8+35 8.5+40 8.5+30 9+45 9+35 9+22 9.5+38 9.5+18 10+38 10+18|18 7.5+48 8+35 8.5+40 8.5+30 9+35 9.5+45 9.5+38 9.5+15 10+38 10.5+15
5x120 18 8.5+40`,
  bbsrs: `
4x100 15 7+38 7+25 7+16 8+41 8+28 8+18 8+12 9+3|16 7+25 8+15 8+12|17 8+35
4x114.3 15 6.5+36 6.5+17 7+40 7+30 7+25|16 7+50 7+45 7+40 7+37 7+33 7+24 7.5+35 8+38 8+30 8+24 8+11|17 8+38
5x112 19 8.5+43 9+28 10+40
5x114.3 15 7+45 7+38 7+25 7+14|16 7+45 7+33 7+24 7.5+35 7.5+30 7.5+14 8+43 8+33 8+30 8+24 8.5+35 8.5+25 8.5+14 9+40 9+20|17 7+45 7+40 7.5+40 8+50 8+40 8+35 8+25 8+20 8+7 8+0 8.5+48 8.5+39 8.5+33 8.5+28 9+53 9+40 9+35 9+25 9+20 9.5+45 10+7
5x120 16 7+24 7+11 8+24 8+20 8+11 9+36 9+24 9+11 9+8 10+20 10+11|17 8+40 8.5+13 9.5+13|18 8.5+13 9.5+13
5x130 16 7+49 7+36 7+23 8+62 8+49 8+28 8+11 9+49 9+36 9+15 9+11 10+49 10+36 10+23 10+11|17 8+49 8.5+56 8.5+13 9+6 9.5+52 9.5+43 9.5+37 10+16 10+0`,
  meister: `
4x100 17 7.5+35 8.5+29|18 7+35
4x114.3 17 8+36 8+10 8.5+48 8.5+29|18 8.5+24
5x100 18 7.5+48 8.5+41 8.5+35 9.5+35 9.5+12 10.5+29 10.5+1 11+5|19 9.5+36
5x114.3 17 8+3 9+36 9.5+17 9.5+10|18 8+35 8.5+54 8.5+41 8.5+35 8.5+11 9+16 9.5+37 9.5+29 9.5+24 9.5+12 10+35 10+22 10.5+37 10.5+14 10.5+12|19 9.5+36 9.5+31 9.5+17 10+26 10+11 10.5+48 11+10 11+3 12+33
5x120 17 8+29 8+10 8.5+35|18 10.5+12|19 9+25 10.5+24
5x130 19 8+55 8+16 9+68 9+36 9+3 10+68 10+36 10+4 11+68 11+36 11+4 12+55 12+30 12+4 13+42 13+4`,
  xr4: `
4x100 14 6+38 8+0|15 6+38 7+20
4x114.3 14 7+0 8+0 8-13 9+0 9-25 10-37|15 8+0 8-14 9+0 9-27 10-40
5x114.3 15 7+20 7.5-5 8.5-5
5x139.7 16 5.5-40 6+0
6x139.7 16 7+38`,
};
/** Work makes the Equips to order, with a rim of 32 mm depth or any number of half inches more, and a flat disc (or one 10 mm further in, which the offset slider reaches). Every pair of width and rim in its tables gives an offset from that. Up to 13 inches wide; here up to 10, or the list would be endless. */
const EQUIP = [[14, 0, 7, 5.5, 10], [15, 0, 10, 5.5, 10]]; // rim diameter, half inches from and to, widths from and to
function toOrder(rims) {
  const line = (bolts, first) => `${bolts} ${rims.map(([d, k0, k1, j0, j1]) => { const seen = new Set(); for (let j = j0; j <= j1; j += 0.5) for (let k = Math.max(k0, first); k <= k1; k++) if (k <= (j - 5) * 2 && k >= (j - 5) * 2 - 6) { const et = Math.round(j * 12.7 - 32 - 12.7 * k - 21.9); seen.add(`${j}${et < 0 ? '' : '+'}${et}`); } return [d, ...seen].join(' '); }).join('|')}`;
  return `${line('4x100', 0)}\n${line('4x114.3', 1)}`; // the larger hub does not fit into the shallowest rim
}
Object.assign(MADE, { equip01: toOrder(EQUIP), equip03: toOrder(EQUIP), equip40: toOrder([[15, 1, 10, 5.5, 10]]) });

const read = new Map();
/** Every size a wheel is made in: [{ d, j, et, bolts: '5x114.3' }]. Empty for a wheel that is not listed. */
export function sizesMade(style) {
  if (!read.has(style)) read.set(style, (MADE[style] || '').trim().split('\n').filter(Boolean).flatMap(line => {
    const [bolts, rest] = [line.slice(0, line.indexOf(' ')), line.slice(line.indexOf(' ') + 1)];
    return rest.split('|').flatMap(part => { const [d, ...list] = part.split(' '); return list.map(at => { const [, j, et] = at.match(/^([\d.]+)([+-]\d+)$/); return { d: +d, j: +j, et: +et, bolts }; }); });
  }));
  return read.get(style);
}
export const LISTED = Object.keys(MADE);
/** How a car's wheels are bolted on, written as in a catalogue: 5x114.3. */
export const boltsOf = id => { const { lugs = 5, pcd = 114.3 } = HUBS[id] || {}; return `${lugs}x${pcd}`; };

const FOUR = ['equip01', 'equip03', 'equip40']; // these have four spokes or seats for the nuts, and are not sold for anything else
const SPACER = 35; // mm: the thickest that is sold to be bolted on
/** The largest offset with which a rim clears both the calipers and, with the tire the car would get for it, struts, arms and the wheel well, mm. */
const most = (style, id, axle, d, j) => Math.floor(Math.min(clearing(id, axle, j, d, style), inside(id, axle, [0, 0, d, j])));
/**
 * The made sizes that go onto an axle of a car: [{ d, j, et, bolts, spacer }]. Never smaller than the rim it comes with (Adam, Jan 1), and clear of its calipers, struts, arms and wheel well.
 * Where a maker has none that is clear, they come with a spacer, as owners of small cars do it: et is then the offset with the spacer, spacer how thick it is, mm (0: none). stock: the car's own sizes, { front, back }.
 */
export function fitting(style, id, axle, stock) {
  if (FOUR.includes(style) && (HUBS[id]?.lugs || 5) !== 4) return [];
  const all = sizesMade(style).filter(s => s.d >= stock[axle][2]).map(s => ({ ...s, spacer: Math.max(0, s.et - most(style, id, axle, s.d, s.j)) })), clear = all.filter(s => !s.spacer);
  return clear.length ? clear : all.filter(s => s.spacer <= SPACER).map(s => ({ ...s, et: s.et - s.spacer })).filter(s => s.et >= offsets(s.d, s.j, style)[0]);
}
/** Whether a real wheel is offered for a car: on one axle, or without one on both. */
export const offered = (style, id, stock, axle) => (axle ? [axle] : ['front', 'back']).every(a => fitting(style, id, a, stock).length > 0);
/** The sizes for one axle of a car: { fit: those with its own bolt pattern, other: the rest, without the ones that are in fit too }, both sorted. */
export function choices(style, id, axle, stock) {
  const bolts = boltsOf(id), all = fitting(style, id, axle, stock), order = (a, b) => a.d - b.d || a.j - b.j || b.et - a.et || a.spacer - b.spacer, key = s => `${s.d}x${s.j}${s.et}`, seen = new Set();
  const once = list => list.sort(order).filter(s => !seen.has(key(s)) && seen.add(key(s))), fit = once(all.filter(s => s.bolts === bolts)); // with spacers several end up at the same place
  return { fit, other: once(all.filter(s => s.bolts !== bolts)) };
}

const STANDARD = { te37: { below: 16, j: 7, et: 0 } }; // Adam's choice: small TE37s start as 7J \u00b10, the wheel they were measured on
/** What an axle gets when somebody chooses a style: { fit: size, et }: the made size nearest to its wheel now, with a tyre for it, or null where none is offered. One for another bolt pattern has to be much nearer: it would be drilled again. */
export function dressedAt(style, id, axle, size, stock) {
  const list = fitting(style, id, axle, stock), bolts = boltsOf(id), own = (HUBS[id]?.et || [35, 35])[axle === 'front' ? 0 : 1], usual = STANDARD[style];
  if (!list.length) return null;
  // an inch of diameter counts as much as an inch of width or 25 mm of offset; the hub must not stand further in than the car's own
  const far = s => Math.abs(s.d - size[2]) * 2 + Math.abs(s.j - size[3]) + Math.abs(s.et - own) / 25 + Math.max(0, s.et - own - 8) / 10 + (s.bolts === bolts ? 0 : 2);
  let best = list.reduce((a, b) => (far(b) < far(a) ? b : a));
  if (usual && size[2] < usual.below) best = { d: Math.max(size[2], stock[axle][2]), j: usual.j, et: usual.et };
  return { fit: tireFor(id, axle, size, best, stock), et: best.et };
}
/** The tire for another rim on an axle: like the one it has now, or like the car's own where that one would be too wide for this offset. */
export function tireFor(id, axle, size, { d, j, et }, stock) { const like = onRim(size, d, j); return inside(id, axle, like) < et ? onRim(stock[axle], d, j) : like; }
/** The same for both axles: { fit: { front, back }, et: { front, back } }, or null. */
export function dressed(style, id, sizes, stock) {
  const [front, back] = ['front', 'back'].map(a => dressedAt(style, id, a, sizes[a], stock));
  return front && back ? { fit: { front: front.fit, back: back.fit }, et: { front: front.et, back: back.et } } : null;
}
/** The size of the maker's list that a wheel has now, or undefined. */
export const listed = (style, [, , d, j], et) => sizesMade(style).find(s => s.d === d && s.j === j && s.et === et);
