// The tyres of the game, one entry for each, and what a car's tyres and their size change against the ones it came with. How each looks: render/tread.js and treads-more.js. Sources and what is our own choice: docs/tyres.md, docs/wheel-sizes.md.
import { lookOf } from './cars.js';
import { kitOf } from './parts.js';
import { heft, sizesOf, tall } from './tyre-size.js';

/**
 * lug: depth of the tread, m, as published for the size the trucks wear (docs/tyres.md). hollow: share of the tread that is groove. The two old numbers are 1.7 times what the drawn treads have (0.21 and 0.18), so the new tyres stand in the same proportion to them: 0.37, 0.13 and 0.04 are drawn. Real open treads have 0.31 to 0.34 and tight ones 0.19 (US Army, WES MP 4-942).
 * holds: rubber that mud in a groove sticks to, for each m3 of it, against the all-terrain: 1/depth + 2/width of the groove. The grooves are 19 mm wide on the mud-terrain and 7.7 on the all-terrain (mean of the drawn lines), so mud flies out of a mud-terrain at 71% of the speed.
 * bites: what is measured beyond that. Tyre Reviews' mud-terrain pulled 34% harder in mud than the coarser of its two all-terrains; depth, hollow and cleaning explain up to 24% of it here, 17% at a walking pace, the rest is this number.
 * Trucks and road cars drove with these two numbers of "dirt" and "road" before there was a choice, and still do.
 */
export const KINDS = {
  dirt: { lug: 0.012, hollow: 0.38 },     // all-terrain, after the BFGoodrich KO3
  mud: { lug: 0.0143, hollow: 0.66, holds: 0.51, bites: 1.15 },     // mud-terrain, after the BFGoodrich Mud-Terrain T/A KM3: 18/32 inch.
  road: { lug: 0.0065, hollow: 0.3 },     // sports tyre, after the Falken Azenis RT615K+
  re71rs: { lug: 0.0056, hollow: 0.21 },  // after the Bridgestone RE-71RS: 7/32 inch
  a055: { lug: 0.0032, hollow: 0.06 },    // after the Yokohama ADVAN A055: 4/32 inch, nearly a slick
};

/** Which of KINDS a car wears: the one from the SHOP, or what it came with. */
export const wornBy = (sim, car) => kitOf(sim, car).tread || (car.kind === 'truck' || car.kind === 'suv' ? 'dirt' : 'road');

/** The car's own size changes nothing. */
export const AS_SOLD = Object.freeze({ tall: [1, 1], wide: [1, 1], rim: [1, 1], kg: 0, nose: 0 });
/** The tyres that are on the car against those it came with, front and rear: how tall, how wide, on how large a rim, and how many kg more all four weigh with their rims (nose: of that in front). The driving only counts this difference, so a car as it comes keeps its published figures. */
export function sizeOn(sim, car) {
  if (sim.as48) return AS_SOLD;
  const { stock, now } = sizesOf(car.id, car.pkg?.mesh?.wheels || [], lookOf(sim, car));
  if (stock === now) return AS_SOLD;
  const both = f => [f(now.front) / f(stock.front), f(now.back) / f(stock.back)];
  const more = ['front', 'back'].map(a => 2 * (heft(now[a]) - heft(stock[a])));
  return { tall: both(tall), wide: both(([w]) => w), rim: both(([, , d]) => d), kg: more[0] + more[1], nose: more[0] };
}
/** A wheel has to be turned as well as pushed along: its weight counts this much more when the car speeds up. A tyre and rim have most of it near the edge. Our own estimate. */
export const TURNS = 0.7;
/** The same for the wheels that drive. */
export const driven = ([front, back], drive) => (drive === 'fwd' ? front : drive === 'awd' ? (front + back) / 2 : back);
