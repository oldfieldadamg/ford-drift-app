// Makes trees light and takes their pictures, for page.js (EZ-Tree) and regions.js (our own). Runs in the browser, see tools/trees.mjs.
import * as THREE from 'three';
import { SEEN, skyOf } from './shade.js';

export const CELL = 256, TALL = 384, OVER = 3; // the picture: a row of twigs, then two rows of whole trees; drawn OVER times larger and made small later
/** How bright a place is that sees this share of the sky, against the average of its tree: as text for a shader and as a function. */
const TONE = (sky, mean) => `0.7 * pow(${sky} / ${mean}, 0.9)`, tone = (sky, mean) => Math.min(1, Math.max(0.1, 0.7 * (sky / mean) ** 0.9));
const byte = v => Math.round(Math.min(1, Math.max(0, v)) * 255);
const EDGE = 0.015; // empty rim of a twig's place on the picture

/** Where a point of a twig's own picture (0 to 1, v downwards) lies on the whole one. spot: [left, top, size] in pixels. */
export const onPicture = (spot, u, v) => [(spot[0] + (EDGE + (1 - 2 * EDGE) * u) * spot[2]) / 1024, (spot[1] + (EDGE + (1 - 2 * EDGE) * v) * spot[2]) / 1024];

/**
 * twigs: [{ map: texture, spot: [left, top, size] }]. kinds: [{ id, bark, twig: number of its twig, points: [{ p, n, uv: on the whole picture, wood }] }], base at 0, 1 high.
 * grass: draws into the space above the 5th, 7th and 8th tree, so those must be at least 1.16 times as wide as high.
 */
export function bake(twigs, kinds, grass) {
  const canvas = document.createElement('canvas'); canvas.width = 1024 * OVER; canvas.height = 1024 * OVER;
  const gl = new THREE.WebGLRenderer({ canvas, alpha: true, preserveDrawingBuffer: true, premultipliedAlpha: false }); gl.setClearColor(0, 0); gl.autoClear = false; gl.outputColorSpace = THREE.LinearSRGBColorSpace; gl.clear();
  const flat = (map, wood, sky, mean) => new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { map: { value: map }, wood: { value: new THREE.Vector3(...wood) }, mean: { value: mean }, ...sky },
    vertexShader: 'attribute vec2 at; attribute vec2 more; varying vec2 vAt, vMore; varying vec3 vPlace; void main() { vAt = at; vMore = more; vPlace = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D map; uniform vec3 wood; uniform float mean; varying vec2 vAt, vMore; varying vec3 vPlace; ${SEEN} void main() { vec4 c = vMore.y > 0.5 ? vec4(wood, 1.0) : texture2D(map, vAt); if (c.a < 0.45) discard; gl_FragColor = vec4(c.rgb * clamp(${TONE('seen(vPlace).a', 'mean')}, 0.1, 1.0), 1.0); }` });
  const quad = new THREE.PlaneGeometry(2, 2), show = (scene, camera, x, y, w, h) => { gl.setViewport(x * OVER, (1024 - y - h) * OVER, w * OVER, h * OVER); gl.setScissor(x * OVER, (1024 - y - h) * OVER, w * OVER, h * OVER); gl.setScissorTest(true); gl.clearDepth(); gl.render(scene, camera); };
  twigs.forEach(({ map, spot }) => { const s = new THREE.Scene(); s.add(new THREE.Mesh(quad, new THREE.ShaderMaterial({ uniforms: { map: { value: map } }, blending: THREE.NoBlending, vertexShader: 'varying vec2 u; void main() { u = uv * 1.03 - 0.015; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: 'uniform sampler2D map; varying vec2 u; void main() { vec4 c = texture2D(map, u); gl_FragColor = u.x < 0.0 || u.y < 0.0 || u.x > 1.0 || u.y > 1.0 ? vec4(0.0) : c; }' }))); show(s, new THREE.Camera(), spot[0], spot[1], spot[2], spot[2]); });
  grass(show);
  const made = kinds.map((kind, i) => {
    const { points } = kind, g = new THREE.BufferGeometry(), [left, top0, size] = twigs[kind.twig].spot, own = ([u, v]) => [((u * 1024 - left) / size - EDGE) / (1 - 2 * EDGE), 1 - ((v * 1024 - top0) / size - EDGE) / (1 - 2 * EDGE)];
    const list = f => new Float32Array(points.flatMap(f));
    g.setAttribute('position', new THREE.BufferAttribute(list(v => v.p.toArray()), 3)); g.setAttribute('normal', new THREE.BufferAttribute(list(v => v.n.toArray()), 3)); g.setAttribute('more', new THREE.BufferAttribute(list(v => [v.shade, v.wood]), 2));
    g.setAttribute('at', new THREE.BufferAttribute(list(v => own(v.uv)), 2));
    const reach = Math.max(...points.map(v => Math.hypot(v.p.x, v.p.z))), scene = new THREE.Scene(), wide = Math.max(reach, 1.0 * CELL / TALL / 2) * 1.02, high = wide * 2 * TALL / CELL; // the cell: wide to each side, high up
    const { uniforms, each } = skyOf(gl, g, twigs[kind.twig].map), leaves = points.map((v, k) => (v.wood ? -1 : each[k * 4 + 3])).filter(s => s >= 0), mean = leaves.length ? leaves.reduce((a, b) => a + b, 0) / leaves.length : 0.6;
    points.forEach((v, k) => { v.shade = tone(each[k * 4 + 3], mean); if (!v.wood) v.n = v.n.multiplyScalar(0.35).add(new THREE.Vector3().fromArray(each, k * 4).normalize()).normalize(); });
    scene.add(new THREE.Mesh(g, flat(twigs[kind.twig].map, kind.bark, uniforms, mean)));
    const camera = new THREE.OrthographicCamera(-wide, wide, high - 0.01, -0.01, 0.1, 10); camera.position.set(0, 0, 5);
    const top = Math.min(1, 1.03 / high); // no more of the cell than the tree needs: above some of them there is grass
    camera.top = high * top - 0.01; camera.updateProjectionMatrix();
    show(scene, camera, i % 4 * CELL, CELL + (i >> 2) * TALL + TALL * (1 - top), CELL, TALL * top);
    const seen = new Map(), corners = [], index = [];
    for (const v of points) { const c = [...v.p.toArray().map(q => Math.round(q * 16000)), byte(v.shade), v.wood, ...v.n.toArray().map(q => Math.round(q * 127)), 0, ...v.uv.map(q => Math.round(q * 65535))], k = c.join(); if (!seen.has(k)) { seen.set(k, corners.length); corners.push(c); } index.push(seen.get(k)); }
    return { id: kind.id, bark: kind.bark, wide, high: high * top, share: top, reach, corners, index };
  });
  return { picture: canvas.toDataURL('image/png'), kinds: made };
}
