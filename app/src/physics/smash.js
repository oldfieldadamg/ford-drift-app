// What gives way when a car hits it: how much energy its hold in the ground takes, when it falls apart, and how its pieces fly and land. Figures and sources: docs/destructible.md.
// Everything stands solid and costs nothing until it is hit (collide.js); then it becomes one of the things of props.js, and its pieces are the ones here. Off for the recordings (as48).
import { elevAt } from './terrain.js';
import { CAP_KIND } from './track-data.js';

export const METRE = 10.17; // game units
/** m: kg. e: how much it bounces. mu: friction on the ground. tip: it can fall over, from the closing speed tipV on (m/s), t0: how fast at least (rad/s).
 *  hold: joules that its posts, stakes, ropes or roots take before they let go. snap: closing speed in m/s at which it falls apart, into parts: [along, up, across], full: it is solid inside, apart: it is a row of things, none of which is cut lengthwise.
 *  guard: it keeps cars away from people, so it stays where people are right behind it. tone: pitch of the noise in Hz. */
export const KINDS = {
  // Posts, signs and fences. A 6 x 8 inch guard rail post of pine broke at 6.1 kJ in a bogie test (MwRSF TRP-03-256-12); thinner ones by their section modulus
  board: { ...CAP_KIND.board, mu: 0.6, hold: 0, snap: 14, parts: [1, 3, 1], tone: 700 },
  sign: { m: 28, e: 0.2, mu: 0.6, tip: 1, tipV: 2, t0: 1.6, hold: 1500, snap: 13, parts: [2, 2, 1], tone: 600 },
  stake: { m: 2, e: 0.3, mu: 0.6, tip: 1, tipV: 0.5, t0: 2.5, hold: 120, tone: 1100 },
  fence: { m: 24, e: 0.15, mu: 0.6, tip: 1, tipV: 1.5, t0: 1.4, hold: 2200, snap: 16, parts: [3, 1, 1], guard: 1, tone: 1500 },
  barrier: { m: 18, e: 0.3, mu: 0.5, tip: 1, tipV: 1.5, t0: 1.8, hold: 0, guard: 1, tone: 1300 },
  railfence: { m: 40, e: 0.15, mu: 0.6, tip: 1, tipV: 2, t0: 1.4, hold: 1800, snap: 7, parts: [3, 2, 1], tone: 420 },
  hedge: { m: 130, e: 0.05, mu: 0.9, tip: 1, tipV: 5, t0: 0.8, hold: 5800, snap: 8, parts: [4, 2, 1], full: 1, guard: 1, tone: 300 },
  tyrewall: { m: 420, e: 0.25, mu: 0.8, tip: 0, hold: 2500, snap: 6, parts: [3, 3, 1], apart: 1, guard: 1, tone: 130 },
  tirerow: { m: 27, e: 0.4, mu: 0.7, tip: 0, hold: 300, snap: 1, parts: [3, 1, 1], apart: 1, tone: 130 }, // old tires that lie flat in a row, a third of them in the soil, 2 m of it: too low to keep a car away from anybody
  // Light things that stand on the ground
  canopy: { m: 28, e: 0.2, mu: 0.5, tip: 1, tipV: 2, t0: 1.5, hold: 350, snap: 9, parts: [2, 2, 2], tone: 900 },
  tent: { m: 7, e: 0.05, mu: 0.6, tip: 1, tipV: 1, t0: 1.5, hold: 200, snap: 12, parts: [2, 1, 2], tone: 400 },
  table: { m: 65, e: 0.2, mu: 0.6, tip: 1, tipV: 4, t0: 1.2, hold: 0, snap: 7, parts: [3, 1, 2], tone: 480 },
  stall: { m: 420, e: 0.1, mu: 0.6, tip: 1, tipV: 7, t0: 0.5, hold: 0, snap: 8, parts: [3, 2, 2], tone: 260 },
  crate: { m: 45, e: 0.2, mu: 0.5, tip: 0, hold: 0, snap: 5, parts: [2, 2, 2], tone: 380 },
  spool: { m: 90, e: 0.25, mu: 0.35, tip: 1, tipV: 6, t0: 1, hold: 0, snap: 14, parts: [1, 3, 1], tone: 240 },
  bin: { m: 14, e: 0.35, mu: 0.35, tip: 1, tipV: 1, t0: 2.4, hold: 0, tone: 520 },
  tire: { m: 9, e: 0.4, mu: 0.7, tip: 0, hold: 0, tone: 130 }, // one old tire that lies flat, without a rim
  small: { m: 6, e: 0.35, mu: 0.5, tip: 1, tipV: 0.8, t0: 2.6, hold: 0, snap: 12, parts: [2, 1, 1], tone: 1000 },
  scaffold: { m: 700, e: 0.1, mu: 0.5, tip: 1, tipV: 7, t0: 0.4, hold: 0, snap: 12, parts: [2, 4, 2], tone: 1200 },
  post: { m: 60, e: 0.2, mu: 0.6, tip: 1, tipV: 1.5, t0: 1.1, hold: 6100, tone: 420 }, // a pole of wood or steel, one of signs or flags in a row
  mast: { m: 380, e: 0.1, mu: 0.6, tip: 1, tipV: 1.5, t0: 0.5, hold: 9000, tone: 180 }, // a tower for lamps on a base made to break
  cactus: { m: 400, e: 0.05, mu: 0.9, tip: 1, tipV: 1, t0: 0.6, hold: 4000, snap: 9, parts: [2, 4, 2], tone: 160 },
  shrub: { m: 6, e: 0.05, mu: 0.9, tip: 1, tipV: 0.5, t0: 2, hold: 250, snap: 5, parts: [2, 1, 2], tone: 500 },
  sapling: { m: 40, e: 0.05, mu: 0.9, tip: 1, tipV: 1, t0: 1, hold: 3300, tone: 300 },
  shed: { m: 900, e: 0.05, mu: 0.7, tip: 0, hold: 3000, snap: 6, parts: [4, 3, 3], tone: 300 }, // planks on a frame
  cairn: { m: 350, e: 0.05, mu: 0.7, tip: 0, hold: 0, snap: 2.5, parts: [2, 3, 2], tone: 200 },
  pole: { m: 350, e: 0.1, mu: 0.6, tip: 1, tipV: 1, t0: 0.4, hold: 60000, tone: 200 }, // for wires, 25 cm of wood
  juniper: { m: 260, e: 0.05, mu: 0.9, tip: 1, tipV: 1, t0: 0.7, hold: 26000, tone: 230 }, // 20 cm of old wood: 640 d^2 kJ
  // What is shoved: brakes on, or in gear
  cart: { m: 450, e: 0.15, mu: 0.45, tip: 0, hold: 0, tone: 600 },
  car: { m: 1100, e: 0.15, mu: 0.7, tip: 0, hold: 0, tone: 140 },
  parked: { m: 1600, e: 0.15, mu: 0.7, tip: 0, hold: 0, tone: 140 }, // one of the cars of the game or of the traffic
  truck: { m: 2500, e: 0.15, mu: 0.7, tip: 0, hold: 0, tone: 120 },
  camper: { m: 1500, e: 0.1, mu: 0.65, tip: 0, hold: 0, tone: 150 },
  motorhome: { m: 4200, e: 0.05, mu: 0.65, tip: 0, hold: 0, tone: 100 },
  heavy: { m: 6500, e: 0.05, mu: 0.65, tip: 0, hold: 0, tone: 90 },
  // What could be knocked over all along (track-data.js), now sliding by friction, and falling apart
  tyres: { ...CAP_KIND.tyres, mu: 0.8, hold: 0, snap: 5, parts: [1, 3, 1], tone: 130 },
  hay: { ...CAP_KIND.hay, mu: 0.7, hold: 0, snap: 6, parts: [2, 2, 1], full: 1, tone: 160 },
  hoard: { ...CAP_KIND.hoard, m: 60, mu: 0.5, hold: 0, tone: 520 },
  flag: { ...CAP_KIND.flag, mu: 0.6, hold: 0, tone: 900 }, bill: { ...CAP_KIND.bill, mu: 0.6, hold: 0, tone: 300 }, light: { ...CAP_KIND.light, mu: 0.6, hold: 0, tone: 220 },
  glh: { ...CAP_KIND.glh, mu: 0.6, hold: 0, tone: 300 }, zflag: { ...CAP_KIND.zflag, mu: 0.6, hold: 0, tone: 1000 }, flood: { ...CAP_KIND.flood, mu: 0.6, hold: 0, tone: 220 },
};
const OLD = new Set(Object.keys(CAP_KIND)); // tipV of these is in game units

/** What a thing of this kind and size is made of, for props.js. */
export function madeOf(kind, hx, hz, h) {
  const k = KINDS[kind], D = { shape: 'b', hx, hz, h, kind, ...k };
  if (k.tipV && !OLD.has(kind)) D.tipV = k.tipV * METRE;
  D.r = Math.min(hx, hz); D.I = D.m * (hx * hx + hz * hz) / 3;
  return D;
}

/** Joules that a tree takes to break off, by the width of its trunk in metres: 640 d² kJ is what whole spruces took from a trolley of 875 kg (Lundström et al. 2009). A car also crumples until its push is as large as the trunk's strength in bending, half a metre above the ground. */
export function treeHold(d) {
  const push = Math.PI * 45e6 * d ** 3 / 32 / 0.5, stiff = 350e3; // N, N/m of a car's front against a pole
  return 640e3 * d * d + push * push / 2 / stiff;
}

/** A car or a flying thing o (velocity, turning) of m kg touches the standing L. n: h of v27Contact(), out of L. rx, ry: from the middle of o. Returns whether it lets go; what that takes is off the speed. */
export function givesWay(T, L, o, [nx, ny], rx, ry, m) {
  const av = o.av || 0, vn = -((o.vx - av * ry) * nx + (o.vy + av * rx) * ny);
  if (vn <= 0 || !wreck) return false;
  const left = Math.max(0, L.hold - L.worn), had = 0.5 * m * (vn / METRE) ** 2;
  if (had <= left) { if (had > left * 0.08) L.worn += had * 0.7; return false; } // bent, but it holds: the next hit finds it weaker
  const slower = vn - Math.sqrt(Math.max(0, vn * vn - 2 * left / m * METRE * METRE)), long = o.car?.len || 52, wide = o.car?.wid || 22;
  o.vx += nx * slower; o.vy += ny * slower;
  if (o.av !== undefined) o.av += (rx * ny - ry * nx) * slower * 12 / (long * long + wide * wide) * 0.5;
  Object.assign(L, { gone: true, speed: vn, dir: Math.atan2(-ny, -nx), by: o });
  T.woken.push(L);
  return true;
}

/** The start of a run: everything stands again. */
export function standAgain(T, c) {
  c.bits = []; c.bent = false; T.woken = [];
  for (const L of T.breaks || []) { L.gone = false; L.worn = 0; }
}

/** wreck.js, which moves whatever came loose or broke. It is loaded when the car first moves (render/breaking.js), because the start download is full; until then everything stands as solid as a wall. */
export let wreck;
export const openWreck = module => { wreck = module; };
export const loadWreck = () => (wreck ? Promise.resolve() : import('./wreck.js').then(openWreck));
/** Height of the ground under a piece, for the picture: the pieces' own h counts from there. */
export const groundOf = T => (T.elev ? (x, y) => elevAt(T, x, y) : () => 0);
