// What counts in the endless modes (T.endless, see endless.js): how far, how fast on average, how often the truck went over, and in the dunes how long it flew.
import { toast, v26Sub } from './events.js';

const METRE = 10.17, MILE = 1609.344, MPS = 2.23694;
const OVER = -0.5, UPRIGHT = 0.6; // how far its roof points up: turned by 120 degrees it has gone over. It counts again once it was within 53 degrees of upright, so three rolls down a dune are three flips
const HOP = 0.15, LEFT = 100; // s: shorter hops over whoops are no flight. N: a wheel with less load than this has left the ground
const OFF = 14; // metres beside the trail from which on it is no longer the trail that is driven

/** What the readouts and the results say of it: { miles, average: mph, flips, air: s or undefined where flying does not count }. */
export const tripOf = ({ trip }, { endless }) => { const t = trip || newTrip(); return { miles: inMiles(t.far), average: inMph(averageOf(t)), top: inMph(t.top), flips: t.flips, time: t.t, ...(endless.flies && { air: t.air + (t.flight >= HOP ? t.flight : 0), longest: t.longest }) }; };

/** In the Rockies (roam.js): a trail has 16 parts, a bit each. */
export const PARTS = 16, isFinished = parts => parts === 2 ** PARTS - 1;
/** roam: what was found there. Returns { found, finished }: how many trails. */
export const countOf = roam => { const all = Object.values(roam?.found || {}); return { found: all.length, finished: all.filter(isFinished).length }; };

const newTrip = () => ({ on: false, far: 0, t: 0, top: 0, flips: 0, air: 0, longest: 0, flight: 0, ready: true, at: null, best: null, miles: 0 });
/** Metres a second, over everything since the truck first moved, stops too. */
export const averageOf = trip => (trip.t > 0 ? trip.far / trip.t : 0);
export const inMiles = m => m / MILE, inMph = v => v * MPS;

export function tripStep(sim, c, T, dt) {
  const s = c.crawl, trip = c.trip ||= newTrip(), x = c.x / METRE, z = c.y / METRE, v = c.sp / METRE;
  const was = trip.at || [x, z], moved = Math.hypot(x - was[0], z - was[1]), back = moved > 5; // RECOVER moved it
  trip.at = [x, z];
  if (!s || c.cd > 0) return;
  if (!trip.on) { if (v < 0.5) return; trip.on = true; }
  trip.t += dt; trip.top = Math.max(trip.top, back ? 0 : v);
  if (T.endless.near && !T.endless.roam) { // along the trail, so that a circle does not count, and only what was driven
    const p = T.endless.near(x, z);
    if (!p.far && p.d < OFF) { trip.best ??= p.s; if (p.s > trip.best) { if (!back) trip.far += Math.min(p.s - trip.best, moved * 1.5); trip.best = p.s; } }
    if (!trip.told && c.low?.air < 2 && T.endless.country(x + 15, z).snow > 0.5) { trip.told = true; v26Sub(sim, 'Snow ahead: 12 PSI pulls better (I, RB or PSI)', '#cfe3ff', 4); }
  } else if (!back) trip.far += moved;

  if (s.Z[2] > UPRIGHT) trip.ready = true;
  else if (trip.ready && s.Z[2] < OVER) { trip.ready = false; trip.flips++; toast(sim, trip.flips > 1 ? `FLIP ${trip.flips}` : 'FLIP', '#ff8a3d'); }

  if (!(s.touch > 0) && s.hubs.every(h => h.load < LEFT)) trip.flight += dt;
  else {
    if (trip.flight >= HOP) {
      trip.air += trip.flight;
      if (trip.flight > trip.longest) { trip.longest = trip.flight; if (T.endless.flies && trip.flight >= 1) toast(sim, `${trip.flight.toFixed(1)} S IN THE AIR`, '#7fe08a'); }
    }
    trip.flight = 0;
  }
  const miles = Math.floor(trip.far / MILE);
  if (miles > trip.miles) { trip.miles = miles; toast(sim, `${miles} MILE${miles > 1 ? 'S' : ''}`, '#ffc83d'); }
}
