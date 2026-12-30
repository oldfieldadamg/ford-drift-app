// Tyre and rim sizes as they are written on a real tyre: 245/45R17 on a 17 x 8 inch rim. What each number does, which rims a tyre fits, and what every car comes with.
// Sources and what is our own choice: docs/tyres.md. The driving counts what differs from the car's own size: see sizeOn() in tyre-kinds.js.
import { clamp } from './util.js';

const INCH = 25.4;
/** Grip per newton falls with the load on a tyre to this power, against the load it was made for: 13% less at twice the load. And that load goes with its width. Car and Driver tried five sizes on one Golf: from 195 to 235 mm it cornered 6% harder, this says 4%. See docs/wheel-sizes.md. */
export const SENSE = 0.2;
/** A size: [section width in mm, height of the sidewall in % of it, rim diameter in inches, rim width in inches]. From, to and step of each. */
export const RANGE = [[125, 405, 5], [20, 85, 5], [12, 24, 1], [4, 15, 0.5]];
const WIDTH = 0, RATIO = 1, RIM = 2, WIDE = 3;

/**
 * What a car of the game wears from the factory, front and back. unit: game units in a metre of its model, because the models are not all to one scale: their length against the real car's.
 * The two trucks: such that the tyre is as large as the wheel their driving counts with. free: worked out from the wheels, front and back apart. name: how trucks' tyres are also written.
 */
export const STOCK = {
  mustang: { unit: 10.81, front: [305, 30, 20, 11.5], back: [315, 30, 20, 11.5] }, // the SC, with the Track Pack
  ford_shelby_gt500_2020: { unit: 10.17, front: [305, 30, 20, 11], back: [315, 30, 20, 11.5] },
  ford_mustang_dark_horse_2024: { unit: 10.81, front: [305, 30, 19, 10.5], back: [315, 30, 19, 11] }, // Handling Package
  ford_mustang_mach1_2021: { unit: 10.01, front: [255, 40, 19, 9.5], back: [275, 40, 19, 10] },
  ford_mustang_gtd_2025: { unit: 9.84, front: [325, 30, 20, 11.5], back: [345, 30, 20, 12] },
  ford_gt_2017: { unit: 10.8, front: [245, 35, 20, 8.5], back: [325, 30, 20, 11.5] },
  ford_gt40_1968: { unit: 10.17, front: [265, 50, 15, 8.5], back: [345, 45, 15, 11] }, // today's sizes closest to the 10.30 and 13.50 x 15 of 1968
  chevrolet_corvette_c8: { unit: 10.84, front: [245, 35, 19, 8.5], back: [305, 30, 20, 11] },
  porsche_911_gt3rs_992_2023: { unit: 10, front: [275, 35, 20, 10], back: [335, 30, 21, 13] },
  porsche_911_turbo_s_2021: { unit: 10.17, front: [255, 35, 20, 9], back: [315, 30, 21, 11.5] },
  toyota_ae86_trueno: { unit: 10.85, front: [185, 60, 14, 5.5], back: [185, 60, 14, 5.5] },
  bmw_525i_e34_1990: { unit: 10.17, front: [205, 65, 15, 7], back: [205, 65, 15, 7] },
  toyota_ae86_trueno_coupe_beams: { unit: 10.17, front: [195, 60, 14, 8], back: [195, 60, 14, 8] },
  nissan_silvia_s13_1992: { unit: 10.17, front: [205, 60, 15, 6], back: [205, 60, 15, 6] },
  cartoon_sports_car_orig: { unit: 10.37, front: [265, 50, 17, 9], back: [265, 50, 17, 9] },
  f150_raptor_r: { unit: 10.1, front: [315, 80, 17, 8.5], back: [315, 80, 17, 8.5], name: '37x12.50R17' },
  ford_bronco_4dr_2022: { unit: 10.44, front: [315, 70, 17, 8.5], back: [315, 70, 17, 8.5] },
  redbull_rb22_2026: { free: true, front: [280, 45, 18, 11], back: [375, 35, 18, 13.5] },
};

const near = (v, [from, to, step]) => clamp(from + Math.round((v - from) / step) * step, from, to);
/** Overall diameter, mm. */
export const tall = ([w, ratio, d]) => d * INCH + 2 * w * ratio / 100;
/** Weight of a tyre on its rim, kg. Our own fit to what Car and Driver weighed on the Golf: 40 lb for a 195/65R15 on 6 inches to 54 for a 235/35R19 on 8.5. The tyres' half of it also gives the 66 lb of a 37x12.50R17. Light sports tyres and forged rims weigh less, so only differences are used. */
export const heft = size => 100 * size[WIDTH] / 1000 * tall(size) / 1000 + 0.06 * size[RIM] * size[WIDE];
export const sidewall = ([w, ratio]) => w * ratio / 100;
/** The rim a tyre's width is measured on, inches: a share of the width that grows as the sidewall gets lower. It agrees with Michelin's data book. */
export function measuring([w, ratio]) { return near((ratio >= 80 ? 0.7 : ratio >= 60 ? 0.75 : ratio >= 50 ? 0.8 : ratio >= 45 ? 0.85 : 0.9) * w / INCH, RANGE[WIDE]); }
/** The narrowest and widest rim a tyre is made for, inches. */
export function fits(size) { const m = measuring(size); return [m - (size[RATIO] >= 50 && size[WIDTH] >= 205 ? 1 : 0.5), m + (size[WIDTH] >= 295 && size[WIDTH] < 335 ? 0.5 : 1)]; } // Porsche puts a 335/30R21 on 13 inches
/** How wide the tyre gets on its rim, mm: 0.4 mm for every mm of rim, or 5 mm for half an inch. */
export const mounted = size => size[WIDTH] + 0.4 * (size[WIDE] - measuring(size)) * INCH;
export const sizeName = ([w, ratio, d]) => `${w}/${ratio}R${d}`;
/** A rim as wheel makers write it: 18 x 9.5J, or with its offset 18 x 9.5J +38. */
export const rimName = ([, , d, j], et) => `${d} x ${j}J${et == null ? '' : et === 0 ? ' \u00b10' : et > 0 ? ` +${et}` : ` \u2212${-et}`}`;

/** A size from a save or a file, or undefined. */
export function cleanSize(s) { return Array.isArray(s) && s.length === 4 && s.every(v => Number.isFinite(+v) && v !== null) ? s.map((v, i) => near(+v, RANGE[i])) : undefined; }
export function cleanFit(fit) { const front = cleanSize(fit?.front), back = cleanSize(fit?.back); return front && back ? { front, back } : undefined; }
/** How far a wheel's mounting face lies outside its middle, mm, chosen for front and back: see wheel-offset.js. */
export function cleanOffsets(et) { const [front, back] = [et?.front, et?.back].map(v => (typeof v === 'number' && Number.isFinite(v) ? clamp(Math.round(v), -60, 120) : undefined)); return front != null && back != null ? { front, back } : undefined; }

const LOWEST = 50, TALLEST = 40 * INCH; // mm: no lower sidewall and no taller tyre is offered
const LESS = 1.5, MORE = 2.5; // inches: how much narrower or wider than a tyre is made for a rim may be. People do stretch tyres that far: a 205 on 9.5 inches
/** The narrowest and widest rim that a tyre can be pulled onto at all, inches. */
export function stretches(size) { const [least, most] = fits(size); return [Math.max(RANGE[WIDE][0], least - LESS), Math.min(RANGE[WIDE][1], most + MORE)]; }
/** From where to where number i of a size can go while the others stay. */
export function limits(size, i) {
  if (i === WIDE) return [...stretches(size), RANGE[WIDE][2]];
  let [from, to, step] = RANGE[i];
  const good = [];
  if (i === WIDTH) { step = 10; if (size[WIDTH] % 10 !== 5) from -= 5; } // tyres are sold as 195, 205, 215
  for (let v = from; v <= to; v += step) { const s = size.with(i, v); if (v === size[i] || (sidewall(s) >= LOWEST && tall(s) <= TALLEST)) good.push(v); }
  return [good[0], good.at(-1), step];
}

/** One number of a size changed. The rim keeps its width, and the tyre's sidewalls follow it, as far as they can be pulled. */
export function changed(size, i, v) {
  const next = size.with(i, near(v, limits(size, i))), [least, most] = stretches(next);
  next[WIDE] = clamp(next[WIDE], least, most);
  return next;
}

/** The tyre for another rim: as tall as before and as wide, unless it would have to be pulled too far. over: inches of stretch that are fine. */
export function onRim(size, d, j, over = 1) {
  const height = tall(size);
  let w = size[WIDTH];
  const ratio = () => near((height - d * INCH) / 2 / w * 100, RANGE[RATIO]), next = () => { const s = [w, ratio(), d, j]; while (sidewall(s) < LOWEST && s[RATIO] < RANGE[RATIO][1]) s[RATIO] += 5; return s; };
  while (w < 395 && fits(next())[1] + over < j) w += 10;
  while (w > 135 && fits(next())[0] > j) w -= 10;
  return next();
}

/** v4.8 had rim and sidewall in inches and one share for the width. look: from lookOf(). */
function ofOld(size, { rim, side, wWid }) {
  const d = near(rim ?? size[RIM], RANGE[RIM]), w = near(size[WIDTH] * (wWid || 1), RANGE[WIDTH]), high = side != null ? side * INCH : sidewall(size), next = [w, near(100 * high / w, RANGE[RATIO]), d, size[WIDE]];
  const [least, most] = fits(next);
  next[WIDE] = clamp(near(size[WIDE] * (wWid || 1), RANGE[WIDE]), least, most);
  return next;
}

const MODEL = 3.74, TALL = 27.5; // the wheel radius of v4.8's Mustang, and its tyre in inches, for cars without published sizes
/** What a car without a line in STOCK wears: the usual size nearest to its model's wheel. */
function guess(wheel) {
  const inches = TALL * (wheel?.r || MODEL) / MODEL, d = near(inches * 0.69, RANGE[RIM]), w = near((wheel?.width || (wheel?.r || MODEL) * 0.84) / MODEL * TALL / 2 * INCH, [155, 345, 10]);
  const size = [w, near(100 * (inches - d) * INCH / 2 / w, RANGE[RATIO]), d, 0];
  size[WIDE] = measuring(size);
  return size;
}

/**
 * Sizes of a car's wheels. id: of the car; wheels: of its model, [{ x, r, width? }]; look: from lookOf().
 * Returns { stock, now: { front, back }, unit: { front, back }: game units in a mm }.
 */
export function sizesOf(id, wheels, look = {}) {
  const known = Object.hasOwn(STOCK, id) ? STOCK[id] : undefined, first = { front: wheels.find(w => w.x > 0) || wheels[0], back: wheels.find(w => w.x <= 0) || wheels[0] }, unit = {}, stock = {};
  for (const axle of ['front', 'back']) {
    stock[axle] = known?.[axle] || guess(first[axle]);
    unit[axle] = known?.unit ? known.unit / 1000 : (first[axle]?.r || MODEL) * 2 / tall(stock[axle]);
  }
  const old = look.rim != null || look.side != null || (look.wWid ?? 1) !== 1;
  return { stock, unit, now: look.fit || (old ? { front: ofOld(stock.front, look), back: ofOld(stock.back, look) } : stock) };
}
