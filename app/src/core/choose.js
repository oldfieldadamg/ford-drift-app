// What to drive, from the page address: ?car=ford_gt_2017&track=haruna&mode=ta&sky=rain&tod=night. Without an address, the save says what was driven last.
import { v39Ok } from '../modes/tandem.js';
import { v48HasOffMode } from '../physics/cars.js';
import { CRAWLERS } from '../physics/crawler.js';
import { ENDLESS, isEndless } from '../physics/endless-door.js';
import { genTrack } from '../physics/track-gen.js';
import { surfaceOf } from '../physics/own-tracks.js';
import { REGION } from '../world/region.js';
import { V26_SKY, V26_TOD } from '../physics/weather.js';

/** { [car id]: name } of the cars that come with the game. The ids are the live game's, so tunes and colours in the save fit. */
export const CARS = {
  mustang: 'Mustang Dark Horse SC', ford_mustang_gtd_2025: 'Mustang GTD', ford_shelby_gt500_2020: 'Mustang Shelby GT500', ford_mustang_mach1_2021: 'Mustang Mach 1', ford_gt_2017: 'Ford GT', ford_gt40_1968: 'Ford GT40',
  f150_raptor_r: 'F-150 Raptor R', ford_bronco_4dr_2022: 'Bronco 4-Door', chevrolet_corvette_c8: 'Corvette C8 Stingray', porsche_911_gt3rs_992_2023: 'Porsche 911 GT3 RS', porsche_911_turbo_s_2021: 'Porsche 911 Turbo S',
  toyota_ae86_trueno: 'Toyota AE86 Trueno', bmw_525i_e34_1990: 'BMW 525i (E34)', nissan_silvia_s13_1992: 'Nissan Silvia (S13)', redbull_rb22_2026: 'Red Bull RB22 (F1)', cartoon_sports_car_orig: 'Cartoon Sports Car',
};
const BUILT_IN = {
  skid: 'Skid Pad Practice', motorlandsp: 'MotorLand SP', fair: 'Fairlane Sweepers', depot: 'Dearborn Depot', ridge: 'Ridge Run',
  ddc: 'DDC Handling Track', drag: 'Drag Strip', offroad: 'Badlands Off-Road Park', dirttest: 'Dirt Test Track',
  proving: 'Truck Proving Ground', rocktrail: 'Sandstone Trail', river: 'River Crossing',
};
/** Trails, only for trucks with a low range. */
export const ONLY_LOW = ['rocktrail', 'river', 'park', ...Object.keys(ENDLESS)];
const DIRT = ['offroad', 'dirttest', 'proving', ...ONLY_LOW];
/** Dirt tracks are for trucks and SUVs only. own: { id: sketch } of the tracks the player drew. */
export const isDirt = (track, own = {}) => (Object.hasOwn(own, track) ? surfaceOf(own[track]) === 'dirt' : DIRT.includes(track));
const REAL = {
  suzuka: 'Suzuka', spa: 'Spa-Francorchamps', nurb: 'Nürburgring GP', brands: 'Brands Hatch GP', zandvoort: 'Zandvoort', rbring: 'Red Bull Ring',
  ebisukita: 'Ebisu Kita', ebisunishi: 'Ebisu Nishi', tsukuba: 'Tsukuba', laguna: 'Laguna Seca', roadatlanta: 'Road Atlanta', lydden: 'Lydden Hill',
};
const SURVEYED = { ebisuminami: 'Ebisu Minami' }, PARK = { park: 'Red Fins Trail Park' }; // measured from the air: each has a file of its own, data/tracks/survey-<id>.json
const CIRCUITS = [...Object.keys(REAL), 'ddc']; // built from map and height data by tools/circuits/, also in survey-<id>.json. v4.8's flat ones are in test/live/circuits.json, for its recordings
const TOUGE = { haruna: 'Mt. Haruna', irohadown: 'Irohazaka downhill', irohaup: 'Irohazaka uphill' };
const MOUNTAIN = { haruna: 'haruna', irohadown: 'iroha', irohaup: 'iroha' };
/** { [track id]: short name } */
export const TRACKS = { ...BUILT_IN, ...PARK, ...ENDLESS, ...REAL, ...SURVEYED, ...TOUGE };

const TREELESS = ['skid', 'depot', 'rocktrail'];
/** Which files a track needs: { scenery: set of core/venue-files.js, touge: mountain or undefined, survey: bool, surveyed: bool, what draws measured ground, growth: set of core/growth.js, also: a second one }. */
export const filesFor = track => ({ ...(track === 'endlessrockies' && { scenery: 'rockies' }), also: (track in PARK || track === 'endlesstrail') && 'cascades', touge: MOUNTAIN[track], survey: track in SURVEYED || track in PARK || CIRCUITS.includes(track), surveyed: track in SURVEYED || track === 'proving' || ONLY_LOW.includes(track), growth: track === 'endlessrockies' ? 'rockies' : MOUNTAIN[track] || track in SURVEYED ? 'woods' : TREELESS.includes(track) ? undefined : REGION[track] || (DIRT.includes(track) ? 'trees' : 'michigan') });

/** Race types: tandem is Drift behind a lead car. */
export const MODES = { drift: 'Drift', tandem: 'Tandem drift', ta: 'Time attack', race: 'Race', drag: 'Drag run' };
/** Which of them a track has. The first one is what it starts with. own: { id: sketch } of the tracks the player drew. */
export function modesFor(track, own = {}) {
  if (!(track in TRACKS)) return !Object.hasOwn(own, track) ? [] : surfaceOf(own[track]) === 'dirt' ? ['ta', 'drift', 'race'] : ['drift', 'ta', 'race'];
  if (track === 'drag') return ['drag'];
  if (['dirttest', 'proving'].includes(track)) return ['ta', 'drift'];
  if (ONLY_LOW.includes(track)) return ['ta'];
  if (track === 'offroad') return ['ta', 'drift', 'race'];
  return ['drift', 'ta', ...(['skid', 'motorlandsp'].includes(track) ? [] : ['race']), ...(v39Ok(track) ? ['tandem'] : [])];
}

/** The track after this one that has the same race type, on the same side (road, dirt or trail), or undefined: there is one Drag Strip. allowed(track): may the car go there? */
export function trackAfter(track, mode, own = {}, allowed = () => true) {
  if (isEndless(track)) return Object.keys(ENDLESS).find(t => t !== track && allowed(t));
  const trail = ONLY_LOW.includes(track), dirt = isDirt(track, own), list = Object.keys({ ...TRACKS, ...own }).filter(t => modesFor(t, own).includes(mode) && isDirt(t, own) === dirt && ONLY_LOW.includes(t) === trail && !isEndless(t)), at = list.indexOf(track);
  return [...list.slice(at + 1), ...list.slice(0, Math.max(0, at))].find(allowed);
}

/** Low sun suits a race best. In the other race types the day begins at noon. */
export const usualTime = mode => (mode === 'race' ? 'golden' : 'day');
/** The weather for another race type. A time of day that the player chose stays. */
export const weatherFor = ({ mode, weather }, next) => (weather.tod === usualTime(mode) && usualTime(next) !== weather.tod ? { ...weather, tod: usualTime(next) } : weather);

/** The same choice with another race type. If its track does not have that type: the last one driven that does, or the first; a dirt track stays a dirt track. recent: track ids, newest first. */
export function withMode(choice, mode, recent = [], own = {}) {
  const dirt = isDirt(choice.track, own), fits = t => modesFor(t, own).includes(mode) && isDirt(t, own) === dirt && !ONLY_LOW.includes(t);
  return { ...choice, mode, track: [choice.track, ...recent].find(fits) || Object.keys(TRACKS).find(fits) };
}

/** Does the page address name a run? Then it starts without the menu. */
export const namesRun = search => { const q = new URLSearchParams(search); return ['car', 'track', 'mode'].some(k => q.has(k)); };
/** The address without the run, with everything else that was in it. */
export function withoutRun(search) { const q = new URLSearchParams(search); for (const k of ['car', 'track', 'mode', 'sky', 'tod']) q.delete(k); return q.size ? `?${q}` : ''; }

const drivable = spec => { try { return genTrack(spec.raw, spec.opts).ok; } catch { return false; } };

/** search: location.search, save: the player's save (what was driven last is the default), saved: the player's own cars, { id: ... }. */
export function choose(search, save, saved = {}) {
  const q = new URLSearchParams(search), pick = (name, list, or) => (list.includes(q.get(name)) ? q.get(name) : or);
  const own = save?.custom && typeof save.custom === 'object' ? save.custom : {}, there = t => Object.hasOwn(TRACKS, t) || (Object.hasOwn(own, t) && drivable(own[t]));
  const last = there(save?.track) ? save.track : 'fair', old = save?.wx || {};
  let track = pick('track', there(q.get('track')) ? [q.get('track')] : [], namesRun(search) ? 'skid' : last);
  const cars = [...Object.keys(CARS), ...Object.keys(saved)], before = save?.gm?.mode === 'drift' && save.gm.tandem ? 'tandem' : save?.gm?.mode;
  let car = pick('car', cars, cars.includes(save?.car) ? save.car : 'mustang');
  if (isDirt(track, own) && !Object.hasOwn(CRAWLERS, car) && (ONLY_LOW.includes(track) || !Object.hasOwn(saved, car) || !v48HasOffMode(saved[car]))) {
    if (namesRun(search)) car = Object.keys(CRAWLERS)[0]; else track = 'fair'; // no other car can go there. A save from before 6.0 may have a road car on dirt: the car stays
  }
  const modes = modesFor(track, own), mode = pick('mode', modes, !namesRun(search) && modes.includes(before) ? before : modes[0]);
  return {
    car,
    track,
    mode,
    weather: { sky: pick('sky', Object.keys(V26_SKY), Object.hasOwn(V26_SKY, old.sky) ? old.sky : 'clear'), tod: pick('tod', Object.keys(V26_TOD), Object.hasOwn(V26_TOD, old.tod) ? old.tod : usualTime(mode)) },
  };
}
