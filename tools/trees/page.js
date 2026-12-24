// Runs in the browser for tools/trees.mjs: grows the trees with EZ-Tree, makes them light, and takes the picture of each that stands in for it far away.
import * as THREE from 'three';
import { Tree, TreePreset } from 'ez-tree';
import { getLeafTexture } from 'ez-tree-textures';

const LEAF = ['ash', 'aspen', 'oak', 'pine'], CELL = 256, TALL = 384, OVER = 3; // the picture: a row of twigs, then two rows of whole trees; drawn OVER times larger and made small later
/** leaves: per place where one grows (EZ-Tree draws each twig as two crossed squares). bark: colour. drawn: how many levels of branches keep their wood. round: how much the light falls on it as on a ball. */
const KINDS = [
  { id: 'pine', from: 'Pine Medium', seed: 13977, branch: { children: { 0: 48 }, length: { 0: 50, 1: 15 }, sections: { 0: 6, 1: 3 }, segments: { 0: 5 }, start: { 1: 0.22 } }, leaves: { count: 4, size: 7.2, sizeVariance: 0.3, start: 0.12 }, bark: [0.33, 0.24, 0.17], drawn: 0 },
  { id: 'spruce', from: 'Pine Large', seed: 4127, branch: { children: { 0: 60 }, length: { 0: 60, 1: 12 }, angle: { 1: 118 }, sections: { 0: 6, 1: 3 }, segments: { 0: 5 }, start: { 1: 0.05 } }, leaves: { count: 3, size: 7.6, sizeVariance: 0.3, start: 0.1 }, bark: [0.3, 0.23, 0.18], drawn: 0 },
  { id: 'aspen', from: 'Aspen Medium', seed: 18020, branch: { children: { 0: 15, 1: 2 }, sections: { 0: 6, 1: 2, 2: 2 }, segments: { 0: 5, 1: 3, 2: 3 }, start: { 1: 0.38 } }, leaves: { count: 3, size: 7.4 }, bark: [0.8, 0.79, 0.72], drawn: 1 },
  { id: 'oak', from: 'Oak Medium', seed: 35729, branch: { levels: 2, children: { 0: 8, 1: 4 }, sections: { 0: 4, 1: 3, 2: 2 }, segments: { 0: 5, 1: 3, 2: 3 }, length: { 0: 16, 1: 13, 2: 11 }, start: { 1: 0.3 } }, leaves: { count: 3, size: 8.4 }, bark: [0.34, 0.28, 0.22], drawn: 1 },
  { id: 'juniper', from: 'Oak Medium', seed: 811, branch: { levels: 2, children: { 0: 9, 1: 4 }, sections: { 0: 4, 1: 3, 2: 2 }, segments: { 0: 5, 1: 3, 2: 3 }, length: { 0: 9, 1: 9, 2: 7 }, start: { 1: 0.12 }, gnarliness: { 0: 0.25, 1: 0.2, 2: 0.1 } }, leaves: { type: 'pine', count: 3, size: 6.4 }, bark: [0.46, 0.38, 0.31], drawn: 1 },
  { id: 'snag', from: 'Oak Medium', seed: 77, branch: { levels: 2, children: { 0: 8, 1: 3 }, sections: { 0: 5, 1: 4, 2: 3 }, segments: { 0: 5, 1: 3, 2: 3 }, length: { 0: 30, 1: 9, 2: 6 }, start: { 1: 0.35 }, gnarliness: { 0: 0.06, 1: 0.25, 2: 0.2 } }, leaves: { count: 0, size: 0 }, bark: [0.6, 0.57, 0.52], drawn: 2 },
  { id: 'shrub', from: 'Bush 1', seed: 45590, branch: { levels: 2, children: { 0: 9, 1: 2 }, sections: { 0: 1, 1: 2, 2: 1 }, segments: { 0: 3, 1: 3, 2: 3 } }, leaves: { type: 'oak', count: 2, size: 8.5 }, bark: [0.34, 0.27, 0.2], drawn: -1 },
  { id: 'sage', from: 'Bush 2', seed: 1207, branch: { levels: 2, children: { 0: 10, 1: 2 }, sections: { 0: 1, 1: 2, 2: 1 }, segments: { 0: 3, 1: 3, 2: 3 } }, leaves: { type: 'ash', count: 2, size: 7 }, bark: [0.42, 0.37, 0.3], drawn: -1 },
];
const join = (a, b) => { for (const k in b) a[k] = b[k] && typeof b[k] === 'object' ? join(a[k] || {}, b[k]) : b[k]; return a; };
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

window.make = async () => {
  await new Promise(r => { THREE.DefaultLoadingManager.onLoad = r; setTimeout(r, 6000); });
  const canvas = document.createElement('canvas'); canvas.width = 1024 * OVER; canvas.height = 1024 * OVER;
  const gl = new THREE.WebGLRenderer({ canvas, alpha: true, preserveDrawingBuffer: true, premultipliedAlpha: false }); gl.setClearColor(0, 0); gl.autoClear = false; gl.outputColorSpace = THREE.LinearSRGBColorSpace; gl.clear();
  const flat = (map, wood) => new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { map: { value: map }, wood: { value: new THREE.Vector3(...wood) } },
    vertexShader: 'attribute vec2 at; attribute vec2 more; varying vec2 vAt, vMore; varying float vUp; void main() { vAt = at; vMore = more; vUp = normal.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform sampler2D map; uniform vec3 wood; varying vec2 vAt, vMore; varying float vUp; void main() { vec4 c = vMore.y > 0.5 ? vec4(wood, 1.0) : texture2D(map, vAt); if (c.a < 0.45) discard; gl_FragColor = vec4(c.rgb * vMore.x * (0.86 + 0.2 * vUp), 1.0); }' });
  const maps = LEAF.map(l => { const t = getLeafTexture(l); t.colorSpace = THREE.NoColorSpace; t.premultiplyAlpha = false; t.needsUpdate = true; return t; });
  const quad = new THREE.PlaneGeometry(2, 2), show = (scene, camera, x, y, w, h) => { gl.setViewport(x * OVER, (1024 - y - h) * OVER, w * OVER, h * OVER); gl.setScissor(x * OVER, (1024 - y - h) * OVER, w * OVER, h * OVER); gl.setScissorTest(true); gl.clearDepth(); gl.render(scene, camera); };
  maps.forEach((map, i) => { const s = new THREE.Scene(); s.add(new THREE.Mesh(quad, new THREE.ShaderMaterial({ uniforms: { map: { value: map } }, blending: THREE.NoBlending, vertexShader: 'varying vec2 u; void main() { u = uv * 1.03 - 0.015; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: 'uniform sampler2D map; varying vec2 u; void main() { vec4 c = texture2D(map, u); gl_FragColor = u.x < 0.0 || u.y < 0.0 || u.x > 1.0 || u.y > 1.0 ? vec4(0.0) : c; }' }))); show(s, new THREE.Camera(), i * CELL, 0, CELL, CELL); });
  const kinds = [];
  KINDS.forEach((kind, i) => {
    const points = grow(kind), g = new THREE.BufferGeometry(), own = kind.leaves.type || TreePreset[kind.from].leaves.type, cell = LEAF.indexOf(own);
    const list = f => new Float32Array(points.flatMap(f));
    g.setAttribute('position', new THREE.BufferAttribute(list(v => v.p.toArray()), 3)); g.setAttribute('normal', new THREE.BufferAttribute(list(v => v.n.toArray()), 3)); g.setAttribute('more', new THREE.BufferAttribute(list(v => [v.shade, v.wood]), 2));
    g.setAttribute('at', new THREE.BufferAttribute(list(v => [(v.uv[0] * 1024 / CELL - cell - 0.015) / 0.97, 1 - (v.uv[1] * 1024 / CELL - 0.015) / 0.97]), 2));
    const reach = Math.max(...points.map(v => Math.hypot(v.p.x, v.p.z))), scene = new THREE.Scene(), wide = Math.max(reach, 1.0 * CELL / TALL / 2) * 1.02, high = wide * 2 * TALL / CELL; // the cell: wide to each side, high up
    scene.add(new THREE.Mesh(g, flat(maps[cell], kind.bark)));
    const camera = new THREE.OrthographicCamera(-wide, wide, high - 0.01, -0.01, 0.1, 10); camera.position.set(0, 0, 5);
    show(scene, camera, i % 4 * CELL, CELL + (i >> 2) * TALL, CELL, TALL);
    const seen = new Map(), corners = [], index = [];
    for (const v of points) { const c = [...v.p.toArray().map(q => Math.round(q * 16000)), byte(v.shade), v.wood, ...v.n.toArray().map(q => Math.round(q * 127)), 0, ...v.uv.map(q => Math.round(q * 65535))], k = c.join(); if (!seen.has(k)) { seen.set(k, corners.length); corners.push(c); } index.push(seen.get(k)); }
    kinds.push({ id: kind.id, bark: kind.bark, wide, high, reach, corners, index });
  });
  return { picture: canvas.toDataURL('image/png'), kinds };
};
