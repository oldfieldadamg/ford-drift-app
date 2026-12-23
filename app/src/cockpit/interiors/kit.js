// Building blocks for the interiors drawn by hand: soft surfaces, panels with rounded edges, vents, knobs, tubes, stitching.
// Plain numbers, 12 per point (see world/build/mesh.js). x is forward, y up, z to the right; 10 units are 1 m. No three.js.
import { MeshB } from '../../world/build/mesh.js';

/** Materials of MeshB that a cabin needs. GLOSS: black glass that mirrors the sky. LIT: shines by itself. */
export const SOFT = 0, GLOSS = 4, LIT = 6, METAL = 10;

const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => add(a, b, -1);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/** A place on a panel: at(right, up, out) in car coordinates. Straight, it faces the driver. lean: radians it is tilted up; turn: radians its face is turned to the left. */
export function frame(at, { lean = 0, turn = 0 } = {}) {
  const c = Math.cos(turn), s = Math.sin(turn), round = ([x, y, z]) => [x * c + z * s, y, -x * s + z * c];
  const out = round([-Math.cos(lean), Math.sin(lean), 0]), up = round([Math.sin(lean), Math.cos(lean), 0]), right = round([0, 0, 1]);
  const way = (r, u, o) => add(add([right[0] * r, right[1] * r, right[2] * r], up, u), out, o);
  return { at: (r, u, o = 0) => add(at, way(r, u, o)), way, out, up, right, moved: (r, u, o = 0, more = {}) => frame(add(at, way(r, u, o)), { lean: lean + (more.lean || 0), turn: turn + (more.turn || 0) }) };
}

/** Outlines: [right, up] all the way round. */
export function rounded(w, h, r = Math.min(w, h) * 0.2, steps = 4) {
  const list = [];
  for (const [x, y, from] of [[w / 2 - r, h / 2 - r, 0], [r - w / 2, h / 2 - r, 1], [r - w / 2, r - h / 2, 2], [w / 2 - r, r - h / 2, 3]])
    for (let i = 0; i <= steps; i++) { const a = (from + i / steps) * Math.PI / 2; list.push([x + r * Math.cos(a), y + r * Math.sin(a)]); }
  return list;
}
export const oval = (w, h, steps = 24) => Array.from({ length: steps }, (_, i) => [w / 2 * Math.cos(i / steps * Math.PI * 2), h / 2 * Math.sin(i / steps * Math.PI * 2)]);
/** Corners cut round: any convex outline. */
export function softened(points, r = 0.15, steps = 3) {
  return points.flatMap((p, i) => {
    const a = points[(i + points.length - 1) % points.length], b = points[(i + 1) % points.length], to = q => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), k = Math.min(r / l, 0.45); return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]; };
    const from = to(a), end = to(b);
    return Array.from({ length: steps + 1 }, (_, j) => { const t = j / steps; return mix(mix(from, p, t), mix(p, end, t), t); });
  });
}
const middle = list => list.reduce((s, p) => [s[0] + p[0] / list.length, s[1] + p[1] / list.length], [0, 0]);
/** The outline made smaller by d on all sides, roughly. */
function inset(list, d) {
  const n = list.length;
  return list.map((p, i) => { const a = list[(i + n - 1) % n], b = list[(i + 1) % n], tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty) || 1; return [p[0] - ty / l * d, p[1] + tx / l * d]; });
}
const outward = (list, i) => { const n = list.length, a = list[(i + n - 1) % n], b = list[(i + 1) % n], tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty) || 1; return [ty / l, -tx / l]; };

export class Kit extends MeshB {
  /** Four corners, each with its own normal. */
  smooth(p, n, col, mat = SOFT) {
    const c = Array.isArray(col[0]) ? col : [col, col, col, col];
    for (const i of [0, 1, 2, 0, 2, 3]) this.v(p[i], n[i], c[i], mat);
  }
  /** A soft surface through rows of points, all rows equally long. col: a colour, or (row, point) => colour. sharp: these points along a row are edges. */
  loft(rows, col, mat = SOFT, sharp = []) {
    const paint = typeof col === 'function' ? col : () => col, high = rows.length - 1, wide = rows[0].length - 1, edge = new Set(sharp);
    const normal = (i, j, side) => { // side: -1 or 1, on which side of an edge
      const l = edge.has(j) && side > 0 ? j : Math.max(j - 1, 0), r = edge.has(j) && side < 0 ? j : Math.min(j + 1, wide);
      return unit(cross(sub(rows[Math.min(i + 1, high)][j], rows[Math.max(i - 1, 0)][j]), sub(rows[i][r], rows[i][l])));
    };
    for (let i = 0; i < high; i++) for (let j = 0; j < wide; j++)
      this.smooth([rows[i][j], rows[i + 1][j], rows[i + 1][j + 1], rows[i][j + 1]], [normal(i, j, 1), normal(i + 1, j, 1), normal(i + 1, j + 1, -1), normal(i, j + 1, -1)], [paint(i, j), paint(i + 1, j), paint(i + 1, j + 1), paint(i, j + 1)], mat);
  }
  /** A panel with this outline on frame f: its face, an edge of width soft that catches the light, and sides that go back by deep. */
  panel(f, outline, col, { mat = SOFT, deep = 0.2, soft = 0.05, bulge = 0 } = {}) {
    const n = outline.length, face = inset(outline, soft), [cx, cy] = middle(face), centre = f.at(cx, cy, bulge);
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n, a = outward(outline, i), b = outward(outline, k), na = f.way(a[0], a[1], 0), nb = f.way(b[0], b[1], 0), ea = unit(add(na, f.out, bulge ? 1.6 : 6)), eb = unit(add(nb, f.out, bulge ? 1.6 : 6));
      const p = f.at(...face[i]), q = f.at(...face[k]), pe = f.at(...outline[i], -soft), qe = f.at(...outline[k], -soft);
      for (const [v, m] of [[centre, f.out], [p, bulge ? ea : f.out], [q, bulge ? eb : f.out]]) this.v(v, m, col, mat);
      if (soft) this.smooth([p, q, qe, pe], [ea, eb, unit(add(nb, f.out, 0.4)), unit(add(na, f.out, 0.4))], col, mat);
      if (deep) this.smooth([pe, qe, f.at(...outline[k], -deep), f.at(...outline[i], -deep)], [na, nb, nb, na], col, mat);
    }
  }
  /** A frame around an opening: outer and inner need as many points. The walls of the opening go back by deep. */
  rim(f, outer, inner, col, { mat = SOFT, deep = 0.3, out = 0, back = deep, inside = col } = {}) {
    const n = outer.length;
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n, a = outward(outer, i), b = outward(outer, k), na = f.way(a[0], a[1], 0), nb = f.way(b[0], b[1], 0), slant = v => unit(add(v, f.out, 1.2)), ia = [-na[0], -na[1], -na[2]], ib = [-nb[0], -nb[1], -nb[2]];
      this.smooth([f.at(...outer[i], 0), f.at(...outer[k], 0), f.at(...inner[k], out), f.at(...inner[i], out)], [slant(na), slant(nb), f.out, f.out], col, mat);
      this.smooth([f.at(...inner[i], out), f.at(...inner[k], out), f.at(...inner[k], -deep), f.at(...inner[i], -deep)], [ia, ib, ib, ia], inside, mat);
      if (back) this.smooth([f.at(...outer[i], 0), f.at(...outer[k], 0), f.at(...outer[k], -back), f.at(...outer[i], -back)], [na, nb, nb, na], col, mat);
    }
  }
  /** A pipe along points; closed: a ring. r: its thickness, or (0 to 1 along it) => thickness. col also as a function. */
  tube(points, r, col, mat = SOFT, { sides = 8, closed = false, up = [0, 1, 0] } = {}) {
    const n = points.length, size = typeof r === 'function' ? r : () => r, paint = typeof col === 'function' ? col : () => col, last = closed ? n : n - 1;
    const rings = points.map((p, i) => {
      const t = unit(sub(points[closed ? (i + 1) % n : Math.min(i + 1, n - 1)], points[closed ? (i + n - 1) % n : Math.max(i - 1, 0)])), s = unit(cross(t, Math.abs(t[0] * up[0] + t[1] * up[1] + t[2] * up[2]) > 0.95 ? [1, 0.1, 0] : up)), v = cross(s, t);
      return Array.from({ length: sides + 1 }, (_, j) => { const a = j / sides * Math.PI * 2, m = add([s[0] * Math.cos(a), s[1] * Math.cos(a), s[2] * Math.cos(a)], v, Math.sin(a)); return { at: add(p, m, size(i / last)), m }; });
    });
    for (let i = 0; i < last; i++) for (let j = 0; j < sides; j++) {
      const a = rings[i], b = rings[(i + 1) % n];
      this.smooth([a[j].at, b[j].at, b[j + 1].at, a[j + 1].at], [a[j].m, b[j].m, b[j + 1].m, a[j + 1].m], paint((i + 0.5) / last), mat);
    }
  }
  /** A round knob on frame f. ring: the colour of a metal edge around it. */
  knob(f, r, high, col, { mat = SOFT, ring, steps = 18 } = {}) {
    const edge = oval(r * 2, r * 2, steps);
    this.panel(f.moved(0, 0, high), edge, col, { mat, deep: high, soft: r * 0.14 });
    if (ring) this.rim(f.moved(0, 0, high * 0.8), oval(r * 2.16, r * 2.16, steps), oval(r * 1.94, r * 1.94, steps), ring, { mat: METAL, deep: 0.05, back: high * 0.8 });
  }
  /** An air vent that stands out of a panel: a dark opening with blades and a small lever. upright: blades from top to bottom. edge: the colour of its frame. */
  vent(on, w, h, { blades = 5, upright = false, edge = [0.13, 0.13, 0.14], r = 0.12, mat = SOFT, tab = [0.6, 0.6, 0.63], deep = 0.24 } = {}) {
    const f = on.moved(0, 0, deep);
    this.panel(f.moved(0, 0, 0.01 - deep), rounded(w, h, r), [0.012, 0.012, 0.014], { deep: 0, soft: 0 });
    this.rim(f, rounded(w + 0.2, h + 0.2, r + 0.08), rounded(w, h, r), edge, { mat, deep, out: 0.03, inside: [0.03, 0.03, 0.033] });
    for (let i = 1; i <= blades; i++) {
      const at = i / (blades + 1) - 0.5, thick = (upright ? w : h) / (blades + 1) * 0.36, b = upright ? f.moved(at * w, 0, -0.05) : f.moved(0, at * h, -0.05), long = (upright ? h : w) * 0.49;
      const p = (s, side, out) => (upright ? b.at(side, s * long, out) : b.at(s * long, side, out));
      this.quad(p(-1, -thick / 2, 0), p(1, -thick / 2, 0), p(1, thick / 2, 0), p(-1, thick / 2, 0), [0.24, 0.24, 0.25], SOFT, b.out);
      this.quad(p(-1, thick / 2, 0), p(1, thick / 2, 0), p(1, thick * 0.9, -0.15), p(-1, thick * 0.9, -0.15), [0.1, 0.1, 0.105], SOFT, upright ? b.right : b.up);
    }
    this.panel(f.moved(0, 0, 0.01), rounded(upright ? 0.12 : Math.min(0.34, w * 0.4), upright ? 0.34 : 0.1, 0.03, 2), tab, { mat: METAL, deep: 0.12, soft: 0.02 });
  }
  /** A row of buttons in the middle of frame f, each with a small mark. */
  buttons(f, n, w, h, { col = [0.05, 0.05, 0.055], mark = [0.75, 0.78, 0.82], gap = 0.03, colours = {} } = {}) {
    for (let i = 0; i < n; i++) {
      const b = f.moved((i - (n - 1) / 2) * (w + gap), 0);
      this.panel(b, rounded(w, h, Math.min(w, h) * 0.18, 2), col, { deep: 0.06, soft: 0.015 });
      const m = b.moved(0, 0, 0.004), s = Math.min(w, h) * 0.13;
      this.quad(m.at(-s * 1.4, -s * 0.5), m.at(s * 1.4, -s * 0.5), m.at(s * 1.4, s * 0.5), m.at(-s * 1.4, s * 0.5), colours[i] || mark, LIT, m.out);
    }
  }
  /** Stitches along points, facing out. out: a direction, or (point) => direction. */
  stitches(points, out, col, { long = 0.085, gap = 0.06, wide = 0.022 } = {}) {
    const side = typeof out === 'function' ? out : () => out;
    let left = 0, on = true;
    for (let i = 0; i + 1 < points.length; i++) {
      const a = points[i], b = points[i + 1], l = Math.hypot(...sub(b, a)), t = unit(sub(b, a));
      let s = 0;
      while (s < l) {
        const go = left || (on ? long : gap), to = Math.min(l, s + go);
        if (on) { const n = unit(side(a)), w = unit(cross(t, n)), p = add(add(a, t, s), n, 0.012), q = add(add(a, t, to), n, 0.012); this.quad(add(p, w, -wide / 2), add(q, w, -wide / 2), add(q, w, wide / 2), add(p, w, wide / 2), col, SOFT, n); }
        left = go - (to - s);
        if (left < 1e-6) { left = 0; on = !on; }
        s = to;
      }
    }
  }
}
/** Points on a smooth curve through these. */
export function curve(points, steps = 6) {
  const p = i => points[Math.max(0, Math.min(points.length - 1, i))], out = [];
  for (let i = 0; i + 1 < points.length; i++) for (let k = 0; k < steps; k++) {
    const t = k / steps, [a, b, c, d] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
    out.push(b.map((_, j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3)));
  }
  out.push(points.at(-1));
  return out;
}
/** Between the values of [place, value] pairs, smoothly. */
export function along(pairs, at) {
  if (at <= pairs[0][0]) return pairs[0][1];
  for (let i = 1; i < pairs.length; i++) if (at <= pairs[i][0]) { const [a, v] = pairs[i - 1], [b, w] = pairs[i], t = (at - a) / (b - a), s = t * t * (3 - 2 * t); return Array.isArray(v) ? mix(v, w, s) : v + (w - v) * s; }
  return pairs.at(-1)[1];
}
