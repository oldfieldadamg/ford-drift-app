// Drives a car along its road for the phone test: no racer, only somebody who stays on it.
import { clamp } from '../physics/util.js';

const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const AHEAD = 0.55, NEAR = 26, FAST = 300, SLOW = 75; // seconds and units to the point it aims at; units/s: 66 mph on roads, 16 in low range
const HOLDS = 60, STOPS = 55; // units/s2 in bends and on the brakes: a bit over half a g, which every car can do in the rain

/** spins: full gas and full steering, for a lot of smoke. */
export function createDriver({ spins = false } = {}) {
  let at = -1;
  return sim => {
    const c = sim.state, T = sim.track, { pts, kap, len } = T, n = pts.length, step = (len || n * 10) / n, v = Math.hypot(c.vx, c.vy);
    if (T.endless) return { steer: 0, throttle: v < SLOW ? 0.6 : 0, brake: 0 }; // no road: it starts along a trail, and straight on the land has room
    if (spins) return { steer: v > 60 ? 1 : 0, throttle: 1, brake: 0 };
    const next = i => (T.open ? Math.min(i, n - 1) : i % n), away = i => (pts[i][0] - c.x) ** 2 + (pts[i][1] - c.y) ** 2;
    if (at < 0) { at = 0; for (let i = 1; i < n; i++) if (away(i) < away(at)) at = i; }
    for (let k = 0; k < 40 && away(next(at + 1)) < away(at); k++) at = next(at + 1);
    let most = c.crawl ? SLOW : FAST;
    for (let k = 0, way = 0; way < v * v / STOPS / 2 + 60 && k < 400; k++, way += step) most = Math.min(most, Math.sqrt(HOLDS / Math.max(Math.abs(kap?.[next(at + k)] || 0), 1e-4) + 2 * STOPS * way));
    const aim = pts[next(at + Math.round((NEAR + v * AHEAD) / step))], turn = wrap(Math.atan2(aim[1] - c.y, aim[0] - c.x) - (v > 20 ? Math.atan2(c.vy, c.vx) : c.a));
    return { steer: clamp(turn * (c.crawl ? 2.2 : 1.8) - (c.av || 0) * 0.12, -1, 1), throttle: v < most ? clamp((most - v) / 25, 0, c.crawl ? 0.7 : 0.85) : 0, brake: v > most + 8 ? clamp((v - most) / 40, 0, 0.8) : 0 };
  };
}
