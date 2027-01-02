// Where to draw a car: a blend of the last two physics steps, so motion is smooth at any frame rate.
import { clamp, wrapPi } from '../physics/util.js';
import { onRoad } from './contact.js';
import { restFlex } from './flex.js';
import { onHills, standOn } from './stance.js';

export const FIELDS = ['x', 'y', 'a', 'z', 'gh', 'vx', 'vy', 'sp', 'gp', 'gr', 'roll', 'pitch', 'heave', 'vsteer', 'ack0', 'ack1', 'spin', 'spinR', 'phi', 'yc', 'twist', 'hub0', 'hub1', 'hub2', 'hub3', 'turn0', 'turn1', 'turn2', 'turn3', 'rise', 'lift0', 'lift1', 'lift2', 'lift3',
  ...['give', 'side', 'fore', 'nx', 'nz'].flatMap(n => [0, 1, 2, 3].map(i => n + i))]; // hub, turn: of a truck that crawler.js drives, whose wheels each go up, down and round by themselves. rise, lift: see contact.js. ack: how much further than vsteer the right and the left front wheel are turned, in radians (physics/ackermann.js)
const JUMP = 60; // further than any car goes in one step: a reset or a new run

export function readPose(state, out = {}) {
  for (const f of FIELDS) out[f] = state[f] || 0;
  out.heave += state.bodyZ || 0; // the body on its springs over hills and jumps
  out.pitch += state.bodyP || 0;
  out.roll -= state.bodyR || 0;
  out.gr = -out.gr; // the physics counts up on the right side as positive, a turn on the screen down on the right. v4.8 missed this: its cars leaned into hillsides
  if (state.fronts && !state.crawl) out.ack0 = state.fronts[0] - state.d46, out.ack1 = state.fronts[1] - state.d46;
  out.own = !!state.crawl; // the wheels have hub and turn
  out.each = !!state.each; // every wheel turns by itself
  const roll = state.ro;
  out.phi = roll ? roll.s * roll.phi : 0;
  out.yc = roll ? roll.yc : 0;
  out.rolling = !!roll && (Math.abs(roll.phi) > 1e-4 || roll.full);
  return out;
}

/** The other car in tandem has springs and wheels that spin of its own (modes/drift-limits.js). */
const ownBody = ({ each, roll, pitch, turn0, turn1, turn2, turn3 }) => ({ each, roll, pitch, turn0, turn1, turn2, turn3 });

const FEET = { front: 16, back: -16, half: 8.5 };
/** The same for another car. o: a bot, a lead car or the drag opponent. last: its pose one step ago, so that its heading never jumps by a whole turn. */
export function rivalPose(o, state, track, last, out = {}) {
  const { x, y, a = 0, spin = 0, S } = o, vx = o.vx || 0, vy = o.vy || 0;
  let z = 0, gp = 0, gr = 0, at = last?.at ?? o.gi ?? o.i;
  if (o.rough) return roughPose(o, last, out);
  if (onHills(track)) ({ z, gp, gr, at } = standOn(track, x, y, a, FEET, at));
  const pitch = S ? o.lean || 0 : o.brk ? -0.012 : 0; // S: the drag opponent, with springs of its own (modes/drag.js)
  readPose({ x, y, a, z, gh: z, vx, vy, sp: Math.hypot(vx, vy), gp, gr, roll: clamp(-(o.av || 0) * 0.02, -0.04, 0.04), pitch, vsteer: o.second ? o.vsteer : o.steer, spin, spinR: spin, ro: o.ro, ...(o.each && ownBody(o)) }, out);
  restFlex(onRoad(out));
  if (last) out.a = last.a + wrapPi(a - last.a);
  out.at = at;
  return out;
}

/** A friend's truck off the road, or a car that has rolled over: friends/rough.js says how it stands. */
function roughPose(o, last, out) {
  const { x, y, a, vx, vy, vsteer, spin, rough: r } = o, hubs = r.own ? Object.fromEntries(r.hub.map((h, i) => [`hub${i}`, h])) : {};
  readPose({ x, y, a, z: r.z, gh: r.z, vx, vy, sp: Math.hypot(vx, vy), gp: r.gp, gr: r.gr, vsteer, spin, spinR: spin, ...ownBody(o), roll: r.lean, pitch: r.dive, heave: r.heave, twist: r.twist, ...hubs, crawl: r.own, ro: r.yc ? { s: 1, phi: r.phi, yc: r.yc, full: true } : null }, out);
  restFlex(onRoad(out));
  if (last) out.a = last.a + wrapPi(a - last.a);
  out.at = last?.at;
  return out;
}

/** The last two poses of another car, for blendPose(): { before, after, now }. */
export function firstPose(o, state, track) { const p = rivalPose(o, state, track); return { before: p, after: { ...p }, now: {} }; }
/** After every physics step. The new pose goes into the older of the two. Up to 7.0 it went into the newer one, so both were the same and nothing was blended: whenever the frame rate was not an even 60, the others stuttered. */
export function nextPose(p, o, state, track) { [p.before, p.after] = [p.after, rivalPose(o, state, track, p.after, p.before)]; }

export function blendPose(a, b, t, out = {}) {
  if (Math.hypot(b.x - a.x, b.y - a.y) > JUMP) t = 1;
  for (const f of FIELDS) out[f] = a[f] + (b[f] - a[f]) * t;
  if (!a.rolling) out.phi = b.phi, out.yc = b.yc;
  out.rolling = b.rolling;
  out.own = !!a.own && !!b.own;
  out.each = !!a.each && !!b.each;
  out.tow = a.tow && b.tow ? blendPose(a.tow, b.tow, t, out.tow || {}) : b.tow || null; // the trailer's, from trailer.js
  return out;
}
