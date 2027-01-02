// The differential as the player sets it: one type and two sliders (Adam, Jan 1), in place of three sliders. A tune still keeps the three numbers that the driving model knows: lock on the gas, lock off the gas, preload.
// Real clutch packs are sold like this: the angle of the ramps on each side says how much of the lock is left off the gas. Sources and figures: "Differential: a type and two sliders" in docs/suspension.md.
import { DIFFS, LOCKS } from './chassis.js';
import { clamp } from './util.js';

/** How much of the lock on the gas stays off it. */
export const TYPES = { '1-way': 0, '1.5-way': 0.5, '2-way': 1 };
/** What the sliders reach: shares, and Nm. Real packs lock 25 to 88%; above 90% ours would be the locked one, which is a type of its own. */
export const REACH = { lockP: [0.2, 0.9], preload: [0, 150] };
/** Where the sliders stand once a type is picked in place of a locked or the car's own differential. firm: where the car drives with a locked one, so that it stays close to that. */
const start = firm => (firm ? { lockP: 0.8, preload: 60 } : { lockP: DIFFS.plates.power, preload: DIFFS.plates.preload }); // read late: the modules of the physics import each other

const percent = v => `${Math.round(v * 100)}%`, isType = value => Object.hasOwn(TYPES, value);
/** Can its sliders be moved? Also those of an older tune that fits no type: ''. */
export const moves = value => value === '' || isType(value);
/** now: { lockP, lockC, preload }. own: the car's own, which nobody has set. 'locked', 'stock', one of TYPES, or '' for an older tune that is none of them. */
export const typeOf = ({ lockP, lockC }, own) => (lockP >= 1 && lockC >= 1 ? 'locked' : own ? 'stock' : Object.keys(TYPES).find(t => Math.abs(lockC - TYPES[t] * lockP) < 0.005) || '');
const closest = ({ lockP, lockC }) => Object.keys(TYPES).reduce((a, b) => (Math.abs(lockC - TYPES[b] * lockP) < Math.abs(lockC - TYPES[a] * lockP) ? b : a));

/** In a few words, for a list: "1.5-way, 50%". stock: the name of the car's own. */
export function inWords(now, value, stock) {
  if (value === 'locked') return 'Locked';
  if (value === 'stock') return `${stock}, as it came`;
  return value ? `${value}, ${percent(now.lockP)}` : `As saved: ${percent(now.lockP)} on, ${percent(now.lockC)} off the gas`;
}
/** The numbers of another type. was: what it is now, from typeOf(). firm: a locked one is usual where the car drives. */
export function ofType(type, now, was, firm) {
  if (type === 'locked') return { lockP: DIFFS.welded.power, lockC: DIFFS.welded.coast, preload: DIFFS.welded.preload };
  const from = moves(was) ? now : start(firm), lockP = clamp(from.lockP, ...REACH.lockP);
  return { lockP, lockC: lockP * TYPES[type], preload: clamp(from.preload, ...REACH.preload) };
}
/** The numbers with one slider moved. The lock takes its share off the gas along; an older tune that is no type becomes the closest one then. */
export const moved = (now, k, v) => {
  const to = clamp(v, ...REACH[k]);
  return k === 'lockP' ? { lockP: to, lockC: to * TYPES[isType(typeOf(now)) ? typeOf(now) : closest(now)], preload: now.preload } : { ...pick(now), preload: to };
};
export const pick = all => Object.fromEntries(LOCKS.map(k => [k, all[k]]));
