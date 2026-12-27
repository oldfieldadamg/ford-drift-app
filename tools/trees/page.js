// Runs in the browser for tools/trees.mjs: grows the trees with EZ-Tree, makes them light, and takes the picture of each that stands in for it far away.
import * as THREE from 'three';
import { SEEN, skyOf } from './shade.js';
import { Tree, TreePreset } from 'ez-tree';
import { getLeafTexture } from 'ez-tree-textures';

const LEAF = ['ash', 'aspen', 'oak', 'pine'], CELL = 256, TALL = 384, OVER = 3; // the picture: a row of twigs, then two rows of whole trees; drawn OVER times larger and made small later
/** leaves: per place where one grows (EZ-Tree draws each twig as two crossed squares). bark: colour. drawn: how many levels of branches keep their wood. round: how much the light falls on it as on a ball. */
const TREES = [
  { id: 'pine', from: 'Pine Medium', seed: 13977, branch: { children: { 0: 50 }, length: { 0: 50, 1: 15 }, sections: { 0: 6, 1: 3 }, segments: { 0: 5 }, start: { 1: 0.22 } }, leaves: { count: 3, size: 8.2, sizeVariance: 0.3, start: 0.12 }, bark: [0.33, 0.24, 0.17], drawn: 0 },
  { id: 'spruce', from: 'Pine Large', seed: 4127, branch: { children: { 0: 50 }, length: { 0: 60, 1: 12 }, angle: { 1: 118 }, sections: { 0: 6, 1: 3 }, segments: { 0: 5 }, start: { 1: 0.05 } }, leaves: { count: 3, size: 8.4, sizeVariance: 0.3, start: 0.1 }, bark: [0.3, 0.23, 0.18], drawn: 0 },
  { id: 'aspen', from: 'Aspen Medium', seed: 18020, branch: { children: { 0: 13, 1: 2 }, sections: { 0: 6, 1: 2, 2: 2 }, segments: { 0: 5, 1: 3, 2: 3 }, start: { 1: 0.38 } }, leaves: { count: 3, size: 7.4 }, bark: [0.8, 0.79, 0.72], drawn: 1 },
  { id: 'oak', from: 'Oak Medium', seed: 35729, branch: { levels: 2, children: { 0: 8, 1: 4 }, sections: { 0: 4, 1: 3, 2: 2 }, segments: { 0: 5, 1: 3, 2: 3 }, length: { 0: 16, 1: 13, 2: 11 }, start: { 1: 0.3 } }, leaves: { count: 3, size: 8.4 }, bark: [0.34, 0.28, 0.22], drawn: 1 },
  { id: 'juniper', from: 'Oak Medium', seed: 811, branch: { levels: 2, children: { 0: 8, 1: 3 }, sections: { 0: 4, 1: 3, 2: 2 }, segments: { 0: 5, 1: 3, 2: 3 }, length: { 0: 9, 1: 9, 2: 7 }, start: { 1: 0.12 }, gnarliness: { 0: 0.25, 1: 0.2, 2: 0.1 } }, leaves: { type: 'pine', count: 3, size: 7.4 }, bark: [0.46, 0.38, 0.31], drawn: 1 },
  { id: 'snag', from: 'Oak Medium', seed: 77, branch: { levels: 2, children: { 0: 8, 1: 3 }, sections: { 0: 5, 1: 4, 2: 3 }, segments: { 0: 5, 1: 3, 2: 3 }, length: { 0: 30, 1: 9, 2: 6 }, start: { 1: 0.35 }, gnarliness: { 0: 0.06, 1: 0.25, 2: 0.2 } }, leaves: { count: 0, size: 0 }, bark: [0.6, 0.57, 0.52], drawn: 2 },
  { id: 'shrub', from: 'Bush 1', seed: 45590, branch: { levels: 2, children: { 0: 9, 1: 2 }, sections: { 0: 1, 1: 2, 2: 1 }, segments: { 0: 3, 1: 3, 2: 3 } }, leaves: { type: 'oak', count: 2, size: 8.5 }, bark: [0.34, 0.27, 0.2], drawn: -1 },
  { id: 'sage', from: 'Bush 2', seed: 1207, branch: { levels: 2, children: { 0: 10, 1: 2 }, sections: { 0: 1, 1: 2, 2: 1 }, segments: { 0: 3, 1: 3, 2: 3 } }, leaves: { type: 'ash', count: 2, size: 7 }, bark: [0.42, 0.37, 0.3], drawn: -1 },
];
/** The Japanese mountain roads: cedars with bare trunks and young ones, a broad green tree, a maple, and what grows under them. */
const WOODS = [
  { id: 'cedar', from: 'Pine Large', seed: 4127, branch: { children: { 0: 56 }, length: { 0: 62, 1: 9 }, angle: { 1: 104 }, sections: { 0: 6, 1: 3 }, segments: { 0: 5 }, start: { 1: 0.34 } }, leaves: { count: 3, size: 7.6, sizeVariance: 0.35, start: 0.08 }, bark: [0.4, 0.28, 0.2], drawn: 0 },
  { id: 'young', from: 'Pine Large', seed: 911, branch: { children: { 0: 58 }, length: { 0: 44, 1: 9 }, angle: { 1: 100 }, sections: { 0: 6, 1: 3 }, segments: { 0: 5 }, start: { 1: 0.06 } }, leaves: { count: 3, size: 7.4, sizeVariance: 0.35, start: 0.08 }, bark: [0.38, 0.27, 0.2], drawn: 0 },
  { id: 'broad', from: 'Oak Medium', seed: 35729, branch: { levels: 2, children: { 0: 11, 1: 4 }, sections: { 0: 5, 1: 3, 2: 2 }, segments: { 0: 5, 1: 3, 2: 3 }, length: { 0: 24, 1: 13, 2: 9 }, start: { 1: 0.36 } }, leaves: { count: 4, size: 6.6, sizeVariance: 0.4 }, bark: [0.36, 0.31, 0.26], drawn: 1 },
  { id: 'maple', from: 'Oak Medium', seed: 2203, branch: { levels: 2, children: { 0: 9, 1: 4 }, angle: { 1: 62 }, sections: { 0: 4, 1: 3, 2: 2 }, segments: { 0: 5, 1: 3, 2: 3 }, length: { 0: 17, 1: 11, 2: 7 }, start: { 1: 0.3 } }, leaves: { type: 'aspen', count: 4, size: 5.4, sizeVariance: 0.4 }, bark: [0.38, 0.32, 0.28], drawn: 1 },
  { id: 'thicket', from: 'Bush 1', seed: 311, branch: { levels: 2, children: { 0: 10, 1: 2 }, sections: { 0: 1, 1: 2, 2: 1 }, segments: { 0: 3, 1: 3, 2: 3 } }, leaves: { type: 'ash', count: 2, size: 8.5 }, bark: [0.34, 0.27, 0.2], drawn: -1 },
  { id: 'shrub', from: 'Bush 1', seed: 45590, branch: { levels: 2, children: { 0: 9, 1: 2 }, sections: { 0: 1, 1: 2, 2: 1 }, segments: { 0: 3, 1: 3, 2: 3 } }, leaves: { type: 'oak', count: 2, size: 8.5 }, bark: [0.34, 0.27, 0.2], drawn: -1 },
  { id: 'azalea', from: 'Bush 2', seed: 77, branch: { levels: 2, children: { 0: 12, 1: 2 }, sections: { 0: 1, 1: 2, 2: 1 }, segments: { 0: 3, 1: 3, 2: 3 } }, leaves: { type: 'aspen', count: 3, size: 5.2 }, bark: [0.36, 0.3, 0.24], drawn: -1 },
  { id: 'brush', from: 'Bush 2', seed: 1207, branch: { levels: 2, children: { 0: 10, 1: 2 }, sections: { 0: 1, 1: 2, 2: 1 }, segments: { 0: 3, 1: 3, 2: 3 } }, leaves: { type: 'pine', count: 2, size: 7 }, bark: [0.36, 0.3, 0.24], drawn: -1 },
];
const join = (a, b) => { for (const k in b) a[k] = b[k] && typeof b[k] === 'object' ? join(a[k] || {}, b[k]) : b[k]; return a; };
/** How bright a place is that sees this share of the sky, against the average of its tree: as text for a shader and as a function. */
const TONE = (sky, mean) => `0.7 * pow(${sky} / ${mean}, 0.9)`, tone = (sky, mean) => Math.min(1, Math.max(0.1, 0.7 * (sky / mean) ** 0.9));
const byte = v => Math.round(Math.min(1, Math.max(0, v)) * 255);

/** One tree as points { p, n, uv, shade, wood } in threes, base at 0, 1 high. */
function grow(kind) {
  const options = join(structuredClone(TreePreset[kind.from]), { seed: kind.seed, branch: kind.branch, leaves: kind.leaves }), tree = new Tree(), levels = [], make = tree.generateBranch;
  tree.generateBranch = function (b) { const from = this.branches.indices.length; make.call(this, b); levels.push([b.level, from, this.branches.indices.length]); };
  tree.loadFromJson(options);
  const out = [], { branches, leaves } = tree, at = (l, i) => new THREE.Vector3().fromArray(l, i * 3), keep = levels.filter(([level]) => level <= kind.drawn);
  for (const [, a, b] of keep) for (let i = a; i < b; i++) { const k = branches.indices[i]; out.push({ p: at(branches.verts, k), n: at(branches.normals, k), uv: [0, 0], wood: 1 }); }
  const cell = LEAF.indexOf(options.leaves.type);
  if (options.leaves.size) for (const k of leaves.indices) out.push({ p: at(leaves.verts, k), n: null, uv: [(cell + 0.015 + 0.97 * leaves.uvs[k * 2]) * CELL / 1024, (0.015 + 0.97 * (1 - leaves.uvs[k * 2 + 1])) * CELL / 1024], wood: 0 });
  const crown = out.filter(v => !v.wood), all = crown.length ? crown : out, box = new THREE.Box3().setFromPoints(all.map(v => v.p)), whole = new THREE.Box3().setFromPoints(out.map(v => v.p)), mid = box.getCenter(new THREE.Vector3()), half = box.getSize(new THREE.Vector3()).multiplyScalar(0.5);
  const low = Math.max(0, whole.min.y), size = whole.max.y - low, wide = [];
  for (const v of all) { const q = Math.floor((v.p.y - box.min.y) / (half.y * 2) * 11.99); wide[q] = Math.max(wide[q] || 0, Math.hypot(v.p.x, v.p.z)); }
  for (const v of out) {
    const q = Math.min(11, Math.max(0, Math.floor((v.p.y - box.min.y) / (half.y * 2) * 11.99))), deep = Math.hypot(v.p.x, v.p.z) / (wide[q] || 1), up = (v.p.y - box.min.y) / (half.y * 2);
    if (!v.wood) { v.n = new THREE.Vector3(v.p.x / half.x, (v.p.y - mid.y) / half.y * 0.8 + 0.45, v.p.z / half.z).normalize(); v.shade = 0.38 + 0.42 * deep + 0.2 * up; } else v.shade = v.p.y > box.min.y && crown.length ? 0.55 : 1; // darker inside and below
  }
  for (const v of out) v.p.set(v.p.x / size, Math.max(-0.02, (v.p.y - low) / size), v.p.z / size);
  return out;
}

function meadow(show) {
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
/** Between the trees of the mountain roads, by column: fern, long grass, bamboo grass, silver grass. Grey-green: the place gives them their colour. */
function underwood(show) {
  [
    [0, 17, ({ leaf, rnd }) => { // fronds that arch outwards, with leaflets to both sides that get shorter towards the tip
      const way = (rnd() - 0.5) * 1.9, long = 0.7 + 0.3 * rnd(), rise = 1.12 - 0.5 * Math.abs(way), at = k => [way * long * k * 0.95, long * rise * (k * 1.5 - k * k * 0.72)], shade = 0.7 + 0.3 * rnd(), z = rnd();
      for (let q = 1; q < 24; q++) { const k = q / 24, [x, y] = at(k), [u, v] = at(k + 0.03), l = Math.hypot(u - x, v - y), size = 0.15 * long * Math.sin(Math.PI * Math.min(1, k * 0.82 + 0.17)) ** 0.8; for (const side of [-1, 1]) leaf([x, y, z], [x + ((u - x) * 0.45 - (v - y) * side * 0.9) / l * size, y + ((v - y) * 0.45 + (u - x) * side * 0.9) / l * size, z], 0.0125, [0.5, 0.62, 0.36].map(c => c * shade * (0.62 + 0.5 * k) * (side > 0 ? 1 : 0.86))); }
    }],
    [1, 120, ({ leaf, rnd }) => { const x = (rnd() - 0.5) * 1.25, lean = (rnd() - 0.5) * 0.55, tall = 0.35 + 0.6 * rnd(), shade = 0.75 + 0.25 * rnd(), z = rnd(), mid = [x + lean * tall * 0.3, tall * 0.55, z]; leaf([x, -0.05, z], mid, 0.013, [0.42, 0.46, 0.32].map(c => c * shade), 1); leaf([x + (mid[0] - x) * 0.7, tall * 0.4, z], [x + lean * tall, tall, z], 0.012, [0.7, 0.74, 0.5].map(c => c * shade)); }],
    [2, 20, ({ leaf, rnd }) => { // stalks with long pointed leaves in a fan
      const x = (rnd() - 0.5) * 1.05, tall = 0.4 + 0.5 * rnd(), lean = (rnd() - 0.5) * 0.25, z = rnd(), shade = 0.68 + 0.32 * rnd(); leaf([x, -0.05, z], [x + lean * tall, tall, z], 0.007, [0.5, 0.5, 0.32], 1);
      for (let q = 0; q < 9; q++) { const k = 0.35 + 0.65 * q / 8, a = (q % 2 ? 1 : -1) * (0.45 + 0.9 * rnd()), size = 0.2 + 0.13 * rnd(), p = [x + lean * tall * k, tall * k, z + q * 0.01]; leaf(p, [p[0] + Math.sin(a) * size, p[1] + Math.cos(a) * size * 0.75 - 0.03, p[2]], 0.027, [0.55, 0.66, 0.4].map(c => c * shade * (0.7 + 0.4 * k) * (q % 2 ? 1 : 0.88))); }
    }],
    [3, 46, ({ leaf, rnd }) => { const x = (rnd() - 0.5) * 0.4, lean = (rnd() - 0.5) * 1.15, tall = 0.6 + 0.36 * rnd(), z = rnd(), shade = 0.8 + 0.2 * rnd(), at = k => [x + lean * tall * k * k, tall * k, z]; for (const [a, b, w] of [[0, 0.4, 0.011], [0.35, 0.75, 0.009], [0.7, 1, 0.006]]) leaf(at(a), at(b), w, [0.6, 0.6, 0.38].map(c => c * shade * (0.6 + 0.5 * b)), a < 0.7); if (rnd() < 0.42) { const [u, v] = at(0.86), [p, q] = at(1.06); leaf([u, v, 1.1], [p + lean * 0.05, q, 1.1], 0.034, [0.97, 0.9, 0.76].map(c => c * shade)); } }],
  ].forEach(([column, many, draw], kind) => {
    let seed = 5 + kind * 37; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, points = [], paint = [];
    /** A pointed leaf from a to b, w to each side at its widest. blunt: as wide at both ends. */
    const leaf = (a, b, w, colour, blunt) => {
      const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, sx = -dy / l * w, sy = dx / l * w, m = blunt ? 0 : 0.38, put = (p, c) => { points.push(p[0], p[1], p[2]); paint.push(...c); }, mid = s => [a[0] + dx * m + sx * s, a[1] + dy * m + sy * s, a[2]], end = s => blunt ? [b[0] + sx * s, b[1] + sy * s, b[2]] : b, dark = colour.map(c => c * 0.86);
      if (!blunt) { put(a, dark); put(mid(-1), dark); put(b, dark); put(a, colour); put(b, colour); put(mid(1), colour); return; }
      put(mid(-1), dark); put(mid(1), colour); put(end(1), colour); put(mid(-1), dark); put(end(1), colour); put(end(-1), dark);
    };
    for (let i = 0; i < many; i++) draw({ leaf, rnd });
    const g = new THREE.BufferGeometry(), scene = new THREE.Scene(), camera = new THREE.OrthographicCamera(-0.8, 0.8, 1, 0, 0.1, 10); camera.position.z = 5;
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(points), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(paint), 3));
    scene.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }))); show(scene, camera, column * CELL + 3, 642, CELL - 6, 156);
  });
}

window.make = async set => {
  await new Promise(r => { THREE.DefaultLoadingManager.onLoad = r; setTimeout(r, 6000); });
  const canvas = document.createElement('canvas'); canvas.width = 1024 * OVER; canvas.height = 1024 * OVER;
  const gl = new THREE.WebGLRenderer({ canvas, alpha: true, preserveDrawingBuffer: true, premultipliedAlpha: false }); gl.setClearColor(0, 0); gl.autoClear = false; gl.outputColorSpace = THREE.LinearSRGBColorSpace; gl.clear();
  const flat = (map, wood, sky, mean) => new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { map: { value: map }, wood: { value: new THREE.Vector3(...wood) }, mean: { value: mean }, ...sky },
    vertexShader: 'attribute vec2 at; attribute vec2 more; varying vec2 vAt, vMore; varying vec3 vPlace; void main() { vAt = at; vMore = more; vPlace = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D map; uniform vec3 wood; uniform float mean; varying vec2 vAt, vMore; varying vec3 vPlace; ${SEEN} void main() { vec4 c = vMore.y > 0.5 ? vec4(wood, 1.0) : texture2D(map, vAt); if (c.a < 0.45) discard; gl_FragColor = vec4(c.rgb * clamp(${TONE('seen(vPlace).a', 'mean')}, 0.1, 1.0), 1.0); }` });
  const maps = LEAF.map(l => { const t = getLeafTexture(l); t.colorSpace = THREE.NoColorSpace; t.premultiplyAlpha = false; t.needsUpdate = true; return t; });
  const quad = new THREE.PlaneGeometry(2, 2), show = (scene, camera, x, y, w, h) => { gl.setViewport(x * OVER, (1024 - y - h) * OVER, w * OVER, h * OVER); gl.setScissor(x * OVER, (1024 - y - h) * OVER, w * OVER, h * OVER); gl.setScissorTest(true); gl.clearDepth(); gl.render(scene, camera); };
  maps.forEach((map, i) => { const s = new THREE.Scene(); s.add(new THREE.Mesh(quad, new THREE.ShaderMaterial({ uniforms: { map: { value: map } }, blending: THREE.NoBlending, vertexShader: 'varying vec2 u; void main() { u = uv * 1.03 - 0.015; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: 'uniform sampler2D map; varying vec2 u; void main() { vec4 c = texture2D(map, u); gl_FragColor = u.x < 0.0 || u.y < 0.0 || u.x > 1.0 || u.y > 1.0 ? vec4(0.0) : c; }' }))); show(s, new THREE.Camera(), i * CELL, 0, CELL, CELL); });
  (set === 'woods' ? underwood : meadow)(show);
  const kinds = [];
  (set === 'woods' ? WOODS : TREES).forEach((kind, i) => {
    const points = grow(kind), g = new THREE.BufferGeometry(), own = kind.leaves.type || TreePreset[kind.from].leaves.type, cell = LEAF.indexOf(own);
    const list = f => new Float32Array(points.flatMap(f));
    g.setAttribute('position', new THREE.BufferAttribute(list(v => v.p.toArray()), 3)); g.setAttribute('normal', new THREE.BufferAttribute(list(v => v.n.toArray()), 3)); g.setAttribute('more', new THREE.BufferAttribute(list(v => [v.shade, v.wood]), 2));
    g.setAttribute('at', new THREE.BufferAttribute(list(v => [(v.uv[0] * 1024 / CELL - cell - 0.015) / 0.97, 1 - (v.uv[1] * 1024 / CELL - 0.015) / 0.97]), 2));
    const reach = Math.max(...points.map(v => Math.hypot(v.p.x, v.p.z))), scene = new THREE.Scene(), wide = Math.max(reach, 1.0 * CELL / TALL / 2) * 1.02, high = wide * 2 * TALL / CELL; // the cell: wide to each side, high up
    const { uniforms, each } = skyOf(gl, g, maps[cell]), leaves = points.map((v, k) => (v.wood ? -1 : each[k * 4 + 3])).filter(s => s >= 0), mean = leaves.length ? leaves.reduce((a, b) => a + b, 0) / leaves.length : 0.6;
    points.forEach((v, k) => { v.shade = tone(each[k * 4 + 3], mean); if (!v.wood) v.n = v.n.multiplyScalar(0.35).add(new THREE.Vector3().fromArray(each, k * 4).normalize()).normalize(); });
    scene.add(new THREE.Mesh(g, flat(maps[cell], kind.bark, uniforms, mean)));
    const camera = new THREE.OrthographicCamera(-wide, wide, high - 0.01, -0.01, 0.1, 10); camera.position.set(0, 0, 5);
    const top = Math.min(1, 1.03 / high); // no more of the cell than the tree needs: above some of them there is grass
    camera.top = high * top - 0.01; camera.updateProjectionMatrix();
    show(scene, camera, i % 4 * CELL, CELL + (i >> 2) * TALL + TALL * (1 - top), CELL, TALL * top);
    const seen = new Map(), corners = [], index = [];
    for (const v of points) { const c = [...v.p.toArray().map(q => Math.round(q * 16000)), byte(v.shade), v.wood, ...v.n.toArray().map(q => Math.round(q * 127)), 0, ...v.uv.map(q => Math.round(q * 65535))], k = c.join(); if (!seen.has(k)) { seen.set(k, corners.length); corners.push(c); } index.push(seen.get(k)); }
    kinds.push({ id: kind.id, bark: kind.bark, wide, high: high * top, share: top, reach, corners, index });
  });
  return { picture: canvas.toDataURL('image/png'), kinds };
};
