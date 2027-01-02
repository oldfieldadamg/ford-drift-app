// Drives the trails of the Endless Rockies for the phone test: one after the other at an ordinary pace, and a little further along the trail whenever it gets stuck or rolls over, as RECOVER does.
import { clamp } from '../physics/util.js';

const METRE = 10.17, PACE = 11.5, BENDS = 3; // m/s: 26 mph; m/s2 sideways in bends
const AWAY = 25, STUCK = 2, SKIP = 15, END = 15; // metres from the trail, seconds without getting on, metres it is put further, metres before the end at which the next trail is taken
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

/** Returns what hands(sim) of the phone test is. tell.trail: the name of the trail it is on, tell.skips: how often it had to be put further. */
export function createTrailDriver(tell = {}) {
  let trail, s = 0, way = 1, last, slow = 0, farthest = 0;
  const driven = new Set(); tell.skips = 0;
  return sim => {
    const c = sim.state, { net, place } = sim.track.endless, x = c.x / METRE, z = c.y / METRE, v = c.sp / METRE, dt = last === undefined ? 0 : clamp(c.t - last, 0, 0.1); last = c.t;
    const at = q => place(trail, clamp(q, 0, trail.long)), off = q => { const p = at(q); return Math.hypot(p[0] - x, p[1] - z); };
    /** The next trail: the nearest end of one that was not driven yet and runs out in the open. */
    const next = () => {
      let best, least = Infinity;
      for (const t of net.trails.values()) {
        if (!t || t.cave || driven.has(t)) continue;
        for (const end of t.end ? [0] : [0, 1]) { const p = place(t, end ? t.long : 0), d = Math.hypot(p[0] - x, p[1] - z) + (Math.cos(p[2] + end * Math.PI - c.a) < -0.5 ? 20 : 0); if (d < least) { least = d; best = [t, end]; } } // rather not straight back
      }
      if (!best) { driven.clear(); return; }
      [trail] = best; way = best[1] ? -1 : 1; s = farthest = best[1] ? trail.long - 2 : 2; driven.add(trail); tell.trail = trail.name;
    };
    if (!trail) next();
    if (!trail) return { steer: 0, throttle: 0, brake: 1 };
    let near = Infinity, here = s;
    for (let k = -4; k <= 14; k++) { const d = off(s + k * way); if (d < near) { near = d; here = s + k * way; } }
    s = here;
    if (way > 0 ? s > trail.long - END : s < END) { next(); slow = 0; }
    if (c.cd > 0) return { steer: 0, throttle: 0, brake: 1 };
    slow = (s - farthest) * way > 0.5 && near < AWAY ? 0 : slow + dt;
    if (slow === 0) farthest = s;
    if (slow > STUCK) {
      slow = 0; tell.skips++; s = farthest = clamp(s + SKIP * way, 4, trail.long - 4); const p = at(s);
      Object.assign(c, { x: p[0] * METRE, y: p[1] * METRE, a: way > 0 ? p[2] : p[2] + Math.PI, z: null, vx: 0, vy: 0, sp: 0, crawl: undefined });
      return { steer: 0, throttle: 0, brake: 0 };
    }
    const p = at(s + (8 + v * 0.4) * way), bend = Math.abs(wrap(at(s + 20 * way)[2] - at(s + 4 * way)[2])) / 16, want = Math.min(PACE, Math.sqrt(BENDS / Math.max(bend, 1e-3)));
    return { steer: clamp(wrap(Math.atan2(p[1] - z, p[0] - x) - c.a) * 2.2, -1, 1), throttle: v > want ? 0 : clamp((want - v) * 0.4 + 0.4, 0, 1), brake: v > want + 2 ? 0.3 : 0 };
  };
}
