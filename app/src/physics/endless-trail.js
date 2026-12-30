// The Endless Trail: a line that winds over hills towards +x, through woods, red rock, high desert and snow in turn. What lies on it: endless-obstacles.js. How it is joined to the game: endless.js.
import { between, CELL, createChance, ease, METRE, mix } from './endless-kit.js';
import { createObstacles } from './endless-obstacles.js';
import { ICE } from './snow.js';
import { GRIP } from './surface-lab.js';
import { clamp } from './util.js';

export const HALF = 2.6; // of the trail: a Raptor R is 2.2 m wide
const START = 3000, KINDS = ['forest', 'rock', 'desert', 'snow'], LOG = 0.5, WHITE = { snow: 0.28, packed: 0.28, ice: ICE }; // as LOG_GRIP and SNOW in the park
const HILLS = { forest: 1, rock: 0.8, desert: 0.5, snow: 0.42 }; // how hilly each is; packed snow has too little grip for the rest
const NATURAL = 0.38, ROAD = 0.05; // metres of snow beside the trail, and loose on it

export function createTrail(seed, wide) {
  const chance = createChance(seed), { luck, bumps } = chance, mid = 3000;
  // ---- the line: for every metre of x its z, the slope of that, and how long the trail is up to there
  const n = wide + 2, line = new Float64Array(n), rise = new Float64Array(n), long = new Float64Array(n);
  for (let x = 0; x < n; x++) line[x] = mid + 70 * bumps(x / 260, 0.5, 1) + 16 * bumps(x / 74, 0.5, 2) + 5.5 * bumps(x / 34, 0.5, 3);
  for (let x = 1; x < n - 1; x++) rise[x] = (line[x + 1] - line[x - 1]) / 2;
  for (let x = 1; x < n; x++) long[x] = long[x - 1] + Math.hypot(1, line[x] - line[x - 1]);
  const lineAt = x => { const q = clamp(x, 1, wide - 2), i = Math.floor(q), t = q - i, a = line[i], b = line[i + 1], p = rise[i], r = rise[i + 1], c = 3 * (b - a) - 2 * p - r, d = 2 * (a - b) + p + r; return [a + t * (p + t * (c + t * d)), p + t * (2 * c + t * 3 * d)]; };
  const longAt = x => { const q = clamp(x, 0, wide), i = Math.floor(q); return long[i] + (long[i + 1] - long[i]) * (q - i); };
  /** From how far along the trail to x. */
  const xAt = s => { let a = 0, b = wide; while (b - a > 1) { const m = (a + b) >> 1; if (long[m] > s) b = m; else a = m; } return a + clamp((s - long[a]) / (long[b] - long[a]), 0, 1); };
  /** From the map to the trail: { s, y: to the right of its middle, d: how far from it, x, z: the nearest point }. Further than 40 m away only d is given, and roughly. */
  function near(x, z) {
    let [c, k] = lineAt(x), u = x;
    if (Math.abs(z - c) > 40 * Math.hypot(1, k)) return { s: 0, y: 0, d: Math.abs(z - c) / Math.hypot(1, k), x, z: c, far: true };
    for (let i = 0; i < 5; i++) { const by = (u - x + (c - z) * k) / (1 + k * k); u -= by; [c, k] = lineAt(u); if (Math.abs(by) < 1e-4) break; }
    const l = Math.hypot(1, k), y = ((z - c) - (x - u) * k) / l;
    return { s: longAt(u), y, d: Math.abs(y), x: u, z: c, k };
  }

  // ---- the country it goes through
  const lands = [{ kind: 'forest', from: -1e9, to: START + 700 + 300 * luck(0, 0, 70) }];
  let bag = ['rock', 'desert', 'snow'];
  const landAt = x => {
    let k = lands.length - 1;
    while (lands[k].from <= x) { // each of the four once before one comes again
      const { kind, to } = lands[k];
      if (!bag.length) bag = KINDS.filter(q => q !== kind);
      const pick = bag.splice(Math.floor(luck(lands.length, 1, 70) * bag.length), 1)[0];
      if (bag.length === 0 && pick !== kind) bag = KINDS.filter(q => q !== pick);
      lands.push({ kind: pick, from: to, to: to + 750 + 550 * luck(lands.length, 2, 70) }); k++;
    }
    while (lands[k].from > x) k--;
    return k;
  };
  const SOFT = 13; // metres over which one country turns into the next, on a wavy border
  /** How much of a kind of country there is at a point, 0 to 1: { forest, rock, desert, snow }. */
  function country(x, z) {
    const q = x + 26 * bumps(z / 60, 2.5, 71) + 7 * bumps(x / 11, z / 11, 72), k = landAt(q), own = lands[k], out = { forest: 0, rock: 0, desert: 0, snow: 0 };
    const before = k ? 0.5 * (1 - ease((q - own.from) / SOFT)) : 0, after = 0.5 * (1 - ease((own.to - q) / SOFT));
    if (k) out[lands[k - 1].kind] += before; out[lands[k + 1].kind] += after; out[own.kind] += 1 - before - after;
    return out;
  }
  const hilly = x => { const k = landAt(x), own = lands[k], here = HILLS[own.kind], a = k ? HILLS[lands[k - 1].kind] : here, b = HILLS[lands[k + 1].kind], W = 160; return x - own.from < W ? mix(a, here, ease(0.5 + (x - own.from) / W / 2)) : own.to - x < W ? mix(b, here, ease(0.5 + (own.to - x) / W / 2)) : here; };
  const obstacles = createObstacles(chance, s => lands[landAt(xAt(s))].kind, longAt(START));

  // ---- heights
  const hills = (x, z) => 60 + hilly(x) * (28 * bumps(x / 330, z / 330, 73) + 9 * bumps(x / 125, z / 125, 74));
  /** What the ground beside the trail has of its own: hummocks in the woods, domes of rock, low mounds in the desert, smooth snow. */
  function wild(x, z, d, c) {
    let h = (0.32 * c.forest + 0.12 * c.desert + 0.12 * c.snow + 0.1 * c.rock) * bumps(x / 4.5, z / 4.5, 75) + 0.7 * (1 - c.rock) * bumps(x / 15, z / 15, 76);
    if (c.rock) h += c.rock * ease((d - 7) / 15) * 5 * Math.max(0, 0.3 + bumps(x / 19, z / 19, 77) + 0.35 * bumps(x / 8, z / 8, 78));
    if (c.desert) h += c.desert * ease((d - 8) / 20) * 1.8 * bumps(x / 31, z / 31, 79);
    return h;
  }
  const blend = d => ease((d - HALF - 0.6) / 7), shoulder = d => 1 - ease((d - HALF - 1.2) / 4.5);
  function heightOf(x, z, wood) {
    const p = near(x, z), out = blend(p.d);
    let h = 0;
    if (out < 1) { h = hills(p.x, p.z) * (1 - out) + 0.035 * (bumps(x / 2.2, z / 2.2, 80) + 0.35 * bumps(x / 0.7, z / 0.7, 81)) * (1 - out); const k = shoulder(p.d); if (k > 0) { const on = obstacles.lies(p.s, p.y); h += (on.h - (wood ? 0 : on.log)) * k; } }
    if (out > 0) h += out * (hills(x, z) + wild(x, z, p.d, country(x, z)));
    return h;
  }
  const height = (x, z) => heightOf(x, z, true);
  /** Rock without earth on it: 0 to 1. */
  const bare = (x, z, p, c, on) => (c.rock < 0.05 ? 0 : c.rock * Math.max(on?.bare || 0, ease((bumps(x / 9, z / 9, 82) + 0.3 * bumps(x / 1.9, z / 1.9, 83) + (p.d > 8 ? 0.45 : 0.05)) * 5)));
  /** Snow at a point, { soil, deep }. */
  function snow(p, on) {
    const beside = ease((p.d - HALF) / 3), wanted = on ? Math.max(ROAD, on.snow + ROAD, on.drift + ROAD) : ROAD, deep = mix(wanted, NATURAL, beside), ice = on && on.ice > 0.5 && beside < 0.5;
    return ice ? { soil: 'ice', deep: 0, grip: WHITE.ice } : { soil: deep > 0.09 ? 'snow' : 'packed', deep, grip: WHITE.packed };
  }
  const place = s => { const x = xAt(s), [z, k] = lineAt(x); return [x, z, Math.atan(k)]; };
  let stuck = null; // the obstacle where the truck was put back last
  return {
    start: [START, lineAt(START)[0], Math.atan(lineAt(START)[1])], half: HALF, hint: 'Follow the posts. RECOVER at an obstacle, twice, puts you past it', height, near, card: () => [Array.from({ length: 160 }, (_, k) => place(longAt(START) + k * 5).slice(0, 2)), []], country, obstacles, bare, bumps, luck, snow, place, lands, landAt,
    drawn: (x, z) => heightOf(x, z, false), // logs are things of their own in the picture
    lies: p => (shoulder(p.d) > 0 ? obstacles.lies(p.s, p.y) : null),
    edge: (x, z) => near(x, z).d - HALF,
    ground(x, z) {
      const p = near(x, z), on = shoulder(p.d) > 0.5 ? obstacles.lies(p.s, p.y) : null, c = country(x, z);
      if (on?.mud > 0.5) return { soil: 'bog', deep: 0.25 * on.mud, grip: GRIP.bog };
      if (on?.wood) return { soil: 'loam', deep: 0, grip: LOG, wood: true };
      if (on?.rock > 0.4) return { soil: 'red', deep: 0, grip: GRIP.rock };
      if (c.snow > 0.5) return snow(p, on);
      if (on?.sand > 0.5) return { soil: 'sand', deep: 0.3 * on.sand, grip: GRIP.sugar };
      if (c.rock > 0.5) return bare(x, z, p, c, on) > 0.5 ? { soil: 'red', deep: 0, grip: GRIP.rock } : { soil: 'red', deep: 0.05, grip: GRIP.dirt };
      return { soil: 'loam', deep: p.d < HALF ? on?.worn > 0.5 ? 0.06 : 0.02 : 0.035, grip: GRIP.dirt };
    },
    /** For the map: the trail around a place, all in game units. */
    way(x, y, reach) { const s = longAt(x / METRE), far = reach / METRE, out = []; for (let k = -far; k <= far; k += 6) { const [u, v] = place(s + k); out.push([u * METRE, v * METRE]); } return out; },
    /** On the nearest point of the trail, facing the way it faced. In an obstacle: in front of it, and past it when that was not enough the first time. */
    back(x, z, a) {
      const p = near(x, z), s0 = p.far ? longAt(x) : p.s, o = obstacles.at(s0), from = longAt(START);
      let s = Math.max(s0, from);
      if (o) { s = o === stuck || s0 > o.s + o.long * 0.7 ? o.s + o.long + 4 : Math.max(from, o.s - 5); stuck = o; }
      const [u, v, way] = place(s);
      return [u, v, Math.cos(way - a) < 0 ? way + Math.PI : way];
    },
    fill(i, j) {
      const trees = [], solid = [], rocks = [], logs = [], posts = [], signs = [], x0 = i * CELL, z0 = j * CELL, first = near(x0 + CELL / 2, z0 + CELL / 2), WAYSIDE = first.d < 70;
      const put = (set, kind, x, z, tall, tint, grey, bush, k) => trees.push({ set, x: x * METRE, y: height(x, z) * METRE - (bush ? 0.07 * tall * METRE : 0.5), z: z * METRE, kind, tall: tall * METRE, turn: luck(i, j, k + 5) * 6.283, tint: [...tint.map(v => v * (0.86 + 0.3 * luck(i, j, k + 7))), grey], bush, rank: luck(i, j, k + 6) });
      const SIDE = 9, GAP = CELL / SIDE;
      for (let a = 0; a < SIDE; a++) for (let b = 0; b < SIDE; b++) { // trees
        const k = 1000 + (a * SIDE + b) * 10, x = x0 + (a + 0.05 + 0.9 * luck(i, j, k)) * GAP, z = z0 + (b + 0.05 + 0.9 * luck(i, j, k + 1)) * GAP, c = country(x, z), pick = luck(i, j, k + 2), which = luck(i, j, k + 3), size = luck(i, j, k + 4);
        const dense = 0.62 * c.forest + 0.42 * c.snow + 0.1 * c.rock + 0.035 * c.desert; if (pick > dense * (0.75 + 0.6 * bumps(x / 38, z / 38, 84))) continue;
        const d = near(x, z).d, room = HALF + 1.5 + size * 0.8; if (d < room) continue;
        const kind = c.forest >= 0.5 ? 'forest' : c.snow >= 0.5 ? 'snow' : c.rock >= 0.5 ? 'rock' : c.desert >= 0.5 ? 'desert' : null; if (!kind) continue;
        let r = 3.4;
        if (kind === 'forest' || kind === 'snow') {
          const white = kind === 'snow' ? 2 : 0;
          if (which > 0.965) put('trees', 'snag', x, z, 8 + size * 11, [1, 1, 1], white, false, k);
          else { const what = which < 0.36 ? 'douglasfir' : which < 0.6 ? 'hemlock' : which < 0.7 ? 'oldfir' : which < 0.8 ? (white ? 'hemlock' : 'ponderosa') : 'youngfir'; put('cascades', what, x, z, what === 'youngfir' ? 3 + size * 7 : what === 'oldfir' ? 25 + size * 13 : 14 + size * 17, [1.12, 1.12, 1.06], white, false, k); if (what === 'oldfir') r = 5; }
        } else put('trees', which < 0.82 ? 'juniper' : 'snag', x, z, 2.2 + size * 2.8, [1.15, 1.1, 1], 0.5, false, k);
        solid.push({ x: x * METRE, z: z * METRE, r, tree: trees.at(-1) });
      }
      if (WAYSIDE) for (let q = 0; q < 46; q++) { // bushes
        const k = 3000 + q * 10, x = x0 + luck(i, j, k) * CELL, z = z0 + luck(i, j, k + 1) * CELL, d = near(x, z).d; if (d < HALF + 0.5 || d > 42) continue;
        const c = country(x, z), which = luck(i, j, k + 2), size = luck(i, j, k + 3);
        if (c.forest > 0.5 && bumps(x / 8, z / 8, 85) > -0.3) { if (which < 0.5) put('cascades', 'fern', x, z, 0.5 + size * 0.6, [1.05, 1.1, 0.95], 0, true, k); else if (which < 0.88) put('cascades', 'huckleberry', x, z, 0.5 + size * 0.9, which < 0.6 ? [1.3, 0.85, 0.6] : [1, 1.05, 0.9], 0, true, k); else put('cascades', 'vinemaple', x, z, 1.6 + size * 2.2, [1.1, 1.05, 0.8], 0, true, k); }
        else if (c.desert > 0.5 || c.rock > 0.5 && which < 0.4) put('trees', 'sage', x, z, 0.5 + size * 0.6, [1.4, 1.32, 1.12], 0.5, true, k);
      }
      for (let q = 0; q < (WAYSIDE ? 16 : 5); q++) { // rocks. The big ones stop a truck
        const k = 5000 + q * 10, x = x0 + luck(i, j, k) * CELL, z = z0 + luck(i, j, k + 1) * CELL, d = near(x, z).d, c = country(x, z), size = luck(i, j, k + 2), often = c.rock + 0.5 * c.desert + 0.35 * c.forest + 0.2 * c.snow;
        if (luck(i, j, k + 3) > often) continue;
        const r = (d < 45 ? 0.14 : 0.6) + size ** 4 * 2; if (d < HALF + 0.6 + r) continue;
        rocks.push({ x, z, r, tall: r * (0.55 + 0.4 * luck(i, j, k + 4)), turn: luck(i, j, k + 5) * 6.283, red: c.rock > 0.5 || c.desert > 0.5, white: c.snow > 0.5, k });
        if (r > 0.5) solid.push({ x: x * METRE, z: z * METRE, r: r * 0.8 * METRE });
      }
      if (first.d < CELL) { // what belongs to the trail: each thing to the cell its middle lies in
        const mine = ([x, z]) => Math.floor(x / CELL) === i && Math.floor(z / CELL) === j, beside = (s, y) => { const [x, z, a] = place(s); return [x - Math.sin(a) * y, z + Math.cos(a) * y, a]; };
        const from = longAt(x0 - 6), to = longAt(x0 + CELL + 6), seen = new Set();
        for (let s = from - 8; s < to + 8; s += 8) for (const o of obstacles.around(s)) {
          if (seen.has(o)) continue; seen.add(o);
          for (const l of o.bars || []) if (mine(beside(o.s + l.s, l.mid))) logs.push({ ...l, points: Array.from({ length: l.root ? 6 : 2 }, (_, k, m = l.root ? 5 : 1) => { const y = l.mid + (k / m - 0.5) * l.long; return beside(o.s + (l.root ? l.s + (y - l.mid) * l.turn + l.wavy * bumps(y * 1.3, l.s, 88) : l.s + (y - l.mid) * l.turn), y); }), white: o.land === 'snow' });
        }
        for (let k = Math.ceil(from / 24); k * 24 < to; k++) { const at = beside(k * 24, (k % 2 ? 1 : -1) * (HALF + 0.55)); if (mine(at)) posts.push({ x: at[0], z: at[1], a: at[2] }); }
        for (let q = Math.max(1, Math.ceil((from - longAt(START)) / 402.3)); q * 402.3 + longAt(START) < to; q++) { const at = beside(longAt(START) + q * 402.3, HALF + 1.1); if (mine(at)) signs.push({ x: at[0], z: at[1], a: at[2], quarters: q, wide: 1.36 }); } // a mile sign every quarter of a mile
      }
      return { trees, solid, rocks, logs, posts, signs };
    },
  };
}
