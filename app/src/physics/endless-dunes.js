// The Endless Dunes: rows of dunes across the wind, which blows towards +x. Long to climb on the windward side, steep behind the crest, with gaps in every row, flats between them, whoops and small dunes to jump. All of it dry sugar sand, firmer on some flats.
// Shapes and their sources: docs/endless.md. How it is joined to the game: endless.js.
import { CELL, createChance, ease, METRE, mix } from './endless-kit.js';
import { GRIP } from './surface-lab.js';

export const APART = 116, HIGH = 13.5, CLIMB = 0.71; // metres from row to row, the highest dune, and which share of the way from trough to trough is its windward side: at most about 23% there and 32 degrees behind the brink, the angle at which dry sand slides
const BRINK = 0.024; // share of a row, 2.8 m, over which the brink is round
export const WHOOPS = { apart: 5, high: 0.32 };
const SUGAR = 0.5, FIRM = 0.25, GROWS = 1500; // metres: how deep the sand is loose, on the firm flats too, and from which way on the dunes are as high as they get

export function createDunes(seed, wide) {
  const { luck, bumps } = createChance(seed), mid = 6000 /* where the run begins: not in the middle of the map, because a graphics card's numbers get coarser with the distance from its corner */, turn = Math.PI;
  /** Up the long side to a brink and down the slip face behind it, 0 to 1. */
  const sharp = v => { const u = v - Math.floor(v); if (u < CLIMB) { const t = u / CLIMB; return t * t * (2.5 - 1.5 * t); } const t = (u - CLIMB) / (1 - CLIMB); return 1 - t * (1.5 - 0.5 * t * t); };
  const crest = u => (sharp(u - BRINK) + sharp(u) + sharp(u + BRINK)) / 3; // wind and tires take the edge off
  /** How high the dunes of a row are at z, 0 to 1: gaps come about every 130 m. */
  const share = (row, z) => ease((bumps(z / 135 + row * 0.41, row * 7.3, 5) + 0.45) / 1.15);
  const parts = (x, z) => {
    const way = (x + 34 * bumps(z / 170, x / 640, 1) + 7 * bumps(z / 58, x / 300, 2) + 26 * bumps(x / 620, z / 900, 3)) / APART, row = Math.floor(way);
    const big = HIGH * share(row, z) * crest(way - row) * mix(0.5, 1, ease(Math.hypot(x - mid, z - mid) / GROWS)), flat = 1 - ease(big / 1.6);
    const own = (x + 9 * bumps(z / 47, x / 210, 6)) / 31, step = Math.floor(own), small = 2.1 * ease(bumps(x / 120, z / 95, 7) * 1.8 + 0.1) * ease(bumps(z / 40, step * 3.7, 8) + 0.55) * crest(own - step) * (1 - 0.75 * ease(big / 6)); // rollers
    const ripples = flat * ease((bumps(x / 62, z / 38, 9) - 0.2) * 4) * (1 - ease(small / 0.8)); // whoops lie where nothing else is
    return { big, small, flat, whoops: ripples * WHOOPS.high * (0.5 - 0.5 * Math.cos(2 * turn * (x + 1.6 * bumps(z / 13, 4, 10)) / WHOOPS.apart)) };
  };
  const base = (x, z) => 30 + 7 * bumps(x / 480, z / 480, 11);
  const height = (x, z) => { const p = parts(x, z); return base(x, z) + p.big + p.small + p.whoops + 0.05 * bumps(x / 6, z / 6, 12); };
  /** 0 to 1: the flats where the wind has taken the loose sand away. */
  const firm = (x, z) => { const p = parts(x, z); return p.flat * (1 - ease(p.small * 2)) * ease((bumps(x / 75, z / 75, 13) - 0.05) * 5); };
  const slope = (x, z) => Math.hypot(height(x + 1.5, z) - height(x - 1.5, z), height(x, z + 1.5) - height(x, z - 1.5)) / 3;
  /** The flattest place near a point. */
  const level = (x, z, reach) => {
    let best = [x, z, slope(x, z)];
    for (let r = 3; r <= reach; r += 3) for (let a = 0; a < 6.2; a += 0.7) { const p = [x + Math.cos(a) * r, z + Math.sin(a) * r], s = slope(...p) + r * 0.004; if (s < best[2]) best = [...p, s]; }
    return best;
  };
  const begin = () => { let best, least = Infinity; for (let i = -12; i <= 12; i++) for (let j = -12; j <= 12; j++) { const x = mid + i * 9, z = mid + j * 9, p = parts(x, z), v = p.big + p.small + p.whoops * 3 + parts(x + 15, z).big * 0.5 + parts(x - 12, z).big; if (v < least) { least = v; best = [x, z]; } } return best; };
  const start = [...begin(), 0];
  /** For the drawing in the menu: the crests of the dunes, and a way through them. */
  const card = () => {
    const [x0, z0] = [start[0] + GROWS, start[1]], crests = [], way = [];
    for (let row = 0; row < 7; row++) {
      let part = [];
      for (let z = z0 - 270; z <= z0 + 270; z += 9) {
        let x = x0 + row * APART, most = 0;
        for (let q = -APART / 2; q < APART / 2; q += 2) { const { big } = parts(x0 + row * APART + q, z); if (big > most) { most = big; x = x0 + row * APART + q; } }
        if (most < 5 || part.length && Math.abs(part.at(-1)[0] - x) > 20) { crests.push(part); part = []; }
        if (most >= 5) part.push([x, z]);
      }
      crests.push(part);
    }
    for (let k = 0; k <= 60; k++) way.push([x0 - 60 + k * 14, z0 + 45 * Math.sin(k / 9)]);
    return [way, crests.filter(c => c.length > 5)];
  };
  return {
    start, half: 6, flies: true, hint: 'Drive any way you like. Momentum carries you up, a dead stop digs you in', height, parts, card, firm, bumps, luck,
    edge: () => -20, // there is no road, so nobody is ever beside it
    ground(x, z) { return firm(x, z) > 0.5 ? { soil: 'firm', deep: FIRM, grip: GRIP.firm } : { soil: 'sand', deep: SUGAR, grip: GRIP.sugar }; },
    /** On its wheels again where it lies, or on a flatter place close by. */
    back(x, z, a) { const [u, v] = slope(x, z) < 0.12 ? [x, z] : level(x, z, 12); return [u, v, a]; },
    /** Groves of pines, junipers and dead trees in some of the hollows, and tufts of shrub. */
    fill(i, j) {
      const trees = [], solid = [], x0 = i * CELL, z0 = j * CELL, put = (kind, x, z, tall, tint, bush, k) => { trees.push({ x: x * METRE, y: height(x, z) * METRE - 0.5 - (bush ? 0.07 * tall * METRE : 0), z: z * METRE, kind, tall: tall * METRE, turn: luck(i, j, k + 5) * 6.283, tint: [...tint, 0], bush, rank: luck(i, j, k + 6) }); };
      const grove = luck(i, j, 100) < 0.16, cx = x0 + CELL * (0.25 + luck(i, j, 101) / 2), cz = z0 + CELL * (0.25 + luck(i, j, 102) / 2), near = Math.hypot(cx - start[0], cz - start[1]) < 40;
      if (grove && !near) for (let k = 0; k < 9; k++) {
        const a = luck(i, j, k * 10 + 200) * 6.283, r = 2 + 11 * luck(i, j, k * 10 + 201), x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, p = parts(x, z), which = luck(i, j, k * 10 + 202), size = luck(i, j, k * 10 + 203);
        if (p.big > 1.2 || p.small > 0.5) continue; // sand that moves buries them
        if (which < 0.5) put('pine', x, z, 5 + size * 6, [1, 1.02, 0.95], false, k * 10 + 200); else if (which < 0.75) put('snag', x, z, 4 + size * 4, [1.1, 1.1, 1.1], false, k * 10 + 200); else put('juniper', x, z, 2 + size * 2, [1.05, 1.05, 0.95], false, k * 10 + 200);
        solid.push({ x: x * METRE, z: z * METRE, r: 3, tree: trees.at(-1) });
      }
      for (let k = 0; k < 7; k++) {
        const x = x0 + luck(i, j, k * 10 + 400) * CELL, z = z0 + luck(i, j, k * 10 + 401) * CELL, p = parts(x, z);
        if (p.big < 1 && p.small < 0.6 && bumps(x / 50, z / 50, 14) > 0) put(luck(i, j, k * 10 + 402) < 0.6 ? 'sage' : 'shrub', x, z, 0.5 + 0.8 * luck(i, j, k * 10 + 403), [1.2, 1.2, 0.95], true, k * 10 + 400);
      }
      return { trees, solid, rocks: [], logs: [], posts: [] };
    },
  };
}
