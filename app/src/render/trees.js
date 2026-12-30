// The trees and bushes of the off-road park and the mountain roads: real shapes near the car, all in one draw, and a picture that turns to the camera for each one further away, all in another. The look: world/tree-shader.js.
// The nearest have every leaf, those behind them a third of the bunches, each larger (simpler()), and where that is so the camera decides who gets one: nothing behind it does.
// Grown with EZ-Tree by tools/trees.mjs; where they stand: world/build/park.js and woods.js.
import { BatchedMesh, BufferAttribute, BufferGeometry, Color, DynamicDrawUsage, InstancedBufferGeometry, InstancedInterleavedBuffer, InterleavedBufferAttribute, Matrix4, Mesh, Vector4 } from 'three';
import { eggOf } from '../world/crown.js';
import { ROUND, SIDEWAYS } from '../world/tree-shader.js';

const REACH = 480, BUSHES = 0.5, MOST = { woods: 56, others: 48, phone: 26 }; // units up to which trees are real shapes, the share of it for bushes, and how many at most: where they stand closer, they reach less far. phone: the leaves of the nearest trees are most of the work there
const SPLIT = { trees: { full: 18, simple: 42, phone: [14, 38] }, cascades: { full: 18, simple: 50, phone: [14, 44] }, rockies: { full: 16, simple: 58, phone: [14, 48] } }, WIDE_REACH = 590; // the park and the Endless Trail: how many have every leaf and how many a third, and up to where
const SPARE = 6, FLOWS = 110; // so many more are ready, because the distance up to which trees are real shapes may only change by this many units a second: else whole trees change their leaves at once
const SIGHT = { trees: 17000, cascades: 17000, rockies: 14000 }; // the park is so large that trees beyond this are a few pixels high: the ground below them has the colour of a forest
const TURNED = Math.cos(8 / 57.3); // the camera may turn this far before the choice is made again
const MANY = 9000, LOW_SEEN = [1300, 2600]; // on a track with more trees and bushes than this each bush is drawn up to a distance of its own between these two
const MOVED = 12; // the car has to go this far before that is looked at again
const SIDE = 600; // squares of the map, so that not every tree has to be asked
const ROUND_ABOUT = 2600, SECTOR = Math.cos(75 / 57.3), AGAIN = 120, SWUNG = Math.cos(10 / 57.3); // pictures: up to here on all sides (mirrors show as much), further away only ahead of the camera, up to this angle to either side. The graphics card gets them again after so many units or this turn
const ROWS = 1200, rowAt = (dx, dy) => Math.min(ROWS - 1, Math.floor(Math.sqrt(Math.hypot(dx, dy)) * 8)); // by distance, for sorting: 2 units deep at 50, 7 at 700, 20 at 6,000
const FALLEN = 12; // so many trees that were knocked over are drawn, the last ones
const CROWN_WIDE = 60; // units: a tree whose trunk is this far behind the camera has no bough in the picture any more
const JUMP = 400, STRIDE = 20; // units: further than anything drives between two pictures; numbers for each picture

/** The shapes of tools/trees.mjs as three.js geometries, in the order of the file. */
export function readTrees({ meta, buffer }) {
  const view = new DataView(buffer);
  return meta.kinds.map(({ points, corners, start, bark }) => {
    const position = new Float32Array(points * 3), normal = new Int8Array(points * 3), leaf = new Float32Array(points * 4);
    for (let i = 0, at = start; i < points; i++, at += 16) {
      for (let k = 0; k < 3; k++) { position[i * 3 + k] = view.getInt16(at + k * 2, true) / 16000; normal[i * 3 + k] = view.getInt8(at + 8 + k); }
      leaf.set([view.getUint16(at + 12, true) / 65535, view.getUint16(at + 14, true) / 65535, view.getUint8(at + 6) / 255, view.getUint8(at + 7)], i * 4);
    }
    const egg = eggOf(position, leaf), crown = new Float32Array(points * 3), index = new Uint16Array(buffer.slice(start + points * 16, start + points * 16 + corners * 2)), bunches = bunchesOf(index, points, leaf, position, bark);
    for (let i = 0; i < points; i++) crown.set([egg.mid, 1 / egg.half, 1 / egg.wide], i * 3);
    return { bark, egg, geometry: new BufferGeometry().setAttribute('position', new BufferAttribute(position, 3)).setAttribute('normal', new BufferAttribute(normal, 3, true)).setAttribute('leaf', new BufferAttribute(leaf, 4)).setAttribute('crown', new BufferAttribute(crown, 3)).setAttribute('bunch', new BufferAttribute(bunches, 4))
      .setIndex(new BufferAttribute(index, 1)) };
  });
}
/** For every point the middle of its bunch of leaves, and what becomes of it with distance: 1 it grows, 2 it shrinks to nothing. For wood its colour, and 0. */
function bunchesOf(index, points, leaf, position, bark) {
  const first = Int32Array.from({ length: points }, (_, i) => i), root = i => { while (first[i] !== i) i = first[i] = first[first[i]]; return i; }, out = new Float32Array(points * 4), sums = new Map();
  for (let i = 0; i < index.length; i += 3) for (const k of [1, 2]) { const a = root(index[i]), b = root(index[i + k]); if (a !== b) first[Math.max(a, b)] = Math.min(a, b); }
  for (let i = 0; i < points; i++) if (leaf[i * 4 + 3] < 0.5) { const k = root(i), s = sums.get(k) || sums.set(k, [0, 0, 0, 0, sums.size]).get(k); for (let q = 0; q < 3; q++) s[q] += position[i * 3 + q]; s[3]++; }
  for (let i = 0; i < points; i++) { const s = leaf[i * 4 + 3] < 0.5 && sums.get(root(i)); if (s) out.set([s[0] / s[3], s[1] / s[3], s[2] / s[3], s[4] % 3 ? 2 : 1], i * 4); else out.set(bark, i * 4); }
  return out;
}
/** The same shape without the bunches that are nothing by then. */
function simpler(geometry) {
  const from = geometry.getIndex().array, bunch = geometry.getAttribute('bunch').array, left = [], place = new Map(), g = new BufferGeometry();
  for (let i = 0; i < from.length; i += 3) if (bunch[from[i] * 4 + 3] < 1.5) for (const k of [0, 1, 2]) { const v = from[i + k]; if (!place.has(v)) place.set(v, place.size); left.push(place.get(v)); }
  for (const [name, a] of Object.entries(geometry.attributes)) { const array = new a.array.constructor(place.size * a.itemSize); for (const [v, at] of place) array.set(a.array.subarray(v * a.itemSize, (v + 1) * a.itemSize), at * a.itemSize); g.setAttribute(name, new BufferAttribute(array, a.itemSize, a.normalized)); }
  return g.setIndex(new BufferAttribute(new Uint16Array(left), 1));
}

const NONE = { meshes: [], has: () => false, update() {}, stock() {}, find() {}, lay() {}, putBack() {}, dispose() {} };
const byChance = t => { const v = Math.sin(t.x * 12.9898 + t.z * 78.233) * 43758.5453; return v - Math.floor(v); };
/** surfaces: from createSurfaces(). growth: from core/growth.js. One for the page; place() for each track. */
export function createTrees(surfaces, growth) {
  const known = {}; // for each set of files its shapes, materials and numbers: two sets on one track do not reach equally far
  const setUp = files => { const uniforms = { uTreesTo: { value: { x: REACH, y: REACH * BUSHES } }, uTreesSee: { value: new Vector4() }, uTreesFull: { value: 1e6 }, uTreesNow: { value: 0 } }; return { ...uniforms, shapes: readTrees(files), near: surfaces.trees(files.texture, uniforms, 'NEAR'), far: surfaces.trees(files.texture, uniforms) }; };
  return {
    /** list: from buildWorld().trees: { x, y, z, kind, tall, turn, tint: [r, g, b, grey 0 to 1], bush, seen: units up to which it is drawn }. set: whose kinds these are, see core/growth.js. phone: fewer real shapes. The park, where they stand far apart, does not ask for it. room: where the ground has no end, how many pictures there may be at once; its trees come with stock(). */
    place(list, set = 'trees', phone = false, room = 0) {
      const files = growth(set), split = SPLIT[set], [full, simple] = split ? (phone ? split.phone : [split.full, split.simple]) : [Math.min(MOST[set] || MOST.others, phone ? MOST.phone : Infinity), 0], most = full + simple, slots = most + SPARE, all = slots + FALLEN, farthest = split ? WIDE_REACH : REACH;
      if (!list?.length && !room || !files) return NONE;
      const { kinds } = files.meta;
      const { shapes, near, far, uTreesTo, uTreesSee, uTreesFull, uTreesNow } = known[set] ||= setUp(files);
      const simples = split ? (known[set].simples ||= shapes.map(({ geometry }) => simpler(geometry))) : [];
      const pictures = new InstancedBufferGeometry(), n = Math.max(room, list.length), ids = kinds.map(k => k.id), numbers = new InstancedInterleavedBuffer(new Float32Array(n * STRIDE), STRIDE).setUsage(DynamicDrawUsage);
      pictures.setAttribute('position', new BufferAttribute(new Float32Array([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0]), 3)).setAttribute('normal', new BufferAttribute(new Float32Array(12).fill(0.577), 3)).setIndex([0, 1, 2, 0, 2, 3]);
      Object.entries({ spot: [4, 0], cell: [4, 4], paint: [4, 8], bush: [4, 12], egg: [3, 16] }).forEach(([name, [size, at]]) => pictures.setAttribute(name, new InterleavedBufferAttribute(numbers, size, at)));
      pictures.instanceCount = 0;
      const away = new Mesh(pictures, far), sum = f => [...shapes.map(s => s.geometry), ...simples].reduce((v, geometry) => v + f(geometry), 0), close = new BatchedMesh(all, sum(g => g.getAttribute('position').count), sum(g => g.getIndex().count), near);
      away.frustumCulled = close.frustumCulled = false; away.renderOrder = 0.1; close.renderOrder = 0.09; // after everything solid: a graphics card skips leaves that are hidden, but cannot skip what leaves hide. And the near ones first
      away.matrixAutoUpdate = false; close.sortObjects = false; close.perObjectFrustumCulled = true;
      const placed = shapes.map(({ geometry }) => close.addGeometry(geometry)), plain = simples.map(g => close.addGeometry(g)), m = new Matrix4(), c = new Vector4();
      for (let i = 0; i < all; i++) { close.addInstance(placed[0]); close.setVisibleAt(i, false); close.setColorAt(i, new Color()); }
      const felled = new Set(), spot = t => t.x * 1e6 + t.z; // where trees were knocked over: with ground that has no end they are made again, and must not stand there
      const cellOf = v => Math.floor(v / SIDE), key = (i, j) => i * 65536 + j, blocks = new Map(), late = list.length > MANY || room > 0;
      const seenTo = t => t.seen || (t.bush ? (late ? LOW_SEEN[0] + (LOW_SEEN[1] - LOW_SEEN[0]) * byChance(t) : 1e9) : SIGHT[set] ? SIGHT[set] * (0.75 + 0.25 * byChance(t)) : 1e9);
      /** The trees of one square, those that are seen furthest first, as the graphics card wants them. */
      function block(i, j, trees) {
        const own = trees.map(t => [seenTo(t), t]).sort((p, q) => q[0] - p[0]), data = new Float32Array(own.length * STRIDE), of = own.map(([, t]) => ids.indexOf(t.kind));
        own.forEach(([seen, t], i) => {
          const { wide, high, share } = kinds[of[i]], left = of[i] % 4 / 4, flip = Math.sin(t.turn) < 0, e = shapes[of[i]].egg;
          data.set([t.x, t.y, t.z, t.tall * high, // the picture is a little higher than the tree
            left + (flip ? 0.249 : 0.001), left + (flip ? 0.001 : 0.249), 0.25 + (of[i] >> 2) * 0.375 + 0.375 * (1 - share), wide * 2 / high,
            ...t.tint, t.bush ? 1 : 0, share, felled.has(spot(t)) ? 0.01 : seen, -1e6, e.mid / high, e.half / high, e.wide / high], i * STRIDE);
        });
        blocks.set(key(i, j), { x: (i + 0.5) * SIDE, z: (j + 0.5) * SIDE, trees: own.map(([, t]) => t), of, reach: Float32Array.from(own, ([v]) => v), data, born: -1e6, shown: -1 });
      }
      { const squares = new Map(); for (const t of list) { const i = cellOf(t.x), j = cellOf(t.z), k = key(i, j); squares.has(k) ? squares.get(k)[2].push(t) : squares.set(k, [i, j, [t]]); } for (const [, square] of squares) block(...square); }
      const laid = new Map(), tip = new Matrix4(); let nextLaid = 0; // tree: its place among the fallen
      let seen, sorted, round = 0, now = 0, found = [], reach, whole, was;
      const rows = new Uint32Array(ROWS + 1), from = new Array(n), which = new Uint32Array(n), inRow = new Uint16Array(n);
      /** Which pictures the graphics card gets: the nearest trees first, because they hide what comes after (across the infield of MotorLand SP that halves the leaves to be worked out), and only those that can be seen from here. A square that was not there before comes dot by dot. */
      function order(x, y, ex, ey, wx, wy, jumped) {
        if (sorted && !jumped && Math.hypot(sorted[0] - x, sorted[1] - y) < AGAIN && (wx * sorted[2] + wy * sorted[3] > SWUNG || !wx && !wy && !sorted[2] && !sorted[3])) return;
        sorted = [x, y, wx, wy]; round++;
        const list = [];
        for (const b of blocks.values()) {
          b.far = Math.max(0, Math.hypot(b.x - x, b.z - y) - SIDE * 0.71);
          if (!b.reach.length || b.reach[0] < b.far - AGAIN) continue;
          if (b.far > ROUND_ABOUT && (wx || wy)) { const dx = b.x - ex + wx * SIDE, dy = b.z - ey + wy * SIDE; if (dx * wx + dy * wy < SECTOR * Math.hypot(dx, dy)) continue; }
          list.push(b);
        }
        list.sort((p, q) => p.far - q.far);
        let at = 0;
        rows.fill(0);
        for (const b of list) {
          let many = b.reach.length; if (b.reach[many - 1] < b.far - AGAIN) { let low = 0; while (low < many) { const mid = (low + many) >> 1; if (b.reach[mid] >= b.far - AGAIN) low = mid + 1; else many = mid; } }
          many = Math.min(many, n - at);
          const born = jumped ? -1e6 : b.shown === round - 1 ? b.born : now; b.shown = round;
          if (born !== b.born) { b.born = born; for (let i = 15; i < b.data.length; i += STRIDE) b.data[i] = born; }
          for (let i = 0; i < many; i++) { const k = i * STRIDE, row = rowAt(b.data[k] - ex, b.data[k + 2] - ey); from[at + i] = b; which[at + i] = k; inRow[at + i] = row; rows[row + 1]++; }
          at += many;
          if (at >= n) break;
        }
        for (let k = 1; k <= ROWS; k++) rows[k] += rows[k - 1]; // now where each row begins
        const out = numbers.array;
        for (let i = 0; i < at; i++) { const { data } = from[i], k = which[i], to = rows[inRow[i]]++ * STRIDE; for (let q = 0; q < STRIDE; q++) out[to + q] = data[k + q]; }
        from.fill(undefined);
        pictures.instanceCount = at;
        numbers.clearUpdateRanges(); numbers.addUpdateRange(0, at * STRIDE); numbers.needsUpdate = true;
      }
      const flow = (from, to, by) => (from === undefined ? to : from + Math.max(-by, Math.min(by, to - from)));
      return {
        meshes: [away, close], get count() { return pictures.instanceCount; },
        /** Where the ground has no end: squares that came close enough, [[i, j, trees]], and those to forget, [[i, j]]. */
        stock(come, go = []) { for (const [i, j] of go) blocks.delete(key(i, j)); for (const square of come) block(...square); if (come.length) sorted = sorted && [1e9, 0, 0, 0]; },
        /** state: sim.state. view: { eye, target } of the camera; without it every side counts the same. dt: seconds since the last picture; without it everything is where it belongs at once. */
        update({ x, y }, view, dt) {
          const jumped = dt === undefined || !was || Math.hypot(was[0] - x, was[1] - y) > JUMP; was = [x, y];
          uTreesNow.value = now += dt || 0;
          let ex = x, ey = y, wx = 0, wy = 0;
          if (view) { const dx = view.target[0] - view.eye[0], dy = view.target[2] - view.eye[2], l = Math.hypot(dx, dy); if (l > 0.01) { ex = view.eye[0]; ey = view.eye[2]; wx = dx / l; wy = dy / l; } }
          order(x, y, ex, ey, wx, wy, jumped);
          if (!split) { ex = x; ey = y; wx = wy = 0; }
          ex -= wx * CROWN_WIDE; ey -= wy * CROWN_WIDE;
          if (jumped || !seen || Math.hypot(seen[0] - x, seen[1] - y) >= MOVED || Math.hypot(seen[2] - ex, seen[3] - ey) >= MOVED * 2 || !(wx * seen[4] + wy * seen[5] > TURNED || !wx && !wy && !seen[4] && !seen[5])) choose(x, y, ex, ey, wx, wy);
          const at = k => (found.length > k ? found[k][0] - MOVED : Infinity), by = jumped ? Infinity : FLOWS * dt; // no further than there are shapes for
          reach = Math.min(flow(reach, Math.min(farthest, at(most)), by), at(slots)); whole = simple ? Math.min(reach, flow(whole, Math.min(farthest, at(full)), by), at(full + SPARE)) : 1e6;
          uTreesTo.value = { x: reach, y: reach * BUSHES }; uTreesFull.value = whole;
          for (let q = 0; q < slots; q++) close.setVisibleAt(q, q < found.length && (q < most ? found[q][0] <= reach + MOVED : found[q][0] < reach + MOVED));
        },
        has: t => blocks.get(key(cellOf(t.x), cellOf(t.z)))?.trees.includes(t),
        /** The tree whose foot is here, if there is one. */
        find: (x, z) => blocks.get(key(cellOf(x), cellOf(z)))?.trees.find(t => !t.bush && Math.hypot(t.x - x, t.z - z) < 1),
        /** One of the trees has broken off: from now on it is where this matrix puts it. */
        lay(t, where) {
          let q = laid.get(t);
          if (q === undefined) {
            q = slots + nextLaid++ % FALLEN;
            const kind = picture(t, 0.01);
            laid.set(t, q); felled.add(spot(t)); seen = undefined;
            close.setGeometryIdAt(q, placed[kind]); close.setVisibleAt(q, true); close.setColorAt(q, colourOf(t));
          }
          if (nextLaid - FALLEN > [...laid.keys()].indexOf(t)) return; // its place has gone to a later one
          m.copy(where).multiply(tip.makeRotationY(t.turn)).scale({ x: t.tall, y: t.tall, z: t.tall });
          close.setMatrixAt(q, m);
        },
        /** They all stand again. */
        putBack() { felled.clear(); for (const t of laid.keys()) picture(t); laid.clear(); nextLaid = 0; seen = undefined; for (let q = slots; q < all; q++) close.setVisibleAt(q, false); },
        dispose() { pictures.dispose(); close.dispose(); },
      };
      /** Up to where the picture of a tree is seen; without it as at first. Returns its kind. */
      function picture(t, to) { const b = blocks.get(key(cellOf(t.x), cellOf(t.z))), i = b ? b.trees.findIndex(o => spot(o) === spot(t)) : -1; if (i < 0) return ids.indexOf(t.kind); b.data[i * STRIDE + 14] = to ?? b.reach[i]; sorted = undefined; return b.of[i]; }
      function colourOf(t) { return c.set(t.tint[0], t.tint[1], t.tint[2], Math.round(t.tint[3] * 2) / 2 + (t.bush ? 0.25 : 0)); }
      /** Which trees are real shapes. */
      function choose(x, y, ex, ey, wx, wy) {
        seen = [x, y, ex, ey, wx, wy]; uTreesSee.value.set(ex, ey, wx, wy);
        found = []; const ahead = t => { const dx = t.x - ex, dy = t.z - ey; return (dx * wx + dy * wy) / Math.max(Math.hypot(dx, dy), 0.01) > SIDEWAYS; };
        for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const own = blocks.get(key(cellOf(x) + a, cellOf(y) + b)); if (own) own.trees.forEach((t, i) => { if (felled.size && felled.has(spot(t))) return; const far = Math.hypot(t.x - x, t.z - y), d = far / (t.bush ? BUSHES : 1); if (d < farthest + MOVED && (far < ROUND || !wx && !wy || ahead(t))) found.push([d, t, own.of[i]]); }); }
        found.sort((p, q) => p[0] - q[0]);
        for (let q = 0; q < slots && q < found.length; q++) {
          const [, t, kind] = found[q];
          close.setGeometryIdAt(q, (!simple || q < full + SPARE ? placed : plain)[kind]);
          close.setMatrixAt(q, m.makeRotationY(t.turn).scale({ x: t.tall, y: t.tall, z: t.tall }).setPosition(t.x, t.y, t.z));
          close.setColorAt(q, colourOf(t));
        }
      }
    },
  };
}
