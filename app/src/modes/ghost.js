// Where the ghost is now, or null before the start and after its finish. How far ahead of it the player is.
import { clamp, wrapPi } from '../physics/util.js';

/** state: sim.state. Returns { x, y, a, z }. */
export function ghostPose(state) {
  const c = state, g = c.ghost;
  if (!g) return null;
  const t = c.lap ? (c.lap.on ? c.lap.t : -1) : c.cd > 0 ? 0 : c.t, d = g.d, n = d.length / 4;
  if (t < 0 || t > g.t || n < 2) return null;
  const i = Math.min(n - 2, Math.floor(t * 10)), u = clamp(t * 10 - i, 0, 1), at = k => d[i * 4 + k] + (d[i * 4 + 4 + k] - d[i * 4 + k]) * u;
  const a = d[i * 4 + 2] / 1000;
  return { x: at(0), y: at(1), a: a + wrapPi(d[i * 4 + 6] / 1000 - a) * u, z: at(3) / 10 };
}

/**
 * The live gap to the best run: a function of sim.state that gives the seconds behind (+) or ahead (-) of the ghost at this place on the road, or null.
 * The ghost has a place for every tenth of a second. Of the next two seconds it takes the nearest one, so that a road that passes close by itself does not confuse it.
 */
export function createGap() {
  let of, k, was;
  return ({ lap, t: run, cd, ghost, x, y }) => {
    const t = lap ? (lap.on ? lap.t : -1) : cd > 0 ? -1 : run;
    if (!ghost || t < 0) return null;
    if (ghost !== of || t < was) { of = ghost; k = 0; }
    was = t;
    const d = ghost.d, last = d.length / 4 - 2, far = i => (d[i * 4] - x) ** 2 + (d[i * 4 + 1] - y) ** 2;
    for (let i = k + 1, end = Math.min(last, k + 20); i <= end; i++) if (far(i) < far(k)) k = i;
    if (t < 1 || last < 1) return null;
    const dx = d[k * 4 + 4] - d[k * 4], dy = d[k * 4 + 5] - d[k * 4 + 1], on = ((x - d[k * 4]) * dx + (y - d[k * 4 + 1]) * dy) / (dx * dx + dy * dy || 1);
    return t - (k + clamp(on, -1, 1)) / 10;
  };
}
