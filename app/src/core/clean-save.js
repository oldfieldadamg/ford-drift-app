// Takes damaged values out of a save before the game uses it, so that one bad number never stops the game or spoils a whole page. What is missing gets its usual value later.
import { outfit } from '../driver/look.js';
import { DIFFS } from '../modes/race.js';
import { UP, ZOOM } from '../render/driver-view.js';
import { SETTINGS } from '../ui/settings-list.js';
import { clamp } from '../physics/util.js';

const isObject = v => !!v && typeof v === 'object' && !Array.isArray(v), isNumber = v => typeof v === 'number' && Number.isFinite(v);
const yes = v => (typeof v === 'boolean' ? v : undefined), word = v => (typeof v === 'string' ? v : undefined), hex = v => (/^#[0-9a-f]{6}$/i.test(v) ? v : undefined);
const count = v => (isNumber(v) && v >= 0 ? v : undefined), time = v => (isNumber(v) && v > 0 ? v : undefined), whole = most => v => (Number.isInteger(v) && v >= 0 && v <= most ? v : undefined);
/** Each of these takes a value and returns it repaired, or undefined when there is nothing to save. */
const listOf = f => v => (Array.isArray(v) ? v.map(f).filter(x => x !== undefined) : undefined);
const tableOf = f => v => (isObject(v) ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, f(x)]).filter(([, x]) => x !== undefined)) : undefined);
const fields = how => v => {
  if (!isObject(v)) return undefined;
  const out = { ...v };
  for (const k of Object.keys(how)) if (Object.hasOwn(v, k)) { const x = how[k](v[k]); if (x === undefined) delete out[k]; else out[k] = x; }
  return out;
};
const needs = (names, f) => v => { const x = f(v); return x && names.every(k => x[k] !== undefined) ? x : undefined; };

const tune = tableOf(v => (isNumber(v) ? v : undefined)), any = v => v;
const settings = Object.fromEntries(SETTINGS.map(({ key, or, show, min, max }) => [key, show ? v => (isNumber(v) ? clamp(v, min, max) : undefined) : v => (typeof v === typeof or || typeof or === 'boolean' && typeof v !== 'object' ? v : undefined)]));
const KEYS = {
  credits: v => count(typeof v === 'string' ? parseFloat(v) : v), raceWins: count, color: hex, car: word, track: word, driver: word, nameOk: word, home: word, seenVer: word, padLayout: word, mlLayout: word, parkStart: word,
  outfit: v => (isObject(v) ? outfit(v) : undefined),
  tune, tuneBy: tableOf(tune), up: tableOf(count), upOff: tableOf(any), parts: tableOf(tableOf(v => (v === 0 || v === 1 ? v : undefined))), free: tableOf(v => (v ? 1 : undefined)), shop: count, edits: tableOf(tableOf(fields({ t: v => tune(v) || {}, ty: word }))), stats: tableOf(count), fav: tableOf(any), v40d: tableOf(any), custom: tableOf(any), rally: tableOf(any),
  best: tableOf(count), bestT: tableOf(time), ta: tableOf(time), trips: tableOf(tableOf(count)), drag: tableOf(time), laps: tableOf(needs(['t'], fields({ t: time, sp: v => listOf(time)(v) || [] }))), lb: tableOf(listOf(needs(['t'], fields({ t: time })))),
  roam: needs(['seed'], fields({ seed: whole(1e6 + 1), at: v => (Array.isArray(v) && v.length === 2 && v.every(n => whole(99)(n) !== undefined) ? v : undefined), found: v => tableOf(whole(65535))(v) || {} })),
  colorBy: tableOf(hex), lookBy: tableOf(v => (isObject(v) ? v : undefined)), driveBy: tableOf(word), perfCls: tableOf(word), aidBy: tableOf(tune), tuneTag: tableOf(word), gmTune: tableOf(word),
  myTune: tableOf(fields({ t: v => tune(v) || {}, ty: word })), presets: tableOf(listOf(needs(['n'], v => isObject(v) && { ...v, n: word(v.n) || undefined, t: tune(v.t) || {} }))), gmPick: needs(['key', 'for'], fields({ key: word, for: word })),
  recentT: listOf(word), recentC: listOf(word), wx: fields({ sky: word, tod: word }),
  gm: fields({ mode: word, practice: yes, chased: yes, taped: yes, plain: yes, diff: v => (Object.hasOwn(DIFFS, v) ? v : undefined), taLaps: whole(100), rLaps: whole(100), bots: whole(20), grid: word, botCars: word, dDist: word, dGear: word, dTree: word, dOpp: word }),
  seatBy: tableOf(fields({ zoom: v => (isNumber(v) ? clamp(v, ...ZOOM) : undefined), up: v => (isNumber(v) ? clamp(v, ...UP) : undefined) })),
  sides: fields({ on: fields({ car: word, track: word, mode: word, practice: yes }), off: fields({ car: word, track: word, mode: word, practice: yes }) }),
  opts: fields({ ...settings, friendsMusic: yes, easyTune: yes, time: whole(36000), timePrev: whole(36000), setTab: word }),
};

/** save: what was stored, any object. Returns a new one. Whatever this game does not know stays as it is. */
export const cleanSave = fields(KEYS);
