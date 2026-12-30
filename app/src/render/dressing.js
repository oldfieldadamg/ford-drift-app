// Our own scenery beside a track: pit building, stalls, campers, flags, cliffs, cacti. Made by tools/scenery/, placed by tools/venues.mjs, fetched by core/venue-files.js.
// All pieces are one draw, all their flags and signs another. A piece far away is drawn with its simple shape, if it has one (<name>.far), and small ones not at all.
import { BatchedMesh, BufferAttribute, BufferGeometry, Matrix4, Mesh, Quaternion, Vector3 } from 'three';

export const METRE = 10.17; // game units
const NEAR = 18, FAR = 95, FARTHEST = 16000; // times the size of a piece: up to where it has its full shape, and up to where it is drawn
const MOVED = 45, FOLDS = 8; // the car has to go this far before that is looked at again; parts of a flag

/** The models of a file from tools/scenery/make.py: { [name]: { position, normal, tint, index } }, in game units. */
export function readSet({ meta, buffer }) {
  const all = new Uint8Array(buffer), { points, corners, fine } = meta, out = {};
  const wide = (at, n) => { const v = new Uint16Array(n); for (let i = 0; i < n; i++) v[i] = all[at + i] | all[at + n + i] << 8; return v; };
  const place = [0, 1, 2].map(k => wide(k * points * 2, points)), order = wide(points * 6, corners), look = points * 6 + corners * 2;
  let p = 0, c = 0;
  for (const [name, m] of Object.entries(meta.models)) {
    const position = new Float32Array(m.points * 3), normal = new Int8Array(m.points * 3), tint = new Uint8Array(m.points * 4), index = new Uint16Array(m.corners), size = m.reach / fine * METRE;
    for (let k = 0; k < 3; k++) for (let i = 0, v = 0; i < m.points; i++) { v = v + place[k][p + i] << 16 >> 16; position[i * 3 + k] = v * size; normal[i * 3 + k] = all[look + k * points + p + i]; }
    for (let k = 0; k < 4; k++) for (let i = 0; i < m.points; i++) tint[i * 4 + k] = all[look + (3 + k) * points + p + i];
    for (let i = 0, v = 0; i < m.corners; i++) index[i] = v = v + order[c + i] & 65535;
    out[name] = { position, normal, tint, index };
    p += m.points; c += m.corners;
  }
  return out;
}

/** The pictures on a piece: 12 numbers for each corner, as in world/build/mesh.js, cloth with material 100 to 101 (how far from the pole). cells: where each picture lies. flags: { eu1: 'be' }, which country's flag. */
export function clothOf(list, cells, flags, put, out) {
  for (const [name, q, wind] of list) {
    const [plain, part] = name.split(':'), cell = cells[flags?.[plain] || plain];
    if (!cell) continue;
    let [left, low, right, high] = cell;
    if (part) { const [k, of] = part.split('/').map(Number), w = (right - left) / of; left += w * k; right = left + w; }
    const at = [0, 3, 6, 9].map(i => put(q[i], q[i + 1], q[i + 2])), [a, b, , d] = at, u = b.map((v, i) => v - a[i]), w = d.map((v, i) => v - a[i]);
    const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n) || 1, soft = Math.min(1, Math.hypot(...u) / 18), parts = wind ? FOLDS : 1;
    const corner = (f, up) => { const p = at[0].map((v, i) => (v + (at[1][i] - v) * f) * (1 - up) + (at[3][i] + (at[2][i] - at[3][i]) * f) * up); out.push(...p, n[0] / l, n[1] / l, n[2] / l, 1, 1, 1, left + (right - left) * f, low + (high - low) * up, wind ? 100 + f * soft : 5); };
    for (let k = 0; k < parts; k++) { const f = k / parts, g = (k + 1) / parts; corner(f, 0); corner(g, 0); corner(g, 1); corner(f, 0); corner(g, 1); corner(f, 1); }
  }
  return out;
}

const UP = new Vector3(0, 1, 0);

/** Who stands and sits on the pieces, as person() in world/build/people.js wants them: [x, z, height of the feet, yaw, seated, job]. */
export const guestsOf = ({ venue, sets }) => venue.things.flatMap(([k, x, y, a, s = 1, z = 0]) => {
  const [set, name] = venue.names[k].split('/'), m = METRE * s, c = Math.cos(a), d = Math.sin(a);
  return (sets[set].meta.models[name].people || []).map(([u, v, h, turn, job]) => [x + (u * c + v * d) * m, y + (v * c - u * d) * m, z + h * m, a + turn, job === 'seat', job === 'seat' ? '' : job]);
});
/** files: from venueOf(track). materials: { shape, cloth }. */
export function createDressing(files, { shape, cloth }) {
  const { venue, sets, cells } = files, models = {}, info = {};
  for (const [name, set] of Object.entries(sets)) { const read = readSet(set); for (const [k, m] of Object.entries(read)) { models[`${name}/${k}`] = m; info[`${name}/${k}`] = set.meta.models[k]; } }
  const used = new Set(venue.names.flatMap(n => [n, `${n}.far`]).filter(n => models[n])), sum = f => [...used].reduce((v, n) => v + f(models[n]), 0);
  const mesh = new BatchedMesh(venue.things.length, sum(m => m.position.length / 3), sum(m => m.index.length), shape), ids = {};
  mesh.sortObjects = false; mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true;
  for (const name of used) {
    const m = models[name], g = new BufferGeometry().setAttribute('position', new BufferAttribute(m.position, 3)).setAttribute('normal', new BufferAttribute(m.normal, 3, true)).setAttribute('tint', new BufferAttribute(m.tint, 4))
      .setAttribute('phase', new BufferAttribute(new Uint8Array(m.position.length / 3), 1)).setIndex(new BufferAttribute(m.index, 1));
    ids[name] = mesh.addGeometry(g); g.dispose();
  }
  const matrix = new Matrix4(), turn = new Quaternion(), at = new Vector3(), size = new Vector3(), signs = [], wheels = [];
  const cloths = new Map();
  const things = venue.things.map(([k, x, y, a, s = 1, z = 0], n) => {
    const name = venue.names[k], i = mesh.addInstance(ids[name]), m = info[name], reach = Math.max(m.reach, 1.5) * s * METRE;
    matrix.compose(at.set(x, z, y), turn.setFromAxisAngle(UP, a), size.setScalar(s));
    mesh.setMatrixAt(i, matrix);
    const from = signs.length / 12;
    if (m.cloth) clothOf(m.cloth, cells, venue.flags, (p, q, r) => at.set(p, q, r).multiplyScalar(METRE).applyMatrix4(matrix).toArray(), signs);
    if (signs.length / 12 > from) cloths.set(n, [from, signs.length / 12 - from]);
    if (name.endsWith('-wheel')) wheels.push({ i, matrix: matrix.clone() }); // a wind pump's: it turns
    return { i, name, x, y, near: reach * NEAR, far: Math.min(FARTHEST, reach * FAR), full: ids[name], simple: ids[`${name}.far`], now: -1 };
  });
  const meshes = [mesh];
  if (signs.length) {
    const n = signs.length / 12, pick = (from, count) => { const v = new Float32Array(n * count); for (let i = 0; i < n; i++) for (let k = 0; k < count; k++) v[i * count + k] = signs[i * 12 + from + k]; return new BufferAttribute(v, count); }, phase = pick(11, 1);
    for (let i = 0; i < n; i++) phase.array[i] = phase.array[i] >= 100 ? phase.array[i] - 99 : 0;
    const sheet = new Mesh(new BufferGeometry().setAttribute('position', pick(0, 3)).setAttribute('normal', pick(3, 3)).setAttribute('uv', pick(9, 2)).setAttribute('phase', phase), cloth);
    sheet.receiveShadow = true; sheet.matrixAutoUpdate = false; sheet.frustumCulled = false;
    meshes.push(sheet);
  }
  const spin = new Matrix4(), gone = new Set();
  let seen, time = 0;
  return {
    meshes, count: things.length,
    /** state: sim.state. */
    update({ x, y }, dt = 0) {
      if (wheels.length) { time += dt; for (const w of wheels) mesh.setMatrixAt(w.i, matrix.multiplyMatrices(w.matrix, spin.makeRotationZ(-time * 1.5))); }
      if (seen && Math.hypot(seen[0] - x, seen[1] - y) < MOVED) return;
      seen = [x, y];
      for (const t of things) {
        if (gone.has(t)) continue;
        const d = Math.hypot(t.x - x, t.y - y), now = d > t.far ? 0 : t.simple !== undefined && d > t.near ? 1 : 2;
        if (now === t.now) continue;
        t.now = now;
        mesh.setVisibleAt(t.i, now > 0);
        if (now) mesh.setGeometryIdAt(t.i, now === 1 ? t.simple : t.full);
      }
    },
    /** One of them has come loose: no longer drawn here. Returns its points as land.take() does, and [first corner, how many] of its cloth in the sheet. */
    take(n) {
      const t = things[n], m = models[t.name], out = [], v = new Vector3(), d = new Vector3();
      gone.add(t); t.now = -1; mesh.setVisibleAt(t.i, false); mesh.getMatrixAt(t.i, matrix);
      for (const i of m.index) { v.fromArray(m.position, i * 3).applyMatrix4(matrix); d.fromArray(m.normal, i * 3).transformDirection(matrix); out.push(v.x, v.y, v.z, d.x, d.y, d.z, m.tint[i * 4], m.tint[i * 4 + 1], m.tint[i * 4 + 2], m.tint[i * 4 + 3], 0); }
      return { points: out, cloth: cloths.get(n) };
    },
    sheet: meshes[1],
    putBack() { gone.clear(); seen = undefined; },
    dispose() { mesh.dispose(); meshes[1]?.geometry.dispose(); },
  };
}
