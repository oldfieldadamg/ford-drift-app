// Grass, bunch grass and flowers on the picture of a set of trees.
import * as THREE from 'three';
import { CELL } from './bake.js';

export function meadow(show) {
  // grass, bunch grass and flowers, in the empty space above the juniper, the shrub and the sage. The first two are grey: the ground gives them their colour
  [[2, 90, (k, r) => [0.6 + 0.4 * k, 0.6 + 0.4 * k, 0.56 + 0.32 * k].map(v => v * (0.82 + 0.18 * r)), 0.92], [3, 60, (k, r) => [0.62 + 0.38 * k, 0.6 + 0.36 * k, 0.55 + 0.3 * k].map(v => v * (0.8 + 0.2 * r)), 1], [0, 40, (k, r) => [0.24 + 0.16 * k, 0.34 + 0.2 * k, 0.13 + 0.05 * k].map(v => v * (0.8 + 0.2 * r)), 0.8]].forEach(([column, blades, colour, most], kind) => {
    let seed = 7 + kind * 31; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, points = [], paint = [], add = (p, c) => { points.push(...p); paint.push(...c); };
    for (let b = 0; b < blades; b++) {
      const x0 = (rnd() - 0.5) * (kind === 1 ? 0.35 : 1.1), lean = (rnd() - 0.5) * (kind === 1 ? 1.3 : 0.45), tall = most * (0.45 + 0.55 * rnd()) * (1 - 0.35 * Math.abs(x0)), w = 0.011 + 0.01 * rnd(), r = rnd(), z = rnd(), at = (k, side) => [x0 + lean * tall * k * k + side * w * (1 - k ** 2), tall * k, z];
      for (let q = 0; q < 5; q++) { const a = q / 5, c = (q + 1) / 5; for (const [k, side] of [[a, -1], [a, 1], [c, 1], [a, -1], [c, 1], [c, -1]]) add(at(k, side), colour(k, r)); }
      const [hx, hy] = at(1, 0);
      if (kind === 2 && b % 2 || kind === 1 && b % 5 === 0) { const c = kind === 1 ? [1, 0.93, 0.72] : [[0.98, 0.97, 0.93], [0.98, 0.8, 0.2], [0.62, 0.5, 0.86]][Math.floor(rnd() * 3)], R = kind === 1 ? 0.018 : 0.042; for (let q = 0; q < 7; q++) { const u = q / 7 * 6.283, v = (q + 1) / 7 * 6.283, tallen = kind === 1 ? 2.6 : 0.75; add([hx, hy, 1.1], c.map(t => t * 0.85)); add([hx + R * Math.cos(u), hy + R * tallen * Math.sin(u), 1.1], c); add([hx + R * Math.cos(v), hy + R * tallen * Math.sin(v), 1.1], c); } }
    }
    const g = new THREE.BufferGeometry(), scene = new THREE.Scene(), camera = new THREE.OrthographicCamera(-0.8, 0.8, 1, 0, 0.1, 10); camera.position.z = 5;
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(points), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(paint), 3));
    scene.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }))); show(scene, camera, column * CELL + 3, 642, CELL - 6, 156);
  });
}
