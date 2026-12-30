// The ten best times per track on this device, whoever drove and in whichever car: v4.8's LEADERBOARD, in the same place in the save (`lb`). No screen here.
import { DIFFS } from '../modes/race.js';

const MOST = 10, LAPS = { ta: [1, 3, 5, 10], race: [1, 2, 3, 5, 8, 10] };
const laps = n => `${n} ${n === 1 ? 'lap' : 'laps'}`;

/** The boards of a track, in v4.8's order: { key: name }. */
export function deviceBoards(track, open) {
  if (open) return { [`ta|${track}|stage`]: 'Time trial (stage)', [`race|${track}|stage`]: 'Race (stage)' };
  return Object.fromEntries([[`lap|${track}|`, 'Best single laps'], ...LAPS.ta.map(n => [`ta|${track}|${n}`, `Time trial: ${laps(n)}`]), ...LAPS.race.map(n => [`race|${track}|${n}`, `Race: ${laps(n)}`])]);
}

/** The board that fits the race options in the save (gm: from v27GM). */
export function usualBoard(track, open, gm) {
  if (gm.mode === 'race') return `race|${track}|${open ? 'stage' : gm.rLaps}`;
  return open ? `ta|${track}|stage` : gm.mode === 'ta' && gm.taLaps ? `ta|${track}|${gm.taLaps}` : `lap|${track}|`;
}

const listOf = (save, key) => (save.lb && Object.hasOwn(save.lb, key) && Array.isArray(save.lb[key]) ? save.lb[key].filter(e => e && Number.isFinite(e.t)) : []);
export const deviceBoard = listOf;

export function clearBoard(save, key) { if (save.lb) delete save.lb[key]; }

function keep(save, key, entry) {
  if (!save.lb || typeof save.lb !== 'object') save.lb = {};
  const list = [...listOf(save, key), entry].sort((a, b) => a.t - b.t);
  save.lb[key] = list.slice(0, MOST);
  return list.indexOf(entry) < MOST;
}

/**
 * Puts a finished time trial or race on its boards. state: sim.state, done: from the "finish" event, driver: a name, drive: 'rwd', 'fwd' or 'awd', order: v27Order in a race.
 * Returns { key, title, entry (undefined without a time), kept }, or undefined for other kinds of run.
 */
export function keepResult({ state: c, track, save, done, driver, drive, order, now = Date.now() }) {
  const open = !!track.open, race = c.gm === 'race';
  if (c.test || track.endless || track.cruise || (!race && (c.gm !== 'ta' || (open && !done)))) return undefined;
  const base = { car: c.car.name, cid: c.car.id, dr: drive }, late = { d: now, n: driver || 'Driver' };
  let key = `${race ? 'race' : 'ta'}|${c.track}|${open ? 'stage' : c.laps || 'free'}`, entry;
  if (race) { if (done && c.fin != null) entry = { ...base, t: c.fin, pos: order.findIndex(e => e.me) + 1, of: order.length, diff: save.gm?.diff || 'med', ...late }; }
  else if (open) entry = { ...base, t: c.t, ...late };
  else {
    const L = c.lap || { laps: [], n: 0 };
    if (L.sbest) {
      const lap = { ...base, t: L.sbest, ...late }, kept = keep(save, `lap|${c.track}|`, lap);
      if (!c.laps) return { key: `lap|${c.track}|`, title: 'Best single laps', entry: lap, kept };
    }
    if (!c.laps) key = `lap|${c.track}|`;
    else if (done && L.n >= c.laps) entry = { ...base, t: L.laps.reduce((a, b) => a + b, 0), best: L.sbest, ...late };
  }
  const kept = !!entry && keep(save, key, entry), kind = race ? 'Race' : 'Time trial';
  return { key, title: key.startsWith('lap') ? 'Best single laps' : `${kind} · ${open ? 'stage' : laps(c.laps)}`, entry, kept };
}

/** The small print beside a time: where it finished and against whom. */
export const placeOf = e => (e.pos ? `P${e.pos}/${e.of} ${DIFFS[e.diff]?.[0] || ''}`.trim() : '');
