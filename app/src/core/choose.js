// What to drive, from the page address: ?car=ford_gt_2017&track=haruna&mode=ta&sky=rain&tod=night. Without an address, the save says what was driven last.
import { v39Ok } from '../modes/tandem.js';
import { V26_SKY, V26_TOD } from '../physics/weather.js';

/** { [car id]: name } of the cars that come with the game. The ids are the live game's, so tunes and colours in the save fit. */
export const CARS = {
  mustang: 'Mustang Dark Horse SC', ford_mustang_gtd_2025: 'Mustang GTD', ford_mustang_mach1_2021: 'Mustang Mach 1', ford_gt_2017: 'Ford GT',
  f150_raptor_r: 'F-150 Raptor R', ford_bronco_4dr_2022: 'Bronco 4-Door', chevrolet_corvette_c8: 'Corvette C8 Stingray', porsche_911_gt3rs_992_2023: 'Porsche 911 GT3 RS',
  toyota_ae86_trueno: 'Toyota AE86 Trueno', redbull_rb22_2026: 'Red Bull RB22 (F1)', cartoon_sports_car_orig: 'Cartoon Sports Car',
};
const BUILT_IN = {
  skid: 'Skid Pad Practice', motorlandsp: 'MotorLand SP', fair: 'Fairlane Sweepers', depot: 'Dearborn Depot', ridge: 'Ridge Run',
  ddc: 'DDC Handling Track', drag: 'Drag Strip', offroad: 'Badlands Off-Road Park',
};
const REAL = {
  suzuka: 'Suzuka', spa: 'Spa-Francorchamps', nurb: 'Nürburgring GP', brands: 'Brands Hatch GP', zandvoort: 'Zandvoort', rbring: 'Red Bull Ring',
  ebisukita: 'Ebisu Kita', ebisunishi: 'Ebisu Nishi', tsukuba: 'Tsukuba', laguna: 'Laguna Seca', roadatlanta: 'Road Atlanta', lydden: 'Lydden Hill',
};
const TOUGE = { haruna: 'Mt. Haruna', irohadown: 'Irohazaka downhill', irohaup: 'Irohazaka uphill' };
const MOUNTAIN = { haruna: 'haruna', irohadown: 'iroha', irohaup: 'iroha' };
/** { [track id]: short name } */
export const TRACKS = { ...BUILT_IN, ...REAL, ...TOUGE };

/** Which data files a track needs: { real: bool, touge: mountain or undefined }. */
export const filesFor = track => ({ real: track in REAL, touge: MOUNTAIN[track] });

/** Race types: tandem is Drift behind a lead car. */
export const MODES = { drift: 'Drift', tandem: 'Tandem drift', ta: 'Time attack', race: 'Race', drag: 'Drag run' };
/** Which of them a track has. The first one is what it starts with. */
export function modesFor(track) {
  if (track === 'drag') return ['drag'];
  if (track === 'offroad') return ['ta', 'drift', 'race'];
  return ['drift', 'ta', ...(['skid', 'motorlandsp'].includes(track) ? [] : ['race']), ...(v39Ok(track) ? ['tandem'] : [])];
}

/** The track after this one that has the same race type, or undefined: there is one Drag Strip. */
export function trackAfter(track, mode) {
  const list = Object.keys(TRACKS).filter(t => modesFor(t).includes(mode));
  return list.length > 1 ? list[(list.indexOf(track) + 1) % list.length] : undefined;
}

/** The same choice with another race type. If its track does not have that type: the last one driven that does, or the first. recent: track ids, newest first. */
export function withMode(choice, mode, recent = []) {
  const fits = t => modesFor(t).includes(mode);
  return { ...choice, mode, track: [choice.track, ...recent.filter(t => t in TRACKS)].find(fits) || Object.keys(TRACKS).find(fits) };
}

/** Does the page address name a run? Then it starts without the menu. */
export const namesRun = search => { const q = new URLSearchParams(search); return ['car', 'track', 'mode'].some(k => q.has(k)); };

/** search: location.search, save: the player's save (what was driven last is the default), saved: the player's own cars, { id: ... }. */
export function choose(search, save, saved = {}) {
  const q = new URLSearchParams(search), pick = (name, list, or) => (list.includes(q.get(name)) ? q.get(name) : or);
  const last = Object.hasOwn(TRACKS, save?.track) ? save.track : 'fair', track = pick('track', Object.keys(TRACKS), namesRun(search) ? 'skid' : last), old = save?.wx || {};
  const cars = [...Object.keys(CARS), ...Object.keys(saved)], modes = modesFor(track), before = save?.gm?.mode === 'drift' && save.gm.tandem ? 'tandem' : save?.gm?.mode;
  return {
    car: pick('car', cars, cars.includes(save?.car) ? save.car : 'mustang'),
    track,
    mode: pick('mode', modes, !namesRun(search) && modes.includes(before) ? before : modes[0]),
    weather: { sky: pick('sky', Object.keys(V26_SKY), Object.hasOwn(V26_SKY, old.sky) ? old.sky : 'clear'), tod: pick('tod', Object.keys(V26_TOD), Object.hasOwn(V26_TOD, old.tod) ? old.tod : 'day') },
  };
}
