// How much of the sky each leaf of a tree sees, worked out once when the trees are made. The tree is looked at from 64 sides of the sky; from each side a picture says what lies in front. A leaf that is covered from most sides sits deep in the crown and is dark, one at the tip of a bunch is bright. The average of the open sides is the way it faces for the light (its "bent normal").
import * as THREE from 'three';

const SIDES = 64, ROW = 8, TILE = 256, ROUND = 0.95; // sides of the sky, pictures in a row, their size, and how far they reach from the middle of the tree, which is 1 high
/** Evenly spread over the sky and a little below the horizon. w: how much light comes from there: most from above, some from the ground. */
const sides = Array.from({ length: SIDES }, (_, k) => { const y = 1 - 1.3 * (k + 0.5) / SIDES, r = Math.sqrt(1 - y * y), a = k * 2.399963; return new THREE.Vector4(r * Math.cos(a), y, r * Math.sin(a), 0.35 + 0.65 * Math.max(0, y)); });

/** For a fragment or vertex shader: seen(place) gives the bent normal (not of length 1) and the share of the sky that is open, 0 to 1. */
export const SEEN = `
uniform sampler2D sky; uniform vec4 side[${SIDES}];
void across(vec3 d, out vec3 u, out vec3 v) { u = normalize(abs(d.y) < 0.99 ? cross(vec3(0.0, 1.0, 0.0), d) : vec3(1.0, 0.0, 0.0)); v = cross(d, u); }
vec4 seen(vec3 at) {
 vec4 sum = vec4(0.0); float all = 0.0; at.y -= 0.5;
 for (int k = 0; k < ${SIDES}; k++) {
  vec3 d = side[k].xyz, u, v; across(d, u, v);
  vec2 on = (vec2(dot(at, u), dot(at, v)) / ${ROUND} * 0.5 + 0.5 + vec2(k % ${ROW}, k / ${ROW})) / ${ROW}.0;
  float open = 1.0 - smoothstep(0.008, 0.05, texture2D(sky, on).r - dot(at, d)); // what is right in front is the leaf itself or its neighbour, which lets light through
  sum += vec4(d, 1.0) * side[k].w * open; all += side[k].w;
 }
 return sum / all;
}`;

/** geometry: with position, at (on the picture of the leaf) and more (shade, wood). Returns { uniforms for SEEN, each: Float32Array with seen() of every point }. */
export function skyOf(gl, geometry, map) {
  const sky = new THREE.WebGLRenderTarget(ROW * TILE, ROW * TILE, { type: THREE.FloatType, format: THREE.RedFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), uniforms = { sky: { value: sky.texture }, side: { value: sides } };
  const cover = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { map: { value: map }, d: { value: new THREE.Vector3() } },
    vertexShader: `uniform vec3 d; attribute vec2 at, more; varying vec2 vAt; varying float vWood, vFar; ${SEEN.match(/void across.*/)[0]} void main() { vAt = at; vWood = more.y; vec3 p = position - vec3(0.0, 0.5, 0.0), u, v; across(d, u, v); vFar = dot(p, d); gl_Position = vec4(dot(p, u) / ${ROUND}, dot(p, v) / ${ROUND}, -vFar / 2.0, 1.0); }`,
    fragmentShader: 'uniform sampler2D map; varying vec2 vAt; varying float vWood, vFar; void main() { if (vWood < 0.5 && texture2D(map, vAt).a < 0.45) discard; gl_FragColor = vec4(vFar); }' });
  const scene = new THREE.Scene(), eye = new THREE.Camera(), mesh = new THREE.Mesh(geometry, cover); mesh.frustumCulled = false; scene.add(mesh);
  const old = gl.getClearColor(new THREE.Color()), clear = gl.getClearAlpha();
  gl.setRenderTarget(sky); gl.setClearColor(0, 0); sky.scissorTest = true; sky.scissor.set(0, 0, ROW * TILE, ROW * TILE); gl.clear();
  sides.forEach((s, k) => { sky.viewport.set(k % ROW * TILE, Math.floor(k / ROW) * TILE, TILE, TILE); sky.scissor.copy(sky.viewport); gl.setRenderTarget(sky); gl.getContext().clearBufferfv(gl.getContext().COLOR, 0, [-9, 0, 0, 0]); gl.clearDepth(); cover.uniforms.d.value.set(s.x, s.y, s.z); gl.render(scene, eye); });
  const count = geometry.attributes.position.count, wide = 256, high = Math.ceil(count / wide), out = new THREE.WebGLRenderTarget(wide, high, { type: THREE.FloatType }), dots = new THREE.Points(geometry, new THREE.ShaderMaterial({ uniforms,
    vertexShader: `varying vec4 vSeen; ${SEEN} void main() { vSeen = seen(position); gl_PointSize = 1.0; gl_Position = vec4((float(gl_VertexID % ${wide}) + 0.5) / ${wide}.0 * 2.0 - 1.0, (float(gl_VertexID / ${wide}) + 0.5) / ${high}.0 * 2.0 - 1.0, 0.0, 1.0); }`,
    fragmentShader: 'varying vec4 vSeen; void main() { gl_FragColor = vSeen; }', depthTest: false, blending: THREE.NoBlending })), each = new Float32Array(wide * high * 4), points = new THREE.Scene();
  dots.frustumCulled = false; points.add(dots); gl.setRenderTarget(out); gl.clear(); gl.render(points, eye); gl.readRenderTargetPixels(out, 0, 0, wide, high, each);
  gl.setRenderTarget(null); gl.setClearColor(old, clear);
  return { uniforms, each };
}
