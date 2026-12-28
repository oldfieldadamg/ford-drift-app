// Where a line meets the inside of the BMW's model: so that vents, switches and door parts can be put on it. In the file's metres, x to the left, y up, z forward.
import { shellsOf } from '../glb-full.mjs';

/** The loose parts of a piece, the largest first, and hit(from, way, which): the nearest place where a line meets those that which(number) lets through: { at, n }, or nothing. */
export function surface(p) {
  const shell = shellsOf(p), lists = new Map();
  shell.forEach((r, t) => { if (!lists.has(r)) lists.set(r, []); lists.get(r).push(t); });
  const parts = [...lists.values()].sort((a, b) => b.length - a.length).map(tris => tris.flatMap(t => [p.idx[t * 3], p.idx[t * 3 + 1], p.idx[t * 3 + 2]])), at = i => [p.pos[i * 3], p.pos[i * 3 + 1], p.pos[i * 3 + 2]];
  const sub = (a, b) => a.map((v, j) => v - b[j]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const faces = parts.map(l => { const out = []; for (let k = 0; k < l.length; k += 3) { const a = at(l[k]), e = sub(at(l[k + 1]), a), f = sub(at(l[k + 2]), a); out.push([a, e, f]); } return out; });
  const hit = (from, way, which = () => true) => {
    let near = Infinity, found;
    faces.forEach((list, i) => {
      if (!which(i)) return;
      for (const [a, e, f] of list) {
        const h = cross(way, f), d = dot(e, h);
        if (Math.abs(d) < 1e-14) continue;
        const s = sub(from, a), u = dot(s, h) / d;
        if (u < 0 || u > 1) continue;
        const q = cross(s, e), v = dot(way, q) / d, t = dot(f, q) / d;
        if (v < 0 || u + v > 1 || t < 1e-5 || t >= near) continue;
        near = t; found = [e, f];
      }
    });
    if (!found) return undefined;
    const n = cross(...found), l = Math.hypot(...n) * (dot(n, way) > 0 ? -1 : 1); // towards where the line comes from
    return { at: from.map((v, j) => v + way[j] * near), n: n.map(v => v / l) };
  };
  return { parts, hit };
}
