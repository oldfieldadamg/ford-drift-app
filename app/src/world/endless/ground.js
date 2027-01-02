// The ground of the endless modes on screen: square tiles worked out as the truck comes closer, small ones around it and larger ones further away, in sets of points that are written over again and again. There are several sets (pages), because an iPhone copies a whole set for every piece of it that changes while it is being drawn. Others hold what stands on the ground.
// The tiles are worked out by the helper on a thread of its own (crew.js, helper.js) and only copied here, or by the game itself where there is none.
// The same functions as world/land.js, so that ruts, tyres and mirrors do not know the difference. How it works and what it costs: docs/endless.md.
import { BufferAttribute, BufferGeometry, DynamicDrawUsage, Frustum, Group, InterleavedBuffer, InterleavedBufferAttribute, Matrix4, Sphere, Vector3 } from 'three';
import { nearSoft, Pieces } from '../land.js';
import { ABOUT, createTiles, EDGE, METRE, N, POINTS, rim, SIDE, SMALLEST, UP } from './tile.js';

const CORNERS = N * N * 6 + EDGE * 6; // of a tile. top: how many times larger the largest is than SMALLEST (2 to this power, at most 7). reach: how far the ground goes, where the haze has swallowed it
const PAGE = 48, SHELF = 28; // tiles in a page, as many as 16 bits can count the points of; cells with things on them in one of theirs
const COPIED = 2, SOON = 400; // tiles of the helper that are copied in a picture; metres up to which a tile is made anew before more trails are laid
const SPLIT = 1.5, MANY = 420, WORK = 2.5; // a tile this many times its size away is good enough; how many are kept; ms for new ones in each picture
const PROPS = 112, ROOM = 5400; // cells with things on them that are kept, and points for each
const BESIDE = 24, MIRROR_SEEN = 2600, MIRROR_SMALL = 900; // as in land.js
const FARTHEST = 400, ASIDE = 160, SECTOR = Math.cos(78 / 57.3), TURNED = Math.cos(10 / 57.3); // metres: logs, rocks and posts are there up to FARTHEST where the camera looks (the Rockies ask for less: they have the most to draw), up to this angle to either side, and up to ASIDE all around

/** height(x, z, level): of what is drawn, in metres, on a tile of that level (0: the smallest). look(x, z, high, flat, level): its colour, with .mark where a trail is (trail-marks.js). fine(x, z, reach): are the smallest tiles worth it there? props: { cell: metres, fill(i, j): { position, normal, tint } or undefined }. top, reach, slots: in place of TOP, REACH and MANY. hem(level): metres that the skirt of such a tile hangs down at least. split(level): in place of SPLIT. at: [x, z], metres, where the truck stands. hill: the material for tiles with the mouth of a cave in them, see caves.js. crew: of crew.js, or nothing. */
export function createGround({ height, look, fine, props, top: TOP = 6, reach: REACH = 1550, slots: SLOTS = MANY, hem, split = () => SPLIT, hill, crew, cave = () => undefined, ahead: AHEAD = FARTHEST }, materials, at) {
  const index = new Uint16Array(PAGE * CORNERS);
  for (let s = 0, k = 0; s < PAGE; s++) {
    const from = s * POINTS, id = (i, j) => from + j * SIDE + i;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = id(i, j), b = id(i + 1, j), c = id(i, j + 1), d = id(i + 1, j + 1); index[k++] = a; index[k++] = c; index[k++] = b; index[k++] = b; index[k++] = c; index[k++] = d; }
    for (let e = 0; e < EDGE; e++) { const a = from + rim(e), b = from + rim((e + 1) % EDGE), c = from + SIDE * SIDE + e, d = from + SIDE * SIDE + (e + 1) % EDGE; index[k++] = a; index[k++] = b; index[k++] = c; index[k++] = b; index[k++] = d; index[k++] = c; }
  }
  const order = new BufferAttribute(index, 1);
  /** A set of points with its own draws: solid, with holes (what lies between the camera and the car), with what wheels have dug (dirt around the truck, see land.js) and with the mouths of caves. */
  function createPage(points, most, indexed) {
    const position = new Float32Array(points * 3), about = new Int8Array(points * ABOUT), tint = new Uint8Array(points * 4);
    const places = new BufferAttribute(position, 3).setUsage(DynamicDrawUsage), turned = new InterleavedBuffer(about, ABOUT).setUsage(DynamicDrawUsage), tints = new BufferAttribute(tint, 4).setUsage(DynamicDrawUsage);
    const geometry = new BufferGeometry().setAttribute('position', places).setAttribute('normal', new InterleavedBufferAttribute(turned, 3, 0, true)).setAttribute('phase', new InterleavedBufferAttribute(turned, 1, 4, true)).setAttribute('tint', tints);
    if (indexed) geometry.setIndex(order);
    geometry.boundingSphere = new Sphere(new Vector3(), Infinity);
    const solid = new Pieces(geometry, materials.land, most, 2), holes = new Pieces(geometry, materials.holes, most, 2.1), soft = new Pieces(geometry, materials.land, most, 1.95), dug = hill && indexed ? new Pieces(geometry, hill, most, 2.05) : undefined, draws = [solid, holes, soft, ...(dug ? [dug] : [])];
    for (const m of draws) { m.wide = indexed ? 2 : 1; m.first = m.renderOrder; m.onBeforeRender = sort; }
    return {
      geometry, draws, solid, holes, soft, dug, position, near: Infinity,
      write(from, n, p, a, t) { position.set(p, from * 3); about.set(a, from * ABOUT); tint.set(t, from * 4); places.addUpdateRange(from * 3, n * 3); turned.addUpdateRange(from * ABOUT, n * ABOUT); tints.addUpdateRange(from * 4, n * 4); places.needsUpdate = turned.needsUpdate = tints.needsUpdate = true; },
    };
  }
  const pages = Array.from({ length: Math.ceil(SLOTS / PAGE) }, () => createPage(PAGE * POINTS, PAGE, true)), shelves = Array.from({ length: PROPS / SHELF }, () => createPage(SHELF * ROOM, SHELF, false)), sets = [...pages, ...shelves];

  // ---- tiles
  const tiles = new Map(), free = Array.from({ length: SLOTS }, (_, k) => k), sizeOf = level => SMALLEST * 2 ** level, keyOf = (level, i, j) => (i * 65536 + j) * 8 + level;
  const shape = createTiles({ height, look, hem }), kept = { position: new Float32Array(POINTS * 3), about: new Int8Array(POINTS * ABOUT), tint: new Uint8Array(POINTS * 4) };
  let turn = 0, shown = [], wanted = [], car = at;
  const away = (level, i, j) => { const size = sizeOf(level), x = i * size, z = j * size; return Math.hypot(Math.max(x - car[0], 0, car[0] - x - size), Math.max(z - car[1], 0, car[1] - z - size)); };
  /** Small tiles, which change most, from one end and large ones from the other: so they do not share pages. */
  function slot(level) {
    if (free.length) return level < 3 ? free.shift() : free.pop();
    let old; for (const t of tiles.values()) if (t.used < turn && (!old || t.used < old.used)) old = t;
    if (!old) return undefined;
    tiles.delete(old.key); return old.slot;
  }
  function make(level, i, j, made) {
    const key = keyOf(level, i, j), s = tiles.get(key)?.slot ?? slot(level); if (s === undefined) return false;
    const { position, about, tint, low, high } = made || shape(level, i, j, kept), page = pages[Math.floor(s / PAGE)], from = s % PAGE * POINTS, size = sizeOf(level), step = size / N, x0 = i * size, z0 = j * size;
    page.write(from, POINTS, position, about, tint);
    const wide = size * METRE / 2, tall = (high - low) * METRE / 2 + 2 * step;
    tiles.set(key, { key, slot: s, own: !made, page, from, used: turn, level, x0, z0, step, start: s % PAGE * CORNERS, count: CORNERS, sphere: new Sphere(new Vector3((x0 + size / 2) * METRE, (low + high) / 2 * METRE, (z0 + size / 2) * METRE), Math.hypot(wide, wide, tall)) });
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
    if (tile) { shown.push(tile); if (tile.stale) wanted.push({ q: [level, i, j], order: far / size + 1, late: far > SOON }); } else wanted.push({ q: [level, i, j], order: -1 });
  }
  function select() {
    turn++; shown = []; wanted = [];
    const size = sizeOf(TOP);
    for (let i = Math.floor((car[0] - REACH) / size); i <= Math.floor((car[0] + REACH) / size); i++) for (let j = Math.floor((car[1] - REACH) / size); j <= Math.floor((car[1] + REACH) / size); j++) if (i >= 0 && j >= 0 && away(TOP, i, j) < REACH) choose(TOP, i, j);
    wanted.sort((a, b) => a.order - b.order);
    if (crew?.works) crew.ask(car, wanted.filter(w => !w.late).map(w => w.q), wanted.filter(w => w.late).map(w => w.q));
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
      const n = Math.min(ROOM, made.position.length / 3), s = c.slot = empty.pop(), page = shelves[Math.floor(s / SHELF)], from = s % SHELF * ROOM, about = new Int8Array(n * ABOUT);
      for (let k = 0; k < n; k++) { for (let q = 0; q < 3; q++) about[k * ABOUT + q] = made.normal[k * 4 + q]; about[k * ABOUT + 4] = made.normal[k * 4 + 3]; }
      page.write(from, n, made.position.subarray(0, n * 3), about, made.tint.subarray(0, n * 4));
      const low = new Vector3(Infinity, Infinity, Infinity), high = low.clone().negate(), p = new Vector3(); for (let k = 0; k < n; k++) { p.fromArray(made.position, k * 3); low.min(p); high.max(p); }
      Object.assign(c, { page, start: from, count: n, small: true, sphere: new Sphere(low.clone().add(high).multiplyScalar(0.5), low.distanceTo(high) / 2) });
    }
    cells.set(i * 65536 + j, c);
  }

  // ---- drawing, as in land.js: what lies between the camera and the car can be seen through
  const frustum = new Frustum(), view = new Matrix4(), eye = new Vector3(), way = new Vector3(), point = new Vector3(), truck = new Vector3(), seen = [];
  const between = ({ center, radius }) => { const along = way.lengthSq() ? Math.max(0, Math.min(1, point.copy(center).sub(eye).dot(way) / way.lengthSq())) : 0; return point.copy(way).multiplyScalar(along).add(eye).distanceTo(center) < radius + BESIDE; };
  const open = ({ center: c, radius }) => mouths.some(m => Math.hypot(c.x - m.x * METRE, c.y - m.h * METRE, c.z - m.z * METRE) < radius + 130);
  let thin = false, dirt = false, plan, mouths = [], picture, drawn = 0;
  /** Before the first of the draws of each picture: what goes into which of them. One that is not shown now (rank()) gives its tiles to the solid one. */
  function sort(gl, _, camera) {
    if (picture === gl.info.render.frame) return; picture = gl.info.render.frame;
    frustum.setFromProjectionMatrix(view.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse), camera.coordinateSystem, camera.reversedDepth);
    eye.setFromMatrixPosition(camera.matrixWorld); way.copy(truck).sub(eye);
    seen.length = 0; for (const { draws } of sets) for (const m of draws) m._multiDrawCount = 0;
    const take = b => { b.near = b.sphere.center.distanceTo(eye) - b.sphere.radius; if (!(thin && b.near > (b.small ? MIRROR_SMALL : MIRROR_SEEN)) && frustum.intersectsSphere(b.sphere)) seen.push(b); };
    shown.forEach(take); for (const c of cells.values()) if (c.count) take(c);
    seen.sort((a, b) => a.near - b.near); drawn = seen.length;
    for (const b of seen) { const { solid, holes, soft, dug } = b.page; (dug?.visible && open(b.sphere) ? dug : holes.visible && between(b.sphere) ? holes : soft.visible && nearSoft(b.sphere, truck) ? soft : solid).add(b, holes.wide); }
  }
  /** Which draws there are in the next picture, the near ones first, so that they hide what is behind them: a draw without a tile would cost as much as one with many. None deep in a cave (index.js). from: where the camera is. */
  function rank(from) {
    eye.fromArray(from); way.copy(truck).sub(eye); for (const p of sets) { p.near = Infinity; p.draws.forEach(m => { m.visible = false; }); }
    const take = b => {
      const { page: p } = b, there = !p.solid.userData.inCave; p.near = Math.min(p.near, b.sphere.center.distanceTo(eye) - b.sphere.radius);
      if (dirt && nearSoft(b.sphere, truck)) p.soft.visible = there; else p.solid.visible = there;
      if (!p.holes.visible && between(b.sphere)) p.holes.visible = there;
      if (p.dug && mouths.length && !p.dug.visible && open(b.sphere)) p.dug.visible = there;
    };
    shown.forEach(take); for (const c of cells.values()) if (c.count) take(c);
    [...sets].sort((a, b) => a.near - b.near).forEach((p, k) => p.draws.forEach(m => { m.renderOrder = m.first + k * 0.002; }));
  }

  /** ms: time for new tiles. Returns whether something is still to do. */
  function work(ms, helped = false) {
    const until = performance.now() + ms; let did = false;
    if (helped) for (let k = 0; k < COPIED && crew.come.length;) { const d = crew.come.shift(), t = tiles.get(keyOf(...d.tile)); if ((!t || t.stale) && wanted.some(w => keyOf(...w.q) === keyOf(...d.tile)) && make(...d.tile, d)) { did = true; k++; } crew.done(d); }
    else for (let k = 0; k < wanted.length && (!did || performance.now() < until); k++) { const t = tiles.get(keyOf(...wanted[k].q)); if ((!t || t.stale) && !make(...wanted[k].q)) break; did = true; }
    if (did) select();
    if (missing.length && (!did || ms > 100)) do stand(missing.shift()); while (missing.length && performance.now() < until);
    return did || missing.length > 0;
  }
  const move = (x, z) => { car = [x, z]; select(); around(); };
  move(...at); while (work(1000)); rank([at[0] * METRE, 0, at[1] * METRE]);

  return {
    /** The holes of caves that are open now: their mouths, from physics/endless-caves.js. */
    set mouths(list) { mouths = list; },
    meshes: sets.flatMap(p => p.draws), blocks: [], soft: false, work, tiles, cells,
    soften(on) { this.soft = dirt = !!on; for (const { soft, holes } of sets) { soft.material = on ? materials.softLand : materials.land; holes.material = on ? materials.softHoles : materials.holes; } },
    above(material, x, y, wide) {
      if (!plan) { plan = new Group(); plan.add(...pages.map(p => { const m = new Pieces(p.geometry, material, PAGE, 0); m.wide = 2; p.plan = m; return m; })); }
      for (const m of plan.children) m._multiDrawCount = 0;
      for (const b of shown) { const { center: c, radius: r } = b.sphere; if (c.x + r > x && c.x - r < x + wide && c.z + r > y && c.z - r < y + wide) b.page.plan.add(b, 2); }
      for (const m of plan.children) m.visible = m._multiDrawCount > 0;
      return plan;
    },
    under(x, z, y, down = 2.6, up = 1.4) { const h = cave(x / METRE, z / METRE) ?? this.high(x, z, 2); return h > y - down && h < y + up ? h : undefined; },
    /** Height of the picture at a place of the map, from the smallest tile that is there. most: the largest level that is good enough. */
    high(x, z, most = TOP) {
      const mx = x / METRE, mz = z / METRE;
      for (let level = 0; level <= most; level++) {
        const size = sizeOf(level), t = tiles.get(keyOf(level, Math.floor(mx / size), Math.floor(mz / size)));
        if (!t || t.used < turn) continue;
        const fx = (mx - t.x0) / t.step, fz = (mz - t.z0) / t.step, i = Math.min(N - 1, Math.floor(fx)), j = Math.min(N - 1, Math.floor(fz)), u = fx - i, v = fz - j, { position } = t.page, a = (t.from + j * SIDE + i) * 3 + 1, A = position[a], B = position[a + 3], C = position[a + SIDE * 3], D = position[a + SIDE * 3 + 3];
        return u + v <= 1 ? A + u * (B - A) + v * (C - A) : D + (1 - u) * (C - D) + (1 - v) * (B - D);
      }
      return undefined;
    },
    /** The ground has changed inside these boxes [x0, x1, z0, z1], in metres: their tiles are made again, one after the other. */
    redo(boxes) { for (const t of tiles.values()) { const size = sizeOf(t.level); if (!t.stale && boxes.some(([x0, x1, z0, z1]) => t.x0 < x1 && t.x0 + size > x0 && t.z0 < z1 && t.z0 + size > z0)) t.stale = true; } select(); },
    /** What stands in a cell has changed. */
    again(i, j) { const k = i * 65536 + j, c = cells.get(k); if (c) { forget(k, c); stand([i, j]); } },
    get drawn() { return drawn; },
    /** Units up to which things stand on the ground: at the end of that they rise out of it, see uRise in surface.js. */
    rise: AHEAD * METRE,
    /** state: sim.state. view: { eye, target } of the camera. */
    update({ x, y, z }, view) {
      truck.set(x, (z || 0) + 12, y);
      const mx = x / METRE, mz = y / METRE, far = Math.hypot(mx - car[0], mz - car[1]);
      if (view?.eye) { const dx = view.target[0] - view.eye[0], dz = view.target[2] - view.eye[2], l = Math.hypot(dx, dz); if (l > 0.01 && (dx * facing[0] + dz * facing[1]) / l < TURNED) { facing = [dx / l, dz / l]; if (far <= 2) around(); } }
      if (far > 2) move(mx, mz);
      if (far > 60) { // put somewhere else: all of it at once. The helper knows more trails than the game does, so it makes what is further off again
        for (let k = 0; k < 40 && work(50); k++);
        if (crew?.works) { for (const t of tiles.values()) if (t.own && t.level > 2) t.stale = true; select(); }
      }
      else work(WORK, crew?.works);
      rank(view?.eye || [x, (z || 0) + 60, y]);
    },
    thin(on) { thin = on; },
    dispose() { for (const p of sets) p.geometry.dispose(); },
  };
}
