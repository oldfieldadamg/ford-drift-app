// The trees and bushes of the off-road park and the mountain roads: real shapes near the car, all in one draw, and a picture that turns to the camera for each one further away, all in another. The look: world/tree-shader.js.
// Grown with EZ-Tree by tools/trees.mjs; where they stand: world/build/park.js and woods.js.
import { BatchedMesh, BufferAttribute, BufferGeometry, Color, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, Matrix4, Mesh, Vector4 } from 'three';
import { eggOf } from '../world/crown.js';

const REACH = 480, BUSHES = 0.5, MOST = { trees: 42, woods: 56, cascades: 30, others: 48, phone: 26 }; // units up to which trees are real shapes, the share of it for bushes, and how many at most: where they stand closer, they reach less far. phone: the leaves of the nearest trees are most of the work there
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
    const egg = eggOf(position, leaf), crown = new Float32Array(points * 3);
    for (let i = 0; i < points; i++) crown.set([egg.mid, 1 / egg.half, 1 / egg.wide], i * 3);
    return { bark, egg, geometry: new BufferGeometry().setAttribute('position', new BufferAttribute(position, 3)).setAttribute('normal', new BufferAttribute(normal, 3, true)).setAttribute('leaf', new BufferAttribute(leaf, 4)).setAttribute('crown', new BufferAttribute(crown, 3))
      .setIndex(new BufferAttribute(new Uint16Array(buffer.slice(start + points * 16, start + points * 16 + corners * 2)), 1)) };
  });
}

const NONE = { meshes: [], update() {}, replant() {}, dispose() {} };
/** surfaces: from createSurfaces(). growth: from core/growth.js. One for the page; place() for each track. */
export function createTrees(surfaces, growth) {
  const uTreesTo = { value: { x: REACH, y: REACH * BUSHES } };
  const known = {}; // for each set of files its shapes and materials
  return {
    /** list: from buildWorld().trees: { x, y, z, kind, tall, turn, tint: [r, g, b, grey 0 to 1], bush }. set: whose kinds these are, see core/growth.js. phone: fewer real shapes. The park, where they stand far apart, does not ask for it. room: how many there may be after replant(). */
    place(list, set = 'trees', phone = false, room = 0) {
      const files = growth(set), most = Math.min(MOST[set] || MOST.others, phone ? MOST.phone : Infinity);
      if (!list?.length && !room || !files) return NONE;
      const { kinds } = files.meta;
      const { shapes, near, far } = known[set] ||= { shapes: readTrees(files), near: surfaces.trees(files.texture, uTreesTo, 'NEAR'), far: surfaces.trees(files.texture, uTreesTo) };
      const pictures = new InstancedBufferGeometry(), n = Math.max(room, list.length), spot = new Float32Array(n * 4), cell = new Float32Array(n * 4), paint = new Float32Array(n * 4), bush = new Float32Array(n * 2), egg = new Float32Array(n * 3), ids = kinds.map(k => k.id);
      let of, blocks, squares;
      pictures.setAttribute('position', new BufferAttribute(new Float32Array([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0]), 3)).setAttribute('normal', new BufferAttribute(new Float32Array(12).fill(0.577), 3)).setIndex([0, 1, 2, 0, 2, 3]);
      // What the graphics card gets: the nearest squares of the map first, because they hide much of what comes after, and no bushes far away.
      const parts = Object.entries({ spot, cell, paint, bush, egg }).map(([name, all]) => { const size = all.length / n, a = new InstancedBufferAttribute(new Float32Array(n * size), size).setUsage(DynamicDrawUsage); pictures.setAttribute(name, a); return { all, size, a }; });
      pictures.instanceCount = 0;
      const away = new Mesh(pictures, far), sum = f => shapes.reduce((v, { geometry }) => v + f(geometry), 0), close = new BatchedMesh(most, sum(g => g.getAttribute('position').count), sum(g => g.getIndex().count), near);
      away.frustumCulled = close.frustumCulled = false; away.renderOrder = close.renderOrder = 0.1; // after everything solid: a graphics card skips leaves that are hidden, but cannot skip what leaves hide
      away.matrixAutoUpdate = false; close.sortObjects = false; close.perObjectFrustumCulled = true;
      const placed = shapes.map(({ geometry }) => close.addGeometry(geometry)), m = new Matrix4(), c = new Vector4();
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
        for (const s of squares) { const many = set !== 'woods' && list.length < 9000 || s.far < SEEN + SIDE * 0.7 + AGAIN ? s.own.length : s.trees; for (let q = 0; q < many; q++, at++) { const i = s.own[q]; for (const { all, size, a } of parts) for (let v = 0; v < size; v++) a.array[at * size + v] = all[i * size + v]; } }
        pictures.instanceCount = at;
        for (const { size, a } of parts) { a.clearUpdateRanges(); a.addUpdateRange(0, at * size); a.needsUpdate = true; }
      }
      return {
        meshes: [away, close], count: n,
        /** Other trees in their place, at most as many as there is room for. */
        replant(next) { list = next.length > n ? next.slice(0, n) : next; seen = sorted = undefined; plant(); },
        /** state: sim.state. */
        update({ x, y }) {
          order(x, y);
          if (seen && Math.hypot(seen[0] - x, seen[1] - y) < MOVED) return;
          seen = [x, y];
          const found = [];
          for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const i of blocks.get(key(x + a * SIDE, y + b * SIDE)) || []) { const t = list[i], d = Math.hypot(t.x - x, t.z - y) / (t.bush ? BUSHES : 1); if (d < REACH + MOVED) found.push([d, i]); }
          found.sort((p, q) => p[0] - q[0]);
          const reach = Math.min(REACH, found.length > most ? found[most][0] - MOVED : REACH);
          uTreesTo.value = { x: reach, y: reach * BUSHES };
          for (let q = 0; q < most; q++) {
            const i = found[q]?.[1], t = list[i];
            close.setVisibleAt(q, !!t);
            if (!t) continue;
            close.setGeometryIdAt(q, placed[of[i]]);
            close.setMatrixAt(q, m.makeRotationY(t.turn).scale({ x: t.tall, y: t.tall, z: t.tall }).setPosition(t.x, t.y, t.z));
            close.setColorAt(q, c.set(t.tint[0], t.tint[1], t.tint[2], Math.round(t.tint[3] * 2) / 2 + (t.bush ? 0.25 : 0)));
          }
        },
        dispose() { pictures.dispose(); close.dispose(); },
      };
    },
  };
}
