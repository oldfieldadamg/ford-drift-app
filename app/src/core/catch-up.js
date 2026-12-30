// Version 5.0 took over from v4.8. Whoever had already tried its preview has two saves, and both can be ahead of the other.
// This brings what was won in v4.8 since then into this game's save, once. v4.8's save is only read.
const table = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const number = v => typeof v === 'number' && Number.isFinite(v);
const higher = (a, b) => (!number(b) ? a : !number(a) ? b : Math.max(a, b));
const lower = (a, b) => (!number(b) || b <= 0 ? a : !number(a) || a <= 0 ? b : Math.min(a, b));

/** Every entry of both tables; pick chooses where both have one. */
function join(a, b, pick = own => own) {
  const out = { ...table(a) };
  for (const [k, v] of Object.entries(table(b))) out[k] = Object.hasOwn(out, k) ? pick(out[k], v) : v;
  return out;
}
const quicker = (a, b) => (b?.t > 0 && !(a?.t <= b.t) ? b : a);
const same = (a, b) => ['t', 'd', 'cid'].every(k => a?.[k] === b?.[k]);
const board = (a, b) => [...[a].flat(), ...[b].flat().filter(e => ![a].flat().some(o => same(o, e)))].filter(e => number(e?.t)).sort((x, y) => x.t - y.t).slice(0, 10);
const presets = (a, b) => [...[a].flat(), ...[b].flat().filter(p => ![a].flat().some(o => o?.n === p?.n))].filter(Boolean);

/** How two values of the same key are joined, for tables of records and so on. */
export const HOW = {
  credits: higher, raceWins: higher, up: (a, b) => join(a, b, higher), stats: (a, b) => join(a, b, higher), best: (a, b) => join(a, b, higher),
  roam: (a, b) => (!a ? b : !b || a.seed !== b.seed ? a : { ...a, found: join(a.found, b.found, (p, q) => p | q) }), // which parts of which trails of the Rockies were driven
  trips: (a, b) => join(a, b, (p, q) => join(p, q, higher)), bestT: (a, b) => join(a, b, lower), ta: (a, b) => join(a, b, lower), drag: (a, b) => join(a, b, lower), lb: (a, b) => join(a, b, board), laps: (a, b) => join(a, b, quicker), presets: (a, b) => join(a, b, presets),
};
const FILL = ['custom', 'rally', 'fav', 'myTune', 'lookBy', 'colorBy', 'tuneBy', 'tuneTag', 'driveBy', 'perfCls']; // this game's own choice stays where both have one

/** own: this game's save, old: v4.8's. Returns a new save. Settings, and what was driven last, stay this game's. */
export function catchUp(own, old) {
  const out = { ...own };
  for (const [k, how] of Object.entries(HOW)) if (k !== 'laps' && old[k] !== undefined) out[k] = how(own[k], old[k]);
  for (const k of FILL) if (old[k] !== undefined) out[k] = join(own[k], old[k]);
  if (!own.ownGhosts && old.laps) out.laps = HOW.laps(own.laps, old.laps); // ownGhosts: the player cleared the lap records here
  if (!own.driver && old.driver) Object.assign(out, { driver: old.driver, nameOk: old.nameOk });
  return out;
}
