// Grass, bunch grass and flowers in the off-road park, ferns and long grass on the mountain roads: small pictures in the part of the ground that the camera looks at, thick near it and thinner the further away. Each spot of the ground always has the same one, so nothing jumps, and each is seen up to a distance of its own, so no edge goes along with the car.
// The pictures are in data/trees.webp (tools/trees/page.js), what grows where says parkGrass() in world/build/park.js and underwood() in woods.js, the look is GRASS in world/tree-shader.js. One draw.
import { BufferAttribute, DynamicDrawUsage, InstancedBufferGeometry, InstancedInterleavedBuffer, InterleavedBufferAttribute, Mesh } from 'three';

const GAP = 10.17, NEAREST = 330, REACH = 900, BESIDE = 60; // units between the spots; up to where all of them are seen and the last of them; so close to the camera they are there on all sides
const SECTOR = Math.cos(62 / 57.3), TURNED = Math.cos(5 / 57.3), STEP = 1.5 * GAP, SPARE = 25; // the part of the circle ahead of the camera, to either side; after which turn and how many units it is looked through again
const MOST = 4600, SIDE = 184, WORK = 1.2, JUMP = 400, STRIDE = 16; // tufts at once, spots along a side of the square that is remembered, ms for new ones in each picture, units further than anything drives between two pictures, numbers for each tuft
const PICTURES = { woods: [0, 1, 2, 3], others: [2, 3, 0] }, EDGE = 3 / 1024, HIGH = 156 / 1024, TOP = 642 / 1024; // column of each kind on the picture
const hash = (i, j, k) => { const v = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };
let around; // [i, j, units] of the spots around the camera, the nearest first
function circle() {
  const most = Math.ceil(REACH / GAP) + 1, list = [];
  for (let i = -most; i <= most; i++) for (let j = -most; j <= most; j++) { const d = Math.hypot(i, j) * GAP; if (d < REACH + GAP) list.push([i, j, d]); }
  return Float32Array.from(list.sort((p, q) => p[2] - q[2]).flat());
}

const NONE = { meshes: [], update() {}, dispose() {} };
export function createGrass(surfaces, growth) {
  const uTreesTo = { value: { x: REACH, y: REACH } }, uTreesNow = { value: 0 };
  const materials = {};
  return {
    /** grows: (x, y, chance) => undefined or { kind, high: units, tint: [r, g, b] }; kinds in the park: 0 grass, 1 bunch grass, 2 flowers; in the woods: 0 fern, 1 long grass, 2 bamboo grass, 3 silver grass, height: (x, y) => units. */
    place(grows, height, set = 'trees') {
      const files = growth(set);
      if (!grows || !files) return NONE;
      const material = materials[set] ||= surfaces.trees(files.texture, { uTreesTo, uTreesNow }, 'GRASS');
      const n = SIDE * SIDE, g = new InstancedBufferGeometry(), numbers = new InstancedInterleavedBuffer(new Float32Array(MOST * STRIDE), STRIDE).setUsage(DynamicDrawUsage);
      g.setAttribute('position', new BufferAttribute(new Float32Array([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0]), 3)).setAttribute('normal', new BufferAttribute(new Float32Array(12).fill(0.577), 3)).setIndex([0, 1, 2, 0, 2, 3]);
      Object.entries({ spot: 0, cell: 4, paint: 8, bush: 12 }).forEach(([name, at]) => g.setAttribute(name, new InterleavedBufferAttribute(numbers, 4, at)));
      g.instanceCount = 0;
      const mesh = new Mesh(g, material), who = new Int32Array(n * 2).fill(1 << 30), known = new Float32Array(n * STRIDE), there = new Uint32Array(n); // there: in which round it was drawn last
      mesh.frustumCulled = false; mesh.renderOrder = 0.1; mesh.matrixAutoUpdate = false; mesh.receiveShadow = true;
      around ||= circle();
      let was, last, now = 0, round = 1, missing = false;
      const reachOf = (i, j) => NEAREST + (REACH - NEAREST) * hash(i, j, 7);
      function plant(i, j, at) {
        who[at * 2] = i; who[at * 2 + 1] = j; there[at] = 0;
        const x = (i + hash(i, j, 1)) * GAP, y = (j + hash(i, j, 2)) * GAP, it = grows(x, y, hash(i, j, 3)), to = at * STRIDE;
        if (!it) { known[to + 3] = 0; return; }
        const left = (PICTURES[set] || PICTURES.others)[it.kind] / 4 + EDGE, right = left + 0.25 - 2 * EDGE, flip = hash(i, j, 4) < 0.5, k = 0.88 + 0.24 * hash(i, j, 6);
        known.set([x, height(x, y) - 0.3, y, it.high * (0.7 + 0.6 * hash(i, j, 5)), flip ? right : left, flip ? left : right, TOP, 1.6, it.tint[0] * k, it.tint[1] * k, it.tint[2] * k, 0, 1, HIGH / 0.375, reachOf(i, j), -1e6], to);
      }
      /** Goes through the spots that the camera sees. What the ground is like at a new one takes time, so that has a limit; what is missing then comes with the next pictures. */
      function look(x, y, wx, wy, jumped) {
        const ci = Math.floor(x / GAP), cj = Math.floor(y / GAP), until = jumped ? Infinity : performance.now() + WORK;
        let at = 0, made = 0; missing = false; round++;
        for (let q = 0; q < around.length && at < MOST; q += 3) {
          const a = around[q], b = around[q + 1], d = around[q + 2];
          if (d > BESIDE && (wx || wy) && (a * wx + b * wy) * GAP < SECTOR * d) continue;
          const i = ci + a, j = cj + b, k = ((j % SIDE + SIDE) % SIDE) * SIDE + (i % SIDE + SIDE) % SIDE, there0 = who[k * 2] === i && who[k * 2 + 1] === j;
          if (!there0) {
            if (d > NEAREST && reachOf(i, j) < d - SPARE) continue;
            if (missing || (++made & 7) === 0 && performance.now() > until) { missing = true; continue; }
            plant(i, j, k);
          }
          const from = k * STRIDE; if (!known[from + 3] || known[from + 14] < d - SPARE) continue;
          if (there[k] !== round - 1) known[from + 15] = jumped ? -1e6 : now;
          there[k] = round;
          for (let v = 0, to = at * STRIDE; v < STRIDE; v++) numbers.array[to + v] = known[from + v];
          at++;
        }
        g.instanceCount = at;
        numbers.clearUpdateRanges(); numbers.addUpdateRange(0, at * STRIDE); numbers.needsUpdate = true;
      }
      return {
        meshes: [mesh],
        /** state: sim.state. view: { eye, target } of the camera; without it, all around the car. dt: seconds since the last picture; without it everything is there at once. */
        update({ x, y }, view, dt) {
          uTreesNow.value = now += dt || 0;
          let wx = 0, wy = 0;
          if (view) { const dx = view.target[0] - view.eye[0], dy = view.target[2] - view.eye[2], l = Math.hypot(dx, dy); x = view.eye[0]; y = view.eye[2]; if (l > 0.01) { wx = dx / l; wy = dy / l; } }
          const jumped = dt === undefined || !was || Math.hypot(was[0] - x, was[1] - y) > JUMP; was = [x, y];
          if (!jumped && !missing && Math.hypot(last[0] - x, last[1] - y) < STEP && (wx * last[2] + wy * last[3] > TURNED || !wx && !wy && !last[2] && !last[3])) return;
          last = [x, y, wx, wy]; look(x, y, wx, wy, jumped);
        },
        dispose() { g.dispose(); },
      };
    },
  };
}
