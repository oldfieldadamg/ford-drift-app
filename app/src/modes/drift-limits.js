// What a car can do while it slides, for the plans of the other car in tandem: the grip under it, how hard it turns and pushes at an angle. The car itself runs on the player's physics (second-car.js); this only tells its driver what to ask for.
// The formulas and where they come from: docs/tandem.md.
import { driftLine } from '../physics/drift-line.js';
import { ONE_G } from '../physics/terrain.js';
import { trackQuery } from '../physics/track.js';
import { FRONT, pushShare, slideGrip } from '../physics/tyres-sim.js';
import { clamp, lerp } from '../physics/util.js';
import { v26Grip } from '../physics/weather.js';

/** The grip under a car here, as a share of its weight: what the player's own tires have in a slide. */
export function gripHere(sim, c, T, b) {
  const q = trackQuery(sim, T, b.x, b.y);
  b.i = b.gi = q.mi;
  const { lo, hi } = driftLine(T).edges, [x, y] = T.pts[q.mi], [nx, ny] = T.nrm[q.mi], off = (b.x - x) * nx + (b.y - y) * ny;
  b.on = off > lo[q.mi] - 14 && off < hi[q.mi] + 14;
  b.pushes = pushShare(sim, c);
  return slideGrip(sim, c, sim.P.grip * v26Grip(sim, c, b.on, false), b.v) * (b.on ? 1 : 0.6);
}

/**
 * What a sliding rear-drive car can do in a corner. The rear tires slide, so their force is always the full grip of their axle, and wheelspin only turns it: from sideways (free rolling) to straight ahead along the car.
 * The front tires have to balance it, or the car would spin. With the angle p between the rear force and the way across the road that leaves
 *   across = mu g (f cos(p + angle) + r cos p),   along = mu g r sin p
 * f, r: share of the weight in front and behind, f times what the front tires of the player's car hold more than the rear ones (FRONT). The angle opens the nose into the corner, so it costs cornering and gives push.
 * across: how hard it turns, units/s2, plus to the left of its way (along T.nrm). beta: how far the nose points that way. Returns { most: across at the very most, up, down: the range of along, spin: p + angle }.
 */
export function reach({ rear: r, pushes = 1 }, mu, beta, across) {
  const g = mu * ONE_G, f = (1 - r) * FRONT, open = beta * across >= 0 ? Math.min(Math.abs(beta), 1.2) : 0, s = f * Math.sin(open), k = f * Math.cos(open) + r;
  const all = Math.hypot(s, k), tilt = Math.atan2(s, k), used = Math.min(1, Math.abs(across) / (g * all)), p = Math.min(Math.acos(used) - tilt, Math.PI / 2 - open);
  const grip = lerp(pushes, 1, clamp(Math.abs(beta) / 0.52, 0, 1)); // straight on, tires that spin push less than they hold sideways
  return { most: g * all, up: g * r * Math.sin(p) * (p > 0 ? grip : 1) - 0.06 * Math.abs(across), down: -0.95 * g * Math.sqrt(Math.max(0.02, 1 - used * used)), spin: p + open };
}

/** What the driven tires push at most when it drives straight, units/s2: more weight leans on the rear ones the harder it does. */
export function traction({ M, geo, rear, pushes = 1 }, mu) {
  const slip = mu * pushes, rises = slip * geo.h / geo.L;
  return (M.drive === 'awd' ? slip : slip * rear / Math.max(0.4, 1 - rises)) * ONE_G;
}
