// What a run in the Endless Rockies finds: a trail is on the map once the truck has driven a little of it, and finished once every part of it was driven, in any order and on any day. Kept in save.roam with the seed, so that the mountains stay as they are until the player asks for others.
import { persist, toast, v26Sub } from './events.js';
import { KINDS } from './endless-network.js';
import { isFinished, PARTS, tripStep } from './trip.js';

const METRE = 10.17, NEW = 45, SAME = 14; // metres on a trail until it is found, and until the truck counts as driving on it
const CAVE = 150; // credits on top for all of a trail that goes underground
const MOST = 600; // trails that are remembered

/** What was found in these mountains, save.roam: { seed, at: [i, j] the junction passed last, found: { number of a trail: which of its 16 parts were driven, a bit each } }. */
export function roamOf({ save, G }, seed) {
  if (!save.roam) save.roam = { seed, found: {} };
  if (save.roam.seed !== seed) return G.roamed ||= { seed, found: {} }; // others are kept: these came with ?seed= in the address, and count for this run only
  save.roam.found ||= {};
  return save.roam;
}

export function roamStep(sim, c, T, dt) {
  tripStep(sim, c, T, dt);
  T.endless.go(c.x / METRE, c.y / METRE, c.gh / METRE);
  const now = c.roam ||= { trail: null, next: null, on: 0, fresh: 0, finished: 0, earned: 0, high: 0 }, trip = c.trip, x = c.x / METRE, z = c.y / METRE;
  if (!trip?.on) return;
  const cave = T.endless.under, deep = cave ? cave.depth(cave.at(x, z).s) : 0;
  if (!deep) now.cave = null; else if (deep > 4 && now.cave !== cave) { now.cave = cave; v26Sub(sim, `${cave.style === 'mine' ? 'An old mine tunnel' : 'A cave'}, ${Math.round((cave.back - cave.s0) / 0.3048 / 10) * 10} ft ${cave.end ? 'deep' : 'to the other side'}`, '#cfe3ff', 4); }
  const moved = Math.min(1, c.sp / METRE * dt), roam = roamOf(sim, T.endless.seed), p = T.endless.near(x, z), here = !p.far && p.d < T.endless.half + 2 && p.s > 12 && p.s < p.trail.long - 12;
  now.high = (c.z ?? 0) / METRE;
  if (!here) {
    if (p.far || p.d > 12) { now.on = 0; now.next = null; if (p.far || p.d > 25) now.trail = null; }
    else for (const n of [p.trail?.a, !p.trail?.end && p.trail?.b]) if (n && Math.hypot(n.x - x, n.z - z) < 14 && (roam.at?.[0] !== n.i || roam.at[1] !== n.j)) { roam.at = [n.i, n.j]; persist(sim); }
    return;
  }
  const { trail } = p;
  if (now.next !== trail) { now.next = trail; now.on = 0; now.parts = 0; }
  const was = now.on; now.on += moved;
  const part = 1 << Math.min(PARTS - 1, Math.floor(p.s / trail.long * PARTS)); if (c.sp >= 5) now.parts |= part; // also those before it counts as found
  const known = Object.hasOwn(roam.found, trail.key);
  if (was < SAME && now.on >= SAME && now.trail !== trail) {
    now.trail = trail;
    if (known) { toast(sim, trail.name.toUpperCase(), '#cfe3ff'); v26Sub(sim, `${KINDS[trail.kind]}, rated ${trail.rated} of 8${isFinished(roam.found[trail.key]) ? ', finished' : ''}`, '#cfe3ff', 3); }
  }
  if (now.trail !== trail) return;
  if (!known) {
    if (now.on < NEW) return;
    const keys = Object.keys(roam.found); if (keys.length >= MOST) delete roam.found[keys[0]];
    roam.found[trail.key] = 0; now.fresh++; now.earned += 20 * trail.rated;
    toast(sim, trail.name.toUpperCase(), '#ffc83d', true); v26Sub(sim, `New trail: ${KINDS[trail.kind].toLowerCase()}, rated ${trail.rated} of 8, ${(trail.long / 1609.344).toFixed(1)} miles`, '#cfe3ff', 5); persist(sim);
  }
  const parts = roam.found[trail.key], all = parts | now.parts;
  if (parts === all) return;
  roam.found[trail.key] = all;
  if (!isFinished(all) || isFinished(parts)) return;
  now.finished++; now.earned += 60 * trail.rated + (trail.cave ? CAVE : 0);
  toast(sim, `${trail.name.toUpperCase()} FINISHED`, '#7fe08a', true);
  if (trail.end) v26Sub(sim, trail.end === 'mine' ? 'The old mine at its end' : trail.end === 'cave' ? 'The crystal hall at its end' : `The lookout, ${Math.round(T.endless.elevation(p.h)).toLocaleString('en-US')} ft above the sea`, '#7fe08a', 5);
  persist(sim);
}
