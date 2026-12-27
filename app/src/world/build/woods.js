// The forest of the mountain roads as grown trees (data/woods.*, tools/trees.mjs), and what grows under them. forester() in touge.js says where the trees stand and which of them a car can hit.
// Nothing here may use the scenery's random numbers: they place everything that comes after. So chance comes from the place itself.
import { elevAt } from '../../physics/terrain.js';
import { trackQuery } from '../../physics/track.js';

export const hash = (x, z, k) => { const v = Math.sin(x * 12.9898 + z * 78.233 + k * 37.719) * 43758.5453; return v - Math.floor(v); };
/** Slow noise, 0 to 1. */
export function patches(x, z, k) {
  const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  return (hash(i, j, k) * (1 - a) + hash(i + 1, j, k) * a) * (1 - b) + (hash(i, j + 1, k) * (1 - a) + hash(i + 1, j + 1, k) * a) * b;
}
const RED = [[1.02, 0.34, 0.24], [1.06, 0.55, 0.26], [1.1, 0.86, 0.42]]; // maples, by how far they have turned; their picture is yellow

/** One tree. tall: its height, light: how light, turning: 0 to 1 for a broad tree (below 0.16 it has autumn leaves), nothing for a cedar. */
export function grow(X, x, y, z, tall, light, turning) {
  const add = (kind, high, tint) => X.trees.push({ x, y, z, kind, tall: high, turn: hash(x, z, 1) * 6.283, tint });
  const most = trackQuery(X.sim, X.T, x, z, X.hw + 200).d - X.hw + 14; // a crown ends just over the edge of the road, so that the camera sees the car
  if (turning === undefined) { const g = 0.72 * light + 0.12 * hash(x, z, 2); const old = hash(x, z, 3) < 0.68; add(old ? 'cedar' : 'young', old ? tall * 1.05 : Math.min(tall * 1.05, most / 0.4), [g * 0.86, g, g * 0.94, 0]); return; }
  if (turning < 0.16) add('maple', Math.min(tall * 0.95, most / 0.62), [...RED[Math.floor(turning / 0.16 * 2.99)], 0]);
  else add(hash(x, z, 4) < 0.8 ? 'broad' : 'maple', Math.min(tall * 1.1, most / 0.62), hash(x, z, 4) < 0.8 ? [0.85 * light, 0.98 * light, 0.72 * light, 0] : [0.5, 0.78, 0.36, 0]);
}

const BUSHES = [['thicket', 1], ['shrub', 1], ['brush', 0.9], ['azalea', 0.75]];
/** Bushes: close together beside the road, thinner in the wood. They stop no car. */
export function undergrowth(X) {
  const { T, hw } = X, n = T.pts.length;
  for (let i = 0; i < n; i++) for (const side of [-1, 1]) for (let k = 0; k < 5; k++) {
    const u = hash(i, side * 7 + k, 11), out = k < 2 ? 20 + 34 * u : 54 + 330 * u * u, p = X.at(i, (hash(i, side * 7 + k, 12) - 0.5) * 10, side * (hw + out)), [x, z] = p, patch = patches(x / 160, z / 160, 5);
    if (hash(i, side * 7 + k, 13) > (k < 2 ? 0.1 + 0.55 * patch : 0.55) || trackQuery(X.sim, T, x, z, hw + 40).d < hw + 19) continue;
    const which = Math.min(3, Math.floor((patches(x / 90, z / 90, 6) * 0.7 + hash(x, z, 7) * 0.45) * 3.4)), [kind, size] = BUSHES[which], g = 0.72 + 0.3 * hash(x, z, 8), turned = kind === 'azalea';
    X.trees.push({ x, y: elevAt(T, x, z) - 1, z, kind, tall: size * (k < 2 ? 9 + 10 * hash(x, z, 9) : 14 + 18 * hash(x, z, 9)), turn: hash(x, z, 10) * 6.283, tint: turned ? (hash(x, z, 14) < 0.35 ? [1.25 * g, 0.6 * g, 0.4 * g, 0] : [0.5 * g, 0.85 * g, 0.42 * g, 0]) : [0.92 * g, g, 0.74 * g, 0], bush: true });
  }
  for (const w of X.walls) for (let k = 0; k < 3; k++) { // along the top of the walls, so that it hangs over
    const u = hash(w.x + k, w.z, 31), along = (k - 1 + (u - 0.5) * 0.7) * w.hx * 0.62, x0 = w.x + w.c * along, z0 = w.z - w.s * along, far = [-1, 1].map(s => trackQuery(X.sim, T, x0 + w.s * 9 * s, z0 + w.c * 9 * s, hw + 40).d), s = far[1] > far[0] ? 1 : -1, x = x0 + w.s * 7 * s, z = z0 + w.c * 7 * s;
    if (trackQuery(X.sim, T, x, z, hw + 40).d < hw + 10) continue; // another part of the road runs below
    if (hash(w.x, w.z + k, 32) > 0.25 + 0.75 * patches(x / 130, z / 130, 33)) continue;
    const tall = 9 + 11 * hash(x, z, 34), g = 0.7 + 0.3 * hash(x, z, 35);
    X.trees.push({ x, y: w.top - tall * 0.42, z, kind: hash(x, z, 36) < 0.6 ? 'thicket' : 'shrub', tall, turn: hash(x, z, 37) * 6.283, tint: [0.88 * g, g, 0.66 * g, 0], bush: true });
  }
}

/** What covers the ground around the car: for render/grass.js. floor: (x, z) => how far the open ground is, on a track with yards and buildings. */
export function underwood(T, pad, floor) {
  const sim = { SKID: pad }, half = T.width / 2;
  return (x, z, chance) => {
    const off = floor ? floor(x, z) : trackQuery(sim, T, x, z, half + 80).d - half;
    if (off < 15.5) return; // the road, and the foot of rails and walls
    const g = 0.7 + 0.3 * patches(x / 60, z / 60, 21), wet = patches(x / 110, z / 110, 22), light = patches(x / 75, z / 75, 23);
    if (floor && off < 70) return chance < 0.45 + 0.5 * wet ? { kind: 1, high: 3.5 + off * 0.05, tint: [0.72 * g, 0.86 * g, 0.42 * g] } : undefined; // mown beside a race track
    if (light > 0.62 && off < 60) return chance < 0.6 ? { kind: 3, high: 12, tint: [0.95 * g, 0.95 * g, 0.72 * g] } : { kind: 1, high: 8, tint: [0.72 * g, 0.86 * g, 0.42 * g] };
    if (chance < 0.15 + 0.7 * wet) return { kind: 0, high: 9.5, tint: [0.72 * g, 0.95 * g, 0.5 * g] };
    if (chance > 0.72 + 0.4 * wet) return { kind: 2, high: 11, tint: [0.7 * g, 0.88 * g, 0.55 * g] };
    return { kind: 1, high: 6.5, tint: [0.6 * g, 0.76 * g, 0.36 * g] };
  };
}
