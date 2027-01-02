// The units the player reads: metric, or US units with the setting "units"; tire pressure in psi, or in bar with the setting "air". Nothing here changes a stored number: tunes, parts and the driving model keep the units they have.
const N_MM = 0.175127, NM = 1.35582, LB = 2.20462, INCH = 25.4, FOOT = 0.3048;

const METRIC = {
  spr: () => ({ f: N_MM, dstep: 1, unit: ' N/mm' }),
  arb: d => ({ f: NM, dstep: d.step < 10 ? 5 : d.step, unit: ' Nm/\u00b0' }),
  pre: () => ({ f: 1, dstep: 5, unit: ' Nm' }),
};
const US = {
  mass: () => ({ label: 'Vehicle weight (lb)', f: LB, dstep: 20 }),
  ride: () => ({ label: 'Ride height (in)', f: 1 / INCH, dstep: 0.05, unit: ' in' }),
  cgh: () => ({ label: 'Center of gravity height (in)', f: 1000 / INCH, dstep: 1 }),
};
const BAR = { psi: () => ({ f: 0.0689476, dstep: 0.05, unit: ' bar' }) };
export const isUS = opts => opts?.units === 'us';
/** A slider of the set-up as this player reads it. opts: the settings (save.opts). */
export function reads(def, opts) {
  const how = (isUS(opts) ? US[def.k] : METRIC[def.k.slice(0, 3)]) || (opts?.air === 'bar' && BAR[def.k.slice(0, 3)]);
  return how ? { ...def, ...how(def) } : def;
}

const to = (by, unit, digits = 0) => ({ text: v => `${(v * by).toFixed(digits)} ${unit}`, by: v => (v * by).toFixed(digits), step: 10 ** -digits / by });
/** Texts for the rows of a test: { text(value), by(difference), step: the smallest that shows }. weight: from kg, stop: from ft, height: from m. */
export const rowsIn = opts => (isUS(opts)
  ? { weight: to(LB, 'lb'), stop: to(1, 'ft'), height: to(1000 / INCH, 'in', 1) }
  : { weight: to(1, 'kg'), stop: to(FOOT, 'm', 1), height: to(100, 'cm') });
/** A temperature: \u00b0C, or \u00b0F with US units. */
export const degrees = (at, opts) => (isUS(opts) ? `${Math.round(at * 1.8 + 32)}\u00b0F` : `${Math.round(at)}\u00b0C`);
/** A text of the road tests, which are in kg and ft. */
export const texts = (text, opts) => (isUS(opts) ? text.replace(/(\d+) kg\b/g, (_, v) => `${Math.round(v * LB).toLocaleString('en-US')} lb`) : text.replace(/(\d+) ft\b/g, (_, v) => `${(v * FOOT).toFixed(1)} m`));

/** Two values as one text: "33.0 / 31.5 psi". */
export function both(a, b) {
  const [, x, unit] = /^([^ %\u00b0]+)(.*)$/.exec(a) || [], [, y, same] = /^([^ %\u00b0]+)(.*)$/.exec(b) || [];
  return unit !== undefined && unit === same ? `${x} / ${y}${unit}` : `${a} / ${b}`;
}
