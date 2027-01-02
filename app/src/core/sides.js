// The two halves of the game: on-road for road cars and paved tracks, off-road for trucks, SUVs and dirt. The start screen asks for one, and from then on every page only shows that half. Each remembers what was picked there.
// A choice is { car, track, mode, practice }: mode is what the physics drive (choose.js), practice means without a clock. What the player picks from are the few game types below.
import { CRAWLERS } from '../physics/crawler.js';
import { ENDLESS, isEndless } from '../physics/endless-door.js';
import { CARS, CRUISES, HOME, MOVED, ONLY_LOW, TRACKS, cardFor, choose, isDirt, judged, modesFor, namesRun } from './choose.js';

/** { side: its name } */
export const SIDES = { on: 'On-road', off: 'Off-road' };
/** The game types of each side. Tandem and the Drag Strip are options of Drift and Race. A cruise is a drive along a real street. */
export const TYPES = { on: { drift: 'Drift', race: 'Race', ta: 'Time trial', cruise: 'Cruise', practice: 'Practice' }, off: { race: 'Race', roam: 'Free roam', practice: 'Practice' } };
const FIRST = { on: { car: 'mustang', track: HOME }, off: { car: 'ford_bronco_4dr_2022', track: 'park' } };
const PADS = ['skid'], GROUNDS = ['dirttest', 'proving']; // made to try things out: there is never a clock
const STARTS = { drift: { on: HOME }, practice: { on: 'skid', off: 'dirttest' }, roam: { off: 'park' } }; // the first track of a type, where nothing was driven yet

export const sideOf = (track, own) => (isDirt(track, own) ? 'off' : 'on');
/** What the player calls the game type of a choice: { track, mode, practice }. */
export function typeOf({ track, mode, practice }, own) {
  if (ONLY_LOW.includes(track)) return 'roam';
  if (Object.hasOwn(CRUISES, track)) return 'cruise';
  if (practice || PADS.includes(track) || GROUNDS.includes(track)) return 'practice';
  if (isDirt(track, own)) return mode === 'drift' ? 'practice' : 'race'; // against the clock is a race with nobody else in it
  return { tandem: 'drift', drag: 'race' }[mode] || mode;
}
/** The same in words, for the line above START and the loading screen. */
export function typeName(choice, own) {
  const type = typeOf(choice, own);
  if (type === 'race' && choice.mode !== 'race') return choice.mode === 'drag' ? 'Drag race' : 'Against the clock';
  return type === 'drift' && choice.mode === 'tandem' ? 'Tandem drift' : TYPES.on[type] || TYPES.off[type];
}
/** Does this track stand in the list of that game type? open: { [id]: true } of the player's own roads from start to finish. */
export function listedFor(track, type, side, own = {}) {
  const modes = modesFor(track, own);
  if (!modes.length || sideOf(track, own) !== side || !Object.hasOwn(TYPES[side], type)) return false;
  if (type === 'roam') return ONLY_LOW.includes(track);
  if (type === 'cruise' || Object.hasOwn(CRUISES, track)) return type === 'cruise' && Object.hasOwn(CRUISES, track);
  if (type === 'practice') return !ONLY_LOW.includes(track) && track !== 'drag' && !isRoadOnly(track, own);
  if (PADS.includes(track) || GROUNDS.includes(track) || ONLY_LOW.includes(track)) return false;
  return (modes.includes(type) && (type !== 'drift' || judged(track))) || (type === 'race' && track === 'drag');
}
/** Roads that are driven once, from start to finish, have no laps to practise. */
const isRoadOnly = (track, own) => (Object.hasOwn(own, track) ? !!own[track].opts?.open : ['haruna', 'irohadown', 'irohaup'].includes(track));

/** A choice that makes sense: the race type that its track and game type have, and whether there is a clock. */
export function tidy({ practice, ...choice }, own = {}) {
  const { track } = choice, modes = modesFor(track, own);
  let { mode } = choice;
  if (!modes.includes(mode)) mode = mode === 'tandem' && modes.includes('drift') ? 'drift' : modes.find(m => m === { drag: 'race', race: 'ta' }[mode]) || modes[0];
  const type = typeOf({ track, mode, practice: practice || (mode === 'drift' && !judged(track)) }, own), free = type === 'cruise' || (type === 'practice' && listedFor(track, type, sideOf(track, own), own));
  if (free && mode !== 'drift') mode = mode === 'tandem' ? 'drift' : 'ta';
  return { ...choice, mode, practice: free };
}
/** The race type of Practice once a drive mode is picked (its key in physics/presets.js): Drift slides, the others grip. Anywhere else, and with a tune of the player's own, it stays as it is. */
export const practiceMode = ({ track, mode, practice }, key, own) => (practice && key.startsWith('s:') && !PADS.includes(track) && modesFor(track, own).includes('drift') ? (key === 's:Drift' ? 'drift' : 'ta') : mode);
/** The same choice on another track, still the same game type if that track has it. */
export function withTrack(choice, track, own = {}) {
  const type = typeOf(choice, own), race = type === 'race' && choice.mode === 'drag' ? 'race' : choice.mode;
  return tidy({ ...choice, track, mode: type === 'race' && track === 'drag' ? 'drag' : race, practice: type === 'practice' }, own);
}
/** The same choice with another game type of its side. The track stays if it has it, or it is the last one driven that does. recent: track ids, newest first. */
export function withType(choice, type, recent = [], own = {}) {
  const side = sideOf(choice.track, own), fits = t => t !== undefined && listedFor(t, type, side, own) && (t !== 'drag' || choice.track === 'drag');
  const track = [choice.track, ...recent, STARTS[type]?.[side], ...Object.keys(TRACKS)].find(fits);
  const mode = { roam: 'ta', cruise: 'ta', practice: ['drift', 'tandem'].includes(choice.mode) ? 'drift' : 'ta' }[type] || (type === 'race' && track === 'drag' ? 'drag' : type);
  return tidy({ ...choice, track, mode, practice: type === 'practice' }, own);
}

/** Can a run of this choice have the ghost of the best run? As canGhost() in physics/score.js says of the run itself. plain: save.gm.plain. */
export const hasGhost = ({ track, mode, practice }, plain) => !['race', 'drag'].includes(mode) && !PADS.includes(track) && !isEndless(track) && !Object.hasOwn(CRUISES, track) && !(practice && mode === 'drift' && plain);

const slides = mode => mode === 'drift' || mode === 'tandem';
/** Formula cars do not drift (garage.drifts()). What the choice becomes when such a car is in Drift: a time trial on the same track, and Practice goes on with grip. The same choice if there is nothing to change. */
export function suited(garage, choice, own = {}) {
  return !slides(choice.mode) || garage.drifts(choice.car) ? choice : tidy({ ...choice, mode: 'ta', practice: typeOf(choice, own) === 'practice' }, own);
}
/** The car for Drift when the one that is picked does not drift: the last road car that does. */
export const drifter = ({ save, garage }) => [...(save.recentC || []), FIRST.on.car].find(c => carFits(garage, c, 'on') && garage.allowed('depot', c) === 'yes' && garage.drifts(c));

/** Cars of a side: trucks and SUVs off-road, all others on the road. A car the player made with a Dirt mode of its own is on both. */
export const carFits = (garage, car, side) => (side === 'off' ? garage.allowed('offroad', car) === 'yes' : !Object.hasOwn(CRAWLERS, car));

/** What this side starts with: { car, track, mode, practice }. Now, what was picked there last, or what suits it. sim: from createSim(). choice: what is picked now. */
export function pickOf(sim, choice, side) {
  const { save, garage, tracks: { good: own } } = sim, there = t => modesFor(t, own).length > 0 && sideOf(t, own) === side, fits = (c, t) => !!c && carFits(garage, c, side) && garage.allowed(t, c) === 'yes';
  const { car, track, mode, practice } = choice;
  if (there(track) && fits(car, track)) return suited(garage, tidy({ car, track, mode, practice }, own), own);
  const last = save.sides?.[side] || {}, to = there(track) ? track : [last.track, ...(save.recentT || []), FIRST[side].track].find(there);
  return suited(garage, tidy({ track: to, mode: to === track ? mode : last.mode, practice: to === track ? practice : !!last.practice, car: [last.car, car, ...(save.recentC || []), FIRST[side].car].find(c => fits(c, to)) || FIRST[side].car }, own), own);
}
/** Where a car goes that may not drive the track that is picked: { track, mode, practice }. A truck without a low range stays off-road, any other car goes back on the road. */
export function placeFor(sim, choice, car) {
  if (sideOf(choice.track, sim.tracks.good) === 'off' && sim.garage.allowed('offroad', car) === 'yes') return { track: 'offroad', mode: 'race', practice: false };
  const own = sim.tracks.good, { track, mode, practice } = suited(sim.garage, { ...pickOf(sim, choice, 'on'), car }, own);
  return { track, mode, practice };
}
/** Keeps what is picked, for its side. */
export function remember(sim, { car, track, mode, practice }) { sim.save.sides = { ...sim.save.sides, [sideOf(track, sim.tracks.good)]: { car, track, mode, practice: !!practice } }; }
/** A road car for a save that has a truck on the road. */
export const roadCar = save => [save?.sides?.on?.car, ...(Array.isArray(save?.recentC) ? save.recentC : [])].find(c => Object.hasOwn(CARS, c) && !Object.hasOwn(CRAWLERS, c)) || FIRST.on.car;

/** The track after this one in the list of its game type that has the same race type, or undefined. An endless ground is followed by the other one. choice: { track, mode, practice }. allowed(track): may the car go there? */
export function trackAfter(choice, own = {}, allowed = () => true) {
  const { track, mode } = choice, type = typeOf(choice, own), side = sideOf(track, own);
  if (isEndless(track)) return Object.keys(ENDLESS).find(t => t !== track && allowed(t));
  const list = Object.keys({ ...TRACKS, ...own }).filter(t => listedFor(t, type, side, own) && modesFor(t, own).includes(mode) && !isEndless(t) && cardFor(t) === t), at = list.indexOf(cardFor(track));
  return [...list.slice(at + 1), ...list.slice(0, Math.max(0, at))].find(allowed);
}

/** Up to 6.7 practice was a session without an end, or a time attack without laps. Now it is a game type, and both numbers are only used with a clock. Changes the save. */
export function newTypes(save) {
  const { gm, opts } = save || {};
  if (gm && gm.practice === undefined) gm.practice = (gm.mode === 'drift' && opts?.time === 0) || (gm.mode === 'ta' && gm.taLaps === 0);
  if (opts?.time === 0) opts.time = opts.timePrev > 0 ? opts.timePrev : 90;
  if (gm?.taLaps === 0) gm.taLaps = 3;
}
/** Whoever drifts finds the home track of Drift picked, once, also with a save from before there was one. Changes the save. */
export function newHome(save) {
  if (!save || save.home === HOME) return;
  save.home = HOME;
  const own = save.custom || {}, drifts = (track, mode, practice) => !!track && !own[track] && typeOf({ track, mode, practice }, own) === 'drift', on = save.sides?.on;
  if (drifts(save.track, save.gm?.mode, save.gm?.practice)) save.track = HOME;
  if (on && drifts(on.track, on.mode, on.practice)) save.sides = { ...save.sides, on: { ...on, track: HOME } };
}
/** Whoever was on a track that is a place of the off-road park now, or opens its old address, begins there. Changes the save. */
export function newPlaces(search, save) {
  if (!save) return;
  const off = save.sides?.off, asked = MOVED[new URLSearchParams(search).get('track')], start = asked || MOVED[save.track] || MOVED[off?.track];
  if (start) save.parkStart = start;
  if (MOVED[save.track]) save.track = 'park';
  if (MOVED[off?.track]) save.sides = { ...save.sides, off: { ...off, track: 'park' } };
}
/** What is picked when the page opens, see choose(). A page address decides everything; a save gets a car, a track and a game type of one side, also if it is from before there were sides. */
export function opening(search, save, saved) {
  const own = save?.custom && typeof save.custom === 'object' ? save.custom : {}, now = choose(search, save, saved);
  if (namesRun(search)) return { ...now, practice: false };
  return { ...tidy({ ...now, practice: !!save?.gm?.practice }, own), car: sideOf(now.track, own) === 'on' && Object.hasOwn(CRAWLERS, now.car) ? roadCar(save) : now.car };
}
