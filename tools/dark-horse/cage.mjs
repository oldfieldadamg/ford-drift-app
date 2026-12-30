// Car panels with sharp edges, from corners in space: each face hangs between its edges like a sheet in a frame (a Coons patch), and along every edge that two faces share the direction turns over a few millimetres, as on pressed metal. That thin line is what catches the light.
import { mix } from './panels.mjs';

const sub = (a, b) => a.map((v, j) => v - b[j]), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const long = v => Math.hypot(...v), unit = v => { const l = long(v) || 1; return v.map(a => a / l); };

/** A smooth curve through points in space (Catmull and Rom, by length), or the straight line between two. */
export function through(points) {
  if (points.length === 2) return t => mix(points[0], points[1], t);
  const way = [0]; for (let i = 1; i < points.length; i++) way.push(way[i - 1] + long(sub(points[i], points[i - 1])));
  const at = i => points[i] || (i < 0 ? points[0].map((v, j) => 2 * v - points[1][j]) : points[points.length - 1].map((v, j) => 2 * v - points[points.length - 2][j]));
  return t => {
    const w = Math.max(0, Math.min(1, t)) * way[way.length - 1]; let i = 0; while (i < points.length - 2 && way[i + 1] < w) i++;
    const s = (w - way[i]) / (way[i + 1] - way[i]), [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    return b.map((v, j) => 0.5 * (2 * v + (c[j] - a[j]) * s + (2 * a[j] - 5 * v + 4 * c[j] - d[j]) * s * s + (3 * v - a[j] - 3 * c[j] + d[j]) * s ** 3));
  };
}

/** corners: { name: [x, y, z] }. add(a, b, c, look, normals): from sheetMaker(). side: 1, or -1 for the mirrored half. inside: a point behind all faces, which look away from it, unless `towards` says where one looks. */
export function cage(add, corners, side = 1, inside = [0, 5, 0]) {
  const curves = new Map(), faces = [], place = p => (typeof p === 'string' ? corners[p] || (() => { throw new Error(`no corner ${p}`); })() : p);
  const name = p => (typeof p === 'string' ? p : p.join());
  /** The edge between two corners goes through these points instead of straight. */
  const edge = (a, b, ...via) => { const f = through([place(a), ...via, place(b)]); curves.set(`${name(a)}>${name(b)}`, f); curves.set(`${name(b)}>${name(a)}`, t => f(1 - t)); };
  const line = (a, b) => curves.get(`${name(a)}>${name(b)}`) || (t => mix(place(a), place(b), t));
  /** list: three or four corners in order. step: how large its pieces are. round: how wide the bend along its edges is, or two numbers: across the first edge's ends, and along it. bulge: how far its middle stands out. */
  const face = (list, look, { step = 0.7, round = 0.09, bulge = 0, towards } = {}) => faces.push({ list: list.length === 3 ? [...list, list[2]] : list, look, step, round, bulge, towards });

  const build = () => {
    const shared = new Map(), key = p => p.map(v => Math.round(v * 200)).join(), grids = [];
    for (const f of faces) {
      const [a, b, c, d] = f.list, [bottom, right, top, left] = [line(a, b), line(b, c), line(d, c), line(a, d)], length = (g, n = 8) => { let s = 0; for (let i = 0; i < n; i++) s += long(sub(g(i / n), g((i + 1) / n))); return s; };
      const row = (l, bend) => { if (l < bend * 3) return [0, 1]; const n = Math.max(1, Math.round(l / f.step)), e = Math.min(0.3, bend / l); return [0, e, ...Array.from({ length: n - 1 }, (_, i) => (i + 1) / n).filter(t => t > e * 1.6 && t < 1 - e * 1.6), 1 - e, 1]; };
      const [ru, rv] = [f.round].flat().length > 1 ? f.round : [f.round, f.round], us = row(Math.max(length(bottom), length(top)), ru), vs = row(Math.max(length(left), length(right)), rv), [A, B, C, D] = [a, b, c, d].map(place), out = f.bulge && (n => (dot(n, f.towards || sub(A, inside)) < 0 ? n.map(v => -v) : n))(unit(cross(sub(B, A), sub(D, A))));
      const at = (u, v) => { const p = bottom(u), q = top(u), r = left(v), s = right(v); return p.map((_, j) => (1 - v) * p[j] + v * q[j] + (1 - u) * r[j] + u * s[j] - ((1 - u) * (1 - v) * A[j] + u * (1 - v) * B[j] + u * v * C[j] + (1 - u) * v * D[j]) + (out ? out[j] * f.bulge * 16 * u * (1 - u) * v * (1 - v) : 0)); };
      const normal = (u, v) => { const e = 0.02, du = sub(at(Math.min(1, u + e), v), at(Math.max(0, u - e), v)), dv = sub(at(u, Math.min(1, v + e)), at(u, Math.max(0, v - e))); let n = cross(du, dv); if (long(n) < 1e-7) n = cross(sub(at(Math.min(1, u + 0.1), Math.min(v, 0.9)), at(Math.max(0, u - 0.1), Math.min(v, 0.9))), sub(at(u, 0.6), at(u, 0.4))); return unit(n); };
      const middle = at(0.5, 0.5), flip = dot(normal(0.5, 0.5), f.towards || sub(middle, inside)) < 0 ? -1 : 1;
      const grid = us.map(u => vs.map(v => ({ p: at(u, v), n: normal(u, v).map(w => w * flip), rim: u === 0 || v === 0 || u === 1 || v === 1 })));
      grids.push({ f, grid });
      for (const g of grid.flat()) if (g.rim) { const k = key(g.p); if (!shared.has(k)) shared.set(k, []); shared.get(k).push(g.n); }
    }
    for (const { f, grid } of grids) {
      const seen = g => { if (!g.rim) return g.n; const all = shared.get(key(g.p)), n = all.reduce((s, q) => { const w = dot(q, g.n); return w > -0.35 ? s.map((v, j) => v + q[j]) : s; }, [0, 0, 0]); return unit(n); };
      const turn = p => [p[0], p[1], p[2] * side];
      for (let i = 0; i < grid.length - 1; i++) for (let j = 0; j < grid[0].length - 1; j++) {
        const q = [grid[i][j], grid[i + 1][j], grid[i + 1][j + 1], grid[i][j + 1]], P = q.map(g => turn(g.p)), N = q.map(g => turn(seen(g)));
        // the shorter diagonal, so that thin pieces do not fold
        if (long(sub(P[0], P[2])) <= long(sub(P[1], P[3]))) { add(P[0], P[1], P[2], f.look, [N[0], N[1], N[2]]); add(P[0], P[2], P[3], f.look, [N[0], N[2], N[3]]); } else { add(P[1], P[2], P[3], f.look, [N[1], N[2], N[3]]); add(P[1], P[3], P[0], f.look, [N[1], N[3], N[0]]); }
      }
    }
  };
  return { edge, face, line, build };
}

/** A flat place in space for sheet() and mesh(): its two numbers go along `right` and `up` from o. Returns at(a, b, out). */
export function plane(o, right, up) {
  const r = unit(right), n = unit(cross(r, up)), u = cross(n, r);
  return { at: (a, b, d = 0) => o.map((v, j) => v + r[j] * a + u[j] * b + n[j] * d), of: p => { const d = sub(p, o); return [dot(d, r), dot(d, u)]; }, out: n };
}
