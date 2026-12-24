// What moves at the base camp of the off-road park: flags in the wind, the fire and its smoke. One mesh, one draw; the graphics card moves it all.
import { BufferAttribute, BufferGeometry, Color, Mesh, ShaderMaterial, Vector3 } from 'three';

const PUFFS = 16, FLAMES = 7, LONG = 12, HIGH = 4; // squares along and up a flag
const VERTEX = `
attribute vec4 part; // what: 0 flag, 1 smoke, 2 flame; its own number 0 to 1; where on it
attribute vec3 paint;
uniform float uTime; uniform vec3 uLight;
varying vec4 vPart; varying vec3 vPaint; varying float vAge;
void main() {
 vec3 at = position; vPart = part; vPaint = paint * uLight; vAge = 0.0;
 vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
 if (part.x < 0.5) { // position is the top of the pole's cloth; it streams towards +x
  float u = part.z, wave = uTime * 5.5 + part.y * 9.0 - u * 7.5;
  at += vec3(u * 16.0, -part.w * 11.0 - 2.2 * u * u + 0.5 * u * sin(wave * 0.7), u * (2.4 * sin(wave) + 3.0 * sin(uTime * 0.6 + part.y)));
  vPaint *= 0.86 + 0.2 * cos(wave);
 } else if (part.x < 1.5) {
  float age = fract(uTime * 0.085 + part.y), size = 2.5 + 15.0 * age; vAge = age;
  at += vec3(26.0 * age * age + 3.0 * sin(uTime * 0.5 + part.y * 40.0) * age, 4.0 + 62.0 * age, 9.0 * age * age);
  at += right * (part.z - 0.5) * size; at.y += (part.w - 0.5) * size;
 } else {
  float lick = 0.65 + 0.35 * sin(uTime * (9.0 + part.y * 5.0) + part.y * 50.0);
  at += vec3(sin(part.y * 44.0), 0.0, cos(part.y * 44.0)) * 1.6 + right * (part.z - 0.5) * 3.6 * (1.0 - 0.5 * part.w); at.y += part.w * 7.5 * lick; at += right * part.w * sin(uTime * 7.0 + part.y * 30.0);
 }
 gl_Position = projectionMatrix * viewMatrix * vec4(at, 1.0);
}`;
const FRAGMENT = `
varying vec4 vPart; varying vec3 vPaint; varying float vAge;
void main() {
 vec2 p = vPart.zw * 2.0 - 1.0;
 if (vPart.x < 0.5) gl_FragColor = vec4(vPaint, 1.0);
 else if (vPart.x < 1.5) { float a = 1.0 - smoothstep(0.1, 1.0, length(p)); gl_FragColor = vec4(vPaint, 0.34 * a * smoothstep(0.0, 0.12, vAge) * (1.0 - vAge)); }
 else { float w = 1.0 - vPart.w, a = (1.0 - smoothstep(0.3 * w, 0.95 * w + 0.02, abs(p.x))) * w; gl_FragColor = vec4(mix(vec3(1.6, 0.35, 0.03), vec3(2.4, 1.5, 0.45), a * w), min(1.0, a * 1.6)); }
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;

/** camp: { fire: [x, y, z], flags: [[x, y, z, [r, g, b]]] } from buildWorld(), in game units. */
export function createCampLife(camp) {
  if (!camp) return { meshes: [], light() {}, update() {}, dispose() {} };
  const position = [], part = [], paint = [], corner = (at, p, c) => { position.push(...at); part.push(...p); paint.push(...c); };
  const square = (at, what, own, [u0, v0, u1, v1], c) => { for (const [u, v] of [[u0, v0], [u1, v0], [u1, v1], [u0, v0], [u1, v1], [u0, v1]]) corner(at, [what, own, u, v], c); };
  camp.flags.forEach(([x, y, z, c], k) => { const paint_ = new Color().setRGB(...c, 'srgb').toArray(); for (let i = 0; i < LONG; i++) for (let j = 0; j < HIGH; j++) square([x, y, z], 0, k / camp.flags.length, [i / LONG, j / HIGH, (i + 1) / LONG, (j + 1) / HIGH], paint_); });
  for (let k = 0; k < FLAMES; k++) square(camp.fire, 2, k / FLAMES, [0, 0, 1, 1], [1, 1, 1]);
  for (let k = 0; k < PUFFS; k++) square(camp.fire, 1, k / PUFFS, [0, 0, 1, 1], [0.5, 0.5, 0.52]);
  const g = new BufferGeometry();
  for (const [name, list, size] of [['position', position, 3], ['part', part, 4], ['paint', paint, 3]]) g.setAttribute(name, new BufferAttribute(new Float32Array(list), size));
  const material = new ShaderMaterial({ uniforms: { uTime: { value: 0 }, uLight: { value: new Vector3(1, 1, 1) } }, vertexShader: VERTEX, fragmentShader: FRAGMENT, transparent: true, depthWrite: false, side: 2 });
  const mesh = new Mesh(g, material);
  mesh.frustumCulled = false; mesh.renderOrder = 3; mesh.matrixAutoUpdate = false;
  return {
    meshes: [mesh],
    /** sky: from skyFor(). */
    light(sky) { material.uniforms.uLight.value.set(...[0, 1, 2].map(i => Math.min(1.1, sky.ambSky[i] * 0.75 + sky.sunCol[i] * 0.35))); },
    /** state: sim.state. Far from the camp nothing of it is drawn. */
    update({ x, y }, dt) { material.uniforms.uTime.value += dt; mesh.visible = Math.hypot(camp.fire[0] - x, camp.fire[2] - y) < 4000; },
    dispose() { g.dispose(); material.dispose(); },
  };
}
