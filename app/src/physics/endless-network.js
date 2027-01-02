// The trails of the Endless Rockies. Junctions lie on a wide, uneven net over the map, and between two of them a trail is laid the way a road builder would do it: the cheapest way over the mountain, where climbing costs more the steeper it gets, so that it winds along the slopes and turns back on itself where they are too steep.
// Each is worked out when the truck comes near and is always the same for the same seed. What lies on them: endless-obstacles.js.
// Metres; s along a trail, y to the right of its middle.
import { boreInto, boreThrough, COVER, createCave, FACE, STRAIGHT } from './endless-caves.js';
import { ease } from './endless-kit.js';
import { createObstacles } from './endless-obstacles.js';
import { clamp } from './util.js';

export const NET = 1150, STEP = 4; // from junction to junction; from point to point of a trail
const GRID = 16, STEEP = 0.2; // the net of points a way is looked for on; the climb from which on it gets expensive
const SIDE = NET * 1.62; // how much of the map around two junctions is searched
const ROUND = 10.5; // the tightest hairpin
export const HALF = 2.6;
const REACH = 72, SQUARE = 32; // how far a trail changes the ground beside it; squares of the map that know the trails near them
const ROOM = 10; // and where trails meet, to turn around in
export const YARD = { mine: 11, view: 5 }; // so much wider is the level place where a trail ends
const apart = (p, q) => Math.abs(Math.atan2(Math.sin(p - q), Math.cos(p - q))), APART = 1.05; // radians between two trails that leave a junction
export const CUT = 1.5, FILL = 0.85; // how steep the bank above a trail is and the one below it: blasted rock, and rubble that has slid as far as it will

const MOVES = [];
for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) { const gcd = (p, q) => (q ? gcd(q, p % q) : Math.abs(p)); if ((a || b) && gcd(a, b) === 1) MOVES.push({ a, b, long: Math.hypot(a, b) * GRID, way: Math.atan2(b, a), n: Math.max(Math.abs(a), Math.abs(b)) }); }
const TURN = MOVES.map(p => MOVES.map(q => { const t = Math.abs(Math.atan2(Math.sin(q.way - p.way), Math.cos(q.way - p.way))); return t > 2.55 ? Infinity : t < 0.2 ? 0 : 5 * t + 24 * Math.max(0, t - 0.9) ** 1.5; })); // metres of detour that a bend is worth

/** The cheapest way from one place to another over a grid of heights: [[x, z], ...] (A*, a search that looks first where the goal is near). heightAt(i, j): of a point of the grid. It pauses now and then, so that a picture can be drawn in between. dear(x, z): how many times as expensive a place is. */
export function* findWay([ax, az], [bx, bz], heightAt, dear) {
  const i0 = Math.floor(((ax + bx) / 2 - SIDE / 2) / GRID), j0 = Math.floor(((az + bz) / 2 - SIDE / 2) / GRID), W = Math.ceil(SIDE / GRID), n = W * W, id = (x, z) => clamp(Math.round(z / GRID) - j0, 0, W - 1) * W + clamp(Math.round(x / GRID) - i0, 0, W - 1);
  const cost = new Float32Array(n).fill(Infinity), times = new Float32Array(n), from = new Int32Array(n).fill(-1), by = new Int8Array(n).fill(-1), done = new Uint8Array(n), h = new Float32Array(n);
  for (let j = 0; j < W; j++) { for (let i = 0; i < W; i++) { h[j * W + i] = heightAt(i0 + i, j0 + j); times[j * W + i] = dear((i0 + i) * GRID, (j0 + j) * GRID); } if (j % 8 === 7) yield; }
  const start = id(ax, az), goal = id(bx, bz), gi = goal % W, gj = Math.floor(goal / W), heap = [], order = []; // a heap: the smallest first
  const push = (v, o) => { let k = heap.length; heap.push(v); order.push(o); while (k) { const p = (k - 1) >> 1; if (order[p] <= o) break; heap[k] = heap[p]; order[k] = order[p]; k = p; } heap[k] = v; order[k] = o; };
  const pop = () => { const top = heap[0], v = heap.pop(), o = order.pop(), m = heap.length; if (m) { let k = 0; for (;;) { let c = 2 * k + 1; if (c >= m) break; if (c + 1 < m && order[c + 1] < order[c]) c++; if (order[c] >= o) break; heap[k] = heap[c]; order[k] = order[c]; k = c; } heap[k] = v; order[k] = o; } return top; };
  cost[start] = 0; push(start, 0); let tries = 0;
  while (heap.length) {
    if (++tries % 500 === 0) yield;
    const v = pop(); if (done[v]) continue; done[v] = 1; if (v === goal) break;
    const i = v % W, j = (v - i) / W, was = by[v];
    for (let m = 0; m < MOVES.length; m++) {
      const { a, b, long, n: many } = MOVES[m], p = i + a, q = j + b; if (p < 0 || q < 0 || p >= W || q >= W) continue;
      const u = q * W + p; if (done[u]) continue;
      const bend = was < 0 ? 0 : TURN[was][m]; if (bend === Infinity) continue;
      const climb = Math.abs(h[u] - h[v]) / long; let off = 0;
      for (let k = 1; k < many; k++) { const x = i + a * k / many, y = j + b * k / many, fx = Math.floor(x), fy = Math.floor(y), tx = x - fx, ty = y - fy, w = fy * W + fx, r = tx ? 1 : 0, d = ty ? W : 0; off = Math.max(off, Math.abs((h[w] * (1 - tx) + h[w + r] * tx) * (1 - ty) + (h[w + d] * (1 - tx) + h[w + d + r] * tx) * ty - h[v] - (h[u] - h[v]) * k / many)); }
      const c = cost[v] + bend + long * times[u] * (1 + (climb / 0.13) ** 2 + 70 * Math.max(0, climb - STEEP) + 0.35 * Math.max(0, off - 1) ** 1.5);
      if (c < cost[u]) { cost[u] = c; from[u] = v; by[u] = m; push(u, c + 1.02 * GRID * Math.hypot(p - gi, q - gj)); }
    }
  }
  const way = []; for (let v = goal; v >= 0; v = from[v]) way.push([(i0 + v % W) * GRID, (j0 + Math.floor(v / W)) * GRID]);
  way.reverse(); way[0] = [ax, az]; way[way.length - 1] = [bx, bz];
  return way;
}

/** A line of points as one with a point every STEP metres. */
function even(line) {
  let long = 0; const at = line.map((p, k) => (long += k ? Math.hypot(p[0] - line[k - 1][0], p[1] - line[k - 1][1]) : 0)), n = Math.max(2, Math.round(long / STEP)) + 1, x = new Float64Array(n), z = new Float64Array(n);
  for (let i = 0, k = 1; i < n; i++) { const s = long * i / (n - 1); while (k < line.length - 1 && at[k] < s) k++; const t = (s - at[k - 1]) / (at[k] - at[k - 1] || 1); x[i] = line[k - 1][0] + (line[k][0] - line[k - 1][0]) * t; z[i] = line[k - 1][1] + (line[k][1] - line[k - 1][1]) * t; }
  return { x, z, n, step: long / (n - 1), long };
}

/** Round corners, and a point every STEP metres: { x, z: Float64Array }. */
function rounded(way) {
  const pts = [way[0]];
  for (let k = 1; k < way.length - 1; k++) { // straight pieces become one, so that corners have room
    const [a, b, c] = [pts.at(-1), way[k], way[k + 1]], cross = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]), l = Math.hypot(b[0] - a[0], b[1] - a[1]) * Math.hypot(c[0] - b[0], c[1] - b[1]);
    if (Math.abs(cross) > 0.02 * l || (b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1]) < 0) pts.push(b);
  }
  pts.push(way.at(-1));
  const fine = [pts[0]], add = p => { const q = fine.at(-1); if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.3) fine.push(p); };
  for (let k = 1; k < pts.length - 1; k++) {
    const [a, b, c] = [pts[k - 1], pts[k], pts[k + 1]], p = [a[0] - b[0], a[1] - b[1]], q = [c[0] - b[0], c[1] - b[1]], lp = Math.hypot(...p), lq = Math.hypot(...q), turn = Math.PI - Math.acos(clamp((p[0] * q[0] + p[1] * q[1]) / lp / lq, -1, 1));
    const room = Math.min(lp * (k === 1 ? 0.9 : 0.5), lq * (k === pts.length - 2 ? 0.9 : 0.5)), radius = Math.min(60, Math.max(room / Math.tan(turn / 2), 3)), cut = Math.min(room, radius * Math.tan(turn / 2)), P = [b[0] + p[0] / lp * cut, b[1] + p[1] / lp * cut], Q = [b[0] + q[0] / lq * cut, b[1] + q[1] / lq * cut], n = Math.max(2, Math.ceil(turn * radius / 2));
    // an arc between P and Q that touches both legs
    const bis = [p[0] / lp + q[0] / lq, p[1] / lp + q[1] / lq], lb = Math.hypot(...bis) || 1, away = Math.hypot(cut, radius), m = [b[0] + bis[0] / lb * away, b[1] + bis[1] / lb * away], a0 = Math.atan2(P[1] - m[1], P[0] - m[0]), a1 = Math.atan2(Q[1] - m[1], Q[0] - m[0]), by = Math.atan2(Math.sin(a1 - a0), Math.cos(a1 - a0));
    for (let i = 0; i <= n; i++) add([m[0] + radius * Math.cos(a0 + by * i / n), m[1] + radius * Math.sin(a0 + by * i / n)]);
  }
  add(pts.at(-1));
  let line = even(fine);
  for (let round = 0, bad = 1; bad && round < 150; round++) { // what is still too tight is pulled straighter, a little at a time
    if (round % 15 === 14) line = even(Array.from(line.x, (v, i) => [v, line.z[i]])); // that crowds some points
    const { x, z, n } = line, tight = [];
    for (let i = 1; i < n - 1; i++) { const p = x[i] - x[i - 1], q = z[i] - z[i - 1], r = x[i + 1] - x[i], s = z[i + 1] - z[i], l = Math.hypot(p, q) || 1, m = Math.hypot(r, s) || 1; if (Math.abs(Math.atan2(p * s - q * r, p * r + q * s)) > (l + m) / 2 / ROUND) tight.push(i); }
    bad = tight.length;
    for (const i of tight) for (let k = Math.max(1, i - 2); k <= Math.min(n - 2, i + 2); k++) { x[k] += ((x[k - 1] + x[k + 1]) / 2 - x[k]) * 0.4; z[k] += ((z[k - 1] + z[k + 1]) / 2 - z[k]) * 0.4; }
  }
  return even(Array.from(line.x, (v, i) => [v, line.z[i]]));
}

/** How high a trail lies at each of its points: the ground there without its bumps, never steeper than MOST, and at both ends as high as the junction. under(k): its height where it runs under the mountain. */
const MOST = 0.27, PAD = 16; // metres around a junction that are level
function graded({ x, z, n, step }, natural, ha, hb, under = () => undefined) {
  const raw = Float64Array.from(x, (v, i) => under(i) ?? natural(v, z[i])), soft = new Float64Array(n), up = new Float64Array(n), low = new Float64Array(n), R = 6;
  for (let i = 0; i < n; i++) { let sum = 0, w = 0; for (let k = Math.max(0, i - R); k <= Math.min(n - 1, i + R); k++) { const q = R + 1 - Math.abs(k - i); sum += raw[k] * q; w += q; } soft[i] = sum / w; }
  const flat = Math.ceil(PAD / step); for (let i = 0; i <= flat && i < n; i++) { soft[i] = ha; soft[n - 1 - i] = hb; }
  const by = Math.max(MOST * step, 1.05 * Math.abs(ha - hb) / Math.max(1, n - 1 - 2 * flat));
  for (let i = 0; i < n; i++) { const p = Math.max(0, i - flat) * by, q = Math.max(0, n - 1 - i - flat) * by; soft[i] = clamp(soft[i], Math.max(ha - p, hb - q), Math.min(ha + p, hb + q)); } // the heights of both ends are given
  up.set(soft); low.set(soft);
  for (let i = 1; i < n; i++) { up[i] = Math.min(up[i], up[i - 1] + by); low[i] = Math.max(low[i], low[i - 1] - by); }
  for (let i = n - 2; i >= 0; i--) { up[i] = Math.min(up[i], up[i + 1] + by); low[i] = Math.max(low[i], low[i + 1] - by); }
  const h = up.map((v, i) => (v + low[i]) / 2), out = new Float64Array(n); // the middle between the highest and the lowest road that is not too steep: as much is dug away as filled up
  for (let i = 0; i < n; i++) { let sum = 0, w = 0; for (let k = -2; k <= 2; k++) { const q = clamp(i + k, 0, n - 1), a = 3 - Math.abs(k); sum += h[q] * a; w += a; } out[i] = sum / w; } // no kinks
  return out;
}

const FIRST = ['Silver Queen', 'Ptarmigan', 'Columbine', 'Galena', 'Elkhorn', 'Lost Mule', 'Thunder', 'Copper King', 'Marmot', 'Paintbrush', 'Sourdough', 'Lantern', 'Bristlecone', 'Snowshoe', 'Red Cloud', 'Broken Axle', 'Gold Pan', 'Wild Iris', 'Stovepipe', 'Bear Paw', 'Powder House', 'Whistler', 'Tin Roof', 'Raven', 'Pack Rat', 'Bighorn', 'Mule Shoe', 'Last Dime', 'Aspen Bell', 'Rusty Nail', 'Windy', 'Blue Grouse', 'Prospect', 'Larkspur', 'Iron Kettle', 'Lone Fir', 'Coyote', 'Whiskey', 'Quartz', 'Hail Mary', 'Pine Marten', 'Dynamite', 'Homesteader', 'Shooting Star', 'Ore Bucket', 'Beaver Tail', 'Grubstake', 'Cloudburst', 'Lost Boot', 'Yellow Pine', 'Nine Lives', 'Porcupine', 'Moonshine', 'Granite', 'Old Glory', 'Jackrabbit', 'Lucky Strike', 'Badger', 'Cold Spring'];
const LAST = { pass: ['Pass', 'Divide', 'Pass'], shelf: ['Shelf', 'Steps', 'Grade'], timber: ['Jeep Trail', 'Run', 'Cutoff'], creek: ['Gulch', 'Creek', 'Basin'], mine: ['Mine Road'], view: ['Overlook', 'Point', 'Lookout'], cave: ['Cavern', 'Grotto', 'Cave'], tunnel: ['Tunnel'] };
/** What lies on each kind of trail (endless-obstacles.js). */
const ON = {
  pass: ['ledges', 'garden', 'stones', 'lean', 'stones', 'moguls'], shelf: ['ledges', 'steps', 'stones', 'ledges', 'garden'], timber: ['roots', 'logs', 'steps', 'garden', 'mud', 'ditch', 'ledges'],
  creek: ['mud', 'ditch', 'roots', 'ruts', 'corduroy', 'stones'], mine: ['ruts', 'stones', 'ditch', 'steps'], view: ['stones', 'ledges', 'ruts', 'lean'], cave: ['stones', 'steps', 'garden', 'roots', 'ditch'], tunnel: ['ledges', 'stones', 'steps', 'garden', 'ruts', 'ditch'],
  under: ['stones', 'steps', 'stones', 'ledges'], mouth: [],
};
export const KINDS = { pass: 'High pass', shelf: 'Shelf road', timber: 'Timber trail', creek: 'Valley trail', mine: 'Mine road', view: 'Overlook', cave: 'Crystal cave', tunnel: 'Tunnel trail' };

/** chance: from createChance(seed). natural(x, z): the mountain. tree: height from which on none grow. wide: of the map. */
export function createNetwork({ luck, bumps }, natural, tree, wide) {
  const cells = Math.floor(wide / NET), nodes = new Map(), trails = new Map(), plans = new Map(), squares = new Map(), grid = new Map(), ways = new Map(), busy = []; // ways: number of a trail: its way over the mountain, the part that takes long
  const heightAt = (i, j) => { const k = i * 65536 + j; let v = grid.get(k); if (v === undefined) { if (grid.size > 60000) grid.clear(); grid.set(k, v = natural(i * GRID, j * GRID)); } return v; };
  const slope = (x, z, d = 8) => Math.hypot(natural(x + d, z) - natural(x - d, z), natural(x, z + d) - natural(x, z - d)) / 2 / d;
  /** A junction: the most level place near a corner of the net. */
  function node(i, j) {
    const key = i * 65536 + j; let v = nodes.get(key); if (v) return v;
    const x0 = (i + 0.5 + 0.5 * (luck(i, j, 300) - 0.5)) * NET, z0 = (j + 0.5 + 0.5 * (luck(i, j, 301) - 0.5)) * NET; let least = Infinity;
    for (let r = 0; r <= 150; r += 30) for (let a = 0; a < (r ? 8 : 1); a++) { const x = x0 + r * Math.cos(a * 0.785 + r), z = z0 + r * Math.sin(a * 0.785 + r), s = slope(x, z, 14) + r * 0.0006; if (s < least) { least = s; v = { x, z }; } }
    v.h = (natural(v.x, v.z) * 2 + natural(v.x + 7, v.z) + natural(v.x - 7, v.z) + natural(v.x, v.z + 7) + natural(v.x, v.z - 7)) / 6; v.i = i; v.j = j;
    nodes.set(key, v); return v;
  }
  /** Which way each trail leaves a junction: [[number of the trail, angle], ...], at least APART from each other, so that no two run side by side. */
  function arms(v) {
    if (v.arms) return v.arms;
    const list = [[v.i, v.j, 0], [v.i, v.j, 1], [v.i, v.j, 2], [v.i - 1, v.j, 0], [v.i, v.j - 1, 1]].map(([i, j, w]) => [keyOf(i, j, w), plan(i, j, w)]).filter(p => p[1]).map(([key, { a, b }]) => { const to = a === v ? b : a; return [key, Math.atan2(to.z - v.z, to.x - v.x)]; }).sort((p, q) => p[1] - q[1]);
    for (let round = 0; round < 40; round++) for (let k = 0, n = list.length; n > 1 && k < n; k++) { const p = list[k], q = list[(k + 1) % n], gap = q[1] - p[1] + (k === n - 1 ? 2 * Math.PI : 0); if (gap < APART) { p[1] -= (APART - gap) / 2; q[1] += (APART - gap) / 2; } }
    return v.arms = list;
  }
  /** Near its two junctions a trail keeps to its own side: how many times as expensive each place is for it. */
  function sides(key, a, b) {
    const ends = [a, b].filter(v => v.i !== undefined).map(v => ({ v, own: arms(v).find(p => p[0] === key)[1], others: arms(v).filter(p => p[0] !== key).map(p => p[1]) }));
    return (x, z) => {
      let k = 1; for (const { v, own, others } of ends) { const d = Math.hypot(x - v.x, z - v.z); if (d > 280 || d < 9 || !others.length) continue; const w = Math.atan2(z - v.z, x - v.x), mine = apart(w, own), next = Math.min(...others.map(o => apart(w, o))); k += 14 * (mine / (mine + next + 1e-6)) ** 3 * (1 - ease((d - 150) / 130)); }
      return k;
    };
  }
  const inside = (i, j) => i >= 2 && j >= 2 && i < cells - 2 && j < cells - 2;
  /** Where a trail with this number runs from and to, or undefined. which: 0 to the next junction on the right, 1 to the one below, 2 a dead end. */
  function plan(i, j, which) { const key = keyOf(i, j, which); if (!plans.has(key)) plans.set(key, planned(i, j, which)); return plans.get(key); }
  function planned(i, j, which) {
    if (!inside(i, j)) return undefined;
    if (which < 2) return inside(i + !which, j + which) && luck(i, j, 310 + which) < 0.8 ? { a: node(i, j), b: node(i + !which, j + which) } : undefined;
    if (luck(i, j, 312) > 0.72) return undefined;
    const a = node(i, j), kind = luck(i, j, 313), mine = kind < 0.68, others = [[plan(i, j, 0), 'b'], [plan(i, j, 1), 'b'], [plan(i - 1, j, 0), 'a'], [plan(i, j - 1, 1), 'a']].filter(([p]) => p).map(([p, k]) => Math.atan2(p[k].z - a.z, p[k].x - a.x)); let b, best = -Infinity, cave; // into a mountain, to a mine on a mountainside, or as high up as there is a level place to look out from
    for (let k = 0; k < 26; k++) { const w = luck(i, j, 320 + k) * 6.28319, r = 230 + 300 * luck(i, j, 350 + k), x = a.x + Math.cos(w) * r, z = a.z + Math.sin(w) * r, h = natural(x, z), s = slope(x, z, 12), free = Math.min(1, ...others.map(o => apart(o, w))), v = (mine ? -Math.abs(s - 0.42) * 100 + (h - a.h) * 0.1 : h - a.h - 160 * Math.max(0, s - 0.12)) - 150 * (1 - free); if (v > best) { best = v; b = { x, z, h }; } }
    if (kind < 0.42) for (let k = 0, most = 0; k < 40; k++) { const w = luck(i, j, 380 + k) * 6.28319, r = 170 + 340 * luck(i, j, 430 + k), v = 1 - Math.min(1, ...others.map(o => apart(o, w))), at = v < 0.3 && boreInto(a.x + Math.cos(w) * r, a.z + Math.sin(w) * r, natural, q => luck(i, j, 480 + q)); if (at && at.steep - 0.02 * Math.abs(at.t0 - 14) - v > most - 1) { most = at.steep - 0.02 * Math.abs(at.t0 - 14) - v + 1; cave = at; } }
    if (cave) return { a, b: cave, end: 'cave', cave };
    if (!mine) b.h += 1.8; // filled up, not dug in: nothing stands in the view
    return { a, b, end: mine ? 'mine' : 'view' };
  }
  const middle = ({ a, b }) => [(a.x + b.x) / 2, (a.z + b.z) / 2];

  /** The line of a trail that runs under the mountain, or nothing if that does not work out there. */
  function dig(way, a, b, end, { i, j, points, hall, cover, levels: [ha, hb] = [] }, pick) {
    const line = rounded(end ? [...way, ...points] : [...way.slice(0, i + 1), ...points, ...way.slice(j)]), { x, z, n, step } = line;
    const closest = ([u, v]) => { let k = 0, least = Infinity; for (let q = 0; q < n; q++) { const d = Math.hypot(x[q] - u, z[q] - v); if (d < least) { least = d; k = q; } } return k; }, k0 = closest(points[0]), k1 = end ? n - 1 : closest(points.at(-1)); if (k1 - k0 < 50 / step) return undefined;
    const from = end ? closest(way.at(-1)) : closest(way[i]), to = end ? n - 1 : closest(way[j]), h = graded(line, natural, a.h, b.h, end ? k => (k >= from ? b.h : undefined) : k => (k >= from && k <= to ? ha + (hb - ha) * (k - from) / (to - from) : undefined));
    const cave = createCave({ key: 0, ...line, h }, { s0: k0 * step, s1: k1 * step, end: !!end, style: end || pick(3) < 0.35 ? 'natural' : 'mine', hall: end ? { ...hall, s: line.long - hall.from } : (k1 - k0) * step > 84 && cover > 19 ? { s: (k0 + k1) / 2 * step, half: 8.5 + 2.5 * pick(4), high: 8 + 2 * pick(5), reach: 15 + 5 * pick(6) } : null }, { bumps, luck });
    for (const m of cave.mouths) for (const t of [-3, 5, 10]) { const [u, v] = cave.place(m.s + m.on * t); if (Math.abs((v - m.z) * Math.cos(m.way) - (u - m.x) * Math.sin(m.way)) > 0.35) return undefined; } // it has to go straight in
    for (let k = k0; k <= k1; k++) { const deep = cave.depth(k * step); if (natural(x[k], z[k]) - h[k] < (deep < 6 ? COVER - 1.5 : cave.high(k * step) + 2)) return undefined; }
    return { line, h, cave };
  }

  function* build(key, i, j, which, { a, b, end, cave: into }) {
    const way = ways.get(key) || (yield* findWay([a.x, a.z], [b.x, b.z], heightAt, sides(key, a, b))), pick = q => luck(i, j, 500 + 10 * which + q), hole = into || !end && pick(0) < 0.75 && boreThrough(way, natural, pick); ways.set(key, way); yield;
    const dug = hole && dig(way, a, b, end, hole, pick), line = dug ? dug.line : rounded(way), n = line.n, h = dug ? dug.h : graded(line, natural, a.h, b.h), under = k => !!dug && k > dug.cave.k0 && (dug.cave.end || k < dug.cave.k1); if (end === 'cave' && !dug) end = 'view'; yield;
    if (end && Math.abs(b.h - a.h) > 0.29 * (line.long - 2 * PAD)) { trails.set(key, null); return undefined; } // too steep, with no room for bends
    let high = 0, aside = 0, steep = 0, top = 0; const grades = [];
    for (let k = 1; k < n - 1; k++) { if (under(k)) continue; const { x, z } = line, tx = x[k + 1] - x[k - 1], tz = z[k + 1] - z[k - 1], l = Math.hypot(tx, tz), across = Math.abs(natural(x[k] - tz / l * 9, z[k] + tx / l * 9) - natural(x[k] + tz / l * 9, z[k] - tx / l * 9)) / 18; aside += across > 0.42; high += h[k] > tree; grades.push(Math.abs(h[k + 1] - h[k - 1]) / l); if (h[k] > h[top]) top = k; }
    grades.sort((p, q) => p - q); steep = grades[Math.floor(grades.length * 0.9)]; high /= n; aside /= n;
    const kind = end || (dug ? 'tunnel' : high > 0.3 ? 'pass' : aside > 0.3 ? 'shelf' : steep < 0.13 && luck(i, j, 330 + which) < 0.6 ? 'creek' : 'timber');
    const rated = clamp(Math.round(1.2 + 9 * steep + 3.5 * aside + (kind === 'timber' || kind === 'cave' ? 1.5 : 0) + 3.4 * (luck(i, j, 334 + which) - 0.25)), 2, 8), hard = (rated - 2) / 6, own = i * 977 + j * 3491 + which * 131;
    const names = LAST[kind], name = `${FIRST[(i * 7 + j * 17 + which * 23 + Math.floor(luck(0, 0, 340) * 59)) % FIRST.length]} ${names[Math.floor(luck(i, j, 341 + which) * names.length)]}`;
    const trail = { key, name, kind, rated, a, b, end, ...line, h, top, first: 26, last: line.long - (end ? 30 : 26) };
    if (dug) trail.cave = createCave(trail, dug.cave, { bumps, luck });
    const { cave } = trail, landAt = s => { if (!cave) return kind; const deep = cave.depth(s); return deep < -9 ? kind : deep < 16 || cave.open(s) > 0 || cave.end && s > cave.hall.s ? 'mouth' : 'under'; };
    trail.box = [Math.min(...line.x), Math.max(...line.x), Math.min(...line.z), Math.max(...line.z)];
    trail.obstacles = createObstacles({ luck: (p, q, r) => luck(p + own, q, r), bumps }, landAt, trail.first, { kinds: ON, hard: () => hard, until: trail.last, gap: 95 - 62 * hard });
    // which squares of the map it touches, and with which of its points
    const last = new Map();
    for (let k = 0; k < n; k++) if (!under(k)) for (let p = Math.floor((line.x[k] - REACH) / SQUARE); p <= Math.floor((line.x[k] + REACH) / SQUARE); p++) for (let q = Math.floor((line.z[k] - REACH) / SQUARE); q <= Math.floor((line.z[k] + REACH) / SQUARE); q++) {
      if (Math.hypot(Math.max(p * SQUARE - line.x[k], 0, line.x[k] - (p + 1) * SQUARE), Math.max(q * SQUARE - line.z[k], 0, line.z[k] - (q + 1) * SQUARE)) > REACH) continue;
      const s = p * 65536 + q, run = last.get(s); if (run && run.to === k - 1) { run.to = k; continue; }
      const fresh = { trail, from: k, to: k }; last.set(s, fresh); const list = squares.get(s); if (list) list.push(fresh); else squares.set(s, [fresh]);
    }
    trails.set(key, trail); changed.push(trail); changed.count++;
    return trail;
  }
  const changed = Object.assign([], { count: 0 }), keyOf = (i, j, which) => (i * 65536 + j) * 3 + which;
  /** Numbers of the trails that may come within far metres of a place. */
  function wanted(x, z, far) {
    const list = [], reach = SIDE / 2 + far;
    for (let i = Math.floor((x - reach) / NET) - 1; i <= Math.floor((x + reach) / NET); i++) for (let j = Math.floor((z - reach) / NET) - 1; j <= Math.floor((z + reach) / NET); j++) for (let w = 0; w < 3; w++) {
      const key = keyOf(i, j, w); if (trails.has(key)) continue;
      const p = plan(i, j, w); if (!p) { trails.set(key, null); continue; }
      const [mx, mz] = middle(p); if (Math.max(Math.abs(mx - x), Math.abs(mz - z)) < reach) list.push({ key, i, j, w, p, far: Math.hypot(mx - x, mz - z) });
    }
    return list.sort((p, q) => p.far - q.far);
  }
  const known = new Set(); // squares of 128 m of which every trail is there
  function finish(key, i, j, w, p) { const at = busy.findIndex(b => b.key === key), job = at < 0 ? build(key, i, j, w, p) : busy.splice(at, 1)[0].job; while (!job.next().done); }
  /** Makes sure that all trails near a place are there. */
  function need(x, z) { const k = Math.floor(x / 128) * 65536 + Math.floor(z / 128); if (known.has(k)) return; for (const { key, i, j, w, p } of wanted((Math.floor(x / 128) + 0.5) * 128, (Math.floor(z / 128) + 0.5) * 128, REACH + 64)) finish(key, i, j, w, p); known.add(k); }
  /** Are all trails near a place there, without making any? */
  function ready(x, z) { const k = Math.floor(x / 128) * 65536 + Math.floor(z / 128); if (known.has(k)) return true; if (wanted((Math.floor(x / 128) + 0.5) * 128, (Math.floor(z / 128) + 0.5) * 128, REACH + 64).length) return false; known.add(k); return true; }
  /** The trails that are there and come within far metres of a place. */
  const close = (x, z, far) => { const out = []; for (const t of trails.values()) if (t && t.box[0] - far < x && t.box[1] + far > x && t.box[2] - far < z && t.box[3] + far > z) out.push(t); return out; };
  let list = [], asked;
  /** Works for about ms milliseconds on the trails around a place that are still missing, the nearest first. far: up to where. helped: only on those whose way somebody else has found (ways). Returns whether something is left. */
  function ahead(x, z, far, ms, helped = false) {
    if (!asked || asked[2] !== far || Math.hypot(asked[0] - x, asked[1] - z) > 90) { asked = [x, z, far]; list = wanted(x, z, far); }
    const until = performance.now() + ms;
    while (performance.now() < until) {
      if (!busy.length) { if (helped) { const k = list.findIndex(q => ways.has(q.key)); if (k < 0) return false; list.unshift(...list.splice(k, 1)); } let next; do next = list.shift(); while (next && trails.has(next.key)); if (!next) return false; busy.push({ key: next.key, job: build(next.key, next.i, next.j, next.w, next.p) }); }
      if (busy[0].job.next().done) busy.shift();
    }
    return true;
  }

  const NONE = [];
  const spot = { x: NaN, z: NaN, count: 0, near: NONE, LO: 0, HI: 0, dl: 0, dh: 0 }, best = new Map();
  /** The trails around a place, nearest first: [{ trail, s, y, d, x, z, h: of the trail there, way }], and between which heights they hold the ground: LO, HI. wait: whether trails that are still missing are made at once. */
  function around(x, z, wait = true) {
    if (x === spot.x && z === spot.z && changed.count === spot.count) return spot;
    if (wait) need(x, z);
    const runs = squares.get(Math.floor(x / SQUARE) * 65536 + Math.floor(z / SQUARE)); let LO = -Infinity, HI = Infinity, dl = 1e9, dh = 1e9; best.clear();
    if (runs) for (const { trail, from, to } of runs) {
      const { x: X, z: Z, h, step, n, cave } = trail; let b = best.get(trail);
      for (let k = from; k <= to; k++) {
        const ax = x - X[k], az = z - Z[k]; let d = Math.sqrt(ax * ax + az * az), t = 0, r = h[k];
        if (d > REACH) continue;
        const mouth = cave && (k === cave.k0 ? 1 : k === cave.k1 ? -1 : 0);
        if (k < n - 1 && mouth !== 1) { const vx = X[k + 1] - X[k], vz = Z[k + 1] - Z[k]; t = clamp((ax * vx + az * vz) / (vx * vx + vz * vz), 0, 1); const ex = ax - vx * t, ez = az - vz * t; d = Math.sqrt(ex * ex + ez * ez); r += (h[k + 1] - r) * t; }
        if (k === 0 && t === 0 || k === n - 1 && !cave?.end) d = Math.max(0, d - (k && trail.end ? YARD[trail.end] : ROOM));
        if (!b) best.set(trail, b = { d: Infinity, k: 0, t: 0 });
        if (d < b.d) { b.d = d; b.k = k; b.t = t; }
        const off = Math.max(0, d - HALF - 0.5), ends = d > 40 ? 90 * ease((d - 40) / 30) : 0, lo = r - off * FILL - ends, hi = r + off * (mouth && off ? CUT + (FACE - CUT) * ease(1.4 * (ax * (X[k + mouth] - X[k]) + az * (Z[k + mouth] - Z[k])) / Math.hypot(ax, az) / step) : CUT) + ends;
        if (lo > LO) { LO = lo; dl = off; } if (hi < HI) { HI = hi; dh = off; }
      }
    }
    spot.x = x; spot.z = z; spot.count = changed.count; spot.LO = LO; spot.HI = HI; spot.dl = dl; spot.dh = dh; spot.near = best.size ? [...best].map(([trail, { d, k, t }]) => { const m = Math.min(k + 1, trail.n - 1), q = m - 1, vx = trail.x[m] - trail.x[q], vz = trail.z[m] - trail.z[q], l = Math.hypot(vx, vz), px = trail.x[k] + (k < m ? vx * t : 0), pz = trail.z[k] + (k < m ? vz * t : 0); return { trail, s: (k + t) * trail.step, y: ((z - pz) * vx - (x - px) * vz) / l, d, x: px, z: pz, h: trail.h[k] + (k < m ? (trail.h[m] - trail.h[k]) * t : 0), k: vz / l, way: Math.atan2(vz, vx) }; }).sort((p, q) => p.d - q.d) : NONE;
    return spot;
  }
  /** [x, z, heading, height] at s of a trail. */
  function place(trail, s) {
    const q = clamp(s / trail.step, 0, trail.n - 1.001), k = Math.floor(q), t = q - k, { x, z, h } = trail;
    const p = Math.max(0, k - 1), m = Math.min(trail.n - 1, k + 2);
    return [x[k] + (x[k + 1] - x[k]) * t, z[k] + (z[k + 1] - z[k]) * t, Math.atan2(z[m] - z[p], x[m] - x[p]), h[k] + (h[k + 1] - h[k]) * t];
  }
  /** What the dead end at a junction leads to: 'cave', 'mine', 'view' or nothing. */
  const leads = (i, j) => plan(i, j, 2)?.end;
  return { around, place, ahead, node, leads, need, ready, close, changed, trails, ways, wanted, slope };
}
