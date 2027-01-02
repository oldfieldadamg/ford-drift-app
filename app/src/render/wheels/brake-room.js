// How much room a car's own brake leaves inside a wheel. No three.js here. Real big-brake wheels have their spokes further out for the same reason: docs/wheels.md, "Room for the brake".
// Everything is measured from the car's model when it is dressed, so a new car needs no line anywhere.
import { LIP } from './kit.js';

export const STEP = 5, FROM = 90, GAP = 5; // mm: of radius between two entries, where the hub ends, and the air between caliper and wheel, as wheel makers ask for
/** Cars whose calipers are part of the body, as far as it lies inside the wheels. */
export const IN_BODY = ['chevrolet_corvette_c8', 'ford_gt_2017', 'f150_raptor_r', 'redbull_rb22_2026'];
const WALL = 31; // mm: from the rim's edge in to its barrel
const BINS = 64, NONE = -999, CONE = 0.7; // CONE: how steeply the back of a spoke may come down beside the caliper

/**
 * How far outwards a brake reaches at each radius: a list in steps of STEP mm, from the wheel's middle, outside positive; NONE where there is nothing.
 * model: { meta, buffer }. i: number of the wheel. unit: game units in a mm. middle: of its tyre, as from tyreIn(): in game units. inBody: the calipers are part of the body.
 */
export function reachOf({ meta, buffer }, i, unit, middle = 0, inBody = false) {
  const out = new Array(BINS).fill(NONE), part = meta.parts.find(p => p.name === (inBody ? 'body' : `cal${i}`)), wheel = meta.wheels[i], side = wheel.z < 0 ? -1 : 1, from = inBody ? [wheel.x, wheel.y, wheel.z] : [0, 0, 0];
  out.arms = inBody;
  if (!part) return out;
  const pos = new Int16Array(buffer, part.pos, part.v * 3), index = new Uint32Array(buffer, part.idx, part.t * 3), far = new Float32Array(part.v), z = new Float32Array(part.v), most = wheel.r / unit, deep = 200;
  for (let k = 0; k < part.v; k++) {
    const [x, y, w] = [0, 1, 2].map(a => pos[k * 3 + a] * part.sc + part.c[a] - from[a]);
    far[k] = Math.hypot(x, y) / unit;
    z[k] = (w - middle) * side / unit;
  }
  for (let t = 0; t < index.length; t += 3) {
    const [a, b, c] = [index[t], index[t + 1], index[t + 2]], low = Math.min(far[a], far[b], far[c]), high = Math.max(far[a], far[b], far[c]), z1 = Math.max(z[a], z[b], z[c]);
    if (high < FROM || high > most * 0.9 || z1 > deep || z1 < -deep) { if (high >= most * 0.6 && !inBody) out.arms = true; continue; } // the hub, which sits in the wheel's own; the fender; arms that lead into the car
    for (let k = Math.floor(Math.max(low, FROM) / STEP); k <= Math.min(BINS - 1, Math.floor(high / STEP)); k++) out[k] = Math.max(out[k], z1);
  }
  return out;
}

/** The larger of two. */
export const both = (a, b) => Object.assign(a.map((v, k) => Math.max(v, b[k])), { arms: a.arms || b.arms });

/** The same for both wheels of an axle, 'front' or 'back'. middles: of the tyre of each wheel of the model, as from tyreIn(), or nothing. Car and tests ask here, so that both mean the same. */
export const reachOn = (model, axle, unit, middles = []) => model.meta.wheels.flatMap((w, i) => (w.spare || (w.x > 0 ? 'front' : 'back') !== axle ? [] : [reachOf(model, i, unit, middles[i] || 0, IN_BODY.includes(model.id))])).reduce(both);

/** What a wheel may take up: r => how deep behind the edge of its rim it may reach there, mm, or Infinity. reach: from reachOf(). edge: see kit.js. out: how far the wheel stands further out than the car's own. scale: how large the caliper is drawn. */
export function roomIn(reach, { edge, out = 0, scale = 1 }) {
  const list = reach.flatMap((z, k) => (z === NONE ? [] : [[k * STEP * scale, (k + 1) * STEP * scale, edge - (z - out) - GAP]]));
  if (!list.length) return undefined;
  return r => list.reduce((least, [a, b, depth]) => Math.min(least, depth + CONE * Math.max(0, a - r, r - b)), Infinity);
}

/** How large a car's brake is drawn in a rim of d inches: as it is, as on a real car, and only smaller where it would stick out through the rim. Arms of the suspension in the same part keep it as it is. */
export function drawnAt(reach, d) {
  const last = reach.findLastIndex(z => z !== NONE);
  return last < 0 || reach.arms ? 1 : Math.min(1, (d * 12.7 + LIP - WALL) / ((last + 1) * STEP));
}
