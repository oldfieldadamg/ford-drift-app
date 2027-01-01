// The ground and the asphalt of a track that was measured from the air, straight from its heights (physics/survey.js): what is drawn is what the tyres roll on.
// Squares of 1 m where the asphalt ends, 2 m on the road, and larger ones the flatter and the further away the ground is. No cracks: a square takes in the corners of its smaller neighbours.
import { edgeAt } from '../../physics/survey.js';
import { elevAt } from '../../physics/terrain.js';
import { fineAt, inLab, levelled, nearLab, ruttedAt, stripAt } from '../../physics/surface-lab.js';
import { clamp } from '../../physics/util.js';
import { CLOSE, DISTANT, HORIZON, PLAIN, ROUGH } from './chunks.js';
import { corner as key, Corners, createKept } from './corners.js';
import { parkLook, parkSquares } from './door.js';
import { readBits } from './squares.js';
import { trailMark } from '../trail-marks.js';
import { soaked, surfaceLook } from './proving-ground.js';

const PARK = [[60, 4, 1, 0.23], [160, 16, 4, 2], [600, 32, 8, 5], [1500, 64, 8, 6], [4000, 64, 16, 10], [Infinity, 256, 64, 30]]; // [up to this far from a trail, the largest square there, the smallest, how far the ground may be from it]
const WOODS = [[60, 8, 2, 0.6], [160, 16, 4, 4], [600, 32, 8, 9], [1500, 64, 16, 12], [4000, 64, 32, 16], [Infinity, 256, 64, 30]], WOODS_FROM = 12835; // the same east of here, in the woods of Timber Ridge, where trees hide much of the ground
const HIGHLANDS = [[60, 8, 4, 1], [160, 16, 4, 5], [600, 32, 8, 12], [1500, 64, 16, 20], [4000, 128, 32, 40], [Infinity, 256, 64, 60]], HIGH_FROM = 21400; // and in the Rocky Mountains, with their cliffs
const DISTANT_CELLS = 16, HORIZON_CELLS = 64; // and beyond 300 and 900 m
const ROUGH_CELLS = 8; // the smallest squares of the park's ground when it is far away: 2 m
const SLACK = [0.7, 1.2, 3, 3]; // edges of two grades that differ by less than this need no skirt: less than a pixel where they meet
const TOP = 14, PARK_TOP = 15; // the whole square is 2 ** TOP cells wide, about 15 km; the park has cells of 25 cm and is 4 km long
const FULL = 36 * 400; // so many numbers of finished triangles are kept before they go to their blocks: all of the park's would take 400 MB, and longer lists pile up as garbage in the memory faster than a browser clears it
const PIECE = 32000; // squares in one piece of the park's ground
const UP = 0.3; // as high above the measured ground as the asphalt of the other tracks
const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

/** What grows there: { forest, bare, dark: how much of it is cedar, soil: ploughed, field: green crops, sand }, each 0 to 1, from the photos. In the file: 0 meadow, 1 to 8 forest, 9 bare; since MotorLand also 10 to 17 cedars, 18 ploughed, 19 crops, 20 sand or gravel. */
export function coverOf(T) {
  if (T.course) return () => ({ forest: 0, bare: 0, dark: 0, soil: 0, field: 0, sand: 0 });
  const read = g => { const s = atob(g.d); return { ...g, at: (x, z) => { const i = Math.round((x - g.x0) / g.G), j = Math.round((z - g.z0) / g.G); return i < 0 || j < 0 || i >= g.nx || j >= g.nz ? -1 : s.charCodeAt(j * g.nx + i); } }; };
  const near = read(T.survey.beside), wide = read(T.survey.cover);
  return (x, z) => {
    const g = near.at(x, z) >= 0 ? near : wide;
    let forest = 0, bare = 0, dark = 0, soil = 0, field = 0, sand = 0;
    for (const a of [-0.5, 0.5]) for (const b of [-0.5, 0.5]) { const v = g.at(x + a * g.G, z + b * g.G); if (v === 9) bare += 0.25; else if (v < 9) forest += (v < 0 ? 6 : v) / 32; else if (v < 18) { forest += (v - 9) / 32; dark += (v - 9) / 32; } else if (v === 18) soil += 0.25; else if (v === 19) field += 0.25; else sand += 0.25; }
    return { forest, bare, dark: forest && dark / forest, soil, field, sand };
  };
}

/** X.apart: only for the park. Draws nothing yet, but returns the pieces that the ground can be made in, each a function: on several threads at once (world/helper.js), and in this order on one they come to the same as without it, to the last bit. */
export function buildMeasured(X) {
  const { T, E, main, sim } = X, height = T.survey.drawn || ((x, z) => elevAt(T, x, z)), U = T.survey.edge.G, top = T.park ? PARK_TOP : TOP, half = 2 ** (top - 1);
  const fromX = T.survey.edge.x0 + U * Math.round(T.survey.edge.nx / 2 - half), fromZ = T.survey.edge.z0 + U * Math.round(T.survey.edge.nz / 2 - half); // on the points of the map of the asphalt
  const X_ = i => fromX + i * U, Z_ = j => fromZ + j * U;
  let heights = new Corners(), leaves = [], corners = new Corners(), least = 1, stepOf; // leaves: i, j and size of one square after the other. corners: each with the number of the first leaf that has it. least: the smallest square, in cells. stepOf: only for pieces
  const high = (i, j) => { const k = key(i, j); let h = heights.get(k); if (h !== h) heights.set(k, h = height(X_(i), Z_(j))); return h; };
  const road = [T.pts, ...(T.br || []).map(b => b.pts)].flatMap(l => l.filter((_, i) => i % 6 === 0)), SIDE = 320, candidates = new Map();
  const nearOnes = (x, z) => { // the points of the road that can be the nearest one somewhere in this square of the map: millions of questions, a few points each
    const i = Math.floor(x / SIDE), j = Math.floor(z / SIDE), k = i * 65536 + j; let own = candidates.get(k); if (own) return own;
    const u = (i + 0.5) * SIDE, v = (j + 0.5) * SIDE, far = road.map(p => Math.sqrt((p[0] - u) ** 2 + (p[1] - v) ** 2)), least = far.reduce((a, b) => Math.min(a, b)) + SIDE * 1.42;
    candidates.set(k, own = road.filter((_, q) => far[q] <= least)); return own;
  };
  const away = (x, z) => { let d = Infinity; for (const p of nearOnes(x, z)) { const a = p[0] - x, b = p[1] - z, e = a * a + b * b; if (e < d) d = e; } return Math.sqrt(d); };
  const split = (i, j, s) => {
    const h = s / 2, x = X_(i + h), z = Z_(j + h), reach = s * U * 0.71, d = Math.max(0, away(x, z) - reach);
    if (T.park) { // no edge to cut along: trails fade into the ground. Squares of 1 m on them, down to 25 cm where a ledge or a stone wants it
      if (nearLab(x / 10.17, z / 10.17) && inLab(x / 10.17, z / 10.17) > 0) return s > (ruttedAt(x / 10.17, z / 10.17, reach / 10.17) ? 1 : fineAt(x / 10.17, z / 10.17, reach / 10.17) ? 4 : levelled(x / 10.17, z / 10.17) === 1 && !stripAt(x / 10.17, z / 10.17) ? 16 : 8); // the level ground between the strips is flat
      const woods = x > WOODS_FROM, rocky = x > HIGH_FROM;
      if (woods && !rocky && least === ROUGH_CELLS && s <= ROUGH_CELLS * 2) return false; // seen from afar
      let [, most, small, miss] = (rocky ? HIGHLANDS : woods ? WOODS : PARK).find(([to]) => d < to);
      const own = d < 60 && T.park.near(x / 10.17, z / 10.17).trail?.squares;
      if (own?.[3] < d) [most, small, miss] = [8, 4, 0.6]; // so far from the road the small squares are not worth it
      else if (own) [most, small, miss] = [own[1] > 1 && d > 32 ? Math.max(8, own[0]) : own[0], own[1], own[2]];
      else if (d < 600 && T.park.grows('sand', x / 10.17, z / 10.17) > 0.5) { most = Math.max(most, d < 160 ? 16 : 32); small = Math.max(small, 8); miss = Math.max(miss, d < 160 ? 1.2 : 4); }
      if (least === HORIZON_CELLS) { most = Math.max(most, 256); miss = Math.max(miss * 5, 24); } // 2 m off is two pixels there
      if (least === DISTANT_CELLS) { most = Math.max(most, 64); miss = Math.max(miss * 2, 5); } // half a metre off is less than two pixels there
      if (least === ROUGH_CELLS) { most = Math.max(most, 16); miss = Math.max(miss * 2, 3); } // more than 130 m away
      return s > most || s > small && bent(i, j, s, miss);
    }
    if (X.site && s > 2) { const under = X.site.most(x, z, reach); if (under && (s * U > under[0] || bent(i, j, s, under[1]))) return true; }
    if (d > 6000 && s <= 32 || d > 25000 && s <= 128) return false;
    const e = d < 400 ? edgeAt(T, x, z) : Infinity;
    if (d < 400 && s > 8 || e < Infinity && (Math.abs(e) < reach + 3 || e < 0 && s > 2)) return true;
    if (s === 2 && e > 0) return false;
    return bent(i, j, s, e < 0 ? 0.12 : 1.2 + d * 0.0022);
  };
  const bent = (i, j, s, miss) => { // is the ground anywhere further from a flat square than this?
    const h = s / 2, a = high(i, j), b = high(i + s, j), c = high(i, j + s), f = high(i + s, j + s);
    return Math.abs(high(i + h, j + h) - (a + b + c + f) / 4) > miss || Math.abs(high(i + h, j) - (a + b) / 2) > miss || Math.abs(high(i, j + h) - (a + c) / 2) > miss || Math.abs(high(i + s, j + h) - (b + f) / 2) > miss || Math.abs(high(i + h, j + s) - (c + f) / 2) > miss;
  };
  // Where the park has small squares and where large ones takes longer to find out than all the rest, so it is in a file (tools/survey/solid.mjs writes it: X.asked). With an old file the ground is still whole and at the right height, only less fine where it changed.
  const told = T.park && !X.asked && readBits(parkSquares()), decide = (i, j, s) => { if (s <= least) return false; if (s > 256) return true; if (told) return told(); const yes = split(i, j, s); X.asked?.push(+yes); return yes; };
  const visit = (i, j, s) => {
    if (decide(i, j, s)) { const h = s / 2; visit(i, j, h); visit(i + h, j, h); visit(i, j + h, h); visit(i + h, j + h, h); return; }
    const n = leaves.length / 3; leaves.push(i, j, s); corners.first(key(i, j), n); corners.first(key(i + s, j), n); corners.first(key(i, j + s), n); corners.first(key(i + s, j + s), n);
  };
  visit(0, 0, 2 ** top);

  const cover = coverOf(T), rock = [0.36, 0.34, 0.3], soil = [0.4, 0.37, 0.31], floor = mix(E.ground, [0.1, 0.17, 0.08], 0.75);
  let looks = createKept(); const look = (x, z, asphalt, step) => { // normal, colour and material of a point
    const i = Math.round((x - fromX) / U), j = Math.round((z - fromZ) / U);
    return Math.abs(X_(i) - x) + Math.abs(Z_(j) - z) < 0.01 ? looks.of(i, j, T.park ? 0 : +asphalt, () => lookAt(x, z, asphalt, stepOf?.(key(i, j)) || step)) : lookAt(x, z, asphalt, step);
  };
  const lookAt = (x, z, asphalt, step) => {
    const i = Math.round((x - fromX) / U), j = Math.round((z - fromZ) / U), known = T.park && Math.abs(X_(i) - x) + Math.abs(Z_(j) - z) < 0.01; // on a corner: the heights around it are mostly known already
    const r = clamp(step / 2, 1, 32), w = known ? r * U : Math.min(Math.max(step, 1) * U, 400) / 2, dx = known ? high(i + r, j) - high(i - r, j) : height(x + w, z) - height(x - w, z), dz = known ? high(i, j + r) - high(i, j - r) : height(x, z + w) - height(x, z - w), l = Math.hypot(dx, 2 * w, dz), n = [-dx / l, 2 * w / l, -dz / l];
    let colour, m = asphalt ? 12 : 11, trail;
    if (T.park) ({ colour, m, trail } = parkLook(T.park, x, z, known ? high(i, j) : height(x, z), n[1]));
    else if (X.site) ({ colour, m } = X.site.look(x, z, asphalt, n[1], cover(x, z)));
    else if (asphalt && T.course) ({ colour, m } = surfaceLook(E, x, z, trackLine(x, z)));
    else if (asphalt) { const d = trackLine(x, z); colour = E.asphalt.map(c => c * (1.13 - 0.3 * Math.exp(-((d / 26) ** 2)))); } // darker where everybody drives
    else { const { forest, bare } = cover(x, z), steep = clamp((0.84 - n[1]) / 0.2, 0, 1); colour = mix(mix(mix(E.ground, floor, forest), soil, bare), rock, steep * 0.8); }
    if (T.water?.still && !T.park) colour = soaked(colour, height(x, z) / 10.17 - T.water.level, x, z);
    return { n, colour, m, trail };
  };
  const line = X.sim && T.pts, trackLine = (x, z) => { let d = Infinity; for (let q = 0; q < line.length; q += 2) d = Math.min(d, (line[q][0] - x) ** 2 + (line[q][1] - z) ** 2); return Math.sqrt(d); };
  const point = (p, v, mark) => main.v([p[0], p.h + UP, p[1]], v.n, v.colour, v.m, mark);
  const same = (a, b) => a.trail && b.trail && a.trail.id === b.trail.id && Math.abs(a.trail.s - b.trail.s) < 9; // on the same piece of a trail
  const P = (x, z, h, e) => ({ 0: x, 1: z, h, e });
  const tri = (a, b, c, asphalt, step) => { if (Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) < 1e-3) return; const u = look(a[0], a[1], asphalt, step), v = look(b[0], b[1], asphalt, step), w = look(c[0], c[1], asphalt, step), on = same(u, v) && same(v, w) && same(u, w); point(a, u, on ? u.trail.mark : 0); point(b, v, on ? v.trail.mark : 0); point(c, w, on ? w.trail.mark : 0); };
  const cut = (a, b, c, step) => { // a triangle on the edge of the asphalt, cut along it
    const list = [a, b, c], on = list.filter(p => p.e < 0).length;
    if (on === 0 || on === 3) { tri(a, b, c, on === 3, step); return; }
    const q = list.findIndex(p => (p.e < 0) === (on === 1)), one = list[q], two = list[(q + 1) % 3], three = list[(q + 2) % 3];
    const meet = p => { const [u, v] = one.e < p.e ? [one, p] : [p, one], k = u.e / (u.e - v.e); return P(u[0] + (v[0] - u[0]) * k, u[1] + (v[1] - u[1]) * k, u.h + (v.h - u.h) * k, 0); };
    const m = meet(two), n = meet(three);
    tri(one, m, n, on === 1, step); tri(m, two, three, on !== 1, step); tri(m, three, n, on !== 1, step);
  };
  const between = (i0, j0, i1, j1, out) => { // corners of smaller neighbours on a side
    const i = (i0 + i1) / 2, j = (j0 + j1) / 2;
    if (Math.abs(i1 - i0) + Math.abs(j1 - j0) < 2 || !corners.has(key(i, j))) return;
    between(i0, j0, i, j, out); out.push([i, j]); between(i, j, i1, j1, out);
  };
  const around = (i, j, s) => { const round = [[i, j]], k = i + s, l = j + s; between(i, j, k, j, round); round.push([k, j]); between(k, j, k, l, round); round.push([k, l]); between(k, l, i, l, round); round.push([i, l]); between(i, l, i, j, round); return round; };
  const draw = (flush, from = 0, to = leaves.length / 3) => { for (let n = from; n < to; n++) {
    if (main.a.length > FULL) flush();
    const i = leaves[n * 3], j = leaves[n * 3 + 1], s = leaves[n * 3 + 2], round = around(i, j, s);
    const x = X_(i + s / 2), z = Z_(j + s / 2), e = !T.park && away(x, z) < 1200 ? edgeAt(T, x, z) : Infinity;
    const p = round.map(([a, b]) => P(X_(a), Z_(b), high(a, b), s === 1 && !T.park ? edgeAt(T, X_(a), Z_(b)) : e)); // larger squares are all on one side
    if (s === 1 && p.some(q => q.e < 0) && p.some(q => q.e >= 0)) { cut(p[0], p[1], p[2], s); cut(p[0], p[2], p[3], s); continue; }
    if (p.length === 4) { tri(p[0], p[1], p[2], e < 0, s); tri(p[0], p[2], p[3], e < 0, s); continue; }
    const c = P(x, z, s > 1 ? high(i + s / 2, j + s / 2) : height(x, z));
    p.forEach((a, q) => tri(a, p[(q + 1) % p.length], c, e < 0, s));
  } };
  X.measured = { leaves: leaves.length / 3 };
  if (!T.park) { draw(X.flushWide); return; }
  const fine = new Set(), blockOf = (x, z) => `${Math.floor(x / X.block)},${Math.floor(z / X.block)}`; // blocks with small squares get a second, rough ground, to be seen from afar
  const WHOLE = 256 * U, snap = (x, z) => [fromX + (Math.floor((x - fromX) / WHOLE) + 0.5) * WHOLE, fromZ + (Math.floor((z - fromZ) / WHOLE) + 0.5) * WHOLE]; // the largest square and all that is in its place belong to one block, in every grade: else there are holes where one grade ends and the next begins
  for (let n = 0; n < leaves.length; n += 3) { const h = leaves[n + 2] / 2; if (h < 128) fine.add(blockOf(...snap(X_(leaves[n] + h), Z_(leaves[n + 1] + h)))); }
  const near = () => X.flushWide((_, x, z) => (fine.has(blockOf(x, z)) ? CLOSE : PLAIN), snap);
  const grades = [{ leaves, corners, least, name: CLOSE, slack: SLACK[0], flush: near }], use = g => { ({ leaves, corners, least } = grades[g]); };
  for (const [cells, name] of [[ROUGH_CELLS, ROUGH], [DISTANT_CELLS, DISTANT], [HORIZON_CELLS, HORIZON]]) {
    leaves = []; corners = new Corners(); least = cells;
    visit(0, 0, 2 ** top);
    grades.push({ leaves, corners, least, name, slack: SLACK[grades.length], flush: () => X.flushWide((_, x, z) => (fine.has(blockOf(x, z)) ? name : null), snap) });
  }
  if (X.apart) { // which way a corner faces depends on the size of the square that asks first, in this piece or in one before it
    const beside = (i0, j0, i1, j1, n) => { // the corners of smaller neighbours on a side belong to this square too
      if (Math.abs(i1 - i0) + Math.abs(j1 - j0) < 2) return;
      const i = (i0 + i1) / 2, j = (j0 + j1) / 2, k = key(i, j), v = corners.get(k); if (v !== v) return;
      if (n < v) corners.set(k, n); beside(i0, j0, i, j, n); beside(i, j, i1, j1, n);
    };
    grades.forEach((_, g) => { use(g); for (let n = 0; n * 3 < leaves.length; n++) { const i = leaves[n * 3], j = leaves[n * 3 + 1], s = leaves[n * 3 + 2]; if (s < 2) continue; const k = i + s, l = j + s; beside(i, j, k, j, n); beside(k, j, k, l, n); beside(k, l, i, l, n); beside(i, l, i, j, n); } });
    stepOf = k => { for (const { leaves, corners } of grades) { const n = corners.get(k); if (n === n) return leaves[n * 3 + 2]; } return 0; }; // none: the middle of a square
  }
  const pieces = grades.flatMap((grade, g) => { const all = grade.leaves.length / 3, many = X.apart ? Math.ceil(all / PIECE) : 1, at = k => Math.round(all * k / many); return Array.from({ length: many }, (_, k) => () => { use(g); draw(grade.flush, at(k), at(k + 1)); grade.flush(); }); });
  // Where two grades meet, their edges are not equally high, up to several metres on a cliff, and the sky came through. So the higher edge has a skirt that hangs down to the lower one.
  const tiles = 2 ** top / 256, own = (i, j) => blockOf(...snap(X_(i * 256 + 128), Z_(j * 256 + 128)));
  const edgeOf = (g, i0, j0, i1, j1) => { use(g); const out = [[i0, j0]]; between(i0, j0, i1, j1, out); out.push([i1, j1]); return out.map(([i, j]) => [i - i0 + j - j0, high(i, j)]); }; // [along, height] of its corners
  const heightOn = (line, at) => { let q = 1; while (line[q][0] < at) q++; const [a, h] = line[q - 1], [b, k] = line[q]; return h + (k - h) * (at - a) / (b - a); };
  const skirts = (di, dj) => grades.forEach(({ name, slack }, g) => {
    for (let i = 0; i < tiles; i++) for (let j = 0; j < tiles; j++) {
      if (Math.min(i + di, j + dj) < 0 || Math.max(i + di, j + dj) >= tiles) continue;
      const mine = own(i, j), other = own(i + di, j + dj), plain = !fine.has(mine);
      if (mine === other || plain && g) continue;
      const beside = fine.has(other) ? grades.map((_, k) => k).filter(k => k !== g && (plain || Math.abs(k - g) === 1)) : g ? [0] : [];
      if (!beside.length) continue;
      const i0 = (i + (di > 0 ? 1 : 0)) * 256, j0 = (j + (dj > 0 ? 1 : 0)) * 256, ends = [i0, j0, i0 + (di ? 0 : 256), j0 + (di ? 256 : 0)], line = edgeOf(g, ...ends), others = beside.map(k => edgeOf(k, ...ends));
      for (let q = 1; q < line.length; q++) {
        const [a, h] = line[q - 1], [b, k] = line[q]; let drop = 0;
        for (const o of others) for (const at of [a, b, ...o.map(p => p[0]).filter(c => c > a && c < b)]) drop = Math.max(drop, h + (k - h) * (at - a) / (b - a) - heightOn(o, at));
        if (drop < slack) continue;
        const [p, r] = [[a, h], [b, k]].map(([at, y]) => P(X_(i0 + (di ? 0 : at)), Z_(j0 + (di ? at : 0)), y)), [u, v] = [p, r].map(c => look(c[0], c[1], false, b - a)), low = c => P(c[0], c[1], c.h - drop);
        const turn = (di - dj) > 0 ? t => t : t => t.reverse();
        for (const t of [[[p, u], [r, v], [low(r), v]], [[p, u], [low(r), v], [low(p), u]]]) for (const [c, w] of turn(t)) point(c, w, 0);
      }
    }
    X.flushWide((_, x, z) => (fine.has(blockOf(x, z)) ? name : PLAIN), (x, z) => snap(x - di * U, z - dj * U)); // to the block that it hangs from
  });
  pieces.push(() => { for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) skirts(di, dj); });
  if (X.apart) return pieces.map(make => () => { make(); heights = new Corners(); looks = createKept(); }); // hardly anything of one piece is of use to the next, and three helpers that keep it all need more memory than a phone has
  for (const make of pieces) make();
}
