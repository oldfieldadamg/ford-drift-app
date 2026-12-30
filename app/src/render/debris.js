// What has come loose or fallen apart in a run (physics/smash.js): taken out of the scenery where it stood, and drawn where it is now, all of it in one draw. Pieces are cut from the real shapes.
// Nothing is made before the first thing breaks. A run in the replay has the same things (props) and pieces (bits), only earlier ones.
import { BatchedMesh, BufferAttribute, BufferGeometry, Matrix4, Quaternion, Vector3 } from 'three';
import { placeObject } from '../world/objects.js';

const POINT = 11; // numbers of a corner: place, direction, colour, material, phase, as land.take() gives them
const FAR = 3400; // units: further away a piece is not drawn
const NEAR_TREE = 14, BOARD = 2.5; // units: between a trunk and the tree drawn there; text in front of its board

/** Cuts triangles (POINT numbers a corner, in the thing's own place) into the cells of a grid around it: nx by ny by nz of 2 hx by 2 hy by 2 hz, the outer ones without an end. Returns the triangles of each cell, seen from its middle. full: the cuts are closed with faces. apart: only cut across its height; what hangs together otherwise goes to the cell that its middle is in. */
export function cutUp(points, [nx, ny, nz], hx, hy, hz, { full, apart } = {}) {
  const cells = Array.from({ length: nx * ny * nz }, () => []), n = [nx, ny, nz], half = [hx, hy, hz], from = [-nx * hx, 0, -nz * hz];
  const cellOf = (v, k) => Math.max(0, Math.min(n[k] - 1, Math.floor((v - from[k]) / (2 * half[k]))));
  const add = (poly, i, j, l) => { const out = cells[i + nx * (j + ny * l)], mid = [from[0] + (2 * i + 1) * hx, (2 * j + 1) * hy, from[2] + (2 * l + 1) * hz]; for (let q = 1; q + 1 < poly.length; q++) for (const p of [poly[0], poly[q], poly[q + 1]]) out.push(p[0] - mid[0], p[1] - mid[1], p[2] - mid[2], ...p.slice(3)); };
  const split = (poly, k, then, at = [], last = 2) => {
    if (k > last) { then(poly, ...at); return; }
    let lo = n[k], hi = 0; for (const p of poly) { const c = cellOf(p[k], k); lo = Math.min(lo, c); hi = Math.max(hi, c); }
    for (let c = lo; c <= hi; c++) {
      let part = poly;
      if (c > lo) part = clip(part, k, from[k] + 2 * half[k] * c, 1);
      if (c < hi) part = clip(part, k, from[k] + 2 * half[k] * (c + 1), -1);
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
  return cells;
}
/** For each triangle the middle of all that hangs together with it by its corners. */
function bunches(points) {
  const n = points.length / POINT, first = Int32Array.from({ length: n }, (_, i) => i), root = i => { while (first[i] !== i) i = first[i] = first[first[i]]; return i; }, seen = new Map(), sums = new Map(), join = (a, b) => { a = root(a); b = root(b); if (a !== b) first[Math.max(a, b)] = Math.min(a, b); };
  for (let i = 0; i < n; i++) { const at = i * POINT, k = [0, 1, 2].map(q => Math.round(points[at + q] * 50)).join(); if (seen.has(k)) join(i, seen.get(k)); else seen.set(k, i); if (i % 3) join(i, i - 1); }
  for (let i = 0; i < n; i++) { const k = root(i), s = sums.get(k) || sums.set(k, [0, 0, 0, 0]).get(k); for (let q = 0; q < 3; q++) s[q] += points[i * POINT + q]; s[3]++; }
  return Array.from({ length: n / 3 }, (_, i) => { const s = sums.get(root(i * 3)); return [s[0] / s[3], s[1] / s[3], s[2] / s[3]]; });
}
/** The part of a polygon on one side of a plane across axis k. */
function clip(poly, k, at, side) {
  const out = [];
  poly.forEach((p, i) => {
    const q = poly[(i + 1) % poly.length], a = (p[k] - at) * side, b = (q[k] - at) * side;
    if (a >= 0) out.push(p);
    if (a > 0 && b < 0 || a < 0 && b > 0) { const f = a / (a - b); out.push(p.map((v, n) => (n < 6 || n === 10 ? v + (q[n] - v) * f : v))); }
  });
  return out;
}

function toGeometry(points) {
  const n = points.length / POINT, position = new Float32Array(n * 3), normal = new Float32Array(n * 3), tint = new Uint8Array(n * 4), phase = new Uint8Array(n);
  for (let i = 0; i < n; i++) { const at = i * POINT; for (let k = 0; k < 3; k++) { position[i * 3 + k] = points[at + k]; normal[i * 3 + k] = points[at + 3 + k]; } for (let k = 0; k < 4; k++) tint[i * 4 + k] = points[at + 6 + k]; phase[i] = points[at + 10]; }
  return new BufferGeometry().setAttribute('position', new BufferAttribute(position, 3)).setAttribute('normal', new BufferAttribute(normal, 3)).setAttribute('phase', new BufferAttribute(phase, 1)).setAttribute('tint', new BufferAttribute(tint, 4));
}

/** land, objects, dressing, parked, forests: of the track, each can give away a thing of its own. texts: the mesh with what is written on boards. trees: all of them, or nothing where their number has no end; list: the parked trucks. simple: the trees are part of the land. */
export function createDebris({ group, land, objects, dressing, parked, forests, texts, trees, list = [], simple, material, height }) {
  const things = new Map(), sheets = new Map(), now = new Matrix4(), back = new Matrix4(), rel = new Matrix4(), v = new Vector3(), one = new Vector3(1, 1, 1), at = new Vector3(), q = new Quaternion();
  let mesh, of, used = 0, squares;

  /** One more shape, drawn once. Returns its number. */
  function draw(points) {
    if (!points.length) return -1;
    const g = toGeometry(points), n = points.length / POINT;
    if (!mesh) {
      mesh = new BatchedMesh(64, Math.max(6000, n * 2), 0, material);
      mesh.sortObjects = mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true;
      group.add(mesh); used = 0;
    }
    if (n > mesh.unusedVertexCount) mesh.setGeometrySize((used + n) * 2, 0);
    if (mesh.instanceCount >= mesh.maxInstanceCount) mesh.setInstanceCount(mesh.maxInstanceCount * 2);
    used += n;
    const id = mesh.addInstance(mesh.addGeometry(g)); g.dispose();
    return id;
  }
  const see = (id, on) => { if (id >= 0) mesh.setVisibleAt(id, on); };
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
    const p = m.geometry.getAttribute('position'), n = m.geometry.getAttribute('normal'), first = { from, count, stood, p: p.array.slice(from * 3, (from + count) * 3), n: n.array.slice(from * 3, (from + count) * 3) };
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
      t.truck = L.kind === 'truck' ? list.findIndex(o => Math.hypot(o.x - L.x, o.y - L.y) < 2) : -1;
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
  /** Its pieces, cut when it breaks for the first time. */
  function pieces(t, p) {
    const { D } = p, [nx, ny, nz] = D.parts, hx = D.hx / nx, hy = (D.tall || D.h) / 2 / ny, hz = D.hz / nz;
    t.cells = cutUp(t.points, D.parts, hx, hy, hz, D).map(draw);
    t.home = t.cells.map((_, k) => t.stood.clone().multiply(now.makeTranslation((2 * (k % nx) + 1 - nx) * hx, (2 * (Math.floor(k / nx) % ny) + 1) * hy, (2 * Math.floor(k / nx / ny) + 1 - nz) * hz)));
    back.copy(t.stood).invert(); // the pictures on it go with the piece that they are on
    t.on = t.sheets.map(s => Array.from({ length: s.count / 6 }, (_, k) => { v.set(0, 0, 0); for (const c of [0, 2]) v.add(at.fromArray(s.p, (k * 6 + c) * 3)); v.multiplyScalar(0.5).applyMatrix4(back); const cell = (x, h, n) => Math.max(0, Math.min(n - 1, Math.floor(x / 2 / h))); return cell(v.x + nx * hx, hx, nx) + nx * (cell(v.y, hy, ny) + ny * cell(v.z + nz * hz, hz, nz)); }));
  }
  function putBack() {
    things.clear(); land.putBack(); dressing?.putBack(); for (const f of forests) f.putBack();
    for (const [m, all] of sheets) for (const s of all) { for (const [name, from] of [['position', s.p], ['normal', s.n]]) { const a = m.geometry.getAttribute(name); a.array.set(from, s.from * 3); a.addUpdateRange(s.from * 3, s.count * 3); a.needsUpdate = true; } }
    sheets.clear();
    list.forEach((o, n) => parked.move(n, o.x, o.y, o.z, 0));
    if (mesh) { group.remove(mesh); mesh.dispose(); mesh = undefined; }
  }
  return {
    get mesh() { return mesh; },
    /** state: sim.state, or that of the replay. */
    update(state) {
      const { props, bits } = state;
      if (!state.filming && props !== of) { if (things.size) putBack(); of = props; }
      for (let n = props.length - 1; n >= 0; n--) {
        const p = props[n], loose = p.t === 'loose';
        if (!loose && !p.broken) { if (!things.size) { if (!props[props.length - 1].home && !bits?.length) break; } const t = things.get(n); if (t?.split) { t.split = false; for (const id of t.cells) see(id, false); } continue; }
        let t = things.get(n);
        if (!t) {
          if (loose) t = claim(p);
          else { // it could be knocked over all along: objects.js draws it until it breaks
            const { turn, list: shapes } = objects.shapeOf(state, n), c = Math.cos(turn), s = Math.sin(turn), points = [];
            for (const a of shapes) for (let i = 0; i < a.length; i += 12) points.push(a[i] * c + a[i + 2] * s, a[i + 1], -a[i] * s + a[i + 2] * c, a[i + 3] * c + a[i + 5] * s, a[i + 4], -a[i + 3] * s + a[i + 5] * c, a[i + 6] * 255, a[i + 7] * 255, a[i + 8] * 255, a[i + 11], a[i + 11] >= 60 ? 1 : 0);
            t = { stood: new Matrix4(), sheets: [], points, whole: -1 };
          }
          things.set(n, t);
        }
        if (!!p.broken !== !!t.split) { t.split = !!p.broken; if (t.split && !t.cells) pieces(t, p); see(t.whole, !t.split); for (const id of t.cells || []) see(id, t.split); t.last = NaN; }
        if (t.split || !loose) continue;
        const place = p.x + p.y * 7 + (p.tilt || 0) * 11 + (p.yb || 0) * 17;
        if (place === t.last) continue;
        t.last = place;
        if (t.forest) { t.forest.lean(t.tree, p.tilt, p.dir); continue; }
        const ground = height(p.x, p.y);
        if (t.truck >= 0) parked.move(t.truck, p.x, p.y, ground, p.yb - p.home.yaw);
        placeObject(now, p, ground);
        if (t.whole >= 0) mesh.setMatrixAt(t.whole, now);
        if (t.sheets.length) { rel.copy(now).multiply(back.copy(t.stood).invert()); for (const s of t.sheets) moveSheet(s, 0, s.count, rel); }
      }
      for (const b of bits || []) {
        const t = things.get(b.of);
        if (!t?.split) continue;
        const id = t.cells[b.k], shown = Math.abs(b.x - state.x) < FAR && Math.abs(b.y - state.y) < FAR, place = b.x + b.y * 7 + b.h * 11 + b.q[0] * 13 + b.q[1] * 17 + b.q[2] * 19;
        t.at ||= []; if (t.at[b.k] === place) continue; t.at[b.k] = place;
        now.compose(at.set(b.x, height(b.x, b.y) + b.h, b.y), q.fromArray(b.q), one);
        if (id >= 0) { mesh.setMatrixAt(id, now); mesh.setVisibleAt(id, shown); }
        if (t.sheets.length) { rel.copy(now).multiply(back.copy(t.home[b.k]).invert()); t.sheets.forEach((s, i) => t.on[i].forEach((k, face) => { if (k === b.k) moveSheet(s, face * 6, 6, rel); })); }
      }
    },
    dispose() { mesh?.dispose(); },
  };
}
