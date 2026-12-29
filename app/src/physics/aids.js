// The driver aids of a car, set by the player for each car: ABS on or off, traction control and stability control from 0 (off) to 10.
// What they do is in road.js. Outside Drift, on asphalt. Sources: docs/driver-aids.md.
import { CAR } from './car-data.js';
import { clamp } from './util.js';

/** Cars from before such systems. They have none, in no race type, and the player cannot add one (Adam, Dec 25). */
const WITHOUT = ['toyota_ae86_trueno', 'toyota_ae86_trueno_coupe_beams', 'ford_gt40_1968'];
/** Cars that left the factory with ABS only: the other two start at 0, and the player can turn them on. */
const ONLY_ABS = ['bmw_525i_e34_1990', 'nissan_silvia_s13_1992'];
export const hasAids = car => !WITHOUT.includes(car?.id);

/** The best slip of a tyre (10%, see ROAD.spx) times this is what traction control lets the driven wheels spin: 10% at 10, 40% at 1. Real switches go from 5 to 20%, and BMW's ten steps further. */
export const slipAt = level => 4 ** ((10 - level) / 9);

/** Where stability control stands in a car from the factory. 5 answers as in most road cars here, 10 twice as hard and sooner; mid-engined cars start higher. */
const usualEsc = car => { const b = { ...CAR.base, ...car?.base }; return clamp(Math.round(b.stability * Math.max(0.2, 1 + 0.25 * ((+b.front || 53) - 53) / 10) * 4), 1, 10); };

export const AID_DEFS = [
  { k: 'abs', label: 'ABS', tick: true, desc: 'Lets go of a wheel\u2019s brake just before it locks, so you can steer while braking. Off: full brakes lock the wheels, and you stop about 15% later.' },
  { k: 'tcs', label: 'Traction control', desc: 'Holds back the engine when the driven wheels spin. From 7 up a launch is quickest; lower lets them spin more, to turn the car with the gas. 0 = off: ease the gas on yourself.' },
  { k: 'esc', label: 'Stability control', desc: 'Brakes single wheels and eases the gas when the car slides or runs wide. Higher steps in earlier and harder; lower lets the car slide more before it helps. 0 = off' },
];
const usual = { abs: () => 1, tcs: car => (ONLY_ABS.includes(car?.id) ? 0 : 10), esc: car => (ONLY_ABS.includes(car?.id) ? 0 : usualEsc(car)) };

/** What a car is set to: { abs: 0 or 1, tcs, esc: 0 to 10 }, or null for a car without. */
export function aidLevels(sim, car) {
  if (!hasAids(car)) return null;
  const own = sim.save.aidBy?.[car.id] || {};
  return Object.fromEntries(AID_DEFS.map(({ k, tick }) => { const v = own[k]; return [k, Number.isFinite(v) ? clamp(Math.round(v), 0, tick ? 1 : 10) : usual[k](car)]; }));
}

/** Keeps a level. The usual one is not stored, so that the car goes on following it. */
export function setAid(sim, car, k, v) {
  if (!hasAids(car) || !usual[k] || !Number.isFinite(+v)) return;
  const all = sim.save.aidBy ||= {}, own = { ...all[car.id], [k]: clamp(Math.round(+v), 0, k === 'abs' ? 1 : 10) };
  if (own[k] === usual[k](car)) delete own[k];
  if (Object.keys(own).length) all[car.id] = own; else delete all[car.id];
}

/** For the menu: [{ k, label, desc, tick, value, text, usual, changed }], or null for a car without. */
export function aidList(sim, car) {
  const now = aidLevels(sim, car);
  return now && AID_DEFS.map(d => ({ ...d, value: now[d.k], text: aidText(d.k, now[d.k]), usual: usual[d.k](car), changed: now[d.k] !== usual[d.k](car) }));
}
export const aidText = (k, v) => (!v ? 'Off' : k === 'abs' ? 'On' : k === 'tcs' ? `${v} \u00b7 ${Math.round(slipAt(v) * 10)}% wheelspin` : `${v}`);
/** In a few words, such as "ABS, TC 10, ESC 5". */
export function aidWords(sim, car) {
  const now = aidLevels(sim, car);
  return now ? `${now.abs ? 'ABS' : 'ABS off'}, TC ${now.tcs || 'off'}, ESC ${now.esc || 'off'}` : 'no driver aids';
}
