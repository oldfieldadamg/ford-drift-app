// What stands on a measured track (T.venue in its file, traced from an aerial photo): painted lines and kerbs, walls, stands, buildings, trees and people. The heights of walls and buildings are estimates.
import { edgeAt } from '../../physics/survey.js';
import { elevAt } from '../../physics/terrain.js';
import { clamp, mulberry } from '../../physics/util.js';
import { animTag, looseWall } from './capture.js';
import { coverOf } from './measured.js';
import { METRE } from './people.js';
import { forester, inPolygon, triangles } from './touge.js';

const WHITE = [0.9, 0.9, 0.88], GREEN = [0.12, 0.44, 0.36], CONCRETE = [0.74, 0.74, 0.7], ROOF = [0.24, 0.47, 0.56];
const heading = (a, b) => -Math.atan2(b[1] - a[1], b[0] - a[0]); // as MeshB.box turns things
const sides = line => line.slice(1).map((b, i) => [line[i], b]);

/** A line cut into pieces of at most this length: [from, to] each. gap: only every other piece, for dashes and blocks. */
function pieces(line, step, gap) {
  const out = [];
  let on = true, left = step;
  for (const [a, b] of sides(line)) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (let s = 0; s < l - 0.01;) {
      const e = Math.min(l, s + left), at = k => [a[0] + (b[0] - a[0]) * k / l, a[1] + (b[1] - a[1]) * k / l];
      if (on) out.push([at(s), at(e)]);
      left -= e - s; s = e;
      if (left < 0.01) { left = step; if (gap) on = !on; }
    }
  }
  return out;
}

/** Paint on the road. Built flat, for flush() to lift. */
export function paintVenue(X) {
  const { T, main } = X, V = T.venue, up = [0, 1, 0];
  const strip = (list, wide, y, colour) => list.forEach(([a, b]) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = -(b[1] - a[1]) / l * wide / 2, z = (b[0] - a[0]) / l * wide / 2;
    main.quad([a[0] - x, y, a[1] - z], [b[0] - x, y, b[1] - z], [b[0] + x, y, b[1] + z], [a[0] + x, y, a[1] + z], colour, 8, up);
  });
  const fill = (a, b, c, y, colour) => { // no side longer than 2 m, so that it follows the road
    const long = [[a, b], [b, c], [c, a]].map(([p, q]) => Math.hypot(p[0] - q[0], p[1] - q[1])), most = Math.max(...long);
    if (most < 20) { main.tri([a[0], y, a[1]], [b[0], y, b[1]], [c[0], y, c[1]], colour, 8, up); return; }
    const k = long.indexOf(most), [p, q, r] = [[a, b, c], [b, c, a], [c, a, b]][k], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    fill(p, m, r, y, colour); fill(m, q, r, y, colour);
  };
  for (const p of V.green) for (const t of triangles(p)) fill(p[t[0]], p[t[1]], p[t[2]], 0.5, GREEN);
  for (const l of V.white) strip(pieces(l, 10), 1.6, 0.62, WHITE);
  for (const l of V.kerbs) strip(pieces(l, 11, true), 6, 0.66, WHITE);
  const [x, z] = T.pts[0], [nx, nz] = T.nrm[0], [tx, tz] = T.tan[0], cell = 6; // the start line, as wide as the road is there
  let from = 0, to = 0;
  while (from > -200 && edgeAt(T, x + nx * (from - 8), z + nz * (from - 8)) < -4) from -= cell;
  while (to < 200 && edgeAt(T, x + nx * (to + 8), z + nz * (to + 8)) < -4) to += cell;
  for (let o = from; o < to; o += cell) for (let r = 0; r < 2; r++) {
    const P = (a, b) => [x + nx * a + tx * b, 0.7, z + nz * a + tz * b], b = (r - 1) * cell;
    main.quad(P(o, b), P(o + cell, b), P(o + cell, b + cell), P(o, b + cell), (o / cell + r) & 1 ? WHITE : [0.06, 0.06, 0.06], 8, up);
  }
}

const stacks = l => 3 * Math.max(1, Math.round(l / 37)); // of tyres beside each other: three of them come loose together
/** Walls, rails and tyres, built flat for flush() to lift. What a car hits is one straight box for each traced piece. */
export function wallVenue(X) {
  const { T, main, rec } = X;
  rec.off++;
  for (const [kind, metres, line] of T.venue.walls) {
    const h = metres * 10.17;
    for (const [a, b] of sides(line)) { // on the outside a wall is thicker than it looks, so that nobody gets through it at speed
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2, nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l;
      const out = edgeAt(T, x + nx * 16, z + nz * 16), into = edgeAt(T, x - nx * 16, z - nz * 16), away = Math.sign(clamp(out, -1, 1) - clamp(into, -1, 1)) * 5;
      if (['blocks', 'low', 'wall', 'net'].includes(kind)) rec.concrete.push(rec.b.length);
      rec.b.push([x + nx * away, z + nz * away, l / 2 + 1, 1.6 + Math.abs(away), heading(a, b)]);
      if (kind === 'tyres') looseWall(X, 'tyrewall', stacks(l) / 3, -away, 6.4, 11.5);
    }
    if (kind === 'tyres') {
      for (const [a, b] of sides(line)) { const n = stacks(Math.hypot(b[0] - a[0], b[1] - a[1])); for (let k = 0.5; k < n; k++) for (let s = 0; s < 3; s++) main.cyl(a[0] + (b[0] - a[0]) * k / n, s * 3.8, a[1] + (b[1] - a[1]) * k / n, 6.2, 3.8, 9, s % 2 ? [0.86, 0.86, 0.88] : [0.07, 0.07, 0.08], 0); }
      continue;
    }
    if (kind === 'blocks') {
      for (const [a, b] of pieces(line, 19)) for (const row of [0, 1]) main.box((a[0] + b[0]) / 2, h * (row + 0.5) / 2 - (row ? 0 : 1.5), (a[1] + b[1]) / 2, Math.hypot(b[0] - a[0], b[1] - a[1]) - 0.7, h / 2 - (row ? 0.3 : -2.7), 7, row ? [0.64, 0.65, 0.64] : [0.58, 0.59, 0.58], 7, heading(a, b));
      continue;
    }
    for (const [a, b] of pieces(line, 24)) {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2, turn = heading(a, b);
      if (kind === 'rail') {
        main.box(x, h - 1.8, z, l + 0.4, 3.4, 0.8, [0.88, 0.88, 0.86], 10, turn);
        main.box(a[0], h / 2 - 2, a[1], 1.2, h + 3, 1.2, [0.55, 0.56, 0.58], 10, turn);
      } else {
        main.box(x, h / 2 - 3, z, l + 0.4, h + 6, kind === 'low' ? 4 : 3, kind === 'low' ? [0.78, 0.78, 0.75] : CONCRETE, 7, turn);
        if (kind === 'net') main.box(x, h + 5, z, l + 0.4, 9, 0.3, [0.08, 0.36, 0.78], 0, turn);
        if (kind === 'wall' || kind === 'net') { // the fence on it
          main.box(a[0], h + 10, a[1], 0.8, 20, 0.8, [0.5, 0.52, 0.55], 10, turn);
          for (const y of [7, 13.5, 20]) main.box(x, h + y, z, l + 0.4, 0.4, 0.4, [0.55, 0.57, 0.6], 10, turn);
        }
      }
    }
  }
  rec.off--;
}

/** Stands with their spectators, and buildings: level, so at their own heights and not lifted. Returns the ground they cover: [[corner, ...], ...]. */
export function placesVenue(X) {
  const { T, main, rec, person } = X, seat = mulberry(4711), taken = [];
  const site = (a, b, deep, turnLeft) => { // a box beside the line from a to b: at(along, across) in units
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l, s = turnLeft ? -1 : 1, at = (u, v) => [a[0] + dx * u - dz * v * s, a[1] + dz * u + dx * v * s], ground = [];
    for (let i = 0; i <= 4; i++) for (let j = 0; j <= 2; j++) ground.push(elevAt(T, ...at(l * i / 4, deep * j / 2)));
    const turn = heading(a, b), box = (u0, u1, v0, v1, y0, y1, colour, m) => { const p = at((u0 + u1) / 2, (v0 + v1) / 2); main.box(p[0], (y0 + y1) / 2, p[1], u1 - u0, y1 - y0, v1 - v0, colour, m, turn); };
    const middle = at(l / 2, deep / 2);
    rec.b.push([middle[0], middle[1], l / 2, deep / 2, turn]);
    taken.push([at(-12, -12), at(l + 12, -12), at(l + 12, deep + 12), at(-12, deep + 12)]);
    return { l, at, box, low: Math.min(...ground), high: Math.max(...ground), front: Math.max(ground[0], ground[3], ground[6], ground[9], ground[12]), toRoad: -Math.atan2(-dx * s, dz * s) };
  };
  const behind = (a, b, by) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[1] - a[1]) / l * by, z = -(b[0] - a[0]) / l * by; return [[a[0] + x, a[1] + z], [b[0] + x, b[1] + z]]; }; // of the wall in front
  rec.off++;
  for (const [[a, b], deep, rows, metres] of T.venue.stands) {
    const { l, at, box, low, front, toRoad } = site(...behind(a, b, 9), deep, true), run = deep / rows, rise = 4.6, y0 = front + metres * METRE;
    for (let r = 0; r < rows; r++) {
      const y = y0 + r * rise, v = r * run;
      box(0, l, v, v + run, r ? y - rise - 1 : low - 6, y, [0.5, 0.52, 0.54], 7);
      if (r === rows - 1) { box(0, l, deep, deep + 1.2, low - 6, y + 14, [0.42, 0.5, 0.56], 3); break; }
      box(1, l - 1, v + run - 0.2, v + run + 2.6, y + rise, y + rise + 0.4, [0.14, 0.34, 0.62], 0);
      for (let u = 3 + seat() * 3; u < l - 3; u += 5.7) if (seat() < 0.34) { const p = at(u + seat(), v + run - 0.6); person(p[0], p[1], y - elevAt(T, p[0], p[1]), toRoad, seat() < 0.8); }
    }
    for (const u of [0, l]) box(u - 0.5, u + 0.5, 0, deep, low - 6, y0, [0.45, 0.47, 0.5], 7);
    box(0, l, 0, 0.5, y0 + 7, y0 + 7.6, [0.75, 0.76, 0.78], 10); // hand rail
    X.crowd.push(at(l / 2, deep / 2));
  }
  for (const [a, b, deep, metres, kind] of T.venue.buildings) {
    const { l, box, low, high } = site(a, b, deep, false), y = high + metres * 10.17, wall = kind === 'shed' ? [0.62, 0.66, 0.68] : [0.8, 0.78, 0.72];
    box(0, l, 0, deep, low - 10, y, wall, kind === 'shed' ? 3 : 0);
    if (kind === 'house') box(-0.4, l + 0.4, -0.4, deep + 0.4, y - 24, y - 11, [0.2, 0.24, 0.28], 14);
    if (kind === 'tower') { box(-0.4, l + 0.4, -0.4, deep + 0.4, y - 26, y - 8, [0.2, 0.24, 0.28], 14); box(-0.6, l + 0.6, -0.6, deep + 0.6, high + 24, high + 26, [0.7, 0.68, 0.62], 0); }
    box(-5, l + 5, -5, deep + 5, y, y + 2.4, ROOF, 3);
    box(-1, l + 1, deep * 0.25, deep * 0.75, y + 2.4, y + 5, ROOF, 3);
  }
  rec.off--;
  return taken;
}

/** The forest, where the photos show one. */
export function plantVenue(X, taken) {
  const { T, rnd } = X, cover = coverOf(T), road = T.pts.filter((_, i) => i % 12 === 0), blocked = [...taken, ...T.venue.open];
  const away = (x, z) => { let d = Infinity; for (const p of road) d = Math.min(d, (p[0] - x) ** 2 + (p[1] - z) ** 2); return Math.sqrt(d); };
  const free = (x, z) => edgeAt(T, x, z) > 34 && !blocked.some(p => inPolygon(p, x, z)), { tree, solid } = forester(X, free, X.site && ((x, z) => cover(x, z).dark));
  const bushes = [], ringed = (x, z) => { // road on two opposite sides: on the islands and strips between the roads only bushes grow
    const near = [];
    for (let k = 0; k < 8; k++) { const c = Math.cos(k * Math.PI / 4), s = Math.sin(k * Math.PI / 4); near.push([90, 170, 250, 330].some(r => edgeAt(T, x + c * r, z + s * r) < 0)); }
    return [0, 1, 2, 3].some(k => near[k] && near[k + 4]);
  };
  const cx = T.ww / 2, cz = T.wh / 2;
  for (const [gap, from, to, lod] of [[50, 0, 620, 0], [76, 620, 1900, 1], [100, 1900, 4000, 2], [190, 4000, 8000, 2]]) {
    const w = T.ww / 2 + to, d = T.wh / 2 + to;
    for (let x = -w; x < w; x += gap) for (let z = -d; z < d; z += gap) {
      const px = cx + x + (rnd() - 0.5) * gap * 0.9, pz = cz + z + (rnd() - 0.5) * gap * 0.9, k = rnd(), far = away(px, pz);
      if (far < from || far >= to || lod && Math.abs(edgeAt(T, px, pz)) < 128) continue;
      const { forest, bare } = cover(px, pz);
      if (bare > 0.2 || forest < 0.3 || k > 0.35 + forest) continue;
      if (lod === 0 && ringed(px, pz)) { if (free(px, pz)) bushes.push([px, pz]); continue; }
      tree(px, pz, lod, lod === 0);
    }
  }
  X.rec.off++;
  if (X.woods) X.floor = (x, z) => (blocked.some(p => inPolygon(p, x, z)) ? 0 : edgeAt(T, x, z) - 12);
  for (const [x, z] of bushes) {
    if (X.site && X.groves) { X.site.bush(X, x, z, 6 + 9 * rnd()); continue; }
    const g = 0.75 + rnd() * 0.4, r = 5 + rnd() * 8, from = X.main.a.length;
    if (X.woods) X.trees.push({ x, y: elevAt(T, x, z) - 1, z, kind: g < 0.95 ? 'thicket' : 'shrub', tall: r * 2.1, turn: g * 40, tint: [0.88 * g, g, 0.66 * g, 0], bush: true });
    X.main.blob(x, elevAt(T, x, z) + r * 0.45, z, r, r * 0.7, r, 6, [0.2 * g, 0.31 * g, 0.13 * g], 0, rnd, true);
    animTag(X.main, from, 2, (x * 0.013 + z * 0.007) % 6.28);
    for (let q = from; q < X.main.a.length; q += 12) X.main.a[q + 10] = elevAt(T, x, z);
    if (X.woods) X.main.a.length = from; // the random numbers are used up all the same
  }
  X.rec.off--;
  X.trunks = solid.filter(([x, z]) => edgeAt(T, x, z) < 128);
}
