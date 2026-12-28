// Shapes for the parts of the GT40 that the model does not have: cabin, engine, wheels. In metres, x to the left, y up, z forward.
// A piece is { node, mat, col, shown, pos, nor, idx, uv }: one look, with its own points. shown: its place in the car's picture, uv from 0 to 1 inside it.
import { BoxGeometry, CatmullRomCurve3, ExtrudeGeometry, LatheGeometry, Matrix4, Path, Shape, SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3 } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

const v3 = p => new Vector3(...p);
/** A place with its own directions: its z looks along `way`, its y as far up as it can. */
export function stand(at, way = [0, 0, 1], up = [0, 1, 0]) {
  const z = v3(way).normalize(), x = v3(up).cross(z);
  if (x.lengthSq() < 1e-6) x.set(1, 0, 0);
  x.normalize();
  return new Matrix4().makeBasis(x, z.clone().cross(x), z).setPosition(...at);
}

/** A three.js shape as a piece. at: a Matrix4, or a place. */
export function piece(node, [mat, col, shown], geometry, at) {
  const g = geometry.index ? geometry : mergeVertices(geometry, 1e-6), m = Array.isArray(at) ? new Matrix4().makeTranslation(...at) : at, p = g.getAttribute('position'), n = g.getAttribute('normal'), t = g.getAttribute('uv'), v = new Vector3(), pos = [], nor = [], uv = [];
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); if (m) v.applyMatrix4(m); pos.push(v.toArray());
    v.fromBufferAttribute(n, i); if (m) v.transformDirection(m); nor.push(v.toArray());
    uv.push([t.getX(i), 1 - t.getY(i)]);
  }
  return { node, mat, col, shown, pos, nor, uv, idx: Uint32Array.from(g.index.array) };
}

export const box = (node, look, at, size) => piece(node, look, new BoxGeometry(...size), at);
/** r: how round its edges are. */
export const pad = (node, look, at, size, r, steps = 2) => piece(node, look, new RoundedBoxGeometry(...size, steps, r), at);
export const ball = (node, look, at, r, [w, h] = [12, 8]) => piece(node, look, new SphereGeometry(r, w, h), at);
export const ring = (node, look, at, R, r, [round, seg] = [6, 24]) => piece(node, look, new TorusGeometry(R, r, round, seg), at);

/** A pipe through points. smooth: how many pieces between two points; 1 has straight pieces. ends: closed with a cap. */
export function pipe(node, look, points, r, { seg = 8, smooth = 6, ends = false, tension = 0.5 } = {}) {
  const curve = new CatmullRomCurve3(points.map(v3), false, 'catmullrom', smooth === 1 ? 0 : tension), out = [piece(node, look, new TubeGeometry(curve, (points.length - 1) * smooth, r, seg, false))];
  if (ends) for (const [a, b] of [[0, 1], [points.length - 1, points.length - 2]]) { const way = points[a].map((v, j) => v - points[b][j]); out.push(round(node, look, stand(points[a], way), [[0, 0], [r, 0]], seg)); }
  return out;
}

/** Turned around the z of `at`. profile: [[radius, height], ...]; at a corner of more than 35 degrees the light breaks. */
export function round(node, look, at, profile, seg = 24) {
  const parts = [[profile[0]]], way = i => Math.atan2(profile[i + 1][1] - profile[i][1], profile[i + 1][0] - profile[i][0]);
  for (let i = 1; i < profile.length; i++) {
    parts.at(-1).push(profile[i]);
    if (i + 1 < profile.length) { const d = Math.abs(Math.atan2(Math.sin(way(i) - way(i - 1)), Math.cos(way(i) - way(i - 1)))); if (d > 0.6) parts.push([profile[i]]); }
  }
  const flat = new Matrix4().makeRotationX(Math.PI / 2), m = (Array.isArray(at) ? new Matrix4().makeTranslation(...at) : at.clone()).multiply(flat); // three.js turns around y
  return joined(parts.map(p => piece(node, look, new LatheGeometry(p.map(q => new Vector2(...q)), seg), m)));
}

/** A flat outline with thickness, in the plane of `at`, its middle at 0. outline and holes: [[x, y], ...]. bevel: a rounded edge of this size. */
export function plate(node, look, at, outline, thick, { holes = [], bevel = 0, steps = 1 } = {}) {
  const shape = new Shape(outline.map(q => new Vector2(...q)));
  for (const h of holes) shape.holes.push(new Path(h.map(q => new Vector2(...q))));
  const g = new ExtrudeGeometry(shape, { depth: thick - 2 * bevel, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: steps, curveSegments: 1 });
  g.translate(0, 0, bevel - thick / 2);
  const p = piece(node, look, g, Array.isArray(at) ? new Matrix4().makeTranslation(...at) : at), lo = [0, 1].map(j => Math.min(...outline.map(q => q[j]))), hi = [0, 1].map(j => Math.max(...outline.map(q => q[j])));
  p.uv = p.uv.map(([u, v]) => [(u - lo[0]) / (hi[0] - lo[0]), 1 - (1 - v - lo[1]) / (hi[1] - lo[1])]); // three.js gives the outline's own numbers
  return p;
}
export const circle = (r, n, [x, y] = [0, 0], from = 0) => Array.from({ length: n }, (_, i) => { const a = from + i / n * 2 * Math.PI; return [x + r * Math.cos(a), y + r * Math.sin(a)]; });
/** A rectangle with round corners. */
export function rounded(w, h, r, n = 3, [x, y] = [0, 0]) {
  const out = [];
  [[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach(([a, b], q) => { for (let i = 0; i <= n; i++) { const t = (q + i / n) * Math.PI / 2; out.push([x + a * (w / 2 - r) + r * Math.cos(t), y + b * (h / 2 - r) + r * Math.sin(t)]); } });
  return out;
}

/** A surface through rows of points, all equally long. crease: rows and columns where the light breaks. */
export function sheet(node, [mat, col, shown], rows, { uv, crease = {} } = {}) {
  const cuts = (list, n) => { const c = [0, ...(list || []).filter(i => i > 0 && i < n - 1), n - 1]; return c.slice(1).map((to, i) => [c[i], to]); }, all = [];
  for (const [r0, r1] of cuts(crease.rows, rows.length)) for (const [c0, c1] of cuts(crease.cols, rows[0].length)) {
    const w = c1 - c0 + 1, pos = [], nor = [], place = [], idx = [];
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) { pos.push([...rows[r][c]]); nor.push([0, 0, 0]); place.push(uv ? uv(r / (rows.length - 1), c / (rows[0].length - 1)) : [c / (rows[0].length - 1), r / (rows.length - 1)]); }
    const tri = (a, b, d) => {
      const e = pos[b].map((v, j) => v - pos[a][j]), f = pos[d].map((v, j) => v - pos[a][j]), n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
      if (Math.hypot(...n) < 1e-12) return;
      for (const i of [a, b, d]) n.forEach((v, j) => { nor[i][j] += v; });
      idx.push(a, b, d);
    };
    for (let r = 0; r < r1 - r0; r++) for (let c = 0; c < w - 1; c++) { const a = r * w + c; tri(a, a + 1, a + w); tri(a + 1, a + w + 1, a + w); }
    all.push({ node, mat, col, shown, pos, nor: nor.map(n => { const l = Math.hypot(...n) || 1; return n.map(v => v / l); }), uv: place, idx: Uint32Array.from(idx) });
  }
  return joined(all);
}

/** Pieces of one look as one. */
export function joined(list) {
  const out = { ...list[0], pos: [], nor: [], uv: [], idx: [] };
  for (const p of list) { const from = out.pos.length; out.pos.push(...p.pos); out.nor.push(...p.nor); out.uv.push(...p.uv); for (const i of p.idx) out.idx.push(i + from); }
  return { ...out, idx: Uint32Array.from(out.idx) };
}
/** The same on the other side of the car. */
export const mirrored = p => ({ ...p, pos: p.pos.map(([x, y, z]) => [-x, y, z]), nor: p.nor.map(([x, y, z]) => [-x, y, z]), idx: p.idx.map((_, k, a) => a[k - k % 3 + 2 - k % 3]) });
export const moved = (p, m) => { const v = new Vector3(); return { ...p, pos: p.pos.map(q => v.set(...q).applyMatrix4(m).toArray()), nor: p.nor.map(q => v.set(...q).transformDirection(m).toArray()) }; };

/** A piece cut along the surface where f is 0: [where it is below, where it is above], each without the other's points. */
export function cut(p, f) {
  const at = p.pos.map((q, i) => f(q, p.nor[i])), sides = [-1, 1].map(() => ({ pos: [], nor: [], uv: [], idx: [], known: new Map() }));
  const point = (s, i, j) => { // j: another point; then it is where the line between them crosses
    const o = sides[s], key = j === undefined ? i : i < j ? `${i}_${j}` : `${j}_${i}`;
    if (!o.known.has(key)) {
      o.known.set(key, o.pos.length);
      const [a, b] = j === undefined ? [i, i] : i < j ? [i, j] : [j, i], t = a === b ? 0 : at[a] / (at[a] - at[b]), mix = (u, w) => u.map((v, k) => v + (w[k] - v) * t);
      o.pos.push(mix(p.pos[a], p.pos[b])); o.nor.push(mix(p.nor[a], p.nor[b])); o.uv.push(p.uv ? mix(p.uv[a], p.uv[b]) : [0, 0]);
    }
    return o.known.get(key);
  };
  for (let k = 0; k < p.idx.length; k += 3) {
    const t = [p.idx[k], p.idx[k + 1], p.idx[k + 2]], high = t.map(i => at[i] >= 0);
    for (const s of [0, 1]) {
      const shape = [];
      t.forEach((i, n) => { const j = t[(n + 1) % 3]; if (high[n] === !!s) shape.push(point(s, i)); if (high[n] !== high[(n + 1) % 3]) shape.push(point(s, i, j)); });
      for (let n = 2; n < shape.length; n++) sides[s].idx.push(shape[0], shape[n - 1], shape[n]);
    }
  }
  return sides.map(({ pos, nor, uv, idx }) => ({ ...p, pos, nor, uv, idx: Uint32Array.from(idx) }));
}
/** More triangles where near(point) is true: until no side there is longer than `size`. Neighbours are split along, so nothing gapes. */
export function finer(p, size, near) {
  let { pos, nor, uv, idx } = p;
  pos = [...pos]; nor = [...nor]; uv = uv && [...uv]; idx = [...idx];
  const places = new Map(), place = pos.map(q => { const k = q.map(v => Math.round(v * 2e4)).join(); if (!places.has(k)) places.set(k, places.size); return places.get(k); });
  for (let round = 0; round < 8; round++) {
    const long = new Set(), side = (a, b) => (place[a] < place[b] ? `${place[a]}_${place[b]}` : `${place[b]}_${place[a]}`), on = (a, b, t) => pos[a].map((v, j) => v + (pos[b][j] - v) * t), along = [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1];
    for (let k = 0; k < idx.length; k += 3) for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) { const i = idx[k + a], j = idx[k + b]; if (Math.hypot(...pos[i].map((v, n) => v - pos[j][n])) > size && along.some(t => near(on(i, j, t)))) long.add(side(i, j)); }
    if (!long.size) break;
    const known = new Map(), shared = new Map(), next = [], middle = (i, j) => {
      const key = i < j ? `${i}_${j}` : `${j}_${i}`;
      if (!known.has(key)) {
        const mean = l => l[i].map((v, n) => (v + l[j][n]) / 2), at = side(i, j);
        known.set(key, pos.length); if (!shared.has(at)) shared.set(at, places.size + shared.size + 1);
        place.push(shared.get(at)); pos.push(mean(pos)); nor.push(mean(nor)); if (uv) uv.push(mean(uv));
      }
      return known.get(key);
    };
    for (let k = 0; k < idx.length; k += 3) {
      const t = [idx[k], idx[k + 1], idx[k + 2]], cuts = t.map((i, n) => long.has(side(i, t[(n + 1) % 3]))), n = cuts.filter(Boolean).length;
      if (!n) { next.push(...t); continue; }
      const m = t.map((i, q) => cuts[q] && middle(i, t[(q + 1) % 3]));
      if (n === 3) { next.push(t[0], m[0], m[2], m[0], t[1], m[1], m[2], m[1], t[2], m[0], m[1], m[2]); continue; }
      const f = n === 1 ? cuts.indexOf(true) : (cuts.indexOf(false) + 1) % 3, [a, b, c] = [t[f], t[(f + 1) % 3], t[(f + 2) % 3]];
      if (n === 1) next.push(a, m[f], c, m[f], b, c); else { const x = m[f], y = m[(f + 1) % 3]; next.push(x, b, y, a, x, y, a, y, c); }
    }
    for (let i = 0; i < shared.size + 1; i++) places.set(`new ${round} ${i}`, places.size);
    idx = next;
  }
  return { ...p, pos, nor, uv, idx: Uint32Array.from(idx) };
}
/** The triangles for which test(middle, direction) is true, and the others. */
export function parted(p, test) {
  const lists = [[], []];
  for (let k = 0; k < p.idx.length; k += 3) {
    const t = [p.idx[k], p.idx[k + 1], p.idx[k + 2]], mean = a => [0, 1, 2].map(j => (a[t[0]][j] + a[t[1]][j] + a[t[2]][j]) / 3);
    lists[test(mean(p.pos), mean(p.nor)) ? 0 : 1].push(...t);
  }
  return lists.map(l => pruned({ ...p, idx: Uint32Array.from(l) }));
}
export function pruned(p) {
  const now = new Map(), idx = p.idx.map(i => { if (!now.has(i)) now.set(i, now.size); return now.get(i); }), used = [...now.keys()];
  return { ...p, idx, pos: used.map(i => p.pos[i]), nor: used.map(i => p.nor[i]), uv: p.uv && used.map(i => p.uv[i]) };
}
/** The same surface with points shared again where its light does not break, so that it can be simplified: many pieces of the file have three points of their own for each triangle. crease: the cosine of the widest angle that stays smooth. */
export function welded(p, crease = 0.75) {
  const places = new Map(), place = p.pos.map(q => { const k = q.map(v => Math.round(v * 2e4)).join(); if (!places.has(k)) places.set(k, places.size); return places.get(k); }), faces = Array.from({ length: places.size }, () => []), known = new Map(), pos = [], nor = [], idx = [];
  const way = k => { const [a, b, c] = [0, 1, 2].map(j => p.pos[p.idx[k + j]]), e = b.map((v, j) => v - a[j]), f = c.map((v, j) => v - a[j]); return [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]; };
  const ways = Array.from({ length: p.idx.length / 3 }, (_, t) => way(t * 3)), long = ways.map(n => Math.hypot(...n));
  for (let k = 0; k < p.idx.length; k++) faces[place[p.idx[k]]].push(Math.floor(k / 3));
  for (let k = 0; k < p.idx.length; k++) {
    const t = Math.floor(k / 3), i = p.idx[k], sum = [0, 0, 0];
    if (!long[t]) continue;
    for (const o of faces[place[i]]) if (long[o] && ways[o].reduce((s, v, j) => s + v * ways[t][j], 0) >= crease * long[o] * long[t]) ways[o].forEach((v, j) => { sum[j] += v; });
    const l = Math.hypot(...sum) || 1, n = sum.map(v => v / l), key = `${place[i]}|${n.map(v => Math.round(v * 20)).join()}`;
    if (!known.has(key)) { known.set(key, pos.length); pos.push(p.pos[i]); nor.push(n); }
    idx.push(known.get(key));
  }
  return { ...p, pos, nor, uv: undefined, idx: Uint32Array.from(idx) };
}
