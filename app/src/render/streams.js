// Creeks and waterfalls of the Rocky Mountains in the off-road park: one mesh, one draw, moved by the graphics card. The water runs down its ribbon, white where it is steep, and spray hangs where it lands. Where it runs: stream() in world/build/rockies.js.
import { BufferAttribute, BufferGeometry, Mesh, ShaderMaterial, UniformsLib, UniformsUtils, Vector3 } from 'three';
import { grain } from '../world/grain.js';

const METRE = 10.17, ACROSS = 2, PUFFS = 9; // strips side by side; clouds of spray at the foot of a fall
const VERTEX = `
#include <fog_pars_vertex>
attribute vec4 part; // water: metres along it, -1 to 1 across it, how steep (0 to 1), how wide. Spray: its number, corner, corner, -its size
uniform float uTime;
varying vec4 vPart; varying float vAge;
void main() {
 vec3 at = position; vPart = part; vAge = 0.0;
 if (part.w < 0.0) {
  float age = fract(uTime * 0.13 + part.x); vAge = age;
  vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]); float size = -part.w * (0.45 + 0.9 * age);
  at += vec3(sin(part.x * 44.0), 0.0, cos(part.x * 44.0)) * size * 0.45 * age + right * part.y * size; at.y += (part.z * 0.7 + 0.25 + 0.5 * age) * size;
 }
 vec4 mvPosition = viewMatrix * vec4(at, 1.0);
 gl_Position = projectionMatrix * mvPosition;
 #include <fog_vertex>
}`;
const FRAGMENT = `
#include <fog_pars_fragment>
uniform float uTime; uniform vec3 uLight; uniform vec3 uSky; uniform sampler2D uGrain;
varying vec4 vPart; varying float vAge;
void main() {
 if (vPart.w < 0.0) {
  float a = 1.0 - smoothstep(0.05, 1.0, length(vPart.yz));
  gl_FragColor = vec4(uLight, 0.2 * a * smoothstep(0.0, 0.2, vAge) * (1.0 - vAge));
 } else {
  float steep = vPart.z, x = vPart.y * vPart.w, run = uTime * mix(1.2, 9.0, steep * steep);
  float a = texture2D(uGrain, vec2(x / mix(2.4, 5.0, steep), (vPart.x - run) / mix(17.0, 46.0, steep))).r, b = texture2D(uGrain, vec2(x / mix(1.2, 2.1, steep) + 0.37, (vPart.x - run * 1.25) / mix(7.0, 21.0, steep))).g;
  float veil = 0.55 * a + 0.45 * b, side = 1.0 - smoothstep(0.55 - 0.25 * steep, 1.0, abs(vPart.y) + 0.5 * (b - 0.5));
  float foam = smoothstep(mix(0.66, 0.2, smoothstep(0.1, 0.8, steep)), mix(0.8, 0.62, steep), veil);
  vec3 deep = uSky * vec3(0.13, 0.19, 0.17);
  gl_FragColor = vec4(mix(deep, uLight, foam), side * mix(0.8, 0.3 + 0.65 * foam, smoothstep(0.75, 1.0, steep)));
 }
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 #include <fog_fragment>
}`;

/** streams: from buildWorld(): [[[x, y, z, wide, steep, sideways x, z], ...], ...], metres. */
export function createStreams(streams) {
  if (!streams) return { meshes: [], light() {}, update() {}, dispose() {} };
  const position = [], part = [], index = [];
  for (const line of streams) {
    let along = 0, before, top;
    line.forEach((p, i) => {
      const [x, y, z, wide, steep, sx, sz] = p;
      if (before) along += Math.hypot(x - before[0], y - before[1], z - before[2]);
      const first = position.length / 3;
      for (let k = 0; k <= ACROSS; k++) { const e = k / ACROSS * 2 - 1; position.push((x + sx * wide * e) * METRE, y * METRE, (z + sz * wide * e) * METRE); part.push(along, e, steep, wide); }
      if (i) for (let k = 0; k < ACROSS; k++) { const a = first - ACROSS - 1 + k, b = first + k; index.push(a, b, a + 1, a + 1, b, b + 1); }
      if (steep === 1 && before?.[4] !== 1) top = y;
      if (steep !== 1 && before?.[4] === 1) spray(before, top - before[1]);
      before = p;
    });
  }
  function spray([x, y, z], high) {
    const size = Math.min(16, 3 + high * 0.16);
    for (let q = 0; q < PUFFS; q++) { const first = position.length / 3; for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { position.push(x * METRE, y * METRE, z * METRE); part.push(q / PUFFS, u, v, -size * METRE); } index.push(first, first + 1, first + 2, first, first + 2, first + 3); }
  }
  const g = new BufferGeometry().setAttribute('position', new BufferAttribute(new Float32Array(position), 3)).setAttribute('part', new BufferAttribute(new Float32Array(part), 4)).setIndex(index);
  const uniforms = { ...UniformsUtils.clone(UniformsLib.fog), uTime: { value: 0 }, uLight: { value: new Vector3(1, 1, 1) }, uSky: { value: new Vector3(1, 1, 1) }, uGrain: { value: grain() } };
  const material = new ShaderMaterial({ transparent: true, depthWrite: false, fog: true, side: 2, uniforms, vertexShader: VERTEX, fragmentShader: FRAGMENT, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
  const mesh = new Mesh(g, material), [first] = streams[0];
  mesh.frustumCulled = mesh.matrixAutoUpdate = false; mesh.renderOrder = 0.2; mesh.userData.airy = true;
  return {
    meshes: [mesh],
    /** sky: from skyFor(). */
    light(sky) { uniforms.uLight.value.set(...[0, 1, 2].map(i => Math.min(1, sky.ambSky[i] * 0.85 + sky.sunCol[i] * 0.3))); uniforms.uSky.value.set(...sky.ambSky.map(v => Math.min(1.2, v * 1.6))); },
    /** state: sim.state. From the camp nobody sees them. */
    update({ x }, dt) { uniforms.uTime.value = (uniforms.uTime.value + dt) % 4000; mesh.visible = x > (first[0] - 1900) * METRE; },
    dispose() { g.dispose(); material.dispose(); },
  };
}
