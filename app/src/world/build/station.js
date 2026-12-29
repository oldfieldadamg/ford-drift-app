// Michigan Central Station as it stood empty in 2013 to 2015, and the buildings next to Roosevelt Park that the map alone does not describe. Outlines: OpenStreetMap; bays, floors and ornaments: counted and measured in photos, docs/michigan-central.md.
// Everything in metres: u along the front (to the east-southeast), v out of the front (towards the park), y above the forecourt.
import { pairs } from '../../physics/circuit.js';
import { elevAt } from '../../physics/terrain.js';
import { mulberry } from '../../physics/util.js';

const M = 10.17, STONE = 7, BRICK = 18, FLAT = 6, PLAIN = 0, METAL = 10;
const LIME = [0.66, 0.62, 0.535], SOOT = [0.42, 0.39, 0.34], PALE = [0.76, 0.725, 0.64], TAN = [0.64, 0.565, 0.455], LEDGE = [0.62, 0.57, 0.48], CAST = [0.33, 0.305, 0.26], VOID = [0.045, 0.047, 0.052], RUST = [0.27, 0.2, 0.14], ROOF = [0.34, 0.33, 0.33];
const tint = (c, k) => c.map(v => v * k), mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

/** place(u, y, v): to game units. Returns face(a, b): a wall from a to b, [u, v] each, that looks to the right of the way from a to b. */
function faces(main, place) {
  const N = (nu, ny, nv) => { const o = place(0, 0, 0), p = place(nu, ny, nv), d = [p[0] - o[0], p[1] - o[1], p[2] - o[2]], l = Math.hypot(...d) || 1; return d.map(v => v / l); };
  const face = (a, b) => {
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / long, (b[1] - a[1]) / long], n = [t[1], -t[0]], out = N(n[0], 0, n[1]), way = N(t[0], 0, t[1]), back = way.map(v => -v), up = [0, 1, 0], down = [0, -1, 0];
    const P = (s, y, o = 0) => place(a[0] + t[0] * s + n[0] * o, y, a[1] + t[1] * s + n[1] * o);
    const quad = (p, q, r, s, c, m, no, top) => { if (!top) { main.quad(p, q, r, s, c, m, no); return; } main.v(p, no, c, m); main.v(q, no, c, m); main.v(r, no, top, m); main.v(p, no, c, m); main.v(r, no, top, m); main.v(s, no, top, m); };
    const f = {
      long, P, out,
      rect(s0, s1, y0, y1, o, c, m, top) { if (s1 - s0 > 0.01 && y1 - y0 > 0.01) quad(P(s0, y0, o), P(s1, y0, o), P(s1, y1, o), P(s0, y1, o), c, m, out, top); },
      /** a block that stands out from o0 to o1 */
      lump(s0, s1, y0, y1, o0, o1, c, m, under = true) {
        f.rect(s0, s1, y0, y1, o1, c, m); quad(P(s0, y1, o0), P(s1, y1, o0), P(s1, y1, o1), P(s0, y1, o1), c, m, up); if (under) quad(P(s0, y0, o0), P(s1, y0, o0), P(s1, y0, o1), P(s0, y0, o1), tint(c, 0.7), m, down);
        quad(P(s0, y0, o0), P(s0, y0, o1), P(s0, y1, o1), P(s0, y1, o0), c, m, back); quad(P(s1, y0, o0), P(s1, y0, o1), P(s1, y1, o1), P(s1, y1, o0), c, m, way);
      },
      /** a piece of wall with an opening that ends in a half circle: in the middle at s, w wide, from yb up to ys where the bend begins. deep: how thick the wall is there; back: { c, m } of what closes it, or nothing */
      arch(s0, s1, y0, y1, s, w, yb, ys, deep, c, m, { back: shut, o = 0, n: parts = 8, top } = {}) {
        const r = w / 2, bend = Array.from({ length: parts + 1 }, (_, i) => { const a = Math.PI * i / parts; return [s - r * Math.cos(a), ys + r * Math.sin(a)]; }), inner = tint(c, 0.62);
        f.rect(s0, s - r, y0, y1, o, c, m, top); f.rect(s + r, s1, y0, y1, o, c, m, top); f.rect(s - r, s + r, y0, yb, o, c, m);
        for (let i = 0; i < parts; i++) { const [p, q] = [bend[i], bend[i + 1]]; quad(P(p[0], p[1], o), P(q[0], q[1], o), P(q[0], y1, o), P(p[0], y1, o), c, m, out, top); quad(P(p[0], p[1], o), P(q[0], q[1], o), P(q[0], q[1], o - deep), P(p[0], p[1], o - deep), inner, m, N(-(p[0] + q[0] - 2 * s) * t[0], -(p[1] + q[1] - 2 * ys), -(p[0] + q[0] - 2 * s) * t[1])); if (shut) { const mid = [P(p[0], p[1], o - deep), P(q[0], q[1], o - deep), P(s, ys, o - deep)]; main.tri(...mid, shut.c, shut.m, out); } }
        quad(P(s - r, yb, o), P(s - r, ys, o), P(s - r, ys, o - deep), P(s - r, yb, o - deep), inner, m, way); quad(P(s + r, yb, o), P(s + r, ys, o), P(s + r, ys, o - deep), P(s + r, yb, o - deep), inner, m, back); quad(P(s - r, yb, o), P(s + r, yb, o), P(s + r, yb, o - deep), P(s - r, yb, o - deep), c, m, up);
        if (shut) f.rect(s - r, s + r, yb, ys, o - deep, shut.c, shut.m);
      },
      /** the frame around such an opening, wide and o1 out, with a keystone */
      ring(s, w, yb, ys, wide, o1, c, m, parts = 10, key = true) {
        const r = w / 2, q = r + wide, at = i => { const a = Math.PI * i / parts; return [Math.cos(a), Math.sin(a)]; };
        for (let i = 0; i < parts; i++) { const [a0, b0] = at(i), [a1, b1] = at(i + 1), k = tint(c, i % 2 ? 1.06 : 0.94); quad(P(s - r * a0, ys + r * b0, o1), P(s - r * a1, ys + r * b1, o1), P(s - q * a1, ys + q * b1, o1), P(s - q * a0, ys + q * b0, o1), k, m, out); quad(P(s - q * a0, ys + q * b0, 0), P(s - q * a1, ys + q * b1, 0), P(s - q * a1, ys + q * b1, o1), P(s - q * a0, ys + q * b0, o1), k, m, N(-a0 * t[0], b0, -a0 * t[1])); }
        for (const d of [-1, 1]) f.lump(...(d < 0 ? [s - q, s - r] : [s + r, s + q]), yb, ys, 0, o1, c, m, false);
        if (key) f.lump(s - wide * 0.42, s + wide * 0.42, ys + r - 0.1, ys + q + wide * 0.3, 0, o1 + wide * 0.35, tint(c, 1.08), m);
      },
      /** iron bars of a window: across and up, without glass */
      bars(s0, s1, y0, y1, o, across, down, c, thin = 0.05, shape = () => true) {
        for (let i = 1; i < across; i++) { const s = s0 + (s1 - s0) * i / across; let top = y1; while (top > y0 && !shape(s, top)) top -= 0.1; f.rect(s - thin, s + thin, y0, top, o, c, FLAT); }
        for (let i = 1; i < down; i++) { const y = y0 + (y1 - y0) * i / down; let e = 0; while (e < (s1 - s0) / 2 && !shape(s0 + e, y)) e += 0.05; f.rect(s0 + e, s1 - e, y - thin, y + thin, o + 0.01, c, FLAT); }
      },
      /** posts and a rail on top of a wall */
      balustrade(s0, s1, y, o, c, tall = 1.1, step = 0.42) {
        f.lump(s0, s1, y, y + 0.2, o - 0.4, o, c, STONE, false); f.lump(s0, s1, y + tall - 0.22, y + tall, o - 0.42, o + 0.04, c, STONE);
        for (let s = s0, k = 0; s < s1 - 0.1; s += step, k++) if (k % 14 < 2) f.lump(s, Math.min(s1, s + step), y + 0.2, y + tall - 0.22, o - 0.36, o, c, STONE, false); else f.rect(s + step * 0.2, s + step * 0.72, y + 0.2, y + tall - 0.22, o - 0.18, tint(c, 0.92), PLAIN);
      },
    };
    return f;
  };
  return { face, N };
}

// --- the tower: floors, from the photo of the whole front (1 px = 0.11 m)
const TOP = 70, FLOOR = 3.75, FIRST = 53, FLOORS = 11, STRIP = [FIRST - FLOOR * (FLOORS - 1) - 1.5, FIRST + 1.35], BASE = 10;
/** cols: where the columns of windows are, wide: how wide they are. low: from where the wall is seen. balcony: only the wings have one below their arches. */
function towerWall(f, cols, { wide = 2.3, low = BASE, balcony = false, seed = 1, arcade = true } = {}) {
  const rnd = mulberry(seed), w = wide / 2, [y0, y1] = STRIP, edges = [0, ...cols.flatMap(s => [s - w, s + w]), f.long];
  // stone up to the first ledge, with a small window in each column
  f.rect(0, f.long, low, y0 - 0.7, 0, tint(PALE, 0.95), STONE); if (low < 11) for (const s of cols) { f.rect(s - 0.62, s + 0.62, 10.7, 12.6, 0.03, VOID, FLAT); f.lump(s - 0.8, s + 0.8, 10.45, 10.7, 0, 0.12, PALE, STONE); }
  f.lump(-0.1, f.long + 0.1, y0 - 0.7, y0 - 0.25, 0, 0.35, PALE, STONE);
  // piers of brick between strips of windows, which lie 0.35 m back
  for (let i = 0; i < edges.length; i += 2) f.rect(edges[i], edges[i + 1], y0 - 0.25, y1, 0, tint(TAN, 0.95 + 0.1 * rnd()), BRICK, tint(TAN, 0.88 + 0.1 * rnd()));
  for (const s of cols) {
    for (const d of [-1, 1]) { const p = [f.P(s + d * w, y0 - 0.25, 0), f.P(s + d * w, y1, 0), f.P(s + d * w, y1, -0.35), f.P(s + d * w, y0 - 0.25, -0.35)]; f.quad4(...p, tint(TAN, 0.55), BRICK, d); }
    f.rect(s - w, s + w, y0 - 0.25, y1, -0.35, CAST, PLAIN);
    for (let k = 0; k < FLOORS; k++) {
      const y = FIRST - FLOOR * k, there = rnd();
      f.rect(s - w + 0.12, s + w - 0.12, y - 1.18, y + 1.18, -0.33, VOID, FLAT);
      f.lump(s - w, s + w, y - 1.36, y - 1.18, -0.35, -0.2, tint(CAST, 1.15), PLAIN, false);
      f.rect(s - 0.09, s + 0.09, y - 1.18, y + 1.18, -0.3, tint(RUST, 1.3), FLAT); // the post between the pair
      for (const d of [-1, 1]) if (there + d * 0.17 > 0.2) { const c = s + d * w * 0.52, h = w * 0.4; f.rect(c - h, c + h, y - 0.04, y + 0.05, -0.31, RUST, FLAT); if (rnd() < 0.3) f.rect(c - h, c + h, y + 0.05, y + 1.1, -0.32, [0.2, 0.23, 0.25], 4); else if (rnd() < 0.12) f.rect(c - h, c + h, y - 1.15, y - 0.04, -0.32, [0.46, 0.38, 0.27], PLAIN); } // sashes, a few with glass, a few boarded up
      f.rect(s - w + 0.3, s + w - 0.3, y - FLOOR + 1.45, y - 1.62, -0.33, tint(CAST, 0.86), PLAIN);
    }
  }
  // the floor of small windows in stone frames
  const st = mix(LIME, TAN, 0.25);
  f.lump(-0.12, f.long + 0.12, y1, y1 + 0.55, 0, 0.2, LEDGE, STONE); f.rect(0, f.long, y1 + 0.55, 58.1, 0.05, st, STONE);
  for (const s of cols) { f.rect(s - 1, s + 1, 55.75, 57.55, 0.09, VOID, FLAT); f.rect(s - 0.07, s + 0.07, 55.75, 57.55, 0.11, RUST, FLAT); for (const d of [-1, 1]) f.lump(s + d * 1.15 - 0.15, s + d * 1.15 + 0.15, 55.6, 57.7, 0.05, 0.2, LEDGE, PLAIN); f.lump(s - 1.35, s + 1.35, 57.7, 57.9, 0.05, 0.25, LEDGE, PLAIN); }
  const out = balcony ? 1.25 : 0.55; // the ledge, on consoles below the wings
  f.lump(-0.2, f.long + 0.2, 58.1, 58.75, 0, out, LEDGE, STONE);
  if (balcony) for (const s of cols.flatMap((c, i) => [...(i ? [] : [c - 1.85]), c + 1.85])) { f.lump(s - 0.32, s + 0.32, 56.9, 58.1, 0.05, 1.1, tint(LEDGE, 0.95), PLAIN); f.lump(s - 0.28, s + 0.28, 55.9, 56.9, 0.05, 0.55, tint(LEDGE, 0.9), PLAIN); }
  else for (let s = 0.5; s < f.long; s += 0.95) f.lump(s, s + 0.4, 57.75, 58.1, 0.05, 0.4, tint(LEDGE, 0.8), PLAIN);
  if (balcony) f.balustrade(cols[0] - 1.9, cols.at(-1) + 1.9, 58.75, out - 0.05, LEDGE);
  // two floors of arches, open to the sky on the other side, half columns between them
  if (arcade) {
    const mid = cols.map((s, i) => [i ? (cols[i - 1] + s) / 2 : 0, i < cols.length - 1 ? (s + cols[i + 1]) / 2 : f.long]);
    cols.forEach((s, i) => {
      f.arch(mid[i][0], mid[i][1], 58.75, 66.3, s, 2.3, 59.5, 64.5, 0.55, st, STONE, { n: 7, top: tint(st, 0.8) }); f.ring(s, 2.3, 64.2, 64.5, 0.3, 0.12, LEDGE, PLAIN, 7);
      f.rect(s - 1.15, s + 1.15, 61.6, 62.25, -0.4, CAST, PLAIN); f.rect(s - 0.05, s + 0.05, 59.5, 65.5, -0.38, RUST, FLAT); if (rnd() < 0.6) f.rect(s - 1.15, s + 1.15, 60.5, 60.6, -0.38, RUST, FLAT); if (rnd() < 0.6) f.rect(s - 1.15, s + 1.15, 63.9, 64, -0.38, RUST, FLAT);
      if (!balcony) f.balustrade(s - 1.15, s + 1.15, 58.75, 0.1, LEDGE, 0.85, 0.36);
    });
    for (const s of [...cols.slice(1).map((c, i) => (c + cols[i]) / 2), ...(balcony ? [cols[0] - 1.95, cols.at(-1) + 1.95] : [])]) f.column(s, 59, 66.1, 0.42, 0.22, LEDGE);
  }
  // frieze, brackets and the wide cornice
  f.lump(-0.1, f.long + 0.1, 66.1, 66.6, 0, 0.35, LEDGE, STONE); f.rect(0, f.long, 66.6, 68.3, 0.08, tint(st, 0.9), STONE); f.lump(-0.3, f.long + 0.3, 67.75, 68.1, 0, 0.5, LEDGE, STONE);
  for (let s = 0.2; s < f.long; s += 1.02) f.lump(s, s + 0.42, 68.1, 68.75, 0, 1.55, tint(LEDGE, 0.82), PLAIN);
}
const LEAN = 1.95; // how far the cornice stands out
/** A flat slab along the outline p ([u, v], counter-clockwise from above), o out, from y0 to y1. */
function slab(main, place, X, p, o, y0, y1, c, m, roof = c) {
  const n = p.length, off = p.map((q, i) => { const a = p[(i + n - 1) % n], b = p[(i + 1) % n], l0 = Math.hypot(q[0] - a[0], q[1] - a[1]), l1 = Math.hypot(b[0] - q[0], b[1] - q[1]), n0 = [(q[1] - a[1]) / l0, -(q[0] - a[0]) / l0], n1 = [(b[1] - q[1]) / l1, -(b[0] - q[0]) / l1], k = 1 + n0[0] * n1[0] + n0[1] * n1[1]; return [q[0] + (n0[0] + n1[0]) / k * o, q[1] + (n0[1] + n1[1]) / k * o]; });
  off.forEach((a, i) => { const b = off[(i + 1) % n], q = [place(a[0], y0, a[1]), place(b[0], y0, b[1]), place(b[0], y1, b[1]), place(a[0], y1, a[1])], l = Math.hypot(b[0] - a[0], b[1] - a[1]), e = place(0, 0, 0), g = place((b[1] - a[1]) / l, 0, -(b[0] - a[0]) / l); main.quad(...q, c, m, [(g[0] - e[0]) / M, 0, (g[2] - e[2]) / M]); });
  for (const t of X.triangles(off)) { const q = t.map(i => off[i]); main.tri(...q.map(v => place(v[0], y1, v[1])), roof, m, [0, 1, 0]); main.tri(...q.map(v => place(v[0], y0, v[1])), tint(c, 0.62), m, [0, -1, 0]); }
}

function tower(X, place, face) {
  const { main } = X, centre = (n, long, step) => Array.from({ length: n }, (_, i) => long / 2 + (i - (n - 1) / 2) * step);
  // counter-clockwise from above, so that each wall looks outwards: [from, to, columns, step, what]
  const A = 52.5, B = 35.6, r = -8, back = -32.3, inner = -24.9;
  const walls = [[[A, 0], [B, 0], 3, 4, { balcony: true }], [[B, 0], [B, r], 2, 3.4, { low: 17 }], [[B, r], [-B, r], 18, 3.83, { low: 17 }], [[-B, r], [-B, 0], 2, 3.4, { low: 17 }], [[-B, 0], [-A, 0], 3, 4, { balcony: true }],
    [[-A, 0], [-A, back], 9, 3.05, { balcony: true, wide: 2 }], [[-A, back], [-32, back], 4, 4.1, { balcony: true }], [[-32, back], [-32, inner], 1, 3, {}], [[-32, inner], [35, inner], 17, 3.83, {}], [[35, inner], [35, back], 1, 3, {}], [[35, back], [A, back], 3, 4.2, { balcony: true }], [[A, back], [A, 0], 9, 3.05, { balcony: true, wide: 2 }]];
  walls.forEach(([a, b, n, step, how], i) => { const f = face(a, b); towerWall(f, centre(n, f.long, step), { ...how, seed: 40 + i }); });
  const ring = walls.map(w => w[0]);
  slab(main, place, X, ring, LEAN, 68.75, 69.35, LEDGE, STONE); slab(main, place, X, ring, LEAN - 0.35, 69.35, TOP, mix(LEDGE, ROOF, 0.6), PLAIN, tint(ROOF, 0.85));
  slab(main, place, X, ring, -0.6, 58.55, 58.8, [0.3, 0.29, 0.27], PLAIN); slab(main, place, X, ring, -0.6, 66.2, 66.4, [0.3, 0.29, 0.27], PLAIN); // floor and ceiling behind the open arches
  for (const [u, v, w, d, h] of [[-4, -17, 9, 6, 4.2], [18, -16, 5, 5, 3], [-26, -16, 4, 6, 2.6], [43, -17, 7, 8, 2.6], [-44, -17, 7, 8, 2.6]]) slab(main, place, X, [[u - w / 2, v - d / 2], [u + w / 2, v - d / 2], [u + w / 2, v + d / 2], [u - w / 2, v + d / 2]], 0, TOP, TOP + h, tint(TAN, 0.85), BRICK, ROOF);
}

// --- the waiting room in front: three great arches between pairs of columns
const EAVES = 15.8, FRONT = 22.4;
function waitingRoom(X, place, face, N) {
  const { main } = X, W = 38, f = face([W, FRONT], [-W, FRONT]), stain = mix(LIME, SOOT, 0.45), dark = { c: VOID, m: FLAT }, rnd = mulberry(1913);
  const inBig = (s, w, ys) => (a, y) => (y < ys ? true : (a - s) ** 2 + (y - ys) ** 2 < (w / 2) ** 2), big = [W - 20.5, W, W + 20.5], small = [W - 31.2, W - 10.25, W + 10.25, W + 31.2];
  // wall
  const cuts = [0, ...[...big.map(s => [s - 4.4, s + 4.4]), ...small.map(s => [s - 2.2, s + 2.2])].sort((a, b) => a[0] - b[0]).flat(), 2 * W];
  for (let i = 0; i < cuts.length; i += 2) f.rect(cuts[i], cuts[i + 1], -1, 13, 0, LIME, STONE, stain);
  for (const s of big) {
    f.arch(s - 4.4, s + 4.4, -1, 13, s, 6.5, 0.35, 9.4, 1.5, LIME, STONE, { back: dark, n: 14, top: stain }); f.ring(s, 6.5, 0.35, 9.4, 1.05, 0.42, tint(PALE, 0.93), STONE, 15);
    f.bars(s - 3.25, s + 3.25, 0.35, 12.6, -1.3, 7, 11, RUST, 0.055, inBig(s, 6.5, 9.4)); f.rect(s - 3.2, s + 3.2, 4.1, 4.45, -1.25, tint(RUST, 1.3), FLAT);
  }
  for (const s of small) {
    f.arch(s - 2.2, s + 2.2, -1, 13, s, 2.5, 0.5, 4.9, 0.9, LIME, STONE, { back: dark, n: 8, top: stain }); f.ring(s, 2.5, 0.5, 4.9, 0.42, 0.18, tint(PALE, 0.9), STONE, 9); f.bars(s - 1.25, s + 1.25, 0.5, 6.1, -0.8, 3, 6, RUST, 0.045, inBig(s, 2.5, 4.9));
    f.lump(s - 1.9, s + 1.9, 8.6, 11.4, 0, 0.22, tint(LIME, 0.9), STONE); f.lump(s - 1.45, s + 1.45, 8.95, 11.05, 0.22, 0.34, mix(LIME, SOOT, 0.25), PLAIN); for (const d of [-0.8, 0, 0.8]) f.knob(s + d, 9.9 - Math.abs(d) * 0.5, 0.35, 0.42, tint(PALE, 0.85)); // a panel with a garland
    f.lump(s - 1.8, s + 1.8, 7.4, 7.7, 0, 0.3, PALE, STONE);
  }
  // columns: a pair on both sides of each great arch, one at the ends, a flat one at each corner
  for (const s of [...big.flatMap(b => [b - 7.35, b - 5.05, b + 5.05, b + 7.35]), W - 34, W + 34]) { f.lump(s - 0.95, s + 0.95, -1, 0.75, 0, 1.5, PALE, STONE); f.column(s, 0.75, 13, 0.66, 0.72, PALE, true); }
  for (const s of [1, 2 * W - 1]) { f.lump(s - 1, s + 1, -1, 12.1, 0, 0.6, tint(PALE, 0.95), STONE); f.lump(s - 1.15, s + 1.15, 12.1, 13, 0, 0.85, tint(PALE, 0.9), PLAIN); }
  // what they carry: over the pairs it stands further out
  f.lump(-0.4, 2 * W + 0.4, -1, 0.35, 0, 0.7, tint(LIME, 0.85), STONE);
  const beam = (a, b, o) => { f.lump(a, b, 13, 13.75, 0, o, PALE, STONE); f.lump(a, b, 13.75, 14.75, 0, o - 0.12, tint(LIME, 0.92), STONE); f.lump(a - 0.15, b + 0.15, 14.75, 15.1, 0, o + 0.25, PALE, STONE); f.lump(a - 0.5, b + 0.5, 15.4, EAVES, 0, o + 1, tint(PALE, 0.96), STONE); for (let s = a; s < b - 0.2; s += 0.78) f.lump(s, s + 0.36, 15.1, 15.4, 0, o + 0.75, tint(LIME, 0.72), PLAIN); };
  beam(-0.2, 2 * W + 0.2, 0.75); for (const s of big) beam(s - 8.5, s + 8.5, 1.55);
  // gables over the great arches, with a shield in the middle
  for (const s of big) gable(f, s, 8.9, EAVES, 4, 1.55, FRONT - 13.2, N);
  // the short walls at both ends, seen above the low wings, each with a gable of its own
  for (const [a, b] of [[[W, -6], [W, FRONT]], [[-W, FRONT], [-W, -6]]]) {
    const g = face(a, b), c = g.long - 11.2 - (a[0] > 0 ? 0 : g.long - 22.4), top = a[0] > 0 ? [17, 28.4] : [0, 11.4];
    g.rect(0, g.long, -1, 13, 0, LIME, STONE, stain); g.lump(0, g.long, 13, 13.75, 0, 0.6, PALE, STONE); g.lump(0, g.long, 13.75, 14.75, 0, 0.5, tint(LIME, 0.92), STONE); g.lump(-0.2, g.long + 0.2, 14.75, 15.1, 0, 0.9, PALE, STONE); g.lump(-0.5, g.long + 0.5, 15.4, EAVES, 0, 1.6, tint(PALE, 0.96), STONE); for (let s = 0; s < g.long; s += 0.78) g.lump(s, s + 0.36, 15.1, 15.4, 0, 1.3, tint(LIME, 0.72), PLAIN);
    for (const s of [top[0] + 1, top[1] - 1, c - 5.4, c + 5.4]) if (s > 0.5 && s < g.long - 0.5) { g.lump(s - 0.8, s + 0.8, -1, 12.2, 0, 0.45, tint(PALE, 0.95), STONE); g.lump(s - 0.95, s + 0.95, 12.2, 13, 0, 0.65, tint(PALE, 0.9), PLAIN); }
    gable(g, c, 7.5, EAVES, 3.4, 0.6, 9, N);
  }
  // the hipped roof of sheet metal with raised seams, and the dark ridge on it
  const e = W + 1.2, v1 = FRONT + 1.4, v0 = -8, R = 26, rv = 7.2, h = 22, sheet = [0.43, 0.42, 0.41], worn = [0.36, 0.3, 0.25], P = (u, y, v) => place(u, y, v);
  const slope = (a, b, c, d, parts) => { const n = N(...(() => { const x = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], y = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], k = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]]; return k[1] < 0 ? k.map(q => -q) : k; })()), at = (p, q, k) => P(p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k); for (let i = 0; i < parts; i++) { const k = i / parts, l = (i + 1) / parts, col = mix(sheet, worn, rnd() < 0.18 ? 0.8 : rnd() * 0.25), A = at(a, b, k), B = at(a, b, l), C = at(d, c, l), D = at(d, c, k); main.quad(A, B, C, D, col, PLAIN, n); main.quad(A, D, [D[0], D[1] + 0.9, D[2]], [A[0], A[1] + 0.9, A[2]], tint(col, 0.7), PLAIN, [n[2], 0, -n[0]]); } };
  slope([-e, EAVES, v1], [e, EAVES, v1], [R, h, rv], [-R, h, rv], 84); slope([e, EAVES, v1], [e, EAVES, v0], [R, h, rv - 1], [R, h, rv], 22); slope([-e, EAVES, v0], [-e, EAVES, v1], [-R, h, rv], [-R, h, rv - 1], 22); slope([e, EAVES, v0], [-e, EAVES, v0], [-R, h, rv], [R, h, rv], 30);
  slab(main, place, X, [[-R - 0.5, rv - 1.6], [R + 0.5, rv - 1.6], [R + 0.5, rv + 1.4], [-R - 0.5, rv + 1.4]], 0, h - 0.5, h + 0.75, [0.17, 0.13, 0.11], PLAIN);
}
/** A low gable: half as wide as `half`, tall over y, o out, its ridge runs `deep` back into the roof. */
function gable(f, s, half, y, tall, o, deep, N) {
  const { main } = f, A = f.P(s - half, y, o + 0.95), B = f.P(s + half, y, o + 0.95), C = f.P(s, y + tall, o + 0.95), D = f.P(s, y + tall, o - deep), roof = [0.4, 0.39, 0.38], edge = tint(PALE, 0.94), n = f.out;
  for (const [p, d] of [[A, -1], [B, 1]]) { const q = f.P(s + d, y, o), r = f.P(s, y, o), k = N(0, 1, 0), side = [(q[0] - r[0]) / M * tall, half * k[1], (q[2] - r[2]) / M * tall], l = Math.hypot(...side); main.tri(p, C, D, roof, PLAIN, side.map(v => v / l)); }
  main.tri(f.P(s - half + 1, y, o - 0.05), f.P(s + half - 1, y, o - 0.05), f.P(s, y + tall - 0.5, o - 0.05), mix(LIME, SOOT, 0.3), STONE, n);
  for (const d of [-1, 1]) { // the sloping cornice with its small brackets
    const a = f.P(s + d * half, y - 0.05, o + 1), b = f.P(s, y + tall, o + 1), low = (p, k) => [p[0], p[1] - k * M, p[2]], a1 = f.P(s + d * half, y - 0.05, o - 0.1), b1 = f.P(s, y + tall, o - 0.1);
    main.quad(low(a, -0.12), low(b, -0.12), low(b, 0.62), low(a, 0.4), edge, STONE, n); main.quad(low(a, 0.4), low(b, 0.62), low(b1, 0.62), low(a1, 0.4), tint(edge, 0.55), PLAIN, [0, -1, 0]);
    for (let k = 1; k < 11; k++) { const t = k / 11.5, u = s + d * half * (1 - t); f.lump(u - 0.17, u + 0.17, y + tall * t - 0.95, y + tall * t - 0.6, o - 0.05, o + 0.65, tint(LIME, 0.7), PLAIN); }
  }
  f.knob(s, y + tall * 0.42, o + 0.3, 1, PALE, 1.35); f.knob(s, y + tall * 0.42 + 1.25, o + 0.3, 0.5, PALE); for (const d of [-1, 1]) { f.knob(s + d * 1.5, y + tall * 0.3, o + 0.15, 0.62, tint(PALE, 0.92)); f.knob(s + d * 2.6, y + tall * 0.2, o + 0.1, 0.48, tint(PALE, 0.88)); f.knob(s + d * 3.6, y + tall * 0.13, o + 0.05, 0.34, tint(PALE, 0.85)); }
}

// --- the low wings of pale stone around the tower, the carriage hall in the west, the concourse behind
function wings(X, place, face) {
  const { main } = X, dark = { c: VOID, m: FLAT }, high = 8.9, rnd = mulberry(88);
  const wall = (a, b, n, step, { from = null, tall = 5.4, seam = 0 } = {}) => {
    const f = face(a, b), first = from ?? (f.long - (n - 1) * step) / 2, cols = Array.from({ length: n }, (_, i) => first + i * step), mid = i => (i < 0 ? 0 : i >= n - 1 ? f.long : (cols[i] + cols[i + 1]) / 2), c = tint(PALE, 1.03), dirt = tint(PALE, 0.88);
    cols.forEach((s, i) => { const large = i === seam && seam; f.arch(mid(i - 1), mid(i), -2, high, s, large ? 3 : 2.1, 0.9, (large ? 0.9 : 0) + tall - 0.4, 0.5, tint(c, 0.97 + rnd() * 0.05), STONE, { back: dark, n: 8, top: dirt }); f.bars(s - 1.05, s + 1.05, 0.9, tall + 0.6, -0.42, 4, 6, tint(RUST, 1.2), 0.04, (u, y) => y < tall - 0.4 || (u - s) ** 2 + (y - tall + 0.4) ** 2 < 1.1); f.lump(s - 1.25, s + 1.25, 0.65, 0.9, 0, 0.18, PALE, STONE); if (large) f.knob(s, tall + 2.9, 0.2, 0.9, PALE); });
    f.lump(0, f.long, -2, 0.3, 0, 0.22, tint(PALE, 0.85), STONE); f.lump(-0.2, f.long + 0.2, high - 1.1, high - 0.85, 0, 0.18, PALE, STONE); f.lump(-0.3, f.long + 0.3, high, high + 0.4, 0, 0.55, PALE, STONE); f.balustrade(0, f.long, high + 0.4, 0.1, PALE, 1.15);
    return f;
  };
  const E = 52.55;
  const east = wall([E, -57.4], [E, 18.9], 17, 4.45, { from: 2.6, seam: 8 }), front = wall([E, 18.9], [37.9, 18.9], 3, 4.05); wall([-38, 19.4], [-E, 19.4], 3, 4.05); wall([-E, 19.4], [-E, -32], 11, 4.6);
  wall([20, -57.4], [E - 0.05, -57.4], 0, 1); wall([-E, -57.4], [-20, -57.4], 0, 1);
  for (const [a, b] of [[[20, -57.5], [E, -57.5]], [[-E, -57.5], [-20, -57.5]]]) { const f = face(a, b); f.rect(0, f.long, -2, high + 1, 0, tint(PALE, 0.9), STONE); }
  const roof = (u0, v0, u1, v1, y, c = [0.33, 0.32, 0.31]) => main.quad(place(u0, y, v0), place(u1, y, v0), place(u1, y, v1), place(u0, y, v1), c, PLAIN, [0, 1, 0]);
  roof(37, -1, E, 18.8, high + 0.4); roof(-E, -1, -37, 19.3, high + 0.4); roof(-E, -57.4, E, -24, high + 0.4);
  // hall and concourse behind the tower
  for (const [u0, v0, u1, v1, y, up] of [[-31.4, -50, 32.2, -30.4, 12, 4], [-12, -81, 12, -50, 11, 4]]) { slab(main, place, X, [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], 0, 0, y, [0.5, 0.42, 0.31], BRICK, ROOF); const c = [0.36, 0.38, 0.38], long = u1 - u0 > v1 - v0; for (const d of [0, 1]) { const m = long ? (v0 + v1) / 2 : (u0 + u1) / 2, q = long ? [[u0, y, d ? v1 : v0], [u1, y, d ? v1 : v0], [u1, y + up, m], [u0, y + up, m]] : [[d ? u1 : u0, y, v0], [d ? u1 : u0, y, v1], [m, y + up, v1], [m, y + up, v0]]; main.quad(...q.map(p => place(...p)), c, 3, [0, 1, 0]); } for (const d of [0, 1]) { const m = long ? (v0 + v1) / 2 : (u0 + u1) / 2; main.tri(...(long ? [[d ? u1 : u0, y, v0], [d ? u1 : u0, y, v1], [d ? u1 : u0, y + up, m]] : [[u0, y, d ? v1 : v0], [u1, y, d ? v1 : v0], [m, y + up, d ? v1 : v0]]).map(p => place(...p)), [0.45, 0.38, 0.29], PLAIN); } }
  // the open hall for carriages at the west end: four stone piers, arches of iron, a roof of rusty sheets
  { const u0 = -69.4, u1 = -E, v0 = -57.4, v1 = -32, y = 5.6, r = (u1 - u0) / 2 - 1.2, um = (u0 + u1) / 2;
    for (const u of [u0 + 1.2, u1 - 1.2]) for (const v of [v0 + 1.2, (v0 + v1) / 2, v1 - 1.2]) { slab(main, place, X, [[u - 1.2, v - 1.2], [u + 1.2, v - 1.2], [u + 1.2, v + 1.2], [u - 1.2, v + 1.2]], 0, -3, y + 1.6, PALE, STONE); slab(main, place, X, [[u - 1.2, v - 1.2], [u + 1.2, v - 1.2], [u + 1.2, v + 1.2], [u - 1.2, v + 1.2]], 0.25, y + 1.6, y + 2, PALE, STONE); }
    const N1 = 12, at = (i, k = 1) => { const a = Math.PI * i / N1; return [um - r * Math.cos(a) * k, y + 0.4 + r * 0.62 * Math.sin(a) * k]; };
    for (let i = 0; i < N1; i++) { const [a, b] = at(i), [c, d] = at(i + 1); main.quad(place(a, b, v0), place(c, d, v0), place(c, d, v1), place(a, b, v1), [0.3, 0.2, 0.15], 3, [0, 1, 0]); for (let k = 0; k < 6; k++) { const v = v0 + (v1 - v0) * k / 5, [e, g] = at(i, 0.9), [h, l] = at(i + 1, 0.9); main.quad(place(a, b, v), place(c, d, v), place(h, l, v), place(e, g, v), [0.2, 0.15, 0.12], METAL); } } }
  // tags on the pale stone, as on the photos: shapes, no words
  const tag = (f, s, y, c, w, h) => { for (let k = 0; k < w; k++) { const q = s + k * 0.42, t = h * (0.75 + rnd() * 0.4); f.rect(q - 0.06, q + 0.4, y - 0.06, y + t + 0.06, 0.02, [0.05, 0.05, 0.08], FLAT); f.rect(q, q + 0.34, y, y + t, 0.035, c, FLAT); } };
  tag(front, 1.6, 1.5, [0.16, 0.24, 0.55], 5, 0.9); tag(east, 70.5, 1.2, [0.5, 0.1, 0.12], 4, 1); tag(east, 34, 1.1, [0.85, 0.85, 0.83], 6, 0.8);
  // the wall along the sunken yard east of the tower
  const yard = face([58.5, -45.7], [58.5, 2]); yard.lump(0, yard.long, -2, 1.5, -0.4, 0, [0.56, 0.54, 0.48], STONE); tag(yard, 12, 0.3, [0.7, 0.68, 0.2], 7, 0.8);
}

/** A house from its outline with rows of windows: [height * 10, flat outline] as in the track's file. */
function block(X, [tall10, flat], { wall, trim, floors, bay, wide, m = BRICK, shop = 0, boarded = 0.15, seed = 1, parapet = 0.9 }) {
  const { main, T, rec } = X, p = pairs(flat), n = p.length, area = p.reduce((v, a, i) => v + a[0] * p[(i + 1) % n][1] - p[(i + 1) % n][0] * a[1], 0), o = area > 0 ? 1 : -1, h = p.map(q => elevAt(T, ...q)), low = Math.min(...h), top = low + tall10 / 10 * M, rnd = mulberry(seed);
  p.forEach((a, i) => {
    const b = p[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 1) return;
    const N = [(b[1] - a[1]) / l * o, 0, -(b[0] - a[0]) / l * o], P = (s, y, e = 0) => [a[0] + (b[0] - a[0]) * s / l + N[0] * e, y, a[1] + (b[1] - a[1]) * s / l + N[2] * e], q = (s0, s1, y0, y1, e, c, k) => main.quad(P(s0, y0, e), P(s1, y0, e), P(s1, y1, e), P(s0, y1, e), c, k, N);
    q(0, l, low - 25, top, 0, wall, m); q(0, l, top - parapet * M, top - parapet * M + 4, 1.6, trim, STONE); q(0, l, top - 2, top + 2, 2.2, trim, STONE);
    const count = Math.floor((l - 0.8 * M) / (bay * M)), first = (l - (count - 1) * bay * M) / 2, each = (top - low - parapet * M - shop * M) / floors;
    if (shop && l > 6 * M) { q(3, l - 3, low + 5, low + shop * M - 7, 0.5, [0.1, 0.11, 0.12], 4); q(0, l, low + shop * M - 7, low + shop * M - 1, 1.2, trim, STONE); }
    for (let f = 0; f < floors; f++) for (let k = 0; k < count; k++) { const s = first + k * bay * M, y = low + shop * M + each * (f + 0.27), w = wide * M / 2, t = each * 0.55; q(s - w - 1, s + w + 1, y - 2, y, 1.2, trim, STONE); q(s - w, s + w, y, y + t, 0.4, rnd() < boarded ? [0.45, 0.38, 0.28] : [0.07, 0.08, 0.09], rnd() < 0.5 ? 4 : FLAT); q(s - 0.4, s + 0.4, y, y + t, 0.6, tint(trim, 0.7), FLAT); q(s - w, s + w, y + t / 2 - 0.3, y + t / 2 + 0.3, 0.6, tint(trim, 0.7), FLAT); }
    if (l > 6) rec.b.push([(a[0] + b[0]) / 2 - N[0] * 4, (a[1] + b[1]) / 2 - N[2] * 4, l / 2, 4, -Math.atan2(b[1] - a[1], b[0] - a[0])]);
  });
  X.flat(p, top - 4, ROOF, PLAIN);
}

/** X, C: as in central.js, P(e, n): metres east and north to game units. */
export function buildStation(X, C, P) {
  const { main, T, rec } = X, along = [0.9485, -0.3168], out = [0.3168, 0.9485], O = [-13.15, -61.35];
  const spot = (u, v) => P(O[0] + along[0] * u + out[0] * v, O[1] + along[1] * u + out[1] * v), ground = elevAt(T, ...spot(0, 27)), place = (u, y, v) => { const [x, z] = spot(u, v); return [x, ground + y * M, z]; };
  const { face: raw, N } = faces(main, place), face = (a, b) => {
    const f = raw(a, b); f.main = main;
    const t = N((b[0] - a[0]) / f.long, 0, (b[1] - a[1]) / f.long);
    f.quad4 = (p, q, r, s, c, m, d) => main.quad(p, q, r, s, c, m, t.map(v => -v * d));
    /** half a column in front of the wall: fluted, with a leafy capital */
    f.column = (s, y0, y1, r, o, c, rich = false) => {
      const parts = rich ? 16 : 8, h = y1 - y0, prof = rich ? [[1.32, 0], [1.32, 0.035], [1.1, 0.06], [1, 0.07], [0.88, 0.895], [0.98, 0.9], [0.95, 0.925], [1.22, 0.955], [1.12, 0.96], [1.4, 0.985], [1.4, 1]] : [[1.2, 0], [1.2, 0.05], [1, 0.06], [0.9, 0.9], [1.25, 0.96], [1.3, 1]];
      for (let i = 0; i < parts; i++) { const a0 = Math.PI * i / parts, a1 = Math.PI * (i + 1) / parts; for (let k = 0; k < prof.length - 1; k++) { const [r0, h0] = prof[k], [r1, h1] = prof[k + 1], shaft = h1 - h0 > 0.5, at = (a, q, e) => f.P(s - Math.cos(a) * r * q, y0 + h * e, o + Math.sin(a) * r * q), am = (a0 + a1) / 2, n = N(0, 0, 0), dir = t.map((v, j) => -Math.cos(am) * v + Math.sin(am) * f.out[j] + n[j] * 0); main.quad(at(a0, r0, h0), at(a1, r0, h0), at(a1, r1, h1), at(a0, r1, h1), shaft ? tint(c, i % 2 ? 1.05 : 0.72) : tint(c, k > 5 && rich ? (i % 2 ? 0.98 : 0.74) : 0.95), PLAIN, dir); } }
      const p = [f.P(s - r * 1.4, y1, 0), f.P(s + r * 1.4, y1, 0), f.P(s + r * 1.4, y1, o + r * 1.4), f.P(s - r * 1.4, y1, o + r * 1.4)]; main.quad(...p, c, PLAIN, [0, 1, 0]);
    };
    /** a carved lump, half a ball */
    f.knob = (s, y, o, r, c, tall = 1) => { const at = (a, e) => [f.P(s + Math.cos(a) * Math.cos(e) * r, y + Math.sin(e) * r * tall, o + Math.sin(a) * Math.cos(e) * r * 0.6), t.map((v, j) => Math.cos(a) * Math.cos(e) * v + Math.sin(a) * Math.cos(e) * f.out[j] + (j === 1 ? Math.sin(e) : 0))]; for (let i = 0; i < 6; i++) for (let k = 0; k < 4; k++) { const q = [[i, k], [i + 1, k], [i + 1, k + 1], [i, k + 1]].map(([a, e]) => at(Math.PI * a / 6, Math.PI * (e / 4 - 0.5))); for (const j of [0, 1, 2, 0, 2, 3]) main.v(q[j][0], q[j][1], tint(c, 0.8 + 0.25 * ((i + k) % 2)), PLAIN); } };
    return f;
  };
  tower(X, place, face); waitingRoom(X, place, face, N); wings(X, place, face);
  const yaw = -0.3224, solid = (u0, v0, u1, v1) => { const [x, z] = spot((u0 + u1) / 2, (v0 + v1) / 2); rec.b.push([x, z, Math.abs(u1 - u0) / 2 * M, Math.abs(v1 - v0) / 2 * M, yaw]); };
  solid(-52.8, -57.6, 52.8, 19.4); solid(-39, 19, 38.8, 24); solid(-12, -81, 12, -57); solid(58.1, -45.7, 58.5, 2); for (const u of [-68.2, -53.7]) for (const v of [-56.2, -44.7, -33.2]) solid(u - 1.2, v - 1.2, u + 1.2, v + 1.2);
  const { own } = T.circuit.core;
  block(X, own.cpa, { wall: [0.68, 0.64, 0.56], trim: [0.74, 0.71, 0.64], floors: 5, bay: 3.2, wide: 1.9, shop: 4.6, seed: 5, boarded: 0.3 }); block(X, own.hotel, { wall: [0.5, 0.33, 0.24], trim: [0.68, 0.64, 0.56], floors: 3, bay: 2.9, wide: 1.2, shop: 3.6, seed: 6 });
  const flat = l => l.flatMap(p => P(...p));
  block(X, [186, flat([[137.5, -183.1], [214.3, -152.5], [186.4, -82.8], [109.5, -113.2]])], { wall: [0.6, 0.54, 0.44], trim: [0.68, 0.65, 0.58], floors: 3, bay: 5.2, wide: 3.7, seed: 7, boarded: 0.35 });
  house(X, P); bridge(X, C, P);
}

/** The house of a congregation on 17th Street: dark shingles, a tower-like porch, 11 m to the ridge. */
function house(X, P) {
  const { main, T, rec } = X, l = [[-147.3, 82.2], [-133.4, 62.2], [-124.4, 68.2], [-138.4, 88.2]], p = l.map(q => P(...q)), y = Math.min(...p.map(q => elevAt(T, ...q))), e = y + 6.2 * M, r = y + 11.3 * M, wall = [0.42, 0.3, 0.24], roof = [0.24, 0.23, 0.23], mid = (a, b, h) => [(a[0] + b[0]) / 2, h, (a[1] + b[1]) / 2], V = (q, h) => [q[0], h, q[1]], c = mid(p[0], p[2], 0);
  p.forEach((a, i) => { const b = p[(i + 1) % 4], s = Math.hypot(b[0] - a[0], b[1] - a[1]); let n = [(b[1] - a[1]) / s, 0, -(b[0] - a[0]) / s]; if ((a[0] - c[0]) * n[0] + (a[1] - c[2]) * n[2] < 0) n = n.map(v => -v);
    main.quad(V(a, y - 10), V(b, y - 10), V(b, e), V(a, e), wall, BRICK, n); if (i % 2) main.tri(V(a, e), V(b, e), mid(a, b, r), tint(wall, 0.9), BRICK, n);
    const m = Math.round(s / 34); for (let f = 0; f < 2; f++) for (let k = 0; k < m; k++) { const t = (k + 0.5) / m, W = (o, h) => [a[0] + (b[0] - a[0]) * (t + o / s) + n[0] * 0.5, h, a[1] + (b[1] - a[1]) * (t + o / s) + n[2] * 0.5], h = y + (0.9 + f * 3) * M; main.quad(W(-7, h - 1.5), W(7, h - 1.5), W(7, h + 1.75 * M), W(-7, h + 1.75 * M), [0.8, 0.78, 0.72], PLAIN, n); main.quad(...[[-5.4, 0], [5.4, 0], [5.4, 1.6 * M], [-5.4, 1.6 * M]].map(([o, k]) => { const v = W(o, h + k); return [v[0] + n[0] * 0.2, v[1], v[2] + n[2] * 0.2]; }), [0.1, 0.12, 0.14], 4, n); }
    rec.b.push([(a[0] + b[0]) / 2 - n[0] * 4, (a[1] + b[1]) / 2 - n[2] * 4, s / 2, 4, -Math.atan2(b[1] - a[1], b[0] - a[0])]); });
  const R0 = mid(p[1], p[2], r + 2), R1 = mid(p[3], p[0], r + 2), out = (a, k) => [c[0] + (a[0] - c[0]) * k, e - 4, c[2] + (a[1] - c[2]) * k]; main.quad(out(p[0], 1.08), out(p[1], 1.08), R0, R1, roof, PLAIN); main.quad(out(p[3], 1.08), out(p[2], 1.08), R0, R1, roof, PLAIN);
}

/** The railway over Vernor Highway: girders on rows of columns between two walls, 60 m of shade. */
function bridge(X, C, P) {
  const { main, T, rec } = X, a = [-127.5, -131], b = [-151, -190], l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], q = [-t[1], t[0]], W = (s, o) => P(a[0] + t[0] * s + q[0] * o, a[1] + t[1] * s + q[1] * o), low = elevAt(T, ...W(l / 2, 0)), y = low + 4.9 * M, top = y + 1.7 * M, V = (s, o, h) => { const p = W(s, o); return [p[0], h, p[1]]; }, half = 11.5, steel = [0.27, 0.22, 0.19], wall = [0.52, 0.5, 0.45];
  main.quad(V(0, -half - 8, y), V(l, -half - 8, y), V(l, half + 8, y), V(0, half + 8, y), tint(steel, 0.6), PLAIN, [0, -1, 0]); main.quad(V(0, -half - 8, top), V(l, -half - 8, top), V(l, half + 8, top), V(0, half + 8, top), [0.38, 0.36, 0.33], 15, [0, 1, 0]);
  for (const s of [0, l]) { const n = [P(a[0] + t[0], a[1] + t[1])[0] - P(...a)[0], 0, P(a[0] + t[0], a[1] + t[1])[1] - P(...a)[1]].map(v => v / M * (s ? 1 : -1)); main.quad(V(s, -half - 8, y - 2), V(s, half + 8, y - 2), V(s, half + 8, top + 6), V(s, -half - 8, top + 6), steel, 3, n); for (let o = -half; o < half; o += 1.6) { const p = V(s + (s ? 0.12 : -0.12), o, (y + top) / 2); main.box(p[0], p[1], p[2], 1.2, top - y, 1.2, tint(steel, 1.2), METAL); } }
  for (const o of [-half, half]) { const n = [q[0] * -Math.sign(o), 0, q[1] * Math.sign(o)]; for (let s = 0; s < l; s += 6) main.quad(V(s, o, low - 25), V(Math.min(l, s + 6), o, low - 25), V(Math.min(l, s + 6), o, y), V(s, o, y), wall, STONE, n); const c = W(l / 2, o + Math.sign(o) * 0.5); rec.b.push([c[0], c[1], l / 2 * M, 0.5 * M, -Math.atan2(-t[1], t[0])]); }
  for (let s = 3; s < l; s += 6.2) for (const o of [-half + 2.6, 0, half - 2.6]) { const p = W(s, o), h = elevAt(T, ...p); main.box(p[0], (h - 5 + y) / 2, p[1], 3.4, y - h + 5, 3.4, tint(steel, 1.3), METAL, 0.3); rec.c.push([p[0], p[1], 3]); }
}
