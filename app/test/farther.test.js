// Scenery that is drawn further where the camera looks, and comes in without a jump: render/trees.js, render/grass.js, world/endless/. How much still jumps in pictures of the game: tools/pop-in.mjs.
import fs from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { endlessTrack } from '../src/physics/endless.js';
import { createGrass } from '../src/render/grass.js';
import { createTrees } from '../src/render/trees.js';
import { createGround } from '../src/world/endless/ground.js';
import { lookOf, propsOf } from '../src/world/endless/look.js';

const M = 10.17, files = set => { const meta = JSON.parse(fs.readFileSync(new URL(`../data/${set}.json`, import.meta.url))), { buffer } = Uint8Array.from(fs.readFileSync(new URL(`../data/${set}.bin`, import.meta.url))); return { meta, buffer }; };
const looking = (x, y, a) => ({ eye: [x, 40, y], target: [x + Math.cos(a) * 100, 30, y + Math.sin(a) * 100] });
/** What the graphics card gets of a mesh of tufts or pictures: [x, z, reach, since when]. */
const drawn = mesh => { const { array } = mesh.geometry.getAttribute('spot').data, stride = mesh.geometry.getAttribute('spot').data.stride; return Array.from({ length: mesh.geometry.instanceCount }, (_, i) => ({ x: array[i * stride], z: array[i * stride + 2], reach: array[i * stride + 14], born: array[i * stride + 15] })); };
const ahead = (list, at, a) => list.map(t => (t.x - at) * Math.cos(a) + t.z * Math.sin(a));

test('grass reaches much further ahead of the camera than behind it, and turns with the camera', () => {
  const grass = createGrass({ trees: () => ({}) }, () => ({})).place(() => ({ kind: 0, high: 5, tint: [1, 1, 1] }), () => 0);
  for (const a of [0, 2]) {
    grass.update({ x: 0, y: 0 }, looking(0, 0, a)); const far = ahead(drawn(grass.meshes[0]), 0, a);
    assert.ok(Math.max(...far) > 800, `${Math.max(...far)} units ahead`); assert.ok(Math.min(...far) > -75, `${Math.min(...far)} units behind`);
  }
});

test('grass comes in where it cannot be seen yet: beyond its own reach, or from nothing after a turn', () => {
  const grass = createGrass({ trees: () => ({}) }, () => ({})).place(() => ({ kind: 0, high: 5, tint: [1, 1, 1] }), () => 0);
  grass.update({ x: 0, y: 0 }, looking(0, 0, 0)); let now = 0;
  const known = new Set(drawn(grass.meshes[0]).map(t => `${t.x} ${t.z}`));
  for (let k = 1; k <= 200; k++) {
    now += 1 / 60; const x = k * 3; grass.update({ x, y: 0 }, looking(x, 0, k * 0.004), 1 / 60);
    for (const t of drawn(grass.meshes[0])) { const id = `${t.x} ${t.z}`; if (known.has(id)) continue; known.add(id); assert.ok(Math.hypot(t.x - x, t.z) > t.reach - 1 || t.born > now - 0.02, `a tuft ${Math.hypot(t.x - x, t.z).toFixed(0)} units away, seen up to ${t.reach.toFixed(0)}, was there at once`); }
  }
});

test('trees: every one around the truck, far away only those ahead, and a turn of the camera fades the others in', () => {
  const list = Array.from({ length: 10000 }, (_, i) => ({ x: (i % 100 - 50) * 160, y: 0, z: (Math.floor(i / 100) - 50) * 160, kind: 'pine', tall: 100, turn: 0, tint: [1, 1, 1, 0], seen: 7000 }));
  const trees = createTrees({ trees: () => ({}) }, () => files('trees')).place(list, 'trees'), [pictures] = trees.meshes;
  trees.update({ x: 0, y: 0 }, looking(0, 0, 0)); let all = drawn(pictures);
  assert.ok(Math.max(...all.map(t => t.x)) > 6000); assert.ok(Math.min(...all.map(t => t.x)) > -4500);
  assert.equal(all.filter(t => Math.hypot(t.x, t.z) < 2500).length, list.filter(t => Math.hypot(t.x, t.z) < 2500).length, 'all around');
  const before = new Set(all.map(t => `${t.x} ${t.z}`)); trees.update({ x: 0, y: 0 }, looking(0, 0, 2), 1 / 60); all = drawn(pictures);
  const fresh = all.filter(t => !before.has(`${t.x} ${t.z}`)); assert.ok(fresh.length > 100); for (const t of fresh) assert.ok(t.born > 0, 'fades in from now on');
});

test('the pictures of trees come nearest first, whatever square they stand in, because the near ones hide the others', () => {
  const at = i => Math.abs(Math.sin(i * 91.7) * 43758.5) % 1, list = Array.from({ length: 6000 }, (_, i) => ({ x: (at(i) - 0.5) * 9000, y: 0, z: (at(i + 0.5) - 0.5) * 9000, kind: i % 2 ? 'pine' : 'spruce', tall: 100, turn: i, tint: [1, 1, 1, 0] }));
  const trees = createTrees({ trees: () => ({}) }, () => files('trees')).place(list, 'woods'), [pictures, close] = trees.meshes;
  for (const x of [0, 700]) {
    trees.update({ x: x + 60, y: 0 }, looking(x, 0, 1)); const far = drawn(pictures).map(t => Math.hypot(t.x - x, t.z));
    assert.ok(far.length > 2000); assert.equal(new Set(drawn(pictures).map(t => `${t.x} ${t.z}`)).size, far.length, 'each once');
    for (let i = 1; i < far.length; i++) assert.ok(far[i] > far[i - 1] - 25, `${far[i]} units away comes after ${far[i - 1]}`);
  }
  assert.ok(close.renderOrder < pictures.renderOrder, 'real shapes before pictures');
});

test('the distance up to which trees have all their leaves never jumps while the truck drives', () => {
  let own; const trees = createTrees({ trees: (_, uniforms, what) => { if (what === 'NEAR') own = uniforms; return {}; } }, () => files('trees')), at = i => Math.abs(Math.sin(i * 91.7) * 43758.5) % 1;
  const wood = trees.place(Array.from({ length: 3000 }, (_, i) => ({ x: at(i) * 4000, y: 0, z: (at(i + 0.5) - 0.5) * 900, kind: 'pine', tall: 100, turn: 0, tint: [1, 1, 1, 0] })), 'trees');
  wood.update({ x: 600, y: 0 }, looking(600, 0, 0)); let was = own.uTreesTo.value.x, whole = own.uTreesFull.value;
  for (let x = 606; x < 3000; x += 6) { wood.update({ x, y: 0 }, looking(x, 0, 0), 1 / 60); const v = own.uTreesTo.value.x, w = own.uTreesFull.value; assert.ok(v - was < 7 && w - whole < 7, `${was} to ${v}, ${whole} to ${w} at ${x}`); assert.ok(v > 100); was = v; whole = w; }
});

test('logs and rocks of the endless ground stand up to 400 m ahead of the camera, also right after it turned', () => {
  for (const id of ['endlessdunes', 'endlesstrail', 'endlessrockies']) {
    const land = endlessTrack(id, 5).endless, heights = land.drawn || land.height, [x0, z0] = land.start, s0 = land.near?.(x0, z0)?.s, place = d => (id === 'endlesstrail' ? land.place(s0 + d) : [x0 + d, z0]);
    const ground = createGround({ height: heights, look: lookOf(land), fine: () => false, props: { cell: land.cellWide, fill: propsOf(land) } }, {}, [x0, z0]);
    let most = 0;
    for (let d = 0; d < 600; d += 10) {
      const [x, z] = place(d), [u, v] = place(d + 20), a = Math.atan2(v - z, u - x) + (d > 300 ? 2 : 0); ground.update({ x: x * M, y: z * M, z: 0 }, looking(x * M, z * M, a)); while (ground.work(50));
      if (d % 50) continue;
      const cells = [...ground.cells.values()], C = land.cellWide, fill = propsOf(land); most = Math.max(most, cells.filter(c => c.slot !== undefined).length);
      let bare = 0, nearest = 1e9; for (let i = Math.floor((x - 400) / C); i <= (x + 400) / C; i++) for (let j = Math.floor((z - 400) / C); j <= (z + 400) / C; j++) {
        const r = Math.hypot(Math.max(i * C - x, 0, x - (i + 1) * C), Math.max(j * C - z, 0, z - (j + 1) * C)), on = ((i + 0.5) * C - x) * Math.cos(a) + ((j + 0.5) * C - z) * Math.sin(a);
        if (r < 400 && (r < 160 || on > r * 0.5) && !ground.cells.has(i * 65536 + j) && fill(i, j)?.position.length) { bare++; nearest = Math.min(nearest, r); }
      }
      assert.equal(bare, 0, `${id}: nothing drawn ${nearest.toFixed(0)} m away where things stand, after ${d} m`);
      const far = cells.map(c => ((c.i + 0.5) * C - x) * Math.cos(a) + ((c.j + 0.5) * C - z) * Math.sin(a));
      assert.ok(Math.max(...far) > 370, `${id}: ${Math.max(...far)} m ahead`);
    }
    assert.ok(id === 'endlessdunes' || most > 60, `${most} squares with things on them`);
  }
});
