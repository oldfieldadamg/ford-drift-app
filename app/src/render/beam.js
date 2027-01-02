// What the headlights light up in the air: mist, and much more in rain. One draw that reads no picture: for each point of the screen it adds up the light that the drops scatter towards the eye on its way through the beams. docs/film-look.md
import { AddEquation, BufferAttribute, BufferGeometry, Color, CustomBlending, FrontSide, Matrix4, Mesh, OneFactor, ShaderMaterial, Vector3, ZeroFactor } from 'three';

const LONG = 420, LOW = -7, STEPS = 7; // units: how far it reaches, how far the road is below the lamps
const SPREAD = 0.3, RISE = 0.05; // how much wider to each side and higher it gets with each unit

/** Light between the eye and the road: the points are not spread evenly along the way but by the angle at which the lamp sees them, so that there are most where it is brightest (Kulla and Fajardo, Importance Sampling Techniques for Path Tracing in Participating Media, 2012). */
const FRAGMENT = `uniform vec3 tint; uniform float power; varying vec3 at, eye;
void main() {
 vec3 way = at - eye; float from = length(way), to = from + ${(LONG * 1.3).toFixed(1)}; way /= from;
 if (way.y < -1e-4) to = min(to, (${LOW.toFixed(1)} - eye.y) / way.y);
 if (way.x > 1e-4) to = min(to, (${LONG.toFixed(1)} - eye.x) / way.x); else if (way.x < -1e-4) to = min(to, -eye.x / way.x);
 if (to <= from) discard;
 float near = -dot(eye, way), off = max(length(eye + way * near), 1.5), a = atan((from - near) / off), b = atan((to - near) / off), sum = 0.0;
 for (int i = 0; i < ${STEPS}; i++) {
  vec3 p = eye + way * (near + off * tan(mix(a, b, (float(i) + 0.5) / ${STEPS}.0)));
  float s = p.x + 12.0, side = max(abs(p.z) - 4.0, 0.0) / (s * 0.17), high = p.y / s, d2 = dot(p, p);
  sum += exp(-side * side) * (1.0 - smoothstep(-0.05, 0.06, high)) * smoothstep(-2.0, 26.0, p.x) * (1.0 - smoothstep(0.3, 1.0, p.x / ${LONG.toFixed(1)})) * d2 / (d2 + 2500.0); // a real lamp is no point
 }
 float towards = max(-way.x, 0.0); // drops send most of the light on, to an eye that looks at the lamps
 gl_FragColor = vec4(tint * power * (1.0 + 2.0 * towards * towards) * min(sum * (b - a) * 3.4 / (off * ${STEPS}.0), 0.5), 1.0);
#include <colorspace_fragment>
}`;

export function createBeam() {
  const w = [6, 6 + LONG * SPREAD], h = [3, 3 + LONG * RISE], corner = (x, y, z) => [x ? LONG : 0, y ? h[x] : LOW, (z ? 1 : -1) * w[x]];
  const sides = [[[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]], [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]], [[0, 1, 0], [0, 1, 1], [1, 1, 1], [1, 1, 0]], [[0, 0, 1], [0, 0, 0], [1, 0, 0], [1, 0, 1]], [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]]];
  const geometry = new BufferGeometry().setAttribute('position', new BufferAttribute(new Float32Array(sides.flatMap(([a, b, c, d]) => [a, b, c, a, c, d].flatMap(v => corner(...v)))), 3));
  const uniforms = { tint: { value: new Color(1, 0.94, 0.82) }, power: { value: 0 }, from: { value: new Vector3() } };
  const mesh = new Mesh(geometry, new ShaderMaterial({
    uniforms, side: FrontSide, transparent: true, depthWrite: false, toneMapped: false, blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneFactor, blendDst: OneFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor,
    vertexShader: 'uniform vec3 from; varying vec3 at, eye; void main() { at = position; eye = from; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: FRAGMENT,
  }));
  mesh.frustumCulled = mesh.visible = false;
  mesh.renderOrder = 1.9; // behind smoke
  mesh.rotation.order = 'YZX';
  const back = new Matrix4(), { from } = uniforms;
  // three.js asks right before each picture, so mirrors see it from where they are
  mesh.onBeforeRender = (_, __, camera) => { from.value.setFromMatrixPosition(camera.matrixWorld).applyMatrix4(back.copy(mesh.matrixWorld).invert()); mesh.material.uniformsNeedUpdate = true; };
  return {
    mesh,
    /** much: from beamsIn(). pose: of the car, long: its length. view: the camera's place, [x, height, z]. */
    update(much, pose, long, view) {
      mesh.visible = much > 0.02;
      if (!mesh.visible) return;
      const c = Math.cos(pose.a), s = Math.sin(pose.a), nose = long / 2 - 1;
      mesh.position.set(pose.x + c * nose, pose.z + 7 + nose * Math.sin(pose.gp || 0), pose.y + s * nose);
      mesh.rotation.set(pose.gr || 0, -pose.a, pose.gp || 0);
      // an eye inside the beams sees no front of them: it fades out on the way in
      const x = (view[0] - mesh.position.x) * c + (view[2] - mesh.position.z) * s, z = Math.abs(-(view[0] - mesh.position.x) * s + (view[2] - mesh.position.z) * c), y = view[1] - mesh.position.y;
      const beside = Math.max(-x, x - LONG, z - 6 - x * SPREAD, y - 3 - x * RISE);
      uniforms.power.value = much * Math.min(1, Math.max(0, beside / 20));
      mesh.visible = uniforms.power.value > 0.01 && !(pose.rolling);
    },
  };
}
