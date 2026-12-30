// What the player's car ran into, from the numbers of the driving model (strike() in physics/collide.js) into those of the soft body: metres, x to the left and z forward from the middle between the axles.
import { KINDS } from '../physics/smash.js';

const SPEED = 0.22 * 0.44704; // a unit a second in m/s
const TALL = 3, RAIL = [0.25, 0.85], WALL = [0, 1.1], KRAIL = [0, 0.81], CAR = [0.2, 1.05]; // m: from and to which height. The colliders are flat, so their height is a guess by their shape

/** d: { x, y, a, vx, vy, av: the car just before, nx, ny: from the thing to the car, box or round: collider, other: another car, kg, moves: [vx, vy] of the thing }. from: { unit: metres a unit of the model, mid }. */
export function labOf(d, { unit, mid }) {
  if (d.ground) return { ground: d.ground }; // from physics/hurt.js, in the numbers of the lab already
  const c = Math.cos(d.a), s = Math.sin(d.a), way = (x, y) => [x * s - y * c, x * c + y * s], spot = (x, y) => { const [l, f] = way(x - d.x, y - d.y); return [l * unit, (f - mid) * unit]; };
  const [mx, my] = d.moves || [0, 0], v = way(d.vx - mx, d.vy - my).map(k => k * SPEED), out = { v, w: -(d.av || 0), n: way(d.nx, d.ny) }, k = d.thing;
  if (d.other) { const { x, y, a, len, wid } = d.other, [l, f] = way(Math.cos(a), Math.sin(a)); return { ...out, box: { at: spot(x, y), half: [len / 2 * unit, wid / 2 * unit], yaw: Math.atan2(-f, l), low: CAR[0], high: CAR[1] } }; }
  const L = k.loose?.gone && KINDS[k.loose.kind], fast = Math.max(1, Math.hypot(...v)), kg = d.kg ?? (L ? L.m + 2 * (k.loose.hold || 0) / fast ** 2 : undefined), weight = kg ? { kg } : {}; // what it takes to break its foot counts as more weight with the same energy
  if (k.t === 0) return { ...out, ...weight, round: { at: spot(k.x, k.z), r: Math.max(0.04, k.r * unit) } };
  const [l, f] = way(k.c, -k.s), thin = Math.min(k.hx, k.hz) * unit, [low, high] = k.concrete ? KRAIL : thin > 1.2 ? [0, TALL] : thin < 0.25 ? RAIL : WALL;
  return { ...out, ...weight, box: { at: spot(k.x, k.z), half: [Math.max(0.05, k.hx * unit), Math.max(0.05, k.hz * unit)], yaw: Math.atan2(-f, l), low, high } };
}
/** How hard it was, m/s: speed straight into the thing. */
export const hardOf = h => h.ground ? -h.ground.n.reduce((sum, q, i) => sum + q * h.ground.v[i], 0) : -(h.v[0] * h.n[0] + h.v[1] * h.n[1]);
/** Joules a thing can put into the car. Under LITTLE (a cone, a stake, a bush) nothing of steel bends. */
export const joules = h => 0.5 * (h.kg ?? 1900) * hardOf(h) ** 2;
export const LITTLE = 900;
