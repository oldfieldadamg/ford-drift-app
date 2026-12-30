// What has come loose, bent or broken in a run (physics/wreck.js): taken out of the scenery where it stood, and drawn where it is now, in one draw for each material. Pieces are cut from the real shapes, what bends is the real shape as well, corner by corner.
// Nothing is made before the first thing breaks. A run in the replay has the same things (props) and pieces (bits), only earlier ones.
import { BatchedMesh, BufferAttribute, BufferGeometry, Matrix4, Quaternion, Vector3 } from 'three';
import { gridOf } from '../physics/wreck.js';
import { placeObject } from '../world/objects.js';
import { fray, sliver, stump, tyre } from './splinters.js';

const POINT = 11; // numbers of a corner: place, direction, colour, material, phase, as land.take() gives them. With a picture: place, direction, u, v, nothing twice, phase
const FAR = 3400; // units: further away a piece is not drawn
const NEAR_TREE = 14, BOARD = 2.5; // units: between a trunk and the tree drawn there; text in front of its board
const CALM = 0.12; // so much of the wind is left in a flag that lies on the ground
const INSIDE = { cactus: [186, 196, 138, 0], railfence: [205, 172, 120, 0], table: [205, 172, 120, 0], stall: [205, 172, 120, 0], crate: [205, 172, 120, 0], shed: [205, 172, 120, 0], cairn: [150, 142, 132, 9] }; // colour and material of a fresh break

/** Cuts triangles (POINT numbers a corner, in the thing's own place) into the cells of a grid around it: nx by ny by nz of 2 hx by 2 hy by 2 hz, the outer ones without an end. Returns the triangles of each cell, seen from its middle. full: the cuts are closed with faces. inside: colour and material of the cuts of anything else. smooth: what follows the direction is blended too, for pictures. apart: only cut across its height; what hangs together otherwise goes to the cell that its middle is in. */
export function cutUp(points, [nx, ny, nz], hx, hy, hz, { full, apart, inside, smooth } = {}) {
  const cells = Array.from({ length: nx * ny * nz }, () => []), n = [nx, ny, nz], half = [hx, hy, hz], from = [-nx * hx, 0, -nz * hz];
  const cuts = !full && points.length ? cells.map(() => new Map()) : undefined;
  const cellOf = (v, k) => Math.max(0, Math.min(n[k] - 1, Math.floor((v - from[k]) / (2 * half[k]))));
  const add = (poly, i, j, l) => { const out = cells[i + nx * (j + ny * l)], mid = [from[0] + (2 * i + 1) * hx, (2 * j + 1) * hy, from[2] + (2 * l + 1) * hz]; for (let q = 1; q + 1 < poly.length; q++) for (const p of [poly[0], poly[q], poly[q + 1]]) out.push(p[0] - mid[0], p[1] - mid[1], p[2] - mid[2], ...p.slice(3));
    if (cuts) for (let k = 0; k < 3; k++) for (const e of [0, 1]) { // edges that lie in a cut
      const c = [i, j, l][k] + e; if (c === 0 || c === n[k]) continue; const plane = from[k] + 2 * half[k] * c;
      for (let q = 0; q < poly.length; q++) { const a = poly[q], b = poly[(q + 1) % poly.length]; if (Math.abs(a[k] - plane) < 1e-4 && Math.abs(b[k] - plane) < 1e-4) { const list = cuts[i + nx * (j + ny * l)], key = k * 2 + e; if (!list.has(key)) list.set(key, []); list.get(key).push([a, b].map(p => p.slice(0, 3).map((v, u) => v - mid[u]))); } }
    } };
  const split = (poly, k, then, at = [], last = 2) => {
    if (k > last) { then(poly, ...at); return; }
    let lo = n[k], hi = 0; for (const p of poly) { const c = cellOf(p[k], k); lo = Math.min(lo, c); hi = Math.max(hi, c); }
    for (let c = lo; c <= hi; c++) {
      let part = poly;
      if (c > lo) part = clip(part, k, from[k] + 2 * half[k] * c, 1, smooth);
      if (c < hi) part = clip(part, k, from[k] + 2 * half[k] * (c + 1), -1, smooth);
      if (part.length > 2) split(part, k + 1, then, [...at, c], last);
    }
  };
  const whose = apart && bunches(points);
  for (let i = 0; i < points.length; i += POINT * 3) {
    const poly = [0, 1, 2].map(q => points.slice(i + q * POINT, i + (q + 1) * POINT));
    if (whose) { const m = whose[i / POINT / 3], x = cellOf(m[0], 0), z = cellOf(m[2], 2); split(poly, 1, (part, j) => add(part, x, j, z), [], 1); } else split(poly, 0, add);
  }
  if (full && points.length) {
    const look = points.slice(6, 10); for (let q = 0; q < 3; q++) look[q] *= 0.72;
    cells.forEach((out, c) => {
      const at = [c % nx, Math.floor(c / nx) % ny, Math.floor(c / nx / ny)];
      for (let k = 0; k < 3; k++) for (const e of [-1, 1]) {
        if (at[k] + e < 0 || at[k] + e >= n[k]) continue;
        const u = (k + 1) % 3, v = (k + 2) % 3, dir = [0, 0, 0]; dir[k] = e;
        for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { const p = []; p[k] = e * half[k]; p[u] = a * half[u]; p[v] = b * half[v]; out.push(...p, ...dir, ...look, 0); }
      }
    });
  }
  if (cuts && inside) cells.forEach((out, c) => { for (const [key, edges] of cuts[c]) close(out, edges, key >> 1, key & 1 ? 1 : -1, inside); });
  return cells;
}
/** Closes a cut: whatever hangs together in it gets a face, a fan around its middle. */
function close(out, edges, k, side, look) {
  const groups = new Map(), name = p => p.map(v => Math.round(v * 40)).join(), root = a => { while (groups.get(a) !== a) a = groups.get(a); return a; }, sums = new Map(), dir = [0, 0, 0]; dir[k] = side;
  for (const [a, b] of edges) { const p = name(a), q = name(b); if (!groups.has(p)) groups.set(p, p); if (!groups.has(q)) groups.set(q, q); groups.set(root(p), root(q)); }
  for (const [a, b] of edges) { const r = root(name(a)), s = sums.get(r) || sums.set(r, [0, 0, 0, 0]).get(r); for (let i = 0; i < 3; i++) s[i] += a[i] + b[i]; s[3] += 2; }
  const u = (k + 1) % 3, v = (k + 2) % 3;
  for (const [a, b] of edges) { const s = sums.get(root(name(a))), m = [s[0] / s[3], s[1] / s[3], s[2] / s[3]], turn = ((a[u] - m[u]) * (b[v] - m[v]) - (a[v] - m[v]) * (b[u] - m[u])) * side; if (Math.abs(turn) < 1e-3) continue; for (const p of turn > 0 ? [m, a, b] : [m, b, a]) out.push(...p, ...dir, ...look, 0); }
}
/** For each triangle the middle of all that hangs together with it by its corners, and how high that reaches. */
function bunches(points) {
  const n = points.length / POINT, first = Int32Array.from({ length: n }, (_, i) => i), root = i => { while (first[i] !== i) i = first[i] = first[first[i]]; return i; }, seen = new Map(), sums = new Map(), join = (a, b) => { a = root(a); b = root(b); if (a !== b) first[Math.max(a, b)] = Math.min(a, b); };
  for (let i = 0; i < n; i++) { const at = i * POINT, k = [0, 1, 2].map(q => Math.round(points[at + q] * 50)).join(); if (seen.has(k)) join(i, seen.get(k)); else seen.set(k, i); if (i % 3) join(i, i - 1); }
  for (let i = 0; i < n; i++) { const k = root(i), s = sums.get(k) || sums.set(k, [0, 0, 0, 0, 0]).get(k); for (let q = 0; q < 3; q++) s[q] += points[i * POINT + q]; s[3]++; s[4] = Math.max(s[4], points[i * POINT + 1]); }
  return Array.from({ length: n / 3 }, (_, i) => { const s = sums.get(root(i * 3)); return [s[0] / s[3], s[1] / s[3], s[2] / s[3], s[4]]; });
}
/** The part of a polygon on one side of a plane across axis k. */
function clip(poly, k, at, side, smooth) {
  const out = [];
  poly.forEach((p, i) => {
    const q = poly[(i + 1) % poly.length], a = (p[k] - at) * side, b = (q[k] - at) * side;
    if (a >= 0) out.push(p);
    if (a > 0 && b < 0 || a < 0 && b > 0) { const f = a / (a - b); out.push(p.map((v, n) => (smooth || n < 6 || n === 10 ? v + (q[n] - v) * f : v))); }
  });
  return out;
}

function toGeometry(points, picture) {
  const n = points.length / POINT, position = new Float32Array(n * 3), normal = new Float32Array(n * 3), rest = picture ? new Float32Array(n * 2) : new Uint8Array(n * 4), phase = new (picture ? Float32Array : Uint8Array)(n);
  for (let i = 0; i < n; i++) { const at = i * POINT; for (let k = 0; k < 3; k++) { position[i * 3 + k] = points[at + k]; normal[i * 3 + k] = points[at + 3 + k]; } for (let k = 0; k < (picture ? 2 : 4); k++) rest[i * (picture ? 2 : 4) + k] = points[at + 6 + k]; phase[i] = points[at + 10]; }
  return new BufferGeometry().setAttribute('position', new BufferAttribute(position, 3)).setAttribute('normal', new BufferAttribute(normal, 3)).setAttribute('phase', new BufferAttribute(phase, 1)).setAttribute(picture ? 'uv' : 'tint', new BufferAttribute(rest, picture ? 2 : 4));
}

/** Where the corners of a shape are held by the grid of a bending thing. list: their places in the thing's own directions, 3 numbers each, step apart. */
function held(list, step, grid) {
  const { cols, rows, d, wide, high, deep, row } = grid, n = list.length / step, to = { n, node: new Uint8Array(n * 8), share: new Float32Array(n * 8), off: new Float32Array(n * 3), stays: new Uint8Array(n) }, own = (row || d > 2) && step === POINT ? bunches(list) : undefined;
  const between = (v, half, many) => { if (many < 2) return [0, 0, v]; const at = (Math.max(-half, Math.min(half, v)) / half + 1) / 2 * (many - 1), i = Math.min(many - 2, Math.floor(at)); return [i, at - i, v - Math.max(-half, Math.min(half, v))]; };
  for (let q = 0; q < n; q++) {
    const x = list[q * step], y = list[q * step + 1], z = list[q * step + 2]; let [i, f, ox] = between(x, wide, cols); const [k, g, oz] = between(z, deep, d), up = Math.max(0, Math.min(high, y)) / high * (rows - 1), j = Math.min(rows - 2, Math.floor(up)), e = up - j;
    if (row) { const about = own ? own[Math.floor(q / 3)][0] : list[q * step] , gap = cols > 1 ? 2 * wide / (cols - 1) : 1; i = Math.max(0, Math.min(cols - 1, Math.round((about - (own ? 0 : gap * 0.3) + wide) / gap))); f = 0; ox = x - (i * gap - wide); if (i === cols - 1 && cols > 1) { i--; f = 1; } }
    if (own && !row && own[Math.floor(q / 3)][3] < high * 0.45) { // chairs and tables under a roof slide along with the nearest foot, on the ground
      const [mx, , mz] = own[Math.floor(q / 3)], a = mx > 0 ? cols - 1 : 0, b = mz > 0 ? d - 1 : 0; to.stays[q] = 1; to.node[q * 8] = a + cols * rows * b; to.share[q * 8] = 1; to.off[q * 3] = x - (a ? wide : -wide); to.off[q * 3 + 1] = y; to.off[q * 3 + 2] = z - (b ? deep : -deep); continue;
    }
    for (let c = 0; c < 8; c++) { const a = c & 1, b = c >> 1 & 1, h = c >> 2; to.node[q * 8 + c] = Math.min(cols - 1, i + a) + cols * (j + b + rows * Math.min(d - 1, k + h)); to.share[q * 8 + c] = (a ? f : 1 - f) * (b ? e : 1 - e) * (h ? g : 1 - g); }
    to.off[q * 3] = ox; to.off[q * 3 + 1] = y - Math.max(0, Math.min(high, y)); to.off[q * 3 + 2] = oz;
  }
  return to;
}
/** The directions of a bending thing at each of its nodes: along, up, across, 9 numbers. */
function directions(X, { cols, rows, d, row }, yaw, out) {
  const co = Math.cos(yaw), si = Math.sin(yaw);
  for (let k = 0; k < d; k++) for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const q = i + cols * (j + rows * k), a = (i + cols * (Math.max(0, j - 1) + rows * k)) * 3, b = (i + cols * (Math.min(rows - 1, j + 1) + rows * k)) * 3; let tx = X[b] - X[a], ty = X[b + 1] - X[a + 1], tz = X[b + 2] - X[a + 2], l = Math.hypot(tx, ty, tz) || 1; tx /= l; ty /= l; tz /= l;
    let ux = co, uy = 0, uz = -si;
    if (cols > 1 && !row) { const e = (Math.min(cols - 1, i + 1) + cols * (j + rows * k)) * 3, f = (Math.max(0, i - 1) + cols * (j + rows * k)) * 3; ux = X[e] - X[f]; uy = X[e + 1] - X[f + 1]; uz = X[e + 2] - X[f + 2]; } else if (ty > -0.999) { const s = (tx * ux + tz * uz) / (1 + ty); const px = ux - s * tx, pz = uz - s * tz; uy = -(tx * ux + tz * uz); ux = px; uz = pz; } // turned as little as possible from upright
    l = Math.hypot(ux, uy, uz) || 1; ux /= l; uy /= l; uz /= l;
    let vx = uy * tz - uz * ty, vy = uz * tx - ux * tz, vz = ux * ty - uy * tx; l = Math.hypot(vx, vy, vz) || 1; vx /= l; vy /= l; vz /= l;
    out.set([ux, uy, uz, tx, ty, tz, vx, vy, vz], q * 9);
  }
  return out;
}

/** land, objects, dressing, parked, forests: of the track, each can give away a thing of its own. texts: the mesh with what is written on boards. trees: all of them, or nothing where their number has no end; list: the parked cars. simple: the trees are part of the land. */
export function createDebris({ group, land, objects, dressing, parked, forests, texts, trees, list = [], simple, material, height }) {
  const things = new Map(), sheets = new Map(), batches = new Map(), now = new Matrix4(), back = new Matrix4(), rel = new Matrix4(), v = new Vector3(), one = new Vector3(1, 1, 1), at = new Vector3(), size = new Vector3(), q = new Quaternion(), frames = new Float64Array(256 * 9);
  let of, squares;

  /** All that is drawn with one material. */
  function batchOf(texture, n) {
    let b = batches.get(texture);
    if (!b) {
      const mesh = new BatchedMesh(texture ? 8 : 64, texture ? n * 2 : Math.max(9000, n * 2), 0, texture ? objects.lookOf(texture) : material);
      mesh.sortObjects = mesh.frustumCulled = false; mesh.castShadow = !texture; mesh.receiveShadow = true;
      group.add(mesh); batches.set(texture, b = { mesh, used: 0 });
    }
    return b;
  }
  /** One more shape, or once more one that is there. Returns what see(), put() and the like take. */
  function draw(points, texture = '') {
    if (!points.length) return undefined;
    const n = points.length / POINT, b = batchOf(texture, n), { mesh } = b, g = toGeometry(points, !!texture);
    if (n > mesh.unusedVertexCount) mesh.setGeometrySize((b.used + n) * 2, 0);
    b.used += n;
    const shape = mesh.addGeometry(g); g.dispose();
    return again({ mesh, shape });
  }
  function again({ mesh, shape }) { if (mesh.instanceCount >= mesh.maxInstanceCount) mesh.setInstanceCount(mesh.maxInstanceCount * 2); const id = mesh.addInstance(shape); mesh.setMatrixAt(id, back.identity()); return { mesh, shape, id }; }
  const see = (s, on) => { if (s) s.mesh.setVisibleAt(s.id, on); }, put = (s, m) => { if (s) s.mesh.setMatrixAt(s.id, m); };
  const home = L => (L.shape ? L.shape.clone() : new Matrix4().makeRotationY(L.yaw || 0).setPosition(L.x, height(L.x, L.y), L.y));
  /** Points of the world as seen from the thing. */
  function into(points, m) {
    back.copy(m).invert();
    for (let i = 0; i < points.length; i += POINT) { v.set(points[i], points[i + 1], points[i + 2]).applyMatrix4(back).toArray(points, i); v.set(points[i + 3], points[i + 4], points[i + 5]).transformDirection(back).toArray(points, i + 3); }
    return points;
  }
  /** Corners of a sheet of pictures that go along with a thing: they are moved one by one, there are few. */
  function sheet(m, from, count, stood) {
    if (!sheets.has(m)) sheets.set(m, []);
    const p = m.geometry.getAttribute('position'), n = m.geometry.getAttribute('normal'), first = { from, count, stood, p: p.array.slice(from * 3, (from + count) * 3), n: n.array.slice(from * 3, (from + count) * 3), w: m.geometry.getAttribute('phase')?.array.slice(from, from + count) };
    sheets.get(m).push(first);
    return { m, ...first };
  }
  function moveSheet({ m, from, p, n }, first, count, by) {
    const P = m.geometry.getAttribute('position'), N = m.geometry.getAttribute('normal');
    for (let i = first; i < first + count; i++) { v.fromArray(p, i * 3).applyMatrix4(by).toArray(P.array, (from + i) * 3); v.fromArray(n, i * 3).transformDirection(by).toArray(N.array, (from + i) * 3); }
    for (const a of [P, N]) { a.addUpdateRange((from + first) * 3, count * 3); a.needsUpdate = true; }
  }
  const treeAt = L => {
    if (!trees) { for (const f of forests) { const t = f.find(L.x, L.y); if (t) return t; } return undefined; }
    if (!squares) { squares = new Map(); for (const t of trees) if (!t.bush) { const k = `${Math.floor(t.x / 60)} ${Math.floor(t.z / 60)}`; if (squares.has(k)) squares.get(k).push(t); else squares.set(k, [t]); } }
    let best, near = NEAR_TREE;
    for (const a of [-60, 0, 60]) for (const b of [-60, 0, 60]) for (const t of squares.get(`${Math.floor((L.x + a) / 60)} ${Math.floor((L.y + b) / 60)}`) || []) { const d = Math.hypot(t.x - L.x, t.z - L.y); if (d < near) { near = d; best = t; } }
    return best;
  };

  /** Takes the thing out of the scenery. */
  function claim(p) {
    const L = p.home, stood = home(L), ground = height(L.x, L.y), t = { stood, sheets: [], points: [], last: NaN };
    if (L.kind === 'tree') {
      const tree = treeAt(L); t.forest = tree && forests.find(f => f.has(tree)); t.tree = tree;
      if (!t.forest && simple) t.points = into(land.take({ ...L, yaw: 0, hx: L.tall * 0.32, hz: L.tall * 0.32, h: L.tall * 1.3 }, ground, true), stood);
    } else {
      t.truck = L.kind === 'truck' || L.kind === 'parked' ? list.findIndex(o => Math.hypot(o.x - L.x, o.y - L.y) < 2) : -1;
      const own = L.thing >= 0 && dressing?.take(L.thing);
      t.points = into(own ? own.points : t.truck < 0 ? land.take(L, ground) : [], stood);
      if (own?.cloth) t.sheets.push(sheet(dressing.sheet, ...own.cloth, stood));
      if (texts && !own) {
        const a = texts.geometry.getAttribute('position').array, c = Math.cos(L.yaw), s = Math.sin(L.yaw);
        for (let i = 0; i < a.length / 3; i += 6) { const x = (a[i * 3] + a[i * 3 + 6]) / 2 - L.x, z = (a[i * 3 + 2] + a[i * 3 + 8]) / 2 - L.y; if (Math.abs(x * c - z * s) < L.hx + BOARD && Math.abs(x * s + z * c) < L.hz + BOARD) t.sheets.push(sheet(texts, i, 6, stood)); }
      }
    }
    t.whole = draw(t.points);
    return t;
  }
  /** A thing that could be knocked over all along: objects.js draws it until it breaks. */
  function known(state, n) {
    const { turn, list: shapes } = objects.shapeOf(state, n), c = Math.cos(turn), s = Math.sin(turn), points = [], pictured = [];
    for (const { vertices: a, texture } of shapes) {
      const to = texture ? [] : points; if (texture) pictured.push({ texture, points: to });
      for (let i = 0; i < a.length; i += 12) {
        const wind = a[i + 11] >= 100 ? a[i + 11] - 100 : a[i + 11] >= 60 ? a[i + 9] : 0;
        to.push(a[i] * c + a[i + 2] * s, a[i + 1], -a[i] * s + a[i + 2] * c, a[i + 3] * c + a[i + 5] * s, a[i + 4], -a[i + 3] * s + a[i + 5] * c);
        if (texture) to.push(a[i + 9], a[i + 10], 0, 0, wind ? 1 + wind * CALM : 0); else to.push(a[i + 6] * 255, a[i + 7] * 255, a[i + 8] * 255, a[i + 11], a[i + 11] >= 60 ? 1 : 0);
      }
    }
    return { stood: new Matrix4(), sheets: [], points, pictured, whole: undefined };
  }
  /** Its pieces, cut when it breaks for the first time. */
  function pieces(t, p) {
    const { D } = p, parts = p.parts || D.parts, [nx, ny, nz] = parts, hx = D.hx / nx, hy = (D.tall || D.h) / 2 / ny, hz = D.hz / nz, many = nx * ny * nz, trunk = p.wide > 0;
    t.cells = []; t.extra = []; t.many = many;
    if (D.kind === 'tyrewall' || D.kind === 'tirerow' || D.kind === 'tyres' || p.t === 'tyre') { // whole tires, in the colours of the stack
      const made = new Map(), layer = (D.tall || D.h) / ny;
      for (let k = 0; k < many; k++) {
        const j = Math.floor(k / nx) % ny, x0 = (2 * (k % nx) + 1 - nx) * hx, sum = [0, 0, 0, 0]; for (let i = 0; i < t.points.length; i += POINT) if (Math.abs(t.points[i + 4]) < 0.5 && Math.abs(t.points[(Math.floor(i / POINT / 3) * 3) * POINT + 1] + t.points[(Math.floor(i / POINT / 3) * 3 + 1) * POINT + 1] + t.points[(Math.floor(i / POINT / 3) * 3 + 2) * POINT + 1] - (j + 0.5) * layer * 3) < layer * 1.5 && Math.abs(t.points[i] - x0) < hx * 1.4) { for (let c = 0; c < 3; c++) sum[c] += t.points[i + 6 + c]; sum[3]++; }
        const colour = sum.slice(0, 3).map(c => Math.round((sum[3] ? c / sum[3] : 26) / 24) * 24), name = colour.join(); if (!made.has(name)) made.set(name, draw(tyre(colour))); t.cells[k] = made.get(name) === undefined ? undefined : again(made.get(name));
      }
      for (const m of made.values()) see(m, false);
      t.on = t.sheets.map(() => []); t.home = [];
      return;
    }
    const inside = INSIDE[D.kind] || (t.points.length ? [...t.points.slice(6, 9).map(c => c * 0.72), t.points[9]] : undefined);
    const cut = cutUp(t.points, parts, hx, hy, hz, { ...D, inside }).map(c => draw(c)), looks = (t.pictured || []).map(l => cutUp(l.points, parts, hx, hy, hz, { smooth: 1 }).map(c => draw(c, l.texture)));
    for (let k = 0; k < many; k++) t.cells[k] = [cut[k], ...looks.map(l => l[k])].filter(Boolean);
    if (trunk) { // what is left in the ground, and the torn end
      const r = Math.max(0.35, p.wide * 5.085), dir = (p.home?.dir ?? p.dir ?? 0) + (p.yb || 0), bark = t.points.length && !t.forest ? barkOf(t.points) : [88, 72, 56], foot = draw(stump(r, dir, bark)); put(foot, new Matrix4().makeRotationY(p.yb || 0).setPosition(p.x, height(p.x, p.y), p.y));
      t.extra.push(foot); t.cells[0].push(draw(fray(r, dir)));
      t.low = -(D.tall || D.h) / 2; // from the middle of the piece to its foot
    }
    t.home = Array.from({ length: many }, (_, k) => t.stood.clone().multiply(now.makeTranslation((2 * (k % nx) + 1 - nx) * hx, (2 * (Math.floor(k / nx) % ny) + 1) * hy, (2 * Math.floor(k / nx / ny) + 1 - nz) * hz)));
    back.copy(t.stood).invert(); // the pictures on it go with the piece that they are on
    t.on = t.sheets.map(s => Array.from({ length: s.count / 6 }, (_, k) => { v.set(0, 0, 0); for (const c of [0, 2]) v.add(at.fromArray(s.p, (k * 6 + c) * 3)); v.multiplyScalar(0.5).applyMatrix4(back); const cell = (x, h, n) => Math.max(0, Math.min(n - 1, Math.floor(x / 2 / h))); return cell(v.x + nx * hx, hx, nx) + nx * (cell(v.y, hy, ny) + ny * cell(v.z + nz * hz, hz, nz)); }));
  }
  const barkOf = a => { const sum = [0, 0, 0]; let n = 0; for (let i = 0; i < a.length; i += POINT) if (a[i + 1] < 4) { for (let c = 0; c < 3; c++) sum[c] += a[i + 6 + c]; n++; } return n ? sum.map(c => c / n) : [88, 72, 56]; };
  /** A splinter, drawn as often as there are some. */
  const slivers = [];
  function chipOf(b) { const k = b.chip - 1; if (!slivers[k]) { slivers[k] = draw(sliver(k)); see(slivers[k], false); } return [again(slivers[k])]; }
  /** Makes a thing ready to bend: its shape in stripes, each corner held by the grid of the physics. */
  function soften(t, p) {
    const grid = t.grid = gridOf(p.D), { cols, rows, d, wide, high, deep, row } = grid, nx = cols > 1 && !row ? cols - 1 : 1, nz = d > 1 ? d - 1 : 1, hx = Math.max(wide, 1) / nx, hy = high / 2 / (rows - 1), hz = Math.max(deep, 1) / nz, turned = new Matrix4().makeRotationY(p.yb || 0).setPosition(p.x, height(p.x, p.y), p.y);
    const whole = (points, smooth) => { const out = []; cutUp(points, [nx, rows - 1, nz], hx, hy, hz, { smooth }).forEach((c, k) => { const x = (2 * (k % nx) + 1 - nx) * hx, y = (2 * (Math.floor(k / nx) % (rows - 1)) + 1) * hy, z = (2 * Math.floor(k / nx / (rows - 1)) + 1 - nz) * hz; for (let i = 0; i < c.length; i += POINT) { c[i] += x; c[i + 1] += y; c[i + 2] += z; } for (const v of c) out.push(v); }); return out; };
    if (p.t === 'loose') { rel.copy(turned).invert().multiply(t.stood); for (let i = 0; i < t.points.length; i += POINT) { v.fromArray(t.points, i).applyMatrix4(rel).toArray(t.points, i); v.fromArray(t.points, i + 3).transformDirection(rel).toArray(t.points, i + 3); } }
    t.soft = [];
    for (const { points, texture } of [{ points: t.points, texture: '' }, ...t.pictured || []]) { if (!points.length) continue; const cut = whole(points, !!texture), s = draw(cut, texture); t.soft.push({ s, held: held(cut, POINT, grid), normal: Float32Array.from({ length: cut.length / POINT * 3 }, (_, i) => cut[Math.floor(i / 3) * POINT + 3 + i % 3]) }); }
    back.copy(turned).invert();
    for (const s of t.sheets) { // cloth and writing that are part of a larger mesh
      const local = new Float32Array(s.count * 3), normal = new Float32Array(s.count * 3); for (let i = 0; i < s.count; i++) { v.fromArray(s.p, i * 3).applyMatrix4(back).toArray(local, i * 3); v.fromArray(s.n, i * 3).transformDirection(back).toArray(normal, i * 3); }
      t.soft.push({ sheet: s, held: held(local, 3, grid), normal });
      const a = s.m.geometry.getAttribute('phase'); if (a) { for (let i = s.from; i < s.from + s.count; i++) if (a.array[i] > 1) a.array[i] = 1 + (a.array[i] - 1) * CALM; a.addUpdateRange(s.from, s.count); a.needsUpdate = true; }
    }
    t.last = NaN;
  }
  function bend(t, p) {
    const X = p.nodes; let sum = 0; for (let i = 0; i < X.length; i++) sum += X[i] * (1 + (i % 17) * 0.13);
    if (sum === t.last) return; t.last = sum;
    const F = directions(X, t.grid, p.yb || 0, frames), g = height(p.x, p.y); now.makeTranslation(p.x, g, p.y);
    for (const { s, sheet: m, held: h, normal } of t.soft) {
      const geometry = s ? s.mesh.geometry : m.m.geometry, P = geometry.getAttribute('position'), N = geometry.getAttribute('normal'), from = s ? s.mesh.getGeometryRangeAt(s.shape).vertexStart : m.from, x0 = s ? p.x : 0, h0 = s ? 0 : g, y0 = s ? p.y : 0;
      if (s) put(s, now);
      for (let i = 0; i < h.n; i++) {
        let x = 0, y = 0, z = 0; for (let k = 0; k < 9; k++) W[k] = 0;
        for (let c = i * 8; c < i * 8 + 8; c++) { const w = h.share[c]; if (!w) continue; const n = h.node[c], a = n * 3, b = n * 9; x += X[a] * w; y += X[a + 1] * w; z += X[a + 2] * w; for (let k = 0; k < 9; k++) W[k] += F[b + k] * w; }
        if (h.stays[i]) { y = 0; W.fill(0); W[0] = W[8] = Math.cos(p.yb || 0); W[2] = -Math.sin(p.yb || 0); W[6] = Math.sin(p.yb || 0); W[4] = 1; }
        const o = i * 3, ox = h.off[o], oy = h.off[o + 1], oz = h.off[o + 2], nx = normal[o], ny = normal[o + 1], nz = normal[o + 2], to = (from + i) * 3;
        P.array[to] = x - x0 + ox * W[0] + oy * W[3] + oz * W[6]; P.array[to + 1] = Math.max(0.12, y + ox * W[1] + oy * W[4] + oz * W[7]) + h0; P.array[to + 2] = z - y0 + ox * W[2] + oy * W[5] + oz * W[8];
        N.array[to] = nx * W[0] + ny * W[3] + nz * W[6]; N.array[to + 1] = nx * W[1] + ny * W[4] + nz * W[7]; N.array[to + 2] = nx * W[2] + ny * W[5] + nz * W[8];
      }
      for (const a of [P, N]) { a.addUpdateRange(from * 3, h.n * 3); a.needsUpdate = true; }
    }
  }
  const W = new Float64Array(9);
  function putBack() {
    things.clear(); land.putBack(); dressing?.putBack(); for (const f of forests) f.putBack();
    for (const [m, all] of sheets) for (const s of all) { for (const [name, from, many] of [['position', s.p, 3], ['normal', s.n, 3], ['phase', s.w, 1]]) { const a = m.geometry.getAttribute(name); if (!a || !from) continue; a.array.set(from, s.from * many); a.addUpdateRange(s.from * many, s.count * many); a.needsUpdate = true; } }
    sheets.clear(); slivers.length = 0;
    list.forEach((o, n) => parked.move(n, o.x, o.y, o.z, 0));
    for (const { mesh } of batches.values()) { group.remove(mesh); mesh.dispose(); } batches.clear();
  }
  /** Shows a thing as it is now: whole, bent or in pieces. */
  function turnTo(t, p, how) {
    t.how = how;
    if (how === 2 && !t.soft) soften(t, p); if (how === 1 && !t.cells) pieces(t, p);
    see(t.whole, !how); for (const { s, sheet: m } of t.soft || []) { see(s, how === 2); if (m && how !== 2) moveSheet(m, 0, m.count, back.identity()); } for (const c of t.cells || []) for (const s of [c].flat()) see(s, how === 1); for (const s of t.extra || []) see(s, how === 1);
    t.last = NaN; t.at = [];
    if (t.forest && !how) t.forest.lay(t.tree, now.makeTranslation(t.tree.x, t.tree.y, t.tree.z));
  }
  return {
    get mesh() { return batches.get('')?.mesh; },
    /** state: sim.state, or that of the replay. */
    update(state) {
      const { props, bits } = state;
      if (!state.filming && props !== of) { if (things.size) putBack(); of = props; }
      for (let n = props.length - 1; n >= 0; n--) {
        const p = props[n], loose = p.t === 'loose', how = p.broken || 0; let t = things.get(n);
        if (!loose && !how) { if (!things.size) { if (!props[props.length - 1]?.home && !bits?.length && !state.bent) break; } if (t?.how) turnTo(t, p, 0); continue; }
        if (!t) things.set(n, t = loose ? claim(p) : known(state, n));
        if (how !== (t.how || 0)) turnTo(t, p, how);
        if (how === 2) { bend(t, p); continue; }
        if (how || !loose || t.forest) continue;
        const place = p.x + p.y * 7 + (p.tilt || 0) * 11 + (p.yb || 0) * 17;
        if (place === t.last) continue;
        t.last = place;
        const ground = height(p.x, p.y);
        if (t.truck >= 0) parked.move(t.truck, p.x, p.y, ground, p.yb - p.home.yaw);
        placeObject(now, p, ground);
        put(t.whole, now);
        if (t.sheets.length) { rel.copy(now).multiply(back.copy(t.stood).invert()); for (const s of t.sheets) moveSheet(s, 0, s.count, rel); }
      }
      for (const b of bits || []) {
        const t = things.get(b.of);
        if (t?.how !== 1) continue;
        const shown = Math.abs(b.x - state.x) < FAR && Math.abs(b.y - state.y) < FAR, place = b.x + b.y * 7 + b.h * 11 + b.q[0] * 13 + b.q[1] * 17 + b.q[2] * 19;
        t.at ||= []; if (t.at[b.k] === place) continue; t.at[b.k] = place;
        if (!t.cells[b.k] && b.chip) t.cells[b.k] = chipOf(b);
        now.compose(at.set(b.x, height(b.x, b.y) + b.h, b.y), q.fromArray(b.q), b.chip || b.tyre ? size.set(b.hx, b.hy, b.hz) : one);
        if (b.trunk) { if (t.forest) t.forest.lay(t.tree, rel.copy(now).multiply(back.makeTranslation(0, -b.trunk, 0))); now.multiply(back.makeTranslation(0, -t.low - b.trunk, 0)); }
        for (const s of [t.cells[b.k]].flat()) if (s) { put(s, now); see(s, shown); }
        if (t.sheets.length && t.home[b.k]) { rel.copy(now).multiply(back.copy(t.home[b.k]).invert()); t.sheets.forEach((s, i) => t.on[i].forEach((k, face) => { if (k === b.k) moveSheet(s, face * 6, 6, rel); })); }
      }
    },
    dispose() { for (const { mesh } of batches.values()) mesh.dispose(); },
  };
}
