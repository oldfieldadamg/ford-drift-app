// What all wheels made from numbers are built with: triangles in sheets and rings, the drillings for the nuts, the valve, and a disc with windows in it.
// No three.js here. Millimetres: the axle is z with the outside at +z and the wheel's middle at 0. Depth: how far something lies behind the outer edge of the rim.
export const LIP = 17.5, OUT = 12; // how far the rim's edge stands above its diameter, and outside the bead
export const TAU = Math.PI * 2;
const { sin, cos, hypot, atan2, sqrt, max, min, abs } = Math;
export const mix = (a, b, t) => a + (b - a) * t;

/** Reads a curve given as [[x, y], ...] with x going up. */
export function read(table, x) {
  if (x <= table[0][0]) return table[0][1];
  for (let k = 1; k < table.length; k++) if (x <= table[k][0]) { const [a, b] = [table[k - 1], table[k]]; return mix(a[1], b[1], (x - a[0]) / (b[0] - a[0])); }
  return table.at(-1)[1];
}
/** The same curve without corners: [[x, y], ...] in steps, by Catmull and Rom. */
export function smooth(points, steps) {
  const out = [];
  for (let k = 0; k < points.length - 1; k++) {
    const p = [points[max(0, k - 1)], points[k], points[k + 1], points[min(points.length - 1, k + 2)]];
    for (let s = 0; s < steps; s++) { const t = s / steps; out.push([0, 1].map(i => 0.5 * (2 * p[1][i] + (p[2][i] - p[0][i]) * t + (2 * p[0][i] - 5 * p[1][i] + 4 * p[2][i] - p[3][i]) * t * t + (3 * p[1][i] - p[0][i] - 3 * p[2][i] + p[3][i]) * t ** 3))); }
  }
  return [...out, points.at(-1)];
}

/** Collects triangles: places p, directions n, corners i, and for lettering its place in the picture uv. */
export class Skin {
  p = []; n = []; i = []; uv = [];
  /** A sheet of rows of points, all equally long. flip: the other side is the front. fix(normal, row, column): corrects a direction. */
  sheet(rows, { flip = false, fix, uv } = {}) {
    const from = this.p.length / 3, w = rows[0].length, n = new Float64Array(rows.length * w * 3), at = (r, c) => r * w + c, flat = rows.flat();
    const tri = (a, b, c) => {
      const [A, B, C] = [flat[a], flat[b], flat[c]], u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], v = [C[0] - A[0], C[1] - A[1], C[2] - A[2]], x = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], size = hypot(...x);
      if (size < 1e-7) return;
      for (const k of [a, b, c]) for (let j = 0; j < 3; j++) n[k * 3 + j] += x[j];
      this.i.push(from + a, from + b, from + c);
    };
    for (let r = 0; r + 1 < rows.length; r++) for (let c = 0; c + 1 < w; c++) {
      const [a, b, d, e] = [at(r, c), at(r, c + 1), at(r + 1, c), at(r + 1, c + 1)];
      if (flip) { tri(a, b, d); tri(b, e, d); } else { tri(a, d, b); tri(b, d, e); }
    }
    flat.forEach((q, k) => {
      let m = [n[k * 3], n[k * 3 + 1], n[k * 3 + 2]];
      if (fix) m = fix(m, Math.floor(k / w), k % w, q) || m;
      const size = hypot(...m) || 1;
      this.p.push(...q);
      this.n.push(m[0] / size, m[1] / size, m[2] / size);
      if (uv) this.uv.push(...uv(Math.floor(k / w), k % w));
    });
  }
  /** A ring: section [[radius, z], ...] turned around the axle, or around another line along z. */
  turn(section, seg, { x = 0, y = 0, flip = false, from = 0, to = TAU } = {}) {
    const rows = Array.from({ length: seg + 1 }, (_, k) => { const a = mix(from, to, k / seg), c = cos(a), s = sin(a); return section.map(([r, z]) => [x + r * c, y + r * s, z]); });
    const whole = to - from > 6.28;
    let first;
    this.sheet(rows, { flip, fix: whole ? (m, r, c) => { // the seam: the direction along the section, turned
      if (r === 0) { first ||= []; first[c] = null; }
      const a = mix(from, to, r / seg), radial = m[0] * cos(a) + m[1] * sin(a);
      return [radial * cos(a), radial * sin(a), m[2]];
    } : undefined });
  }
  /** A copy of another skin, turned around the axle and mirrored first if asked. */
  add(o, angle = 0, mirror = false) {
    const from = this.p.length / 3, c = cos(angle), s = sin(angle), k = mirror ? -1 : 1;
    for (const [a, b] of [[o.p, this.p], [o.n, this.n]]) for (let i = 0; i < a.length; i += 3) { const x = a[i], y = a[i + 1] * k; b.push(x * c - y * s, x * s + y * c, a[i + 2]); }
    for (let i = 0; i < o.i.length; i += 3) this.i.push(from + o.i[i], from + o.i[i + (mirror ? 2 : 1)], from + o.i[i + (mirror ? 1 : 2)]);
  }
}


/**
 * The floor of a hollow around the hub, with one drilling for each nut. pocket(r): its depth. P: its radius. outer: how deep the disc around it lies at P + 3. bore: radius of the hole for the axle. drill: radius of a drilling. seat: how deep it goes. seg: how many pieces a ring has.
 * It works for any number of nuts on any circle: the floor is cut into equal shares, one around each drilling.
 */
export function drilled(paint, { pocket, z, P, outer, bore, pcd, lugs, drill, seat, seg, fine, turned = -TAU / 4 }) {
  const falls = r => (pocket(r + 0.6) - pocket(r - 0.6)) / 1.2, sector = TAU / lugs, half2 = sector / 2, mouth = drill + 0.8, r3 = pcd / 2 + mouth + 0.4, r4 = max(bore + 2, min(pcd / 2 - mouth - 0.8, pcd / 2 * cos(half2) - 0.4)), wall = [1.6, 0.8, 0.2, -0.3, -0.8, -1.4, -2.2, -3.2, r3 - P].filter(v => v >= r3 - P);
  const down = (x, y) => { const r = hypot(x, y), s = falls(r); return [s * x / r, s * y / r, 1]; };
  paint.turn([[P + 3, z(outer + 0.4)], ...wall.map(v => [P + v, z(pocket(P + v))]), [r3 - 1, z(pocket(r3) + 0.5)]], seg(72)); // each ring reaches a little under its neighbours, whose corners lie elsewhere
  paint.turn([[r4 + 1.2, z(pocket(r4 + 1.2) + 0.4)], ...[r4, (r4 + bore + 1.5) / 2, bore + 1.5].map(r => [r, z(pocket(r))])], seg(48));
  const web = new Skin(), cx = pcd / 2, corners = [atan2(r3 * sin(half2), r3 * cos(half2) - cx), atan2(r4 * sin(half2), r4 * cos(half2) - cx)], count = seg(36), angles = [];
  for (let k = 0; k < count; k++) angles.push(k / count * Math.PI);
  for (const c of corners) { let k = angles.reduce((b, a, i) => (abs(a - c) < abs(angles[b] - c) ? i : b), 0); if (k === 0) k = 1; angles[k] = c; } // the sheet has the corners of its share
  angles.push(Math.PI);
  const reach = a => { // from the hole's middle to the edge of its share of the hollow
    const c = cos(a), s = sin(a), to = r => { const b = cx * c, q = b * b - cx * cx + r * r; return q < 0 ? Infinity : -b + (r === r3 ? sqrt(q) : -sqrt(q)); };
    const across2 = s * cos(half2) - c * sin(half2), line = across2 > 1e-9 ? cx * sin(half2) / across2 : Infinity, inside = to(r4);
    return min(to(r3), line, inside > 0 ? inside : Infinity);
  };
  const steps = fine > 0.6 ? [0, 0.1, 0.22, 0.35, 0.5, 0.65, 0.82, 1] : [0, 0.35, 1];
  // a narrow last ring keeps the bend at the foot of the wall out of the floor
  const cut = angles.map(a => { const far = reach(a), wide = max(far, mouth + 0.05) - mouth; return [...steps.slice(0, -1), max((steps.at(-2) + 1) / 2, 1 - 3 / wide), 1].map(t => { const w = mix(mouth, max(far, mouth + 0.05), t), x = cx + w * cos(a), y = w * sin(a); return [x, y, z(pocket(hypot(x, y)))]; }); });
  web.sheet(cut, { flip: true, fix: (m, r, c, [x, y]) => down(x, y) });
  const tube = angles.map(a => { const x = cx + mouth * cos(a), y = mouth * sin(a), from = pocket(hypot(x, y)); return [[x, y, z(from)], [cx + drill * cos(a), drill * sin(a), z(from + 0.9)], [cx + drill * cos(a), drill * sin(a), z(max(seat, from + 1))]]; });
  web.sheet(tube);
  for (let k = 0; k < lugs; k++) for (const mirror of [false, true]) paint.add(web, turned + k * sector, mirror);
}

/** The valve: at: [radius, depth] of its foot. axis: which way it points: [0, up to the axle, out]. long: 1 for the usual one of rubber. */
export function valve(dark, { at: [vr, vd], axis: [, up, fore], z, seg, long = 1 }) {
  const rod = [[7.5, -3], [7.5, 2], [6, 4], [5.2, 14], [5.4, 14.2], [5.4, 24], [4.2, 25.6], [0.01, 25.7]].map(([r, h]) => [r * Math.sqrt(long), h * long]);
  dark.sheet(Array.from({ length: seg(12) + 1 }, (_, k) => { const a = k / seg(12) * TAU; return rod.map(([r, h]) => { const x = r * cos(a), w = r * sin(a); return [x, -vr + h * up - w * fore, z(vd) + h * fore + w * up]; }); }), { flip: false });
}

/** Nuts with a hexagon and a rounded end. h: z of their seat. */
export function nut(steel, { x, y, h, a, seg, across = 10.6, high = 21.5 }) {
  steel.turn([[across, h], [across, h + high - 8.5], [across - 1.2, h + high - 7]], 6, { x, y, flip: true, from: a, to: a + TAU });
  steel.turn([[across - 1.2, h + high - 7], [across - 2, h + high - 3.5], [across - 5.1, h + high - 1], [0.01, h + high]], seg(12), { x, y, flip: true });
}

/**
 * A line with its corners rounded. list: [[x, y, radius], ...]; without a radius the corner is taken off as widely as its neighbours allow, which makes a smooth curve of measured points.
 * step: mm between two points. Returns [[x, y], ...] with both ends as they were.
 */
export function rounded(list, step) {
  const out = [], n = list.length, put = (x, y) => { const p = out.at(-1); if (!p || hypot(x - p[0], y - p[1]) > 0.05) out.push([x, y]); };
  const straight = (x, y) => { const p = out.at(-1); if (p) { const l = hypot(x - p[0], y - p[1]), m = Math.ceil(l / step); for (let k = 1; k < m; k++) put(mix(p[0], x, 1 / (m - k + 1)), mix(p[1], y, 1 / (m - k + 1))); } put(x, y); };
  list.forEach(([x, y, radius], k) => {
    if (k === 0 || k === n - 1) { straight(x, y); return; }
    const [a, b] = [list[k - 1], list[k + 1]], la = hypot(a[0] - x, a[1] - y), lb = hypot(b[0] - x, b[1] - y), [ux, uy, vx, vy] = [(a[0] - x) / la, (a[1] - y) / la, (b[0] - x) / lb, (b[1] - y) / lb];
    const bend = Math.PI - Math.acos(min(1, max(-1, ux * vx + uy * vy))), most = min(la * (k === 1 ? 0.98 : 0.499), lb * (k === n - 2 ? 0.98 : 0.499)); // the angle the line turns by, and how much of its neighbours it may use
    if (bend < 0.01) { straight(x, y); return; }
    const far = radius == null ? most : min(most, radius * Math.tan(bend / 2)), m = max(1, Math.ceil(bend / 0.3), Math.ceil(far * 1.6 / step));
    straight(x + ux * far, y + uy * far);
    for (let i = 1; i <= m; i++) { const t = i / m, s = 1 - t, w = cos(bend / 2), q = s * s + 2 * s * t * w + t * t; put((s * s * (x + ux * far) + 2 * s * t * w * x + t * t * (x + vx * far)) / q, (s * s * (y + uy * far) + 2 * s * t * w * y + t * t * (y + vy * far)) / q); } // an arc of a circle
  });
  return out;
}

/** Triangles for the inside of an outline (points, counter-clockwise), with more points where bad(a, b) says that an edge is too long. cut(a, b): where an edge is split first, as a share of it, or 0. Returns { points, tris: [a, b, c, ...] }; the outline stays as it is. */
export function filled(outline, bad = () => false, cut = () => 0) {
  const points = outline.map(p => [...p]), apex = new Map(), key = (a, b) => a * 65536 + b, area = (a, b, c) => (points[b][0] - points[a][0]) * (points[c][1] - points[a][1]) - (points[b][1] - points[a][1]) * (points[c][0] - points[a][0]);
  const add = (a, b, c) => { apex.set(key(a, b), c); apex.set(key(b, c), a); apex.set(key(c, a), b); };
  const drop = (a, b, c) => { apex.delete(key(a, b)); apex.delete(key(b, c)); apex.delete(key(c, a)); };
  const left = points.map((_, k) => k); // ear by ear
  for (let guard = 0; left.length > 3 && guard < 9000; guard++) {
    let best = -1, most = -1;
    for (let k = 0; k < left.length; k++) {
      const [a, b, c] = [left.at(k - 1), left[k], left[(k + 1) % left.length]], big = area(a, b, c);
      if (big <= 1e-9) continue;
      const long = hypot(points[a][0] - points[c][0], points[a][1] - points[c][1]), score = big / (long * long + 1e-9) / (1 + long * 0.02);
      if (score <= most || left.some(p => p !== a && p !== b && p !== c && area(a, b, p) >= 0 && area(b, c, p) >= 0 && area(c, a, p) >= 0)) continue;
      best = k; most = score;
    }
    if (best < 0) { left.splice(left.findIndex((_, k) => abs(area(left.at(k - 1), left[k], left[(k + 1) % left.length])) < 1e-6) % left.length || 0, 1); continue; } // a point on a straight line
    add(left.at(best - 1), left[best], left[(best + 1) % left.length]);
    left.splice(best, 1);
  }
  if (left.length === 3) add(...left);
  const better = queue => { // no point inside the circle around a triangle: long thin ones go
    for (let guard = 0; queue.length && guard < 60000; guard++) {
      const [a, b] = queue.pop(), c = apex.get(key(a, b)), d = apex.get(key(b, a));
      if (c === undefined || d === undefined) continue;
      const at = (p, q) => [points[p][0] - points[q][0], points[p][1] - points[q][1]], [ax, ay] = at(a, d), [bx, by] = at(b, d), [cx, cy] = at(c, d);
      const inside = (ax * ax + ay * ay) * (bx * cy - cx * by) - (bx * bx + by * by) * (ax * cy - cx * ay) + (cx * cx + cy * cy) * (ax * by - bx * ay);
      if (inside < 1e-6 || area(c, a, d) <= 1e-9 || area(d, b, c) <= 1e-9) continue;
      drop(a, b, c); drop(b, a, d); add(c, a, d); add(d, b, c);
      queue.push([c, a], [a, d], [d, b], [b, c]);
    }
  };
  const edges = () => [...apex.keys()].map(k => [Math.floor(k / 65536), k % 65536]).filter(([a, b]) => a < b);
  better(edges());
  for (let round = 0; round < 9; round++) {
    let some = false;
    for (const [a, b] of edges()) {
      const c = apex.get(key(a, b)), d = apex.get(key(b, a));
      if (c === undefined || d === undefined) continue;
      const t = cut(points[a], points[b]) || (bad(points[a], points[b]) ? 0.5 : 0);
      if (!t) continue;
      const m = points.push([mix(points[a][0], points[b][0], t), mix(points[a][1], points[b][1], t)]) - 1;
      drop(a, b, c); drop(b, a, d); add(a, m, c); add(m, b, c); add(b, m, d); add(m, a, d);
      better([[a, c], [c, b], [b, d], [d, a]]);
      some = true;
    }
    if (!some) break;
  }
  const tris = [];
  for (const [k, c] of apex) { const a = Math.floor(k / 65536), b = k % 65536; if (a < b && a < c) tris.push(a, b, c); }
  return { points, tris };
}

/**
 * The disc of a wheel between two radii: n equal parts, each the same to both sides of its middle.
 * front(x, y): how deep its face lies; back(x, y): and its back. Both for a part whose middle is the line y = 0.
 * openings: from the hub outwards for each side: [{ at: 0 in the middle of a part or 1 between two, line: half its outline from the end near the rim to the end near the hub, [[along, beside], ...], as from rounded(), soft: how far its edge is rounded, mm, or soft(x, y), floor: a hollow that deep instead of a window }].
 * draft: how much wider the metal gets with depth. bare: without the back. rings: radii where the face has an edge, which gets corners of its own.
 */
export function disc(paint, { n, r0, r1, front, back, openings, step = 6, fine = 1, draft = 0.035, turned = 0, z, bare = false, rings = [] }) {
  const h = Math.PI / n, half = new Skin(), sector = [];
  const way = at => (at ? ([u, v]) => [u * cos(h) + v * sin(h), u * sin(h) - v * cos(h)] : p => p);
  const curve = fine > 0.6 ? [0, 0.25, 0.5, 0.75, 1] : [0, 0.5, 1], coarse = fine > 0.6 ? curve : [0, 1];
  const steep = (x, y, f = front) => { const e = 0.35, a = (f(x + e, y) - f(x - e, y)) / 2 / e, b = (f(x, y + e) - f(x, y - e)) / 2 / e, l = hypot(a, b, 1); return [a / l, b / l, 1 / l]; };
  const level = (x, y, m) => { for (const a of [0, h]) if (abs(y * cos(a) - x * sin(a)) < 1e-4) { const t = -m[0] * sin(a) + m[1] * cos(a); return [m[0] + t * sin(a), m[1] - t * cos(a), m[2]]; } return m; }; // both halves meet without a crease
  const strips = openings.map(({ at, line, soft = 2.4, floor }) => {
    const to = way(at), size = typeof soft === 'function' ? soft : () => soft, last = line.length - 1;
    const rows = line.map((p, k) => {
      const a = line[max(0, k - 1)], b = line[min(last, k + 1)], l = hypot(b[0] - a[0], b[1] - a[1]), away = k === 0 ? [1, 0] : k === last ? [-1, 0] : [(b[1] - a[1]) / l, (a[0] - b[0]) / l]; // from the window into the metal
      const w = size(...p), [ex, ey] = to([p[0] + away[0] * w, p[1] + away[1] * w]), [nx, ny] = ((o, q) => [q[0] - o[0], q[1] - o[1]])(to([0, 0]), to([-away[0], -away[1]]));
      return { ex, ey, nx, ny, w };
    });
    const skin = rows.map(({ ex, ey, nx, ny, w }) => {
      const d0 = front(ex, ey), out = [], reach = s => [ex + nx * s, ey + ny * s];
      if (floor) {
        const deep = floor(ex, ey), r = min(w, deep * 0.45);
        for (const t of coarse) { const a = t * Math.PI / 2 * 0.9; out.push([...reach(w * sin(a)), z(d0 + r * (1 - cos(a)))]); }
        for (const t of coarse) { const a = t * Math.PI / 2; out.push([...reach(w * 1.15 + (1 - cos(a)) * w * 1.1), z(d0 + deep - r * 1.1 * (1 - sin(a)))]); }
        return out;
      }
      const d1 = back(ex, ey), high = min(w, (d1 - d0) * 0.45);
      for (const t of curve) { const a = t * Math.PI / 2 * 0.98; out.push([...reach(w * sin(a)), z(d0 + high * (1 - cos(a)))]); }
      const most = w + max(0, d1 - d0 - high) * draft, under = min(w, 5, (d1 - d0) * 0.4);
      if (bare) { out.push([...reach(most), z(d1)]); return out; }
      out.push([...reach(mix(w, most, 0.5)), z(mix(d0 + high, d1 - under, 0.5))], [...reach(most), z(d1 - under)], [...reach(most - under * 0.3), z(d1 - under * 0.3)], [...reach(most - under), z(d1)], [ex, ey, z(d1)]);
      return out;
    });
    half.sheet(skin, { flip: !!at, fix: (m, r, c, [x, y]) => (c === 0 ? steep(x, y) : level(x, y, m)) });
    if (floor) { // its bottom
      const ring = skin.map(row => row.at(-1)), bottom = filled(at ? [...ring].reverse() : ring);
      const from = half.p.length / 3;
      for (const [x, y, height] of bottom.points) { half.p.push(x, y, height); half.n.push(...steep(x, y)); }
      for (const i of bottom.tris) half.i.push(from + i);
    }
    return { at, edge: rows.map(({ ex, ey }) => [ex, ey]) };
  });
  // The outline of the face: out along the middle, back along the line between two parts, around the openings.
  const go = (a, b) => { const l = hypot(b[0] - a[0], b[1] - a[1]), m = max(1, Math.ceil(l / step)); for (let k = 0; k < m; k++) sector.push([mix(a[0], b[0], k / m), mix(a[1], b[1], k / m)]); };
  let from = [r0, 0];
  for (const { edge } of strips.filter(s => !s.at)) { go(from, edge.at(-1)); sector.push(...edge.slice(1).reverse()); from = edge[0]; }
  go(from, [r1, 0]);
  const arc = (r, a, b) => { const m = max(2, Math.ceil(r * h / step)); for (let k = 0; k < m; k++) { const t = mix(a, b, k / m); sector.push([r * cos(t), r * sin(t)]); } };
  arc(r1, 0, h);
  from = way(1)([r1, 0]);
  for (const { edge } of strips.filter(s => s.at).reverse()) { go(from, edge[0]); sector.push(...edge.slice(0, -1)); from = edge.at(-1); }
  go(from, way(1)([r0, 0]));
  arc(r0, h, 0);
  const lay = (skin, f, flip, bad, cut) => {
    const { points, tris } = filled(sector, bad, cut), first = skin.p.length / 3;
    for (const [x, y] of points) { const m = level(x, y, steep(x, y, f)); skin.p.push(x, y, z(f(x, y))); skin.n.push(...(flip ? m.map(v => -v) : m)); }
    for (let k = 0; k < tris.length; k += 3) skin.i.push(first + tris[k], first + tris[k + (flip ? 2 : 1)], first + tris[k + (flip ? 1 : 2)]);
  };
  const flat = 0.16 / fine;
  lay(half, front, false, (a, b) => { const l = hypot(a[0] - b[0], a[1] - b[1]); return l > 5 && (l > 45 || [0.3, 0.5, 0.7].some(t => abs(front(mix(a[0], b[0], t), mix(a[1], b[1], t)) - mix(front(...a), front(...b), t)) > flat)); }, (a, b) => {
    const p = hypot(...a), q = hypot(...b);
    for (const r of rings) if ((p - r) * (q - r) < 0 && min(abs(p - r), abs(q - r)) > 0.45) return (r - p) / (q - p);
    return 0;
  });
  if (!bare) lay(half, back, true);
  for (let k = 0; k < n; k++) for (const mirror of [false, true]) paint.add(half, turned + k * TAU / n, mirror);
}

/** Turns measured windows into lines for disc(). edges: [[radius, half its angle in degrees, radius of the corner], ...] from the rim's end to the hub's; the two ends lie on the window's middle line. */
export function window(edges, step) {
  const rad = Math.PI / 180, list = edges.map(([r, a, q]) => (q === undefined ? [r * cos(a * rad), r * sin(a * rad)] : [r * cos(a * rad), r * sin(a * rad), q])), top = edges[0][0], low = edges.at(-1)[0];
  const arc = edges[1][1], more = max(1, Math.ceil(top * arc * rad / 14)), bend = Array.from({ length: more - 1 }, (_, k) => { const a = (k + 1) / more * arc * rad; return [top * cos(a), top * sin(a)]; }); // its outer side follows the rim
  return rounded([[top, 0], ...bend, ...list.slice(1, -1), [low, 0]], step);
}
/** Print along a circle. r: middle of the letters. a: angle of their middle. inwards: their tops point to the axle. uv: [left, top, right, bottom] of its picture. up: z at a radius. */
export function along(skin, { r, a, long, high, up, uv: [l, o, e, u], inwards = false, n = 10 }) {
  const w = long / r, dir = inwards ? 1 : -1;
  skin.sheet(Array.from({ length: n + 1 }, (_, k) => { const b = a + dir * (k / n - 0.5) * w; return [0, 1].map(t => { const q = r + (inwards ? -1 : 1) * (t - 0.5) * high; return [q * cos(b), q * sin(b), up(q) + 0.3]; }); }), { uv: (k, t) => [mix(l, e, k / n), 1 - mix(u, o, t)] });
}
/** Print on the face of a spoke that points to angle a. mid: how far out its middle is, off: how far beside the middle line. tilt: turned by that much more. */
export function printed(skin, { a, mid, off = 0, long, high, up, uv: [l, o, e, u], tilt = 0, n = 10, bend }) {
  const c = cos(a), s = sin(a), ct = cos(tilt), st = sin(tilt);
  skin.sheet(Array.from({ length: n + 1 }, (_, k) => [0, 1].map(t => { const p = (k / n - 0.5) * long, q = (t - 0.5) * high, x = mid + p * ct - q * st, y = off + p * st + q * ct; return [x * c - y * s, x * s + y * c, up(x, y) + 0.3]; })), { uv: (k, t) => [mix(l, e, k / n), 1 - mix(u, o, t)] });
}
/** A front and back that leave the brake its room: both come outwards where it is, and the metal may get as thin as thin. room: from roomIn() in brake-room.js. least: how near to the rim's edge the front may come. */
export function clear(front, back, room, { thin = 17, least = 3, soft = 8 } = {}) {
  const near = (a, b) => { const h = max(0, soft - abs(a - b)) / soft; return min(a, b) - h * h * soft / 4; }; // the smaller of two, without a corner
  const limit = new Map(), at = r => { const k = Math.round(r * 2); if (!limit.has(k)) limit.set(k, room(k / 2)); return limit.get(k); };
  const ahead = (x, y) => { const f = front(x, y), most = at(hypot(x, y)) - thin; return most > f + soft ? f : max(min(f, least), near(f, most)); };
  return [ahead, (x, y) => max(ahead(x, y) + 4, min(back(x, y), at(hypot(x, y))))];
}
/** How deep a flat disc may lie so that the brake has its room: the least of room - behind(r) between two radii. */
export function shallow(room, from, to, behind) { let least = Infinity; for (let r = from; r <= to; r += 2.5) least = min(least, room(r) - behind(r)); return least; }

/** The inside of the rim behind the disc, down to the edge on the car's side. from: the first points, [how far inside the edge, depth]. room: for the brake. */
export function barrel(paint, { R, z, total, from, seg, steps = 2, room }) {
  const back = total - 9, to = ([i, depth]) => [R - i, z(depth)], end = from.at(-1)[1];
  const list = [...from, ...[[25, 0.55], [25, 1]].map(([i, t]) => [i, mix(end, back - 4, t)]), [22, back], [16, back + 2.5], [6, back + 2.6]].filter(([, y], k, l) => k === 0 || y > l[k - 1][1]);
  paint.turn(smooth(room ? list.map(at => passing(at, R, room)) : list, steps).map(to), seg);
}
/** A point of the barrel moved outwards as far as the brake needs: [how far inside the edge, depth]. */
export function passing([i, depth], R, room) { while (i > 16 && room(R - i - 1) < depth + 9) i -= 0.5; return [i, depth]; } // 9: the line to the next point starts to move out before the brake
/** A rim from outside, for a wheel without a tyre around it. */
export function outside(paint, { R, z, total, seg }) {
  paint.turn(smooth([[8.5, 11], [14.5, 11.4], [18, 14.7], [19, 21], [19, 34], [21, 37.5], [36, 46], [37.3, 53], [37.3, 62], [34, 70], [26.6, 82], [23.3, 94], [22.6, 110], [22.6, total - 38], [19, total - 30], [19, total - 16], [15, total - 11], [8.5, total - 11], [4.5, total - 10], [1.2, total - 6], [0, total - 2.8], [2.4, total], [6, total - 6.4]].filter(([, y], k, l) => k < 13 ? y < total - 40 : y > 40 || k === l.length - 1), 3).map(([i, depth]) => [R - i, z(depth)]), seg, { flip: true });
}
/** The bore: its edge, and on a car a black cap over the axle. floor: depth of the floor around it. */
export function centre({ paint, dark }, { z, bore, floor, pad, car, seg, cap = true }) {
  paint.turn([[bore + 1.5, z(floor)], [bore, z(floor + 1.5)], [bore, z(floor + 7)], [bore - 2.5, z(floor + 8)], [bore - 2.5, z(car ? min(pad - 1, floor + 26) : pad)]], seg(48));
  if (car && cap) { const h = z(max(floor + 8, pad - 14)); dark.turn([[bore - 0.5, h - 9], [bore - 5, h - 8], [bore - 6, h], [bore - 8, h + 1.8], [bore - 13, h + 2], [bore - 14, h + 0.6], [0.01, h + 0.6]], seg(28), { flip: true }); }
}
/** What sits in the drillings. */
export function nuts({ paint, steel, dark }, { z, lugs, pcd, drill, seat, pad, car, seg, turned = -TAU / 4 }) {
  for (let k = 0; k < lugs; k++) {
    const a = turned + k * TAU / lugs, x = pcd / 2 * cos(a), y = pcd / 2 * sin(a), h = z(seat);
    paint.turn([[drill, h], [10, h], [7.2, h - 4]], seg(18), { x, y });
    if (car) nut(steel, { x, y, h, a, seg });
    else dark.turn([[7.2, h - 4], [7.2, z(pad)]], seg(14), { x, y });
  }
}
/** Everything a maker's wheel is put together from. */
export function start({ d, j, et, lugs = 5, pcd = 114.3, hole, fine = 1, car = true, room = () => Infinity }) {
  const R = d * 12.7 + LIP, edge = j * 12.7 + OUT;
  return { room, R, edge, pad: edge - et, total: 2 * edge, z: depth => edge - depth, seg: n => max(6, Math.round(n * fine)), lugs, pcd, drill: (hole || (lugs === 4 ? 29 : 32)) / 2, bore: lugs === 4 || pcd < 101 ? 32.5 : lugs > 5 ? 53 : pcd > 121 ? 42 : 36.5, fine, car,
    paint: new Skin(), lip: new Skin(), dark: new Skin(), steel: new Skin(), letters: new Skin(), stickers: new Skin() };
}
/** The polished lip of a wheel in several pieces: from the edge over a step down to the ring where the disc is bolted on. to: [radius, depth] of the ring's inner end. */
export function bolted(lip, { R, z, to: [r, deep], seg, fine, car }) {
  const wide = R - r, list = [...(car ? [] : [[8.5, 11]]), [4.5, 10], [1.2, 6], [0, 2.8], [0.6, 1], [2.4, 0], [6, 0.3], [15.6, 1.2], [17.2, 2.2], [18, 4.6], [19.4, 9.4], [21.2, 11.8], [23.6, 13.4], [25.4, 16.6], [27.4, deep * 0.5 + 8], [30.4, deep - 8], [33.4, deep - 2.2], [38, deep], [wide - 1, deep]].filter(([, y], k, l) => k < 9 || k === l.length - 1 || (y < deep + 0.1 && y > l[k - 1][1] - 0.1));
  lip.turn([...smooth(list, fine > 0.6 ? 3 : 2), [wide, deep + 0.6], [wide, deep + 5]].map(([i, depth]) => [R - i, z(depth)]), seg(144));
}
/** A ring of small bolts. section: [[radius, height], ...] of one, from its foot to its middle. */
export function studs(skin, { n, r, h, section, sides, turned = 0 }) {
  for (let k = 0; k < n; k++) { const a = turned + k * TAU / n; skin.turn(section.map(([q, up]) => [q, h + up]), sides, { x: r * cos(a), y: r * sin(a), flip: true, from: a, to: a + TAU }); }
}
