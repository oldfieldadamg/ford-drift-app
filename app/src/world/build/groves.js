// Grown trees (data/trees.*, tools/trees.mjs) on the tracks in the plain: in place of the simple ones, and whole woods with bushes behind them.
// The simple trees of nature.js stand where a car can hit them, and stay there. What is added here stops no car, so trees keep further away from the road than any of those do on a mountain road (touge.js).
// Nothing here may use the scenery's random numbers: they place everything that comes after. So chance comes from the place itself.
import { elevAt } from '../../physics/terrain.js';
import { trackQuery } from '../../physics/track.js';
import { hash, patches } from './woods.js';

/** kinds: [kind, up to which share, height for 1 of the simple tree]. thick: how much of the land has woods. bushes: kinds. straw: how dry the grass is. */
const SORTS = {
  fair: { kinds: [['oak', 0.5, 1.5], ['aspen', 0.76, 1.7], ['spruce', 0.9, 2], ['pine', 1, 2]], thick: 0.52, straw: 0.1 },
  ddc: { kinds: [['oak', 0.62, 1.5], ['aspen', 0.86, 1.7], ['pine', 1, 1.9]], thick: 0.46, straw: 0.08 },
  ridge: { kinds: [['pine', 0.52, 2.1], ['spruce', 0.8, 2.1], ['aspen', 0.92, 1.7], ['oak', 1, 1.5]], thick: 0.66, straw: 0.3 },
  dirt: { kinds: [['juniper', 0.45, 0.8], ['pine', 0.72, 1.6], ['oak', 0.93, 1.1], ['snag', 1, 1.2]], thick: 0.2, straw: 1 },
};
const TINTS = { pine: [1, 1.02, 1], spruce: [0.9, 1, 0.95], aspen: [0.72, 1, 0.62], oak: [0.7, 1, 0.7], juniper: [1, 1, 0.95], snag: [1, 1, 1], shrub: [0.72, 0.95, 0.6], sage: [1, 1, 0.92] };
const NEAR = 340, TRACKSIDE = 215, CELL = 24; // units from the edge of the road: trees that are not solid, bushes

/** Whether this kind of country has them. */
export const hasGroves = theme => Object.hasOwn(SORTS, theme);

/** Remembers where something stands, so that nothing grows through it. */
export function createGaps() {
  const taken = new Set(), key = (i, j) => i * 100003 + j;
  let last;
  const put = (x, z) => { const k = key(Math.floor(x / CELL), Math.floor(z / CELL)); if (k !== last) taken.add(last = k); };
  return {
    put,
    /** a: vertices from MeshB, before they are lifted on to hills. */
    note(a) { for (let i = 0; i < a.length; i += 12) if (a[i + 1] > 3) put(a[i], a[i + 2]); },
    /** b: a box as in the collider files. */
    box([x, z, hx, hz, ry]) { const c = Math.cos(ry), s = Math.sin(ry); for (let u = -hx; u <= hx; u += CELL * 0.7) for (let v = -hz; v <= hz; v += CELL * 0.7) put(x + u * c + v * s, z - u * s + v * c); },
    /** Nothing within so many units? */
    free(x, z, room = 0) { const n = Math.ceil(room / CELL), i = Math.floor(x / CELL), j = Math.floor(z / CELL); for (let a = -n; a <= n; a++) for (let b = -n; b <= n; b++) if (taken.has(key(i + a, j + b))) return false; return true; },
  };
}

/** X.planted: [x, z, height, how light] of the simple trees, from nature.js. gaps: from createGaps(). */
export function plantGroves(X, gaps) {
  const { T, sim, hw, E } = X, sort = SORTS[T.theme], n = T.pts.length, wild = !T.course && !T.pad;
  for (const b of X.rec.b) gaps.box(b);
  const away = (x, z, most) => trackQuery(sim, T, x, z, hw + most).d - hw;
  const tree = (x, z, tall, light) => {
    const u = hash(x, z, 1), [kind, , size] = sort.kinds.find(k => u <= k[1]) || sort.kinds[0], g = (0.8 + 0.3 * hash(x, z, 2)) * light, turned = kind === 'aspen' && hash(x, z, 3) < 0.25, tint = turned ? [1.05, 0.95, 0.6] : TINTS[kind];
    X.trees.push({ x, y: elevAt(T, x, z) - 2, z, kind, tall: tall * size, turn: hash(x, z, 4) * 6.283, tint: [tint[0] * g, tint[1] * g, tint[2] * g, 0] });
  };
  const bush = (x, z, tall) => {
    const kind = E.dirt || hash(x, z, 5) < 0.2 * sort.straw ? 'sage' : 'shrub', g = 0.75 + 0.35 * hash(x, z, 6), tint = TINTS[kind];
    X.trees.push({ x, y: elevAt(T, x, z) - 0.07 * tall, z, kind, tall, turn: hash(x, z, 7) * 6.283, tint: [tint[0] * g, tint[1] * g, tint[2] * g, 0], bush: true });
  };
  for (const [x, z, high, light] of X.planted) {
    tree(x, z, 45 + high * 0.8, 0.75 + 0.25 * light);
    if (wild && away(x, z, 1500) < 1500) for (let k = 0; k < 3; k++) { // a tree seldom stands alone
      const a = hash(x, z, 10 + k) * 6.283, r = 22 + 50 * hash(x, z, 13 + k), bx = x + Math.cos(a) * r, bz = z + Math.sin(a) * r;
      if (away(bx, bz, 150) >= 130 && gaps.free(bx, bz, 10)) bush(bx, bz, 10 + 16 * hash(x, z, 16 + k));
    }
    gaps.put(x, z);
  }
  if (!wild) return;
  const wood = (x, z) => patches(x / 620, z / 620, 5) * 0.62 + patches(x / 210, z / 210, 6) * 0.38 < sort.thick * 0.98 - 0.02;
  const add = (x, z) => { if (!wood(x, z) || !gaps.free(x, z, 30)) return; tree(x, z, 70 + 60 * hash(x, z, 8), 0.95); gaps.put(x, z); };
  let along = 0;
  for (let i = 0; i < n; i++) { // beside the road
    const q = T.pts[(i + 1) % n];
    along += Math.min(60, Math.hypot(q[0] - T.pts[i][0], q[1] - T.pts[i][1]));
    for (; along > 26; along -= 26) for (const side of [-1, 1]) {
      const u = hash(i, side, 21), [x, z] = X.at(i, (hash(i, side, 22) - 0.5) * 26, side * (hw + NEAR + 10 + 1300 * u ** 1.6));
      if (away(x, z, NEAR + 20) >= NEAR) add(x, z);
      if (hash(i, side, 23) > 0.5 * sort.thick + 0.15) continue;
      const [bx, bz] = X.at(i, (hash(i, side, 24) - 0.5) * 26, side * (hw + TRACKSIDE + 330 * hash(i, side, 25)));
      if (patches(bx / 170, bz / 170, 9) < 0.35 + 0.35 * sort.thick && away(bx, bz, TRACKSIDE + 20) >= TRACKSIDE && gaps.free(bx, bz, 24)) bush(bx, bz, 10 + 17 * hash(bx, bz, 26));
    }
  }
  const STEP = 300, OUT = 2600; // and over the rest of the land, up to the horizon
  for (let a = -OUT; a < T.ww + OUT; a += STEP) for (let b = -OUT; b < T.wh + OUT; b += STEP) for (let k = 0; k < 2; k++) {
    const x = a + STEP * hash(a, b, 31 + k), z = b + STEP * hash(a, b, 33 + k);
    if (away(x, z, 1000) >= 1000) add(x, z);
  }
}

/** What covers the ground around the car, for render/grass.js. free: of the world's gaps. ground: its colour. */
export function meadow(T, pad, free, ground) {
  const sim = { SKID: pad }, hw = T.width / 2, { straw } = SORTS[T.theme], STRAW = [0.86, 0.74, 0.47];
  const green = ground.map(v => v * 1.45), dry = ground.map((v, i) => (straw === 1 ? v * 0.7 + STRAW[i] * 0.42 : v * 1.3 + STRAW[i] * 0.12));
  return (x, z, chance) => {
    const q = trackQuery(sim, T, x, z, hw + 330), off = q.d - hw, patch = patches(x / 70, z / 70, 41), tall = patches(x / 230, z / 230, 42);
    if (off < 99 || off < 194 && Math.abs(T.kap?.[q.mi] || 0) > 1 / 650 || !free(x, z)) return undefined; // run-off and gravel traps
    if (straw === 1) return chance < 0.1 + 0.2 * patch ? { kind: 1, high: 5 + 3 * tall, tint: dry } : undefined;
    const low = Math.min(1, 0.45 + (off - 99) / 260); // mown beside the track
    if (chance > 0.35 + 0.5 * patch + 0.25 * low) return undefined;
    if (chance < 0.02 && patch > 0.62 && off > 190) return { kind: 2, high: 4.5, tint: [1, 1, 1] };
    return chance < 0.1 + 0.25 * straw + 0.2 * tall ? { kind: 1, high: (5 + 4 * tall) * low, tint: dry } : { kind: 0, high: (3.4 + 3 * tall) * low, tint: green };
  };
}
