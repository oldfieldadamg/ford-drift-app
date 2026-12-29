// What the off-road accessories are built with: tubes with bends, folded plates, boxes and round things. Millimetres from the truck's own origin, x forwards, y up, z to the right. No three.js here.
import { Skin } from '../wheels/kit.js';

export const PLAIN = 0, LIGHT = 2, METAL = 10; // as in render/materials.js
/** Colours as on the screen, 0 to 255. */
export const COLORS = { coat: [30, 31, 33], dark: [13, 13, 14], alu: [168, 170, 174], steel: [112, 114, 118], rope: [104, 108, 112], red: [150, 24, 20], lens: [232, 236, 240], amber: [240, 150, 40], orange: [214, 86, 22], cloth: [62, 64, 62], shell: [40, 41, 43], bag: [36, 37, 38], fuel: [172, 26, 20], water: [28, 88, 172], canvas: [128, 120, 98], shade: [92, 94, 84], flag: [255, 92, 10], wood: [158, 116, 70] };
const { hypot, cos, sin, min, max, PI } = Math;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], plus = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = hypot(...a) || 1; return a.map(v => v / l); }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** A path with its corners bent as a tube bender does, around this radius. */
export function bent(path, radius, steps = 6) {
  const out = [path[0]];
  for (let k = 1; k < path.length - 1; k++) {
    const p = path[k], a = sub(path[k - 1], p), b = sub(path[k + 1], p), la = hypot(...a), lb = hypot(...b), u = unit(a), v = unit(b), half = Math.acos(max(-1, min(1, dot(u, v)))) / 2; // half the angle between both arms
    if (half > PI / 2 - 0.02) { out.push(p); continue; }
    const far = min(radius / Math.tan(half), la * 0.49, lb * 0.49), from = plus(p, u, far), to = plus(p, v, far);
    for (let i = 0; i <= steps; i++) { const t = i / steps, s = 1 - t, w = sin(half), q = s * s + 2 * s * t * w + t * t; out.push([0, 1, 2].map(j => (s * s * from[j] + 2 * s * t * w * p[j] + t * t * to[j]) / q)); }
  }
  return [...out, path.at(-1)];
}
/** A profile [[x, y], ...] with each fold as a narrow edge, so that both sides stay flat in the light. */
export function folded(profile, edge = 5) {
  return profile.flatMap((p, k) => {
    if (k === 0 || k === profile.length - 1) return [p];
    return [profile[k - 1], profile[k + 1]].map(q => { const l = hypot(q[0] - p[0], q[1] - p[1]) || 1, e = min(edge, l * 0.4) / l; return [p[0] + (q[0] - p[0]) * e, p[1] + (q[1] - p[1]) * e]; });
  });
}

export function createShape() {
  const kinds = new Map();
  let sides = [1];
  const put = (skin, color, kind) => {
    if (!kinds.has(kind)) kinds.set(kind, { p: [], n: [], c: [], i: [] });
    const g = kinds.get(kind), from = g.p.length / 3, rgb = COLORS[color] || color;
    for (let k = 0; k < skin.p.length; k += 3) { g.p.push(skin.p[k], skin.p[k + 1], skin.p[k + 2]); g.n.push(skin.n[k], skin.n[k + 1], skin.n[k + 2]); g.c.push(...rgb); }
    for (const i of skin.i) g.i.push(from + i);
  };
  /** Adds a skin, on one side of the truck or on both. */
  const add = (skin, { color = 'coat', kind = PLAIN } = {}) => {
    for (const s of sides) {
      if (s > 0) { put(skin, color, kind); continue; }
      const m = { p: skin.p.map((v, k) => (k % 3 === 2 ? -v : v)), n: skin.n.map((v, k) => (k % 3 === 2 ? -v : v)), i: skin.i.map((_, k) => skin.i[k % 3 === 1 ? k + 1 : k % 3 === 2 ? k - 1 : k]) };
      put(m, color, kind);
    }
  };
  const shape = {
    add,
    /** Everything in draw(), written for the right, on this side: 1 or -1. */
    only(side, draw) { sides = [side]; try { draw(); } finally { sides = [1]; } },
    /** Everything in draw() on the right, and mirrored on the left. */
    both(draw) { sides = [1, -1]; try { draw(); } finally { sides = [1]; } },
    /** rows of points as a sheet of steel. */
    sheet(rows, look) { const s = new Skin(); s.sheet(rows); add(s, look); },
    quad(a, b, c, d, look) { shape.sheet([[a, b], [d, c]], look); },
    /** A tube along a path. wide, deep: its section is not round but this much wider or deeper than r. flat: a square one. */
    tube(path, r, { seg = 10, ends = true, wide = 1, up = [0, 1, 0], square = 0, grow = () => 1, ...look } = {}) {
      const s = new Skin(), n = path.length, rows = [];
      let u = null;
      const ring = Array.from({ length: seg + 1 }, (_, k) => { const a = k / seg * 2 * PI + PI / seg, c = cos(a), d = sin(a), f = square ? 1 / max(Math.abs(c) ** square + Math.abs(d) ** square, 1e-6) ** (1 / square) : 1; return [c * f * r * wide, d * f * r]; });
      path.forEach((p, k) => {
        const t = unit(sub(path[min(n - 1, k + 1)], path[max(0, k - 1)]));
        u = unit(u ? plus(u, t, -dot(u, t)) : plus(up, t, -dot(up, t)));
        const v = cross(t, u), g = grow(k / (n - 1));
        rows.push(ring.map(([a, b]) => plus(plus(p, u, b * g), v, a * g)));
      });
      s.sheet(rows, { fix: (m, i, j) => { const [a, b] = [rows[i][j], path[i]]; return square ? m : sub(a, b); } });
      if (ends) for (const [row, p] of [[rows[0], path[0]], [rows.at(-1), path.at(-1)]]) s.sheet([row, row.map(() => p)]);
      add(s, look);
    },
    /**
     * A hose or duct that changes its shape on the way: stations [x, y, z, half as wide, half as thick, how square (2: round, 6: a box with soft edges)], smooth between them. out: the way its thickness points.
     */
    loft(stations, { seg = 20, steps = 5, ends = true, out = [0, 0, 1], ...look } = {}) {
      const rows = [], path = [], last = stations.length - 1, s = new Skin();
      for (let k = 0; k <= last * steps; k++) {
        const i = min(last - 1, Math.floor(k / steps)), t = k / steps - i, [a, b, c, d] = [stations[max(0, i - 1)], stations[i], stations[i + 1], stations[min(last, i + 2)]];
        path.push(b.map((_, j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3)));
      }
      path.forEach((p, k) => {
        const t = unit(sub(path[min(path.length - 1, k + 1)], path[max(0, k - 1)])), v = unit(plus(out, t, -dot(out, t))), u = cross(v, t), [w, d, q] = p.slice(3);
        rows.push(Array.from({ length: seg + 1 }, (_, i) => { const a = (i + 0.5) / seg * 2 * PI, c = cos(a), e = sin(a), f = 1 / (Math.abs(c) ** q + Math.abs(e) ** q) ** (1 / q); return plus(plus(p, u, -c * f * w), v, e * f * d); }));
      });
      s.sheet(rows);
      if (ends) for (const [row, p, turn] of [[rows[0], path[0], true], [rows.at(-1), path.at(-1), false]]) { const mid = p.slice(0, 3); s.sheet(turn ? [row.map(() => mid), row] : [row, row.map(() => mid)]); }
      add(s, look);
      return rows;
    },
    /** Cloth: a sheet that is seen from both sides, as all sheets are here. under: another colour below, a little lower. */
    cloth(rows, { under, ...look } = {}) { shape.sheet(rows, look); if (under) shape.sheet(rows.map(r => r.map(([x, y, z]) => [x, y - 5, z])), { ...look, color: under }); },
    /** Six flat faces between eight corners: around one side after the other, each time its back and its front. */
    brick(c, look) {
      const s = new Skin(), face = (a, b, d, e) => s.sheet([[c[a], c[e]], [c[b], c[d]]]);
      face(1, 3, 5, 7); face(2, 0, 6, 4); for (const [a, b] of [[0, 2], [2, 4], [4, 6], [6, 0]]) face(a, b, b + 1, a + 1);
      add(s, look);
    },
    /** A plate a0 to a1, b0 to b1 with rows and columns of long holes, each open: [high, wide] mm at most. at(a, b, w): where a point of it is. */
    slotted(a0, a1, b0, b1, thick, rows, cols, at, { open: [high, wide] = [1e4, 1e4], ...look } = {}) {
      const all = b1 - b0, hole = min(high, all / (rows * 2 + 1)), h = (all - rows * hole) / (rows + 1), w = (a1 - a0) / cols, web = max(min(26, w * 0.22), w - wide), d = thick / 2, box = (p, q, r, t) => shape.brick([[p, r], [q, r], [q, t], [p, t]].flatMap(([a, b]) => [at(a, b, -d), at(a, b, d)]), look);
      for (let r = 0; r <= rows; r++) box(a0, a1, b0 + (h + hole) * r, b0 + (h + hole) * r + h);
      for (let r = 0; r < rows; r++) for (let c = 0; c <= cols; c++) { const m = a0 + c * w; box(max(a0, m - web / 2), min(a1, m + web / 2), b0 + (h + hole) * r + h - 2, b0 + (h + hole) * (r + 1) + 2); }
    },
    /** A box with its edges taken off. */
    box(x0, x1, y0, y1, z0, z1, { edge = 3, turn, ...look } = {}) {
      if (edge <= 4) return shape.brick([[x0, y0], [x1, y0], [x1, y1], [x0, y1]].flatMap(([x, y]) => [z0, z1].map(z => (turn || (p => p))([x, y, z]))), look); // nobody sees edges that small: 12 triangles instead of 60
      const e = min(edge, (x1 - x0) / 3, (y1 - y0) / 3, (z1 - z0) / 3), s = new Skin(), at = turn || (p => p), size = [[x0, x1], [y0, y1], [z0, z1]];
      const point = (i, j) => { // around x: eight corners of the section; along x: four rings
        const inset = j === 0 || j === 3 ? e : 0, x = [x0, x0 + e, x1 - e, x1][j], [a, b, c, d] = [size[1][0] + inset, size[1][1] - inset, size[2][0] + inset, size[2][1] - inset], q = [[a, c + e], [a, d - e], [a + e, d], [b - e, d], [b, d - e], [b, c + e], [b - e, c], [a + e, c]][i % 8];
        return at([x, ...q]);
      };
      s.sheet(Array.from({ length: 4 }, (_, j) => Array.from({ length: 9 }, (_, i) => point(i, j))));
      for (const j of [0, 3]) { const ring = Array.from({ length: 9 }, (_, i) => point(i, j)), mid = at([[x0, x1][j / 3], (size[1][0] + size[1][1]) / 2, (size[2][0] + size[2][1]) / 2]); s.sheet([ring, ring.map(() => mid)]); }
      add(s, look);
    },
    /** Turned on a lathe: section [[radius, along], ...] around an axis from at. */
    round(at, axis, section, { seg = 14, ...look } = {}) {
      const t = unit(axis), u = unit(cross(t, Math.abs(t[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), v = cross(t, u), s = new Skin();
      s.sheet(Array.from({ length: seg + 1 }, (_, k) => { const a = k / seg * 2 * PI; return section.map(([r, h]) => plus(plus(plus(at, u, cos(a) * r), v, sin(a) * r), t, h)); }));
      add(s, look);
    },
    /** A plate cut to an outline [[a, b], ...] that has no hollows seen from its middle, thick along w. at(a, b, w): where that is. */
    plate(outline, thick, at, { edge = 2, ...look } = {}) {
      const s = new Skin(), n = outline.length, mid = [0, 1].map(j => outline.reduce((t, p) => t + p[j], 0) / n), e = min(edge, thick / 3);
      const ring = (w, inset) => Array.from({ length: n + 1 }, (_, k) => { const p = outline[k % n], l = hypot(p[0] - mid[0], p[1] - mid[1]) || 1, f = 1 - inset / l; return at(mid[0] + (p[0] - mid[0]) * f, mid[1] + (p[1] - mid[1]) * f, w); });
      for (const [w, d] of [[-thick / 2, 1], [thick / 2, -1]]) { const a = ring(w, e); s.sheet([a, a.map(() => at(...mid, w))]); s.sheet([a, ring(w + d * e, 0)]); }
      const outer = [ring(-thick / 2 + e, 0), ring(thick / 2 - e, 0)];
      for (let k = 0; k < n; k++) s.sheet(outer.map(r => [r[k], r[k + 1]])); // each side by itself: its corners stay sharp
      add(s, look);
    },
    /** { positions, normals, colors, index, groups: [[kind, start, count], ...] } */
    done() {
      const out = { positions: [], normals: [], colors: [], index: [], groups: [] };
      for (const [kind, g] of [...kinds].sort((a, b) => a[0] - b[0])) {
        const from = out.positions.length / 3;
        out.groups.push([kind, out.index.length, g.i.length]);
        for (const [to, list] of [[out.positions, g.p], [out.normals, g.n], [out.colors, g.c]]) for (const v of list) to.push(v);
        for (const i of g.i) out.index.push(from + i);
      }
      return out;
    },
  };
  return shape;
}
