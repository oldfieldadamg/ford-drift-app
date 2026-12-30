// Makes car panels from outlines: an outline is drawn flat (two numbers a point), cut into small pieces and laid onto a curved surface. For the body of the Dark Horse SC (body.mjs).
import { ShapeUtils, Vector2 } from 'three';

const sub = (a, b) => a.map((v, j) => v - b[j]), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = v => { const l = Math.hypot(...v) || 1; return v.map(a => a / l); };
export const mix = (a, b, t) => a.map((v, j) => v + (b[j] - v) * t);

/** A smooth curve through points [t, v], which never swings past them (Fritsch and Carlson). */
export function curve(points) {
  const x = points.map(p => p[0]), y = points.map(p => p[1]), n = x.length, d = x.slice(1).map((v, i) => (y[i + 1] - y[i]) / (v - x[i])), m = x.map((_, i) => (i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i])));
  return t => {
    if (t <= x[0]) return y[0]; if (t >= x[n - 1]) return y[n - 1];
    const i = x.findIndex(v => v > t) - 1, h = x[i + 1] - x[i], s = (t - x[i]) / h, s2 = s * s, s3 = s2 * s;
    return (2 * s3 - 3 * s2 + 1) * y[i] + (s3 - 2 * s2 + s) * h * m[i] + (3 * s2 - 2 * s3) * y[i + 1] + (s3 - s2) * h * m[i + 1];
  };
}
/** Straight lines through points [t, v]. */
export const line = points => t => {
  if (t <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i++) if (t <= points[i][0]) { const [a, b] = [points[i - 1], points[i]]; return a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]); }
  return points[points.length - 1][1];
};

/** A bumper's surface. plan: the outline from above, [x, z] from the middle outwards. bulge(y, u): how far it stands out there. Its two numbers are u, the way along the outline (minus on the left), and y. */
export function wrap(plan, bulge) {
  const fine = [], pz = curve(plan.map(([, z], i) => [i, z]));
  const X = curve(plan.map(([x], i) => [i, x]));
  for (let i = 0; i <= (plan.length - 1) * 20; i++) fine.push([X(i / 20), pz(i / 20)]);
  const way = [0]; for (let i = 1; i < fine.length; i++) way.push(way[i - 1] + Math.hypot(fine[i][0] - fine[i - 1][0], fine[i][1] - fine[i - 1][1]));
  const along = Math.sign(plan[0][0]), x = line(way.map((w, i) => [w, fine[i][0]])), z = line(way.map((w, i) => [w, fine[i][1]])), far = way[way.length - 1];
  const at = (u, y, out = 0) => {
    const a = Math.min(far, Math.abs(u)), side = u < 0 ? -1 : 1, e = 0.12, from = Math.max(0, a - e), to = Math.min(far, a + e), tx = a < 0.02 ? 0 : x(to) - x(from), tz = z(to) - z(from), l = Math.hypot(tx, tz) || 1, d = bulge(y, a) + out;
    return [x(a) + tz / l * d * along, y, side * (z(a) - tx / l * d * along)];
  };
  return { at, far, u: v => Math.sign(v) * line(way.map((w, i) => [fine[i][1], w]))(Math.abs(v)) };
}

const steps = (low, high, step) => { const n = Math.max(1, Math.round((high - low) / step)); return Array.from({ length: n - 1 }, (_, i) => low + (high - low) * (i + 1) / n); };
function cut(polygon, k, value) {
  const low = [], high = [];
  for (let i = 0; i < polygon.length; i++) {
    const a = polygon[i], b = polygon[(i + 1) % polygon.length], da = a[k] - value, db = b[k] - value;
    if (da <= 1e-9) low.push(a); if (da >= -1e-9) high.push(a);
    if ((da < -1e-9 && db > 1e-9) || (da > 1e-9 && db < -1e-9)) { const [p, q] = da < 0 ? [a, b] : [b, a], c = mix(p, q, (value - p[k]) / (q[k] - p[k])); c[k] = value; low.push(c); high.push(c); }
  }
  return [low, high].map(p => (p.length > 2 ? p : null));
}
/** Convex polygon a inside convex polygon b, both the same way around. */
export function clip(a, b) {
  const turn = Math.sign(b.reduce((s, p, i) => { const q = b[(i + 1) % b.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0));
  for (let i = 0; i < b.length && a.length; i++) {
    const p = b[i], q = b[(i + 1) % b.length], side = r => turn * ((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])), out = [];
    a.forEach((r, k) => { const s = a[(k + 1) % a.length], dr = side(r), ds = side(s); if (dr >= 0) out.push(r); if ((dr > 0 && ds < 0) || (dr < 0 && ds > 0)) out.push(mix(r, s, dr / (dr - ds))); });
    a = out;
  }
  return a.filter((p, i) => Math.hypot(...sub(p, a[(i + 1) % a.length])) > 1e-4);
}
/** The polygon smaller by w on every side (convex). */
export function inset(polygon, w) {
  const area = polygon.reduce((s, p, i) => { const q = polygon[(i + 1) % polygon.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0), turn = Math.sign(area), n = polygon.length;
  return polygon.map((p, i) => {
    const a = polygon[(i + n - 1) % n], b = polygon[(i + 1) % n], u = unit2(sub(p, a)), v = unit2(sub(b, p)), nu = [-u[1] * turn, u[0] * turn], nv = [-v[1] * turn, v[0] * turn], k = Math.max(0.3, 1 + nu[0] * nv[0] + nu[1] * nv[1]);
    return [p[0] + (nu[0] + nv[0]) * w / k, p[1] + (nu[1] + nv[1]) * w / k];
  });
}
const unit2 = v => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l]; };
export const mirrored = polygon => polygon.map(([a, b]) => [-a, b]).reverse();
/** Half an outline, from the middle at the top round to the middle at the bottom, made whole. */
export const both = half => [...half, ...half.filter(p => Math.abs(p[0]) > 1e-6).map(([a, b]) => [-a, b]).reverse()];

/** More points on the lines of an outline: at least one every `most`, or exactly `parts` a line, so that two outlines stay in pairs. */
export const dense = (outline, most = 0.45, parts = 0) => outline.flatMap((p, i) => { const q = outline[(i + 1) % outline.length], n = parts || Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / most)); return Array.from({ length: n }, (_, k) => mix(p, q, k / n)); });

/** The same for a line that is not closed. */
export const denseLine = (points, most) => dense(points, most).slice(0, -Math.max(1, Math.ceil(Math.hypot(points[0][0] - points[points.length - 1][0], points[0][1] - points[points.length - 1][1]) / (most || 0.45))) + 1 || undefined);

/** Collects triangles. look: { mat, col: [0 to 255] }. */
export function sheetMaker() {
  const tris = [];
  const add = (a, b, c, look, normals) => {
    const n = cross(sub(b, a), sub(c, a)); if (Math.hypot(...n) < 1e-7) return;
    const flat = unit(n), nn = normals || [flat, flat, flat];
    if (dot(nn[0], flat) + dot(nn[1], flat) + dot(nn[2], flat) < 0) tris.push({ p: [a, c, b], n: [nn[0], nn[2], nn[1]], look }); else tris.push({ p: [a, b, c], n: nn, look });
  };
  const quad = (a, b, c, d, look, normals) => { add(a, b, c, look, normals && [normals[0], normals[1], normals[2]]); add(a, c, d, look, normals && [normals[0], normals[2], normals[3]]); };
  /** A sheet with holes on a surface at(a, b) => [x, y, z]. towards: a direction it faces. step: how large its pieces are. e: how far around a point its direction is measured. */
  function sheet(outline, holes, at, look, { step = 0.4, towards, e = 0.04 }) {
    const flat = [outline, ...holes].flat(), faces = ShapeUtils.triangulateShape(outline.map(p => new Vector2(...p)), holes.map(h => h.map(p => new Vector2(...p))));
    const lines = [0, 1].map(k => steps(Math.min(...flat.map(p => p[k])), Math.max(...flat.map(p => p[k])), step));
    const normal = p => { const n = unit(cross(sub(at(p[0] + e, p[1]), at(p[0] - e, p[1])), sub(at(p[0], p[1] + e), at(p[0], p[1] - e)))); return dot(n, towards) < 0 ? n.map(v => -v) : n; };
    let pieces = faces.map(f => f.map(i => flat[i]));
    for (const k of [0, 1]) for (const v of lines[k]) pieces = pieces.flatMap(p => { const [a, b] = cut(p, k, v); return [a, b].filter(Boolean); });
    for (const p of pieces) for (let i = 1; i < p.length - 1; i++) { const t = [p[0], p[i], p[i + 1]]; add(...t.map(q => at(...q)), look, t.map(normal)); }
  }
  /** A band between two outlines with the same number of points, sharp at the outlines. a and b: lists of [x, y, z]. */
  function band(a, b, look, { open = false, parts = 1, soft = false, corner = 0 } = {}) {
    const n = a.length, end = open ? n - 1 : n;
    const face = i => unit(cross(sub(b[i], a[i]), sub(a[(i + 1) % n], a[i]))), at = (i, own) => { // the direction at point i, as the piece `own` beside it sees it: shared with the next piece, except at a corner
      const other = own === i ? i - 1 : i, sharp = (corner && i % corner === 0) || (open && (other < 0 || other >= end)), f = face(own % n);
      return sharp ? f : unit(face((other + n) % n).map((v, j) => v + f[j]));
    };
    for (let i = 0; i < end; i++) for (let k = 0; k < parts; k++) {
      const j = (i + 1) % n, [p, q] = [k / parts, (k + 1) / parts], [n1, n2] = soft || corner ? [at(i, i), at(i + 1, i)] : [];
      quad(mix(a[i], b[i], p), mix(a[j], b[j], p), mix(a[j], b[j], q), mix(a[i], b[i], q), look, n1 && [n1, n2, n2, n1]);
    }
  }
  /** Six-sided mesh in an outline (convex). cell: [half the width, half the height] of a cell. bar: how wide the metal is. deep: how thick. walls: the look of what is seen inside it. */
  function mesh(outline, at, look, { cell: [w, h], bar, deep, walls = look, skip = () => false }) {
    const xs = outline.map(p => p[0]), ys = outline.map(p => p[1]), midX = (Math.min(...xs) + Math.max(...xs)) / 2, midY = (Math.min(...ys) + Math.max(...ys)) / 2, k = 0.62; // k: how long the flat side is
    const [nx, ny] = [Math.ceil((Math.max(...xs) - midX) / (w * (1 + k) / 1) + 1), Math.ceil((Math.max(...ys) - midY) / h + 1)];
    for (let i = -nx; i <= nx; i++) for (let j = -ny; j <= ny; j++) {
      const cx = midX + i * w * (1 + k), cy = midY + j * h * 2 + (i % 2 ? h : 0), cell = clip([[w, 0], [w * k, h], [-w * k, h], [-w, 0], [-w * k, -h], [w * k, -h]].map(([a, b]) => [cx + a, cy + b]), outline);
      if (cell.length < 3 || skip(cx, cy)) continue;
      const size = Math.abs(cell.reduce((s, p, i) => { const q = cell[(i + 1) % cell.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2);
      if (size < bar * bar * 4) continue;
      const hole = inset(cell, bar / 2), up = p => at(p[0], p[1], 0), down = p => at(p[0], p[1], -deep);
      if (size < w * h * 0.5) { for (let q = 1; q < cell.length - 1; q++) add(up(cell[0]), up(cell[q]), up(cell[q + 1]), look); continue; }
      band(cell.map(up), hole.map(up), look); band(hole.map(up), hole.map(down), walls);
    }
  }
  /** A bar with a cross-section, from one end to the other. rings: lists of points, the same number each. */
  function loft(rings, look, { closed = true, caps = true, soft = true } = {}) {
    const count = rings[0].length, face = (r, i) => { const a = rings[Math.max(0, r - 1)], b = rings[Math.min(rings.length - 1, r + 1)], j = (i + 1) % count; return unit(cross(sub(rings[r][j], rings[r][i]), sub(b[i], a[i]))); };
    const smooth = (r, i, i0) => { const [now, before] = [face(r, i), face(r, (i + count - 1) % count)]; const own = i === i0 ? now : before; return soft && dot(now, before) > 0.7 ? unit(now.map((v, j) => v + before[j])) : own; };
    for (let r = 0; r < rings.length - 1; r++) for (let i = 0; i < (closed ? count : count - 1); i++) { const j = (i + 1) % count; quad(rings[r][i], rings[r][j], rings[r + 1][j], rings[r + 1][i], look, [smooth(r, i, i), smooth(r, j, i), smooth(r + 1, j, i), smooth(r + 1, i, i)]); }
    if (caps && closed) for (const r of [rings[0], rings[rings.length - 1]]) { const m = r.reduce((s, p) => s.map((v, j) => v + p[j] / count), [0, 0, 0]); r.forEach((p, i) => add(m, p, r[(i + 1) % count], look)); }
  }
  return { tris, add, quad, sheet, band, mesh, loft };
}

/** Joins new triangles to a part (from readPart() in model.js) and packs all of it again. keep(k): which of its own triangles stay, k is their place in idx. recolour(i, place) may return { mat, col } for one of its points. */
export function joined(part, tris, { keep = () => true, recolour = () => null }) {
  const { pos, nor, col, mat, idx, sc, c } = part, place = i => [0, 1, 2].map(j => pos[i * 3 + j] * sc + c[j]), P = [], N = [], C = [], M = [], I = [], own = new Map(), fresh = new Map();
  for (let k = 0; k < idx.length; k += 3) if (keep(k)) {
    const look = recolour(k);
    for (let j = 0; j < 3; j++) {
      const i = idx[k + j], key = look ? i + mat.length * (1 + look.id) : i;
      if (!own.has(key)) { own.set(key, M.length); P.push(...place(i)); N.push(...nor.subarray(i * 3, i * 3 + 3)); C.push(...(look ? look.col : col.subarray(i * 3, i * 3 + 3))); M.push(look ? look.mat : mat[i]); }
      I.push(own.get(key));
    }
  }
  for (const t of tris) for (let j = 0; j < 3; j++) {
    const n = t.n[j].map(v => Math.round(v * 127)), key = [...t.p[j].map(v => Math.round(v * 2000)), ...n.map(v => v >> 2), t.look.mat, ...t.look.col].join();
    if (!fresh.has(key)) { fresh.set(key, M.length); P.push(...t.p[j]); N.push(...n); C.push(...t.look.col); M.push(t.look.mat); }
    I.push(fresh.get(key));
  }
  const low = [Infinity, Infinity, Infinity], high = low.map(v => -v);
  P.forEach((v, i) => { low[i % 3] = Math.min(low[i % 3], v); high[i % 3] = Math.max(high[i % 3], v); });
  const middle = low.map((v, j) => (v + high[j]) / 2), size = Math.max(...low.map((v, j) => (high[j] - v) / 2)) / 32767;
  return { name: part.name, c: middle, sc: size, pos: Int16Array.from(P, (v, i) => Math.round((v - middle[i % 3]) / size)), nor: Int8Array.from(N), col: Uint8Array.from(C), mat: Uint8Array.from(M), idx: Uint32Array.from(I) };
}
