// Where the ghost is now, or null before the start and after its finish.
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
