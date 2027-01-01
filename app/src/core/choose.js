// What to drive, from the page address: ?car=ford_gt_2017&track=haruna&mode=ta&sky=rain&tod=night. Without an address, the save says what was driven last.
import { v39Ok } from '../modes/tandem.js';
import { v48HasOffMode, v48NoKit } from '../physics/cars.js';
import { CRAWLERS } from '../physics/crawler.js';
import { ENDLESS, isEndless } from '../physics/endless-door.js';
import { genTrack } from '../physics/track-gen.js';
import { surfaceOf } from '../physics/own-tracks.js';
import { REGION } from '../world/region.js';
import { V26_SKY, V26_TOD } from '../physics/weather.js';
import { LAYOUTS, RACEWAYS, placeOf } from './layouts.js';

/** { [car id]: name } of the cars that come with the game. The ids are the live game's, so tunes and colours in the save fit. */
export const CARS = {
  mustang: 'Mustang Dark Horse SC', ford_mustang_dark_horse_2024: 'Mustang Dark Horse', ford_mustang_gtd_2025: 'Mustang GTD', ford_shelby_gt500_2020: 'Mustang Shelby GT500', ford_mustang_mach1_2021: 'Mustang Mach 1', ford_gt_2017: 'Ford GT', ford_gt40_1968: 'Ford GT40',
  f150_raptor_r: 'F-150 Raptor R', ford_bronco_4dr_2022: 'Bronco 4-Door', chevrolet_corvette_c8: 'Corvette C8 Stingray', porsche_911_gt3rs_992_2023: 'Porsche 911 GT3 RS', porsche_911_turbo_s_2021: 'Porsche 911 Turbo S',
  toyota_ae86_trueno: 'Toyota AE86 Trueno', toyota_ae86_trueno_coupe_beams: 'Toyota AE86 BEAMS Coupe', bmw_525i_e34_1990: 'BMW 525i (E34)', nissan_silvia_s13_1992: 'Nissan Silvia (S13)', redbull_rb22_2026: 'Red Bull RB22 (F1)',
};
/** Cars that left the game. v4.8's downloads of them are not cars of the player's own. */
export const GONE_CARS = ['cartoon_sports_car_orig'];
const BUILT_IN = {
  skid: 'Skid Pad Practice', depot: 'Dearborn Depot',
  ddc: 'DDC Handling Track', drag: 'Drag Strip', offroad: 'Badlands Off-Road Park', dirttest: 'Dirt Test Track',
  proving: 'Truck Proving Ground',
};
/** Trails, only for trucks with a low range. */
export const ONLY_LOW = ['park', ...Object.keys(ENDLESS)];
const DIRT = ['offroad', 'dirttest', 'proving', ...ONLY_LOW];
/** Dirt tracks are for trucks and SUVs only. own: { id: sketch } of the tracks the player drew. */
export const isDirt = (track, own = {}) => (Object.hasOwn(own, track) ? surfaceOf(own[track]) === 'dirt' : DIRT.includes(track));
const REAL = {
  suzuka: 'Suzuka', spa: 'Spa-Francorchamps', nurb: 'Nürburgring GP', brands: 'Brands Hatch GP', zandvoort: 'Zandvoort', rbring: 'Red Bull Ring',
  ebisukita: 'Ebisu Kita', ebisunishi: 'Ebisu Nishi', tsukuba: 'Tsukuba', laguna: 'Laguna Seca', roadatlanta: 'Road Atlanta', lydden: 'Lydden Hill',
  mcentral: 'Michigan Central', mctoday: 'Michigan Central Today', burnyard: 'Burn Yard', irwindale: 'Irwindale Speedway', m1concourse: 'M1 Concourse',
  ...LAYOUTS,
};
const SURVEYED = { motorland: 'MotorLand SP', ebisuminami: 'Ebisu Minami' }, PARK = { park: 'Red Fins Trail Park' }; // measured from the air: each has a file of its own, data/tracks/survey-<id>.json
/** A real street to drive along: no clock, no laps, no finish. */
export const CRUISES = { woodward: 'Woodward Avenue' };
const CIRCUITS = [...Object.keys(REAL), 'ddc', ...Object.keys(CRUISES)]; // built from map and height data by tools/circuits/, also in survey-<id>.json.
const TOUGE = { haruna: 'Mt. Haruna', irohadown: 'Irohazaka downhill', irohaup: 'Irohazaka uphill' };
const MOUNTAIN = { haruna: 'haruna', irohadown: 'iroha', irohaup: 'iroha' };
/** Racing circuits: Drift does not list them, only Practice lets a car slide there (Adam, Dec 31). */
const RACED = ['suzuka', 'spa', 'nurb', 'brands', 'zandvoort', 'rbring', 'tsukuba', 'laguna', 'roadatlanta'];
/** Drift courses too tight for a field of cars (Adam, Dec 31). */
const NO_RACE = ['mcentral', 'mctoday', 'burnyard'];
/** Two courses at one place share a card with a switch: { [the card's track]: { name, label of the switch, of: { [track id]: what the switch calls it } } }. Each keeps its own records and boards. Raceways have a second switch for the direction (core/layouts.js). */
export const PAIRS = {
  mcentral: { name: 'Michigan Central', label: 'Year', of: { mcentral: 'Drift events of 2013 to 2015', mctoday: 'Today' } },
  irohadown: { name: 'Irohazaka', label: 'Direction', of: { irohadown: 'Downhill, road 1', irohaup: 'Uphill, road 2' } },
  ...Object.fromEntries(Object.entries(RACEWAYS).map(([id, { name, of, back }]) => [id, { name, label: 'Layout', of: Object.fromEntries(Object.keys(of).flatMap(t => [[t, of[t]], [`${t}rev`, back[t] || of[t]]])), both: true, back }])) };
/** The track whose card this one is on. */
export const cardFor = track => Object.keys(PAIRS).find(id => track in PAIRS[id].of) || track;
/** These tracks with one card for each pair: the course that stands first in `last` (picked, or driven last), else the card's own. */
export const oneCard = (tracks, last = []) => [...new Set(tracks.map(id => { const card = cardFor(id); return card in PAIRS ? [...last, card, id].find(t => cardFor(t) === card && tracks.includes(t)) : id; }))];
/** { [track id]: short name } */
export const TRACKS = { ...BUILT_IN, ...PARK, ...ENDLESS, ...REAL, ...SURVEYED, ...TOUGE, ...CRUISES };

/** Tracks that are places of the off-road park now: { [old track]: where a run begins there, see PLACES in physics/park-door.js }. */
export const MOVED = { __proto__: null, river: 'river', rocktrail: 'sandstone' };

/** The track Drift is at home on: where a new player starts, and where one lands when a track is gone. */
export const HOME = 'motorland';

const TREELESS = ['skid', 'depot'];
/** Which files a track needs: { scenery: set of core/venue-files.js, touge: mountain or undefined, survey: bool, surveyed: bool, what draws measured ground, growth: set of core/growth.js, also: more of them }. */
export const filesFor = track => ({ ...(track === 'endlessrockies' && { scenery: 'rockies' }), also: track in PARK ? ['cascades', 'rockies'] : track === 'endlesstrail' ? ['cascades'] : [], touge: MOUNTAIN[track], survey: track in SURVEYED || track in PARK || CIRCUITS.includes(track), surveyed: track in SURVEYED || track === 'proving' || ONLY_LOW.includes(track), growth: track === 'endlessrockies' ? 'rockies' : TREELESS.includes(track) ? undefined : REGION[placeOf(track)] || (MOUNTAIN[track] || track in SURVEYED ? 'woods' : DIRT.includes(track) ? 'trees' : 'michigan') });

/** Does the Drift game type have this track? A circuit may only be drifted in Practice. */
export const judged = track => !RACED.includes(track);

/** The race types of the physics: tandem is Drift behind a lead car, ta drives against the clock. What the player picks from is in sides.js. */
/** Which of them a track has. The first one is what it starts with. own: { id: sketch } of the tracks the player drew. */
export function modesFor(track, own = {}) {
  if (!(track in TRACKS)) return !Object.hasOwn(own, track) ? [] : surfaceOf(own[track]) === 'dirt' ? ['ta', 'drift', 'race'] : ['drift', 'ta', 'race'];
  if (track === 'drag') return ['drag'];
  if (['dirttest', 'proving'].includes(track)) return ['ta', 'drift'];
  if (ONLY_LOW.includes(track) || track in CRUISES) return ['ta'];
  if (track === 'offroad') return ['ta', 'drift', 'race'];
  if (RACED.includes(track)) return ['ta', 'race', 'drift'];
  return ['drift', 'ta', ...(['skid', 'usairpad', 'usairpadrev', 'grangepad', 'grangepadrev'].includes(track) || NO_RACE.includes(track) ? [] : ['race']), ...(v39Ok(track) ? ['tandem'] : [])];
}

const LIT = ['mctoday', 'irwindale']; // tracks whose lights are what one comes for
/** Low sun suits a race best. In the other race types the day begins at noon. */
export const usualTime = (mode, track) => (LIT.includes(track) ? 'night' : mode === 'race' ? 'golden' : 'day');
/** The weather for another race type or track. A time of day that the player chose stays. */
export const weatherFor = ({ mode, track, weather }, next, there = track) => { const tod = usualTime(next, there); return weather.tod === usualTime(mode, track) && tod !== weather.tod ? { ...weather, tod } : weather; };

/** Does the page address name a run? Then it starts without the menu. */
export const namesRun = search => { const q = new URLSearchParams(search); return ['car', 'track', 'mode'].some(k => q.has(k)); };
/** The address without the run, with everything else that was in it. */
export function withoutRun(search) { const q = new URLSearchParams(search); for (const k of ['car', 'track', 'mode', 'sky', 'tod']) q.delete(k); return q.size ? `?${q}` : ''; }

const drivable = spec => { try { return genTrack(spec.raw, spec.opts).ok; } catch { return false; } };

/** search: location.search, save: the player's save (what was driven last is the default), saved: the player's own cars, { id: ... }. */
export function choose(search, save, saved = {}) {
  const q = new URLSearchParams(search), pick = (name, list, or) => (list.includes(q.get(name)) ? q.get(name) : or);
  const own = save?.custom && typeof save.custom === 'object' ? save.custom : {}, there = t => Object.hasOwn(TRACKS, t) || (Object.hasOwn(own, t) && drivable(own[t]));
  const last = there(save?.track) ? save.track : HOME, old = save?.wx || {};
  let track = MOVED[q.get('track')] ? 'park' : pick('track', there(q.get('track')) ? [q.get('track')] : [], namesRun(search) ? 'skid' : last);
  const cars = [...Object.keys(CARS), ...Object.keys(saved)], before = save?.gm?.mode === 'drift' && save.gm.tandem ? 'tandem' : save?.gm?.mode;
  let car = pick('car', cars, cars.includes(save?.car) ? save.car : 'mustang');
  if (isDirt(track, own) && !Object.hasOwn(CRAWLERS, car) && (ONLY_LOW.includes(track) || !Object.hasOwn(saved, car) || !v48HasOffMode(saved[car]))) {
    if (namesRun(search)) car = Object.keys(CRAWLERS)[0]; else track = HOME; // no other car can go there. A save from before 6.0 may have a road car on dirt: the car stays
  }
  const modes = modesFor(track, own).filter(m => !['drift', 'tandem'].includes(m) || !v48NoKit(saved[car] || { name: CARS[car] })), usual = [before, before === 'tandem' && 'drift'].find(m => modes.includes(m)), mode = pick('mode', modes, (!namesRun(search) && usual) || modes[0]);
  return {
    car,
    track,
    mode,
    weather: { sky: pick('sky', Object.keys(V26_SKY), Object.hasOwn(V26_SKY, old.sky) ? old.sky : 'clear'), tod: pick('tod', Object.keys(V26_TOD), Object.hasOwn(V26_TOD, old.tod) && !(namesRun(search) && LIT.includes(track)) ? old.tod : usualTime(mode, track)) },
  };
}
