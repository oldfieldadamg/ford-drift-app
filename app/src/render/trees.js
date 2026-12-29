// The trees and bushes of the off-road park and the mountain roads: real shapes near the car, all in one draw, and a picture that turns to the camera for each one further away, all in another. The look: world/tree-shader.js.
// The nearest have every leaf, those behind them a third of the bunches, each larger (simpler()), and where that is so the camera decides who gets one: nothing behind it does.
// Grown with EZ-Tree by tools/trees.mjs; where they stand: world/build/park.js and woods.js.
import { BatchedMesh, BufferAttribute, BufferGeometry, Color, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, Matrix4, Mesh, Vector4 } from 'three';
import { eggOf } from '../world/crown.js';
import { ROUND, SIDEWAYS } from '../world/tree-shader.js';

const REACH = 480, BUSHES = 0.5, MOST = { woods: 56, others: 48, phone: 26 }; // units up to which trees are real shapes, the share of it for bushes, and how many at most: where they stand closer, they reach less far. phone: the leaves of the nearest trees are most of the work there
const SPLIT = { trees: { full: 18, simple: 42, phone: [14, 38] }, cascades: { full: 18, simple: 50, phone: [14, 44] }, rockies: { full: 20, simple: 56, phone: [16, 48] } }, WIDE_REACH = 590; // the park and the Endless Trail: how many have every leaf and how many a third, and up to where
const SIGHT = { trees: 17000, cascades: 17000, rockies: 14000 }; // the park is so large that trees beyond this are a few pixels high: the ground below them has the colour of a forest
const TURNED = Math.cos(8 / 57.3); // the camera may turn this far before the choice is made again
const SEEN = 1700, AGAIN = 300; // bushes are drawn up to here; after how many units the pictures are put in order again
const MOVED = 12; // the car has to go this far before that is looked at again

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

const NONE = { meshes: [], update() {}, replant() {}, dispose() {} };
/** surfaces: from createSurfaces(). growth: from core/growth.js. One for the page; place() for each track. */
export function createTrees(surfaces, growth) {
  const known = {}; // for each set of files its shapes, materials and numbers: two sets on one track do not reach equally far
  const setUp = files => { const uniforms = { uTreesTo: { value: { x: REACH, y: REACH * BUSHES } }, uTreesSee: { value: new Vector4() }, uTreesFull: { value: 1e6 } }; return { ...uniforms, shapes: readTrees(files), near: surfaces.trees(files.texture, uniforms, 'NEAR'), far: surfaces.trees(files.texture, uniforms) }; };
  return {
    /** list: from buildWorld().trees: { x, y, z, kind, tall, turn, tint: [r, g, b, grey 0 to 1], bush }. set: whose kinds these are, see core/growth.js. phone: fewer real shapes. The park, where they stand far apart, does not ask for it. room: how many there may be after replant(). */
    place(list, set = 'trees', phone = false, room = 0) {
      const files = growth(set), split = SPLIT[set], [full, simple] = split ? (phone ? split.phone : [split.full, split.simple]) : [Math.min(MOST[set] || MOST.others, phone ? MOST.phone : Infinity), 0], most = full + simple, farthest = split ? WIDE_REACH : REACH;
      if (!list?.length && !room || !files) return NONE;
      const { kinds } = files.meta;
      const { shapes, near, far, uTreesTo, uTreesSee, uTreesFull } = known[set] ||= setUp(files);
      const simples = split ? (known[set].simples ||= shapes.map(({ geometry }) => simpler(geometry))) : [];
      const pictures = new InstancedBufferGeometry(), n = Math.max(room, list.length), spot = new Float32Array(n * 4), cell = new Float32Array(n * 4), paint = new Float32Array(n * 4), bush = new Float32Array(n * 2), egg = new Float32Array(n * 3), ids = kinds.map(k => k.id);
      let of, blocks, squares;
      pictures.setAttribute('position', new BufferAttribute(new Float32Array([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0]), 3)).setAttribute('normal', new BufferAttribute(new Float32Array(12).fill(0.577), 3)).setIndex([0, 1, 2, 0, 2, 3]);
      // What the graphics card gets: the nearest squares of the map first, because they hide much of what comes after, and no bushes far away.
      const parts = Object.entries({ spot, cell, paint, bush, egg }).map(([name, all]) => { const size = all.length / n, a = new InstancedBufferAttribute(new Float32Array(n * size), size).setUsage(DynamicDrawUsage); pictures.setAttribute(name, a); return { all, size, a }; });
      pictures.instanceCount = 0;
      const away = new Mesh(pictures, far), sum = f => [...shapes.map(s => s.geometry), ...simples].reduce((v, geometry) => v + f(geometry), 0), close = new BatchedMesh(most, sum(g => g.getAttribute('position').count), sum(g => g.getIndex().count), near);
      away.frustumCulled = close.frustumCulled = false; away.renderOrder = close.renderOrder = 0.1; // after everything solid: a graphics card skips leaves that are hidden, but cannot skip what leaves hide
      away.matrixAutoUpdate = false; close.sortObjects = false; close.perObjectFrustumCulled = true;
      const placed = shapes.map(({ geometry }) => close.addGeometry(geometry)), plain = simples.map(g => close.addGeometry(g)), m = new Matrix4(), c = new Vector4();
      for (let i = 0; i < most; i++) { close.addInstance(placed[0]); close.setVisibleAt(i, false); close.setColorAt(i, new Color()); }
      const SIDE = 600, key = (x, z) => Math.floor(x / SIDE) * 4096 + Math.floor(z / SIDE); // so that not every tree has to be asked
      function plant() {
        of = list.map(t => ids.indexOf(t.kind));
        list.forEach((t, i) => {
          const k = of[i], { wide, high, share } = kinds[k], left = k % 4 / 4, flip = Math.sin(t.turn) < 0;
          spot.set([t.x, t.y, t.z, t.tall * high], i * 4); // the picture is a little higher than the tree
          cell.set([left + (flip ? 0.249 : 0.001), left + (flip ? 0.001 : 0.249), 0.25 + (k >> 2) * 0.375 + 0.375 * (1 - share), wide * 2 / high], i * 4);
          paint.set(t.tint, i * 4); bush.set([t.bush ? 1 : 0, share], i * 2);
          const e = shapes[k].egg; egg.set([e.mid / high, e.half / high, e.wide / high], i * 3);
        });
        blocks = new Map();
        list.forEach((t, i) => { const k = key(t.x, t.z); blocks.has(k) ? blocks.get(k).push(i) : blocks.set(k, [i]); });
        squares = [...blocks].map(([k, own]) => ({ x: (Math.floor(k / 4096) + 0.5) * SIDE, z: (k % 4096 + 0.5) * SIDE, own: own.sort((a, b) => !!list[a].bush - !!list[b].bush), trees: own.filter(i => !list[i].bush).length }));
      }
      plant();
      let seen, sorted;
      function order(x, y) {
        if (sorted && Math.hypot(sorted[0] - x, sorted[1] - y) < AGAIN) return;
        sorted = [x, y];
        for (const s of squares) s.far = Math.hypot(s.x - x, s.z - y);
        squares.sort((a, b) => a.far - b.far);
        let at = 0;
        for (const s of squares) { if (s.far > (SIGHT[set] || Infinity)) break; const many = set !== 'woods' && list.length < 9000 || s.far < SEEN + SIDE * 0.7 + AGAIN ? s.own.length : s.trees; for (let q = 0; q < many; q++, at++) { const i = s.own[q]; for (const { all, size, a } of parts) for (let v = 0; v < size; v++) a.array[at * size + v] = all[i * size + v]; } }
        pictures.instanceCount = at; away.visible = at > 0;
        for (const { size, a } of parts) { a.clearUpdateRanges(); a.addUpdateRange(0, at * size); a.needsUpdate = true; }
      }
      return {
        meshes: [away, close], count: n,
        /** Other trees in their place, at most as many as there is room for. */
        replant(next) { list = next.length > n ? next.slice(0, n) : next; seen = sorted = undefined; plant(); },
        /** state: sim.state. view: { eye, target } of the camera; without it every side counts the same. */
        update({ x, y }, view) {
          order(x, y);
          let ex = x, ey = y, wx = 0, wy = 0;
          if (split && view) { const dx = view.target[0] - view.eye[0], dy = view.target[2] - view.eye[2], l = Math.hypot(dx, dy); if (l > 0.01) { ex = view.eye[0]; ey = view.eye[2]; wx = dx / l; wy = dy / l; } }
          if (seen && Math.hypot(seen[0] - x, seen[1] - y) < MOVED && Math.hypot(seen[2] - ex, seen[3] - ey) < MOVED * 2 && (wx * seen[4] + wy * seen[5] > TURNED || !wx && !wy && !seen[4] && !seen[5])) return;
          seen = [x, y, ex, ey, wx, wy];
          const found = [], ahead = t => { const dx = t.x - ex, dy = t.z - ey; return (dx * wx + dy * wy) / Math.max(Math.hypot(dx, dy), 0.01) > SIDEWAYS; };
          for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const i of blocks.get(key(x + a * SIDE, y + b * SIDE)) || []) { const t = list[i], far = Math.hypot(t.x - x, t.z - y), d = far / (t.bush ? BUSHES : 1); if (d < farthest + MOVED && (far < ROUND || !wx && !wy || ahead(t))) found.push([d, i]); }
          found.sort((p, q) => p[0] - q[0]);
          const reach = Math.min(farthest, found.length > most ? found[most][0] - MOVED : farthest), whole = simple ? Math.min(reach, found.length > full ? found[full][0] - MOVED : reach) : 1e6;
          uTreesTo.value = { x: reach, y: reach * BUSHES }; uTreesFull.value = whole; uTreesSee.value.set(ex, ey, wx, wy);
          for (let q = 0; q < most; q++) {
            const i = found[q]?.[1], t = list[i];
            close.setVisibleAt(q, !!t);
            if (!t) continue;
            close.setGeometryIdAt(q, (q < full ? placed : plain)[of[i]]);
            close.setMatrixAt(q, m.makeRotationY(t.turn).scale({ x: t.tall, y: t.tall, z: t.tall }).setPosition(t.x, t.y, t.z));
            close.setColorAt(q, c.set(t.tint[0], t.tint[1], t.tint[2], Math.round(t.tint[3] * 2) / 2 + (t.bush ? 0.25 : 0)));
          }
        },
        dispose() { pictures.dispose(); close.dispose(); },
      };
    },
  };
}
