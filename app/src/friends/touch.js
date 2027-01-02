// Cars of two players that touch. Each device drives only its own car, and sees the other one where it expects it (ahead.js). So each works out the hit for itself and pushes its own car at once, without waiting for anybody.
// The two never see exactly the same hit. Both tell each other what they saw (in every message, so that a lost one does no harm), and both ease over to the middle of the two: what one car gets, the other one loses, as it has to be.
// Off the road a truck may be above or below the other one: then they do not touch, and nobody climbs onto anybody.
import { v27Circles, v27HitFx, v27Pair } from '../physics/collide.js';
import { shoved } from '../physics/low-range.js';

const TALL = 13; // units: trucks whose wheels are further apart in height than this, 4 feet, pass over each other
const OLD = 0.25, EVENS = 0.1, MOST = 260, KEEPS = 1.2; // s: older news says too little about where the car is. s in which both views are joined. units/s: no hit is harder than that. s of our own view that are remembered

export function createTouch() {
  let mine = [0, 0, 0, 0], log = [], given = [0, 0, 0], zero, armed = false, runs = '';
  /** What is still to come for our car, [push x, push y, turn], by what the other device saw until its last message. */
  function owed(s, me) {
    const theirs = s?.touch[me] || [0, 0, 0, 0], then = log.findLast(l => l[0] <= (s?.t ?? 0))?.[1] || (log.length ? log[0][1] : mine);
    return [(-theirs[0] - then[0]) / 2, (-theirs[1] - then[1]) / 2, (theirs[3] - then[2]) / 2];
  }
  return {
    get sums() { return mine; }, get armed() { return armed; },
    /** After both cars have moved. c: our car, o: the friend's as it is drawn here, ahead: its createAhead(). me: our number. now: time of the room. on: the host lets cars touch. Returns how hard the hit was. */
    step(sim, c, o, ahead, { me, now, on, run, dt }) {
      const s = ahead.last, fresh = on && s && !s.waits && !o.gone && now - s.t < OLD, was = `${run},${s?.run}`;
      if (!fresh || was !== runs) { armed = false; runs = was; }
      log.push([now, mine]);
      while (log.length > 2 && log[1][0] < now - KEEPS) log.shift();
      const close = reach(c, o), level = beside(c, o), apart = !close, at = [c.x, c.y, c.vx, c.vy, c.av];
      if (close && !level) armed = false; // one is over the other: it may come down on it, and then they have to be apart first
      if (!armed) { zero = owed(s, me).map((v, i) => v - given[i]); armed = fresh && apart && c.cd <= 0; if (!armed) return 0; } // after a start or RECOVER the cars must have been apart once
      const mA = sim.P.mass || 1900, k = Math.min(1, dt / EVENS), want = owed(s, me).map((v, i) => v - zero[i]), step = want.map((v, i) => (Math.max(-MOST * (i < 2 ? mA : 0.02), Math.min(MOST * (i < 2 ? mA : 0.02), v)) - given[i]) * k);
      given = given.map((v, i) => v + step[i]);
      c.vx += step[0] / mA; c.vy += step[1] / mA; c.av += step[2];
      if (apart) { shoved(c, at); return 0; }
      const a = [c.vx, c.vy, c.av], b = [o.x, o.y, o.vx, o.vy, o.av], hard = v27Pair(sim, c, o);
      c.struck = undefined; // no dents between players yet
      ahead.shove(o.x - b[0], o.y - b[1]);
      shoved(c, at);
      if (!hard) return 0;
      mine = [mine[0] + (c.vx - a[0]) * mA, mine[1] + (c.vy - a[1]) * mA, mine[2] + c.av - a[2], mine[3] + o.av - b[4]];
      ahead.push(now, o.vx - b[2], o.vy - b[3], o.av - b[4]);
      v27HitFx(sim, c, hard, true);
      return hard;
    },
  };
}
/** Are two cars at the same height? On a slope that is the height of the slope where the other one is. */
function beside(c, o) {
  if (!o.rough) return true;
  const up = o.rough.z - (c.z ?? c.gh ?? 0), dx = o.x - c.x, dy = o.y - c.y, ca = Math.cos(c.a), sa = Math.sin(c.a), steep = v => Math.tan(Math.max(-0.8, Math.min(0.8, v || 0)));
  return Math.min(Math.abs(up), Math.abs(up - steep(c.gp) * (dx * ca + dy * sa) - steep(c.gr) * (dy * ca - dx * sa))) < TALL;
}
/** Do the circles of two cars overlap? */
function reach(a, b) {
  if ((a.x - b.x) ** 2 + (a.y - b.y) ** 2 > 90 ** 2) return false;
  const B = v27Circles(b);
  return v27Circles(a).some(p => B.some(q => Math.hypot(p[0] - q[0], p[1] - q[1]) < p[2] + q[2]));
}
