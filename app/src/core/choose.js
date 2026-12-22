// What to drive, from the page address: ?track=haruna&mode=ta&sky=rain&tod=night. The menu replaces this in slice 7.
import { V26_SKY, V26_TOD } from '../physics/weather.js';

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

/** search: location.search, save: the player's save (its weather is the default). */
export function choose(search, save) {
  const q = new URLSearchParams(search), pick = (name, list, or) => (list.includes(q.get(name)) ? q.get(name) : or);
  const track = pick('track', Object.keys(TRACKS), 'skid'), old = save?.wx || {};
  return {
    track,
    mode: track === 'drag' ? 'drag' : pick('mode', ['drift', 'ta'], track === 'offroad' ? 'ta' : 'drift'),
    weather: { sky: pick('sky', Object.keys(V26_SKY), Object.hasOwn(V26_SKY, old.sky) ? old.sky : 'clear'), tod: pick('tod', Object.keys(V26_TOD), Object.hasOwn(V26_TOD, old.tod) ? old.tod : 'day') },
  };
}
