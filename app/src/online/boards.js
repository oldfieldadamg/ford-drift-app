// Which online board a finished run belongs on, and what the boards are called. No network here. The names of the boards are v4.8's.
import { TRACKS, judged, modesFor } from '../core/choose.js';
import { lapTime, stageTime } from '../core/format.js';
import { DIFFS, v27Order } from '../modes/race.js';
import { clamp } from '../physics/util.js';

const PADS = ['skid', 'dirttest', 'proving', 'park', 'endlessdunes', 'endlesstrail', 'endlessrockies', 'woodward', 'usairpad', 'usairpadrev', 'grangepad', 'grangepadrev'], TIMES = [60, 90, 180], LAPS = { ta: [1, 3, 5, 10], race: [1, 2, 3, 5, 8, 10] };
export const safe = id => String(id).replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 40);
const ms = t => Math.round(t * 1000) / 1000, laps = n => `${n} ${n === 1 ? 'lap' : 'laps'}`;
const span = s => (s % 60 ? `${s} s` : `${s / 60} min`);
/** The best time wins, not the most points. */
export const quickest = board => !board.startsWith('drift~');
export const result = (board, v) => (!quickest(board) ? Math.floor(v).toLocaleString('en-US') : board.startsWith('drag~') ? `${v.toFixed(3)} s` : lapTime(v));

/** The tracks that have boards: { id: name }. */
export const boardTracks = Object.fromEntries(Object.entries(TRACKS).filter(([id]) => !PADS.includes(id)));

/**
 * state: sim.state after a "finish" event, track: sim.track, done: from that event, diff: the difficulty in the save.
 * Returns [{ board, v, car, x: a few words more, title }], often one, or none when the run does not count.
 */
export function boardsOf({ state: c, track: T, done, diff }) {
  if (c.test || c.free || T.custom || T.practice || !Object.hasOwn(TRACKS, c.track)) return [];
  const id = safe(c.track), car = c.car.name, one = (board, v, title, x) => [{ board, v, car, title, ...(x && { x }) }];
  if (c.gm === 'drag') {
    const d = c.dg, far = d?.ft >= 1320;
    if (!d || d.red || d.fin == null || !(d.et > 0)) return [];
    return one(`drag~${far ? 1320 : 660}`, ms(d.et), `Drag strip · ${far ? '1/4 mile' : '1/8 mile'}`, `RT ${d.rt != null ? d.rt.toFixed(3) : '-'} · ${d.trap ? `${d.trap.toFixed(1)} mph` : ''}`);
  }
  if (c.gm === 'race') {
    if (!done || c.fin == null) return [];
    const order = v27Order({ G: c }, c), how = T.open ? 'stage' : c.laps;
    return one(`race~${id}~${how}`, ms(c.fin), `Race · ${T.name} · ${T.open ? 'stage' : laps(how)}`, `P${order.findIndex(e => e.me) + 1}/${order.length} ${DIFFS[diff]?.[0] || diff}`);
  }
  if (c.gm === 'ta') {
    if (T.open) return done ? one(`ta~${id}~stage`, ms(c.t), `Time trial · ${T.name} · stage`) : [];
    const L = c.lap || { laps: [] }, best = L.sbest;
    return [
      ...(c.laps && done && L.n >= c.laps ? one(`ta~${id}~${c.laps}`, ms(L.laps.reduce((a, b) => a + b, 0)), `Time trial · ${T.name} · ${laps(c.laps)}`, best && `best lap ${lapTime(best)}`) : []),
      ...(best ? one(`lap~${id}`, ms(best), `Best lap · ${T.name}`) : []),
    ];
  }
  if (c.noScore || T.pad) return [];
  if (c.stage) {
    const total = done ? Math.floor(c.score + Math.round(T.len * 0.5 * clamp(T.len / 330 / Math.max(c.t, 1), 0.3, 1.6))) : 0;
    return total < 1 ? [] : one(`drift~${id}~stage`, total, `Drift score · ${T.name} · stage`, stageTime(c.t));
  }
  const score = Math.floor(c.score);
  if (c.unl || !c.secs || c.t > 0.01 || score < 1) return []; // only a run to the end of its clock
  return one(`drift~${id}~${c.secs}`, score, `Drift score · ${T.name} · ${span(c.secs)}`, `best chain ${Math.floor(c.bestChain).toLocaleString('en-US')}`);
}

/** All boards of a track for the game types that it has: { board: name }. open: it is a stage. secs: the length of a drift run in the settings. */
export function boardsFor(track, open, secs) {
  if (track === 'drag') return { 'drag~1320': '1/4 mile', 'drag~660': '1/8 mile' };
  const id = safe(track);
  if (open) return { [`drift~${id}~stage`]: 'Drift score', [`ta~${id}~stage`]: 'Time trial', [`race~${id}~stage`]: 'Race' };
  const times = !judged(track) ? [] : [...new Set([...TIMES, secs].filter(Boolean))].sort((a, b) => a - b), races = modesFor(track).includes('race') ? LAPS.race : [];
  return Object.fromEntries([
    ...times.map(t => [`drift~${id}~${t}`, `Drift score: ${span(t)}`]), [`lap~${id}`, 'Best single lap'],
    ...LAPS.ta.map(n => [`ta~${id}~${n}`, `Time trial: ${laps(n)}`]), ...races.map(n => [`race~${id}~${n}`, `Race: ${laps(n)}`]),
  ]);
}
/** The board that the player's next run would go on. gm: save.gm. */
export function boardFor(track, open, secs, gm) {
  const id = safe(track);
  if (track === 'drag') return `drag~${gm.dDist === 'eighth' ? 660 : 1320}`;
  if (gm.mode === 'race') return `race~${id}~${open ? 'stage' : gm.rLaps}`;
  if (gm.mode === 'ta') return open ? `ta~${id}~stage` : gm.taLaps ? `ta~${id}~${gm.taLaps}` : `lap~${id}`;
  return `drift~${id}~${open ? 'stage' : secs || 90}`;
}
