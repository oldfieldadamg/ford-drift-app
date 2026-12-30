// The ground of the endless modes on screen: square tiles worked out as the truck comes closer, small ones around it and larger ones further away, all in one set of points that is written over again and again. Beside it a place for what stands on the ground (props.js), so that both are one draw.
// The same functions as world/land.js, so that ruts, tyres and mirrors do not know the difference. How it works and what it costs: docs/endless.md.
import { BufferAttribute, BufferGeometry, DynamicDrawUsage, Frustum, InterleavedBuffer, InterleavedBufferAttribute, Matrix4, Sphere, Vector3 } from 'three';
import { Pieces } from '../land.js';

const METRE = 10.17, UP = 0.3; // UP: this much above the ground of the physics, as measured.js draws it
const N = 32, SIDE = N + 1, EDGE = 4 * N, POINTS = SIDE * SIDE + EDGE, CORNERS = N * N * 6 + EDGE * 6; // squares along a tile; points around it, which hang down as a skirt and close the gaps between large and small tiles
const SMALLEST = 8; // metres: the smallest tile. top: how many times larger the largest is (2 to this power, at most 7). reach: how far the ground goes, where the haze has swallowed it
const SPLIT = 1.5, MANY = 420, WORK = 2.5; // a tile this many times its size away is good enough; how many are kept; ms for new ones in each picture
const PROPS = 110, ROOM = 5400; // cells with things on them that are kept, and points for each
const BESIDE = 24, MIRROR_SEEN = 2600, MIRROR_SMALL = 900; // as in land.js
const FARTHEST = 400, ASIDE = 160, SECTOR = Math.cos(78 / 57.3), TURNED = Math.cos(10 / 57.3); // metres: logs, rocks and posts are there up to FARTHEST where the camera looks (the Rockies ask for less: they have the most to draw), up to this angle to either side, and up to ASIDE all around

/** height(x, z, level): of what is drawn, in metres, on a tile of that level (0: the smallest). look(x, z, high, flat, level): its colour, with .mark where a trail is (trail-marks.js). fine(x, z, reach): are the smallest tiles worth it there? props: { cell: metres, fill(i, j): { position, normal, tint } or undefined }. top, reach, slots: in place of TOP, REACH and MANY. hem(level): metres that the skirt of such a tile hangs down at least. split(level): in place of SPLIT. at: [x, z], metres, where the truck stands. hill: the material for tiles with the mouth of a cave in them, see caves.js. */
export function createGround({ height, look, fine, props, top: TOP = 6, reach: REACH = 1550, slots: SLOTS = MANY, hem = () => 0, split = () => SPLIT, hill, cave = () => undefined, ahead: AHEAD = FARTHEST }, materials, at) {
  const all = SLOTS * POINTS + PROPS * ROOM, position = new Float32Array(all * 3), normal = new Int8Array(all * 4), tint = new Uint8Array(all * 4), index = new Uint32Array(SLOTS * CORNERS + PROPS * ROOM);
  for (let s = 0, k = 0; s < SLOTS; s++) {
    const from = s * POINTS, id = (i, j) => from + j * SIDE + i;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = id(i, j), b = id(i + 1, j), c = id(i, j + 1), d = id(i + 1, j + 1); index[k++] = a; index[k++] = c; index[k++] = b; index[k++] = b; index[k++] = c; index[k++] = d; }
    for (let e = 0; e < EDGE; e++) { const a = from + rim(e), b = from + rim((e + 1) % EDGE), c = from + SIDE * SIDE + e, d = from + SIDE * SIDE + (e + 1) % EDGE; index[k++] = a; index[k++] = b; index[k++] = c; index[k++] = b; index[k++] = d; index[k++] = c; }
  }
  for (let i = 0; i < PROPS * ROOM; i++) index[SLOTS * CORNERS + i] = SLOTS * POINTS + i;
  const four = new InterleavedBuffer(normal, 4).setUsage(DynamicDrawUsage), places = new BufferAttribute(position, 3).setUsage(DynamicDrawUsage), tints = new BufferAttribute(tint, 4).setUsage(DynamicDrawUsage);
  const geometry = new BufferGeometry().setAttribute('position', places).setAttribute('normal', new InterleavedBufferAttribute(four, 3, 0, true)).setAttribute('phase', new InterleavedBufferAttribute(four, 1, 3, true)).setAttribute('tint', tints).setIndex(new BufferAttribute(index, 1));
  geometry.boundingSphere = new Sphere(new Vector3(), Infinity);
  const wrote = (from, n) => { places.addUpdateRange(from * 3, n * 3); four.addUpdateRange(from * 4, n * 4); tints.addUpdateRange(from * 4, n * 4); places.needsUpdate = four.needsUpdate = tints.needsUpdate = true; };

  // ---- tiles
  const tiles = new Map(), free = Array.from({ length: SLOTS }, (_, k) => SLOTS - 1 - k), sizeOf = level => SMALLEST * 2 ** level, keyOf = (level, i, j) => (i * 65536 + j) * 8 + level;
  const heights = new Float64Array((N + 3) ** 2);
  let turn = 0, shown = [], wanted = [], car = at;
  const away = (level, i, j) => { const size = sizeOf(level), x = i * size, z = j * size; return Math.hypot(Math.max(x - car[0], 0, car[0] - x - size), Math.max(z - car[1], 0, car[1] - z - size)); };
  function slot() {
    if (free.length) return free.pop();
    let old; for (const t of tiles.values()) if (t.used < turn && (!old || t.used < old.used)) old = t;
    if (!old) return undefined;
    tiles.delete(old.key); return old.slot;
  }
  function make(level, i, j) {
    const s = tiles.get(keyOf(level, i, j))?.slot ?? slot(); if (s === undefined) return false;
    const size = sizeOf(level), step = size / N, x0 = i * size, z0 = j * size, W = N + 3, from = s * POINTS;
    let low = Infinity, high = -Infinity;
    for (let b = 0; b < W; b++) for (let a = 0; a < W; a++) heights[b * W + a] = height(x0 + (a - 1) * step, z0 + (b - 1) * step, level);
    for (let b = 0; b < SIDE; b++) for (let a = 0; a < SIDE; a++) {
      const q = (b + 1) * W + a + 1, h = heights[q], sx = (heights[q - 1] - heights[q + 1]) / step / 2, sz = (heights[q - W] - heights[q + W]) / step / 2, l = 1 / Math.sqrt(sx * sx + sz * sz + 1), p = from + b * SIDE + a, x = x0 + a * step, z = z0 + b * step, c = look(x, z, h, l, level), mark = c.mark || 0;
      low = Math.min(low, h); high = Math.max(high, h);
      position[p * 3] = x * METRE; position[p * 3 + 1] = h * METRE + UP; position[p * 3 + 2] = z * METRE;
      normal[p * 4] = sx * l * 127; normal[p * 4 + 1] = l * 127; normal[p * 4 + 2] = sz * l * 127; normal[p * 4 + 3] = mark;
      for (let k = 0; k < 3; k++) tint[p * 4 + k] = Math.max(0, Math.min(255, Math.round(c[k] * 255))); tint[p * 4 + 3] = 11;
    }
    for (let e = 0; e < EDGE; e++) { const a = from + rim(e), p = from + SIDE * SIDE + e; for (let k = 0; k < 3; k++) position[p * 3 + k] = position[a * 3 + k]; position[p * 3 + 1] -= Math.max(0.4 * step, hem(level)) * METRE; for (let k = 0; k < 4; k++) { normal[p * 4 + k] = normal[a * 4 + k]; tint[p * 4 + k] = tint[a * 4 + k]; } }
    wrote(from, POINTS);
    const wide = size * METRE / 2, tall = (high - low) * METRE / 2 + 2 * step;
    const key = keyOf(level, i, j); tiles.set(key, { key, slot: s, used: turn, level, x0, z0, step, start: s * CORNERS, count: CORNERS, sphere: new Sphere(new Vector3((x0 + size / 2) * METRE, (low + high) / 2 * METRE, (z0 + size / 2) * METRE), Math.hypot(wide, wide, tall)) });
    return true;
  }
  function choose(level, i, j) {
    const tile = tiles.get(keyOf(level, i, j)), size = sizeOf(level), far = away(level, i, j);
    if (tile) tile.used = turn;
    if (level && far < size * split(level) && (level > 1 || fine((i + 0.5) * size, (j + 0.5) * size, size * 0.71))) {
      const four = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b]) => [level - 1, i * 2 + a, j * 2 + b]), missing = four.filter(q => !tiles.has(keyOf(...q)));
      four.forEach(q => { const t = tiles.get(keyOf(...q)); if (t) t.used = turn; });
      if (!missing.length) { four.forEach(q => choose(...q)); return; }
      missing.forEach(q => wanted.push({ q, order: far / size }));
    }
    if (tile) { shown.push(tile); if (tile.stale) wanted.push({ q: [level, i, j], order: far / size + 1 }); } else wanted.push({ q: [level, i, j], order: -1 });
  }
  function select() {
    turn++; shown = []; wanted = [];
    const size = sizeOf(TOP);
    for (let i = Math.floor((car[0] - REACH) / size); i <= Math.floor((car[0] + REACH) / size); i++) for (let j = Math.floor((car[1] - REACH) / size); j <= Math.floor((car[1] + REACH) / size); j++) if (i >= 0 && j >= 0 && away(TOP, i, j) < REACH) choose(TOP, i, j);
    wanted.sort((a, b) => a.order - b.order);
  }

  // ---- what stands on it
  const cells = new Map(), empty = Array.from({ length: PROPS }, (_, k) => PROPS - 1 - k); let facing = [0, 0];
  let missing = [];
  const awayFrom = (i, j) => Math.hypot(Math.max(i * props.cell - car[0], 0, car[0] - (i + 1) * props.cell), Math.max(j * props.cell - car[1], 0, car[1] - (j + 1) * props.cell));
  /** Is this cell one that the camera can see? Without a camera every side counts the same. */
  function wants(i, j) {
    const d = awayFrom(i, j); if (d > AHEAD) return false; if (d < ASIDE || !facing[0] && !facing[1]) return true;
    const C = props.cell, dx = (i + 0.5) * C - car[0] + facing[0] * C, dz = (j + 0.5) * C - car[1] + facing[1] * C; return dx * facing[0] + dz * facing[1] > SECTOR * Math.hypot(dx, dz);
  }
  const forget = (key, c) => { cells.delete(key); if (c.slot !== undefined) empty.push(c.slot); };
  /** Room for a cell that is needed: from one that nobody sees now, the furthest first, or else from a wanted one that is further away. */
  function clear(i, j) {
    let worst = awayFrom(i, j), found; for (const [key, c] of cells) if (c.slot !== undefined) { const d = awayFrom(c.i, c.j) + (wants(c.i, c.j) ? 0 : 1e4); if (d > worst) { worst = d; found = [key, c]; } }
    if (found) forget(...found); return !!found;
  }
  function around() {
    const C = props.cell; missing = [];
    for (const [key, c] of cells) if (awayFrom(c.i, c.j) > AHEAD + C) forget(key, c);
    for (let i = Math.floor((car[0] - AHEAD) / C); i <= Math.floor((car[0] + AHEAD) / C); i++) for (let j = Math.floor((car[1] - AHEAD) / C); j <= Math.floor((car[1] + AHEAD) / C); j++) if (i >= 0 && j >= 0 && !cells.has(i * 65536 + j) && wants(i, j)) missing.push([i, j]);
    missing.sort((a, b) => awayFrom(...a) - awayFrom(...b));
  }
  function stand([i, j]) {
    const made = props.fill(i, j), c = { i, j, count: 0 };
    if (made?.position.length) {
      if (!empty.length && !clear(i, j)) return; // comes when the truck has moved on
      const n = Math.min(ROOM, made.position.length / 3), s = c.slot = empty.pop(), from = SLOTS * POINTS + s * ROOM;
      position.set(made.position.subarray(0, n * 3), from * 3); normal.set(made.normal.subarray(0, n * 4), from * 4); tint.set(made.tint.subarray(0, n * 4), from * 4); wrote(from, n);
      const low = new Vector3(Infinity, Infinity, Infinity), high = low.clone().negate(), p = new Vector3(); for (let k = 0; k < n; k++) { p.fromArray(position, (from + k) * 3); low.min(p); high.max(p); }
      Object.assign(c, { start: SLOTS * CORNERS + s * ROOM, count: n, small: true, sphere: new Sphere(low.clone().add(high).multiplyScalar(0.5), low.distanceTo(high) / 2) });
    }
    cells.set(i * 65536 + j, c);
  }

  // ---- drawing, as in land.js: what lies between the camera and the car can be seen through
  const land = new Pieces(geometry, materials.land, 400, 2), holes = new Pieces(geometry, materials.holes, 400, 2.1), frustum = new Frustum(), view = new Matrix4(), eye = new Vector3(), way = new Vector3(), point = new Vector3(), truck = new Vector3(), seen = [];
  const between = ({ center, radius }) => { const along = way.lengthSq() ? Math.max(0, Math.min(1, point.copy(center).sub(eye).dot(way) / way.lengthSq())) : 0; return point.copy(way).multiplyScalar(along).add(eye).distanceTo(center) < radius + BESIDE; };
  const dug = hill && new Pieces(geometry, hill, 60, 2.05), open = ({ center: c, radius }) => mouths.some(m => Math.hypot(c.x - m.x * METRE, c.y - m.h * METRE, c.z - m.z * METRE) < radius + 130);
  let thin = false, plan, mouths = [];
  land.onBeforeRender = (_, __, camera) => {
    frustum.setFromProjectionMatrix(view.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse), camera.coordinateSystem, camera.reversedDepth);
    eye.setFromMatrixPosition(camera.matrixWorld); way.copy(truck).sub(eye);
    seen.length = land._multiDrawCount = holes._multiDrawCount = 0; if (dug) dug._multiDrawCount = 0;
    const take = b => { b.near = b.sphere.center.distanceTo(eye) - b.sphere.radius; if (!(thin && b.near > (b.small ? MIRROR_SMALL : MIRROR_SEEN)) && frustum.intersectsSphere(b.sphere)) seen.push(b); };
    shown.forEach(take); for (const c of cells.values()) if (c.count) take(c);
    seen.sort((a, b) => a.near - b.near);
    for (const b of seen) (dug && mouths.length && dug._multiDrawCount < 60 && !b.small && open(b.sphere) ? dug : between(b.sphere) ? holes : land).add(b);
  };

  /** ms: time for new tiles. Returns whether something is still to do. */
  function work(ms) {
    const until = performance.now() + ms; let did = false;
    for (let k = 0; k < wanted.length && (!did || performance.now() < until); k++) { const t = tiles.get(keyOf(...wanted[k].q)); if ((!t || t.stale) && !make(...wanted[k].q)) break; did = true; }
    if (did) select();
    if (missing.length && (!did || ms > 100)) do stand(missing.shift()); while (missing.length && performance.now() < until);
    return did || missing.length > 0;
  }
  const move = (x, z) => { car = [x, z]; select(); around(); };
  move(...at); while (work(1000));

  return {
    /** The holes of caves that are open now: their mouths, from physics/endless-caves.js. */
    set mouths(list) { mouths = list; },
    meshes: dug ? [land, holes, dug] : [land, holes], blocks: [], soft: false, work, tiles, cells,
    soften(on) { this.soft = !!on; land.material = on ? materials.softLand : materials.land; holes.material = on ? materials.softHoles : materials.holes; },
    above(material, x, y, wide) {
      plan ||= new Pieces(geometry, material, SLOTS, 0); plan._multiDrawCount = 0;
      for (const b of shown) { const { center: c, radius: r } = b.sphere; if (c.x + r > x && c.x - r < x + wide && c.z + r > y && c.z - r < y + wide) plan.add(b); }
      return plan;
    },
    under(x, z, y, down = 2.6, up = 1.4) { const h = cave(x / METRE, z / METRE) ?? this.high(x, z, 2); return h > y - down && h < y + up ? h : undefined; },
    /** Height of the picture at a place of the map, from the smallest tile that is there. most: the largest level that is good enough. */
    high(x, z, most = TOP) {
      const mx = x / METRE, mz = z / METRE;
      for (let level = 0; level <= most; level++) {
        const size = sizeOf(level), t = tiles.get(keyOf(level, Math.floor(mx / size), Math.floor(mz / size)));
        if (!t || t.used < turn) continue;
        const fx = (mx - t.x0) / t.step, fz = (mz - t.z0) / t.step, i = Math.min(N - 1, Math.floor(fx)), j = Math.min(N - 1, Math.floor(fz)), u = fx - i, v = fz - j, a = (t.slot * POINTS + j * SIDE + i) * 3 + 1, A = position[a], B = position[a + 3], C = position[a + SIDE * 3], D = position[a + SIDE * 3 + 3];
        return u + v <= 1 ? A + u * (B - A) + v * (C - A) : D + (1 - u) * (C - D) + (1 - v) * (B - D);
      }
      return undefined;
    },
    /** The ground has changed inside a box [x0, x1, z0, z1], in metres: its tiles are made again, one after the other. */
    redo([x0, x1, z0, z1]) { for (const t of tiles.values()) { const size = sizeOf(t.level); if (t.x0 < x1 && t.x0 + size > x0 && t.z0 < z1 && t.z0 + size > z0) t.stale = true; } select(); },
    /** What stands in a cell has changed. */
    again(i, j) { const k = i * 65536 + j, c = cells.get(k); if (c) { forget(k, c); stand([i, j]); } },
    get drawn() { return land._multiDrawCount + holes._multiDrawCount; },
    /** Units up to which things stand on the ground: at the end of that they rise out of it, see uRise in surface.js. */
    rise: AHEAD * METRE,
    /** state: sim.state. view: { eye, target } of the camera. */
    update({ x, y, z }, view) {
      truck.set(x, (z || 0) + 12, y);
      const mx = x / METRE, mz = y / METRE, far = Math.hypot(mx - car[0], mz - car[1]);
      if (view?.eye) { const dx = view.target[0] - view.eye[0], dz = view.target[2] - view.eye[2], l = Math.hypot(dx, dz); if (l > 0.01 && (dx * facing[0] + dz * facing[1]) / l < TURNED) { facing = [dx / l, dz / l]; if (far <= 2) around(); } }
      if (far > 2) move(mx, mz);
      if (far > 60) for (let k = 0; k < 40 && work(50); k++); // put somewhere else: all of it at once
      else work(WORK);
    },
    thin(on) { thin = on; },
    dispose() { geometry.dispose(); },
  };
}
/** Number of the point k around a tile, starting at its corner and going so that the skirt faces outwards. */
function rim(k) { const e = Math.floor(k / N), t = k % N; return e === 0 ? t : e === 1 ? t * SIDE + N : e === 2 ? N * SIDE + N - t : (N - t) * SIDE; }
