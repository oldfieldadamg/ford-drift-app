// Grass, bunch grass and flowers around the car in the off-road park, ferns and long grass on the mountain roads: a square of small pictures that goes along with it. Each spot of the ground always has the same one, so nothing jumps.
// The pictures are in data/trees.webp (tools/trees/page.js), what grows where says parkGrass() in world/build/park.js and underwood() in woods.js, the look is GRASS in world/tree-shader.js. One draw.
import { BufferAttribute, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, Mesh } from 'three';

const SIDE = 66, GAP = 10.17, REACH = 325, STEP = 3; // spots along a side, units between them, how far they are seen, and how many spots the car goes before the next ones are planted
const PICTURES = { woods: [0, 1, 2, 3], others: [2, 3, 0] }, EDGE = 3 / 1024, HIGH = 156 / 1024, TOP = 642 / 1024; // column of each kind on the picture
const hash = (i, j, k) => { const v = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };

const NONE = { meshes: [], update() {}, dispose() {} };
export function createGrass(surfaces, growth) {
  const uTreesTo = { value: { x: REACH, y: REACH } };
  const materials = {};
  return {
    /** grows: (x, y, chance) => undefined or { kind, high: units, tint: [r, g, b] }; kinds in the park: 0 grass, 1 bunch grass, 2 flowers; in the woods: 0 fern, 1 long grass, 2 bamboo grass, 3 silver grass, height: (x, y) => units. */
    place(grows, height, set = 'trees') {
      const files = growth(set);
      if (!grows || !files) return NONE;
      const material = materials[set] ||= surfaces.trees(files.texture, { uTreesTo }, 'GRASS');
      const n = SIDE * SIDE, g = new InstancedBufferGeometry(), made = (size, v) => new InstancedBufferAttribute(new Float32Array(n * size).fill(v), size).setUsage(DynamicDrawUsage), spot = made(4, 0), cell = made(4, 0), paint = made(4, 0), bush = made(2, 1);
      g.setAttribute('position', new BufferAttribute(new Float32Array([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0]), 3)).setAttribute('normal', new BufferAttribute(new Float32Array(12).fill(0.577), 3)).setIndex([0, 1, 2, 0, 2, 3]);
      Object.entries({ spot, cell, paint, bush }).forEach(([name, a]) => g.setAttribute(name, a));
      for (let i = 0; i < n; i++) bush.array[i * 2 + 1] = HIGH / 0.375;
      g.instanceCount = n;
      const mesh = new Mesh(g, material), who = new Int32Array(n * 2).fill(1 << 30);
      mesh.frustumCulled = false; mesh.renderOrder = 0.1; mesh.matrixAutoUpdate = false; mesh.receiveShadow = true;
      let ci, cj;
      function plant(i, j) {
        const at = ((j % SIDE + SIDE) % SIDE) * SIDE + (i % SIDE + SIDE) % SIDE;
        if (who[at * 2] === i && who[at * 2 + 1] === j) return;
        who[at * 2] = i; who[at * 2 + 1] = j;
        const x = (i + hash(i, j, 1)) * GAP, y = (j + hash(i, j, 2)) * GAP, it = grows(x, y, hash(i, j, 3));
        if (!it) { spot.array[at * 4 + 3] = 0; return; }
        const left = (PICTURES[set] || PICTURES.others)[it.kind] / 4 + EDGE, right = left + 0.25 - 2 * EDGE, flip = hash(i, j, 4) < 0.5;
        spot.array.set([x, height(x, y) - 0.3, y, it.high * (0.7 + 0.6 * hash(i, j, 5))], at * 4);
        cell.array.set([flip ? right : left, flip ? left : right, TOP, 1.6], at * 4);
        const k = 0.88 + 0.24 * hash(i, j, 6); paint.array.set([it.tint[0] * k, it.tint[1] * k, it.tint[2] * k, 0], at * 4);
      }
      return {
        meshes: [mesh],
        /** state: sim.state. */
        update({ x, y }) {
          const i = Math.floor(x / GAP), j = Math.floor(y / GAP);
          if (ci !== undefined && Math.max(Math.abs(i - ci), Math.abs(j - cj)) < STEP) return;
          ci = i; cj = j;
          for (let b = -SIDE / 2; b < SIDE / 2; b++) for (let a = -SIDE / 2; a < SIDE / 2; a++) plant(i + a, j + b);
          for (const a of [spot, cell, paint]) a.needsUpdate = true;
        },
        dispose() { g.dispose(); },
      };
    },
  };
}
