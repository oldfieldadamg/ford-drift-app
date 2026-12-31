// The middle of a road, for drivers in the tests and in tools/drift-bot.mjs: the place at a length along it, how far it turns, and how fast a drift can go there.
import { trackCum } from '../src/physics/track.js';
import { clamp, wrapPi } from '../src/physics/util.js';

/** The point at length s of any lap: { x, y, h: heading, nx, ny: its normal, i: the track point before it }. */
export function roadAt(T, s) {
  const cum = trackCum(T), L = T.clen, n = T.pts.length, u = ((s % L) + L) % L, mix = (a, b, f) => a.map((v, k) => v + (b[k] - v) * f);
  let i = 0, to = n;
  while (to - i > 1) { const m = (i + to) >> 1; if (cum[m] <= u) i = m; else to = m; }
  const j = (i + 1) % n, f = clamp((u - cum[i]) / Math.max(1e-6, cum[i + 1] - cum[i]), 0, 1), [x, y] = mix(T.pts[i], T.pts[j], f), [tx, ty] = mix(T.tan[i], T.tan[j], f), [nx, ny] = mix(T.nrm[i], T.nrm[j], f);
  return { x, y, h: Math.atan2(ty, tx), nx, ny, i };
}
/** How far the road turns over the next so many units, in radians. */
export const turnOf = (T, s, long) => wrapPi(roadAt(T, s + long).h - roadAt(T, s).h);

const known = new WeakMap();
/** The speed of a drift at each point of the track: about 0.9 g sideways, with room to brake. */
export function paces(T) {
  if (known.has(T)) return known.get(T);
  const n = T.pts.length, cum = trackCum(T), p = new Float32Array(n);
  for (let i = 0; i < n; i++) { const most = Math.max(...[120, 220, 320].map(long => Math.abs(turnOf(T, cum[i] - long / 2, long)) / long)); p[i] = most > 1e-5 ? Math.sqrt(88 / most) : 1e9; }
  for (let pass = 0; pass < 2; pass++) for (let i = n - 1; i >= 0; i--) p[i] = Math.min(p[i], Math.sqrt(p[(i + 1) % n] ** 2 + 520 * Math.max(1, cum[i + 1] - cum[i])));
  known.set(T, p);
  return p;
}
