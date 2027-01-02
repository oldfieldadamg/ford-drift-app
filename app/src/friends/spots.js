// Where a truck can be put down off the road: at a start, or beside a friend. There is no line there as in Drift, so this looks around: first back along the trail, then in circles, until the ground is fairly level, dry and firm, nothing stands there and nobody else does.
// For the line-up each device works out all places by itself, so nothing here may depend on chance or on what has happened in the run.
import { v27Circles, v27Contact } from '../physics/collide.js';
import { trackQuery } from '../physics/track.js';
import { wrapPi } from '../physics/util.js';
import { standOn } from '../render/stance.js';

export const ROOM = 75; // units, 7.4 m: from one truck's middle to the next; a Raptor R is 5.9 m long
const BEHIND = 92, RINGS = 9, EDGE = 90, METRE = 10.17; // units: from one truck to the one behind it; how many circles to look on; nobody starts so close to the end of the map
const AROUND = [180, 155, 205, 130, 230, 90, 270, 60, 300, 30, 330, 0].map(d => d * Math.PI / 180); // from behind to ahead
const SIDE = 7, LEVEL = [0.16, 0.3], STEP = 45, WET = 0.25; // units of room beside the truck; slopes that are good, and good enough; units it may be higher or lower than where one wanted to be; m of water
const SOFT = ['bog', 'mud', 'deepsnow'], FEET = { front: 16, back: -16, half: 8.5 }, TRUCK = { len: 62, wid: 24 };

export const isOff = T => T.surf === 'dirt';
/** Where runs begin on this track: [x, y, heading]. from: a place of the park, see PLACES in physics/park-door.js. */
export function startOf(T, from) { const p = T.pts; return T.park ? T.park.startAt(from || 'camp') : [p[4][0], p[4][1], Math.atan2(p[8][1] - p[4][1], p[8][0] - p[4][0])]; }

/** The trail's or the road's nearest point, facing the way a does. */
function onTrail(sim, T, x, y, a) {
  if (T.park) return T.park.back(x, y, a);
  const i = Math.max(1, Math.min(T.pts.length - 2, trackQuery(sim, T, x, y).mi)), [tx, ty] = T.tan[i], way = Math.atan2(ty, tx);
  return [T.pts[i][0], T.pts[i][1], Math.cos(way - a) < 0 ? way + Math.PI : way];
}
/** Can a truck stand there? z: the height it should have, or undefined. level: the steepest slope. */
function good(T, [x, y, a], z, level) {
  if (x < EDGE || y < EDGE || x > T.ww - EDGE || y > T.wh - EDGE) return false;
  const on = standOn(T, x, y, a, FEET, undefined);
  if (Math.abs(on.gp) > level || Math.abs(on.gr) > level || Math.abs(on.twist) > 1.6 || z !== undefined && Math.abs(on.z - z) > STEP) return false;
  if (T.water?.depth(x / METRE, y / METRE) > WET || SOFT.includes(T.ground?.(x, y)?.soil)) return false;
  if (T.colG) for (const [px, py, r] of v27Circles({ x, y, a, car: TRUCK })) for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const k of T.colG.get(`${Math.floor(px / T.colC) + i},${Math.floor(py / T.colC) + j}`) || []) if (v27Contact(k, px, py, r + SIDE)) return false;
  return true;
}
const clear = (others, [x, y]) => others.every(o => Math.hypot(o.x - x, o.y - y) >= ROOM);

/** A place at [x, y, heading], or the best one near it. others: [{ x, y }]. there: the place itself will do, if it is free. */
export function spotBy(sim, T, [x, y, a], others, there = true) {
  const list = there ? [[x, y, a]] : [], z = standOn(T, x, y, a, FEET, undefined).z;
  let p = [x, y, a];
  for (let i = 0; i < 4; i++) { // back along the trail
    const want = [p[0] - Math.cos(p[2]) * BEHIND, p[1] - Math.sin(p[2]) * BEHIND], q = onTrail(sim, T, ...want, p[2]);
    if (Math.hypot(q[0] - want[0], q[1] - want[1]) > BEHIND / 2) break;
    list.push(p = q);
  }
  for (let r = 1; r <= RINGS; r++) for (const w of AROUND) list.push([x + Math.cos(a + w) * (BEHIND + (r - 1) * 32), y + Math.sin(a + w) * (BEHIND + (r - 1) * 32), a]);
  if (there && clear(others, list[0])) return list[0]; // the track's own start needs no check
  for (const level of LEVEL) for (const q of list) if (clear(others, q) && good(T, q, z, level)) return q;
  return list.find(q => clear(others, q)) || [x, y, a];
}
/** Everybody's place at the start: n of them, the first one where the track starts a run. */
export function starts(sim, T, n, from) {
  const out = [];
  for (let k = 0; k < n; k++) { const [x, y, a] = spotBy(sim, T, startOf(T, from), out); out.push({ x, y, a: wrapPi(a) }); }
  return out;
}
