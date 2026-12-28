// The two halves of the game: on-road for every car, off-road for trucks and SUVs. The start screen and the DRIVE page ask for one first, and each remembers what was picked there.
import { isEndless } from '../physics/endless-door.js';
import { MODES, ONLY_LOW, isDirt, modesFor, withMode } from './choose.js';

/** { side: its name } */
export const SIDES = { on: 'On-road', off: 'Off-road' };
/** The race types of each side. A trail is driven like a time attack without laps, but it is not one: it has a name of its own. */
export const TYPES = { on: MODES, off: { trail: 'Trails', endless: 'Endless', ta: MODES.ta, drift: MODES.drift, race: MODES.race } };
const FIRST = { on: { car: 'mustang', track: 'fair' }, off: { car: 'ford_bronco_4dr_2022', track: 'park' } };

export const sideOf = (track, own) => (isDirt(track, own) ? 'off' : 'on');
/** What the player calls the race type of a choice: { track, mode }. */
export const typeOf = ({ track, mode }) => (isEndless(track) ? 'endless' : ONLY_LOW.includes(track) ? 'trail' : mode);
export const typeName = choice => TYPES.off[typeOf(choice)] || MODES[choice.mode];
/** Does this track stand in the list of that race type? */
export const listedFor = (track, type, side, own) => sideOf(track, own) === side && (type === 'endless' ? isEndless(track) : type === 'trail' ? ONLY_LOW.includes(track) && !isEndless(track) : !ONLY_LOW.includes(track) && modesFor(track, own).includes(type));
/** The same choice with another race type of its side, see withMode(). */
export const withType = (choice, type, recent = [], own) => (type === 'endless' ? { ...choice, mode: 'ta', track: [choice.track, ...recent, 'endlessdunes'].find(isEndless) } : type === 'trail' ? { ...choice, mode: 'ta', track: [choice.track, ...recent, 'park'].find(t => ONLY_LOW.includes(t) && !isEndless(t)) } : withMode(choice, type, recent, own));

/** What START on this side drives: { car, track, mode }. Now, what was picked there last, or what suits it. sim: from createSim(). choice: what is picked now. */
export function pickOf(sim, choice, side) {
  const { save, tracks: { good: own } } = sim, { car, track, mode } = choice, there = t => modesFor(t, own).length > 0 && sideOf(t, own) === side, fits = (c, t) => !!c && sim.garage.allowed(t, c) === 'yes';
  if (there(track) && fits(car, track)) return { car, track, mode };
  const last = save.sides?.[side] || {}, to = [last.track, ...(save.recentT || []), FIRST[side].track].find(there);
  const modes = modesFor(to, own);
  return { track: to, mode: modes.includes(last.mode) ? last.mode : modes[0], car: [last.car, car, ...(save.recentC || []), FIRST[side].car].find(c => fits(c, to)) || FIRST[side].car };
}
/** Where a car goes that may not drive the track that is picked: { track, mode }. A truck without a low range stays off-road, any other car goes back on the road. */
export function placeFor(sim, choice, car) {
  if (sideOf(choice.track, sim.tracks.good) === 'off' && sim.garage.allowed('offroad', car) === 'yes') return { track: 'offroad', mode: 'ta' };
  const { track, mode } = pickOf(sim, choice, 'on');
  return { track, mode };
}
/** Keeps what is picked, for its side. */
export function remember(sim, { car, track, mode }) { sim.save.sides = { ...sim.save.sides, [sideOf(track, sim.tracks.good)]: { car, track, mode } }; }
