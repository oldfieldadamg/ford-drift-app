// Dust, spray, thrown earth and water stay out of the car and behind it. Two things say where the car is:
// - a small picture of how far away it is, made just before the real one: a puff is hidden by the car where its middle is behind it. The depth of the real picture cannot do that, because puffs are drawn nearer than they are, so that the ground does not cut them in half.
// - its hull, a simple shape in the car's own directions (floor, sides, and a roof line of 16 heights): nothing flies or stands inside it, also seen through a window.
import { DepthTexture, DoubleSide, Matrix4, MeshBasicMaterial, NearestFilter, Scene, Sphere, UnsignedIntType, Vector4, WebGLRenderTarget } from 'three';

/** Cars that hide what is behind them are on this layer too: the shapes that cast their shadows. */
export const COVER = 1;
const HEIGHTS = 16, WIDEST = 960; // of the roof line; points across the small picture at most

/** The shape of a car in game units, from its body part: { x0, x1, half: of the width, floor, top: heights from the back to the front, arches: [x, x] where the wheel arches end between the axles }. wheels, dims: from its model. */
export function hullOf(buffer, part, { wheels = [], dims }) {
  const pos = new Int16Array(buffer, part.pos, part.v * 3), at = (i, j) => pos[i * 3 + j] * part.sc + part.c[j], slices = Array.from({ length: HEIGHTS }, () => []), sill = [];
  let x0 = Infinity, x1 = -Infinity;
  for (let i = 0; i < part.v; i++) { const x = at(i, 0); if (x < x0) x0 = x; if (x > x1) x1 = x; }
  const reach = w => (w.x > 0 ? w.x - w.r - 1 : w.x + w.r + 1), ends = wheels.map(reach), from = Math.max(x0, ...ends.filter(x => x < 0)), to = Math.min(x1, ...ends.filter(x => x > 0));
  for (let i = 0; i < part.v; i++) {
    const x = at(i, 0), y = at(i, 1);
    slices[Math.min(HEIGHTS - 1, Math.floor((x - x0) / (x1 - x0 || 1) * HEIGHTS))].push(y); // || 1: a player's own model can be flat
    if (x > from && x < to && Math.abs(at(i, 2)) > dims.wid * 0.38) sill.push(y); // the sides between the wheels
  }
  const share = (list, k) => list.sort((a, b) => a - b)[Math.floor((list.length - 1) * k)];
  const top = slices.map(s => share(s, 0.97) ?? 0); // not the tip of an antenna
  return { x0, x1, half: dims.wid / 2, floor: sill.length ? share(sill, 0.05) : dims.h * 0.25, top, arches: [from, to] };
}

/** Shared by the shaders of smoke, lumps and water. deepInHull(p): how far a point of the world is inside the car, less than 0 outside. inCabin(p): the same place is where people sit, not in a wheel arch or beside the spare wheel. seenBeside(far, thick): 0 where the car hides something that is far units away and thick units deep, 1 where it does not. */
export const HULL = `
uniform mat4 hullFrom; uniform vec4 hull; uniform float hullTop[${HEIGHTS}], hullFloor; uniform vec2 hullArches;
float deepInHull(vec3 world) {
 vec3 p = (hullFrom * vec4(world, 1.0)).xyz;
 float ends = min(p.x - hull.x, hull.y - p.x), sides = min(min(hull.z - abs(p.z), p.y - hullFloor), ends);
 if (hull.w < 0.5 || sides < -4.0) return -4.0;
 float at = clamp((p.x - hull.x) / (hull.y - hull.x), 0.0, 1.0) * ${HEIGHTS}.0 - 0.5; int k = int(clamp(at, 0.0, ${HEIGHTS - 2}.0));
 return min(sides, mix(hullTop[k], hullTop[k + 1], clamp(at - float(k), 0.0, 1.0)) - p.y);
}
bool inCabin(vec3 world) {
 vec3 p = (hullFrom * vec4(world, 1.0)).xyz;
 return p.x > hull.x + 6.0 && p.x < hullArches.y && abs(p.z) < hull.z - (p.x > hullArches.x ? 1.8 : 4.5) && deepInHull(world) > 0.0;
}`;
export const BESIDE = `
uniform highp sampler2D coverMap; uniform vec4 cover, coverBox; uniform vec2 coverRange; uniform float coverNear;
float notHidden(ivec2 at, float far, float thick) {
 float d = texelFetch(coverMap, clamp(at, ivec2(0), ivec2(cover.zw) - 1), 0).r;
 if (d >= 1.0) return 1.0;
 return clamp((coverRange.x * coverRange.y / (coverRange.y - (coverRange.y - coverRange.x) * d) - far) / thick * 0.5 + 0.5, 0.0, 1.0);
}
float seenBeside(float far, float thick) {
 if (cover.x <= 0.0 || far + thick <= coverNear) return 1.0; // all of it is in front of the nearest car
 vec2 p = gl_FragCoord.xy * cover.xy - 0.5; if (any(lessThan(p, coverBox.xy)) || any(greaterThan(p, coverBox.zw))) return 1.0;
 vec2 f = fract(p); ivec2 i = ivec2(floor(p));
 return mix(mix(notHidden(i, far, thick), notHidden(i + ivec2(1, 0), far, thick), f.x), mix(notHidden(i + ivec2(0, 1), far, thick), notHidden(i + ivec2(1, 1), far, thick), f.x), f.y);
}`;

export function createCover() {
  const uniforms = {
    hullFrom: { value: new Matrix4() }, hull: { value: new Vector4() }, hullTop: { value: new Array(HEIGHTS).fill(0) }, hullFloor: { value: 0 }, hullArches: { value: [0, 0] }, // hull: back, front, half the width, whether there is one
    coverMap: { value: null }, cover: { value: new Vector4() }, coverRange: { value: [1, 2] }, coverBox: { value: new Vector4() }, coverNear: { value: 0 }, // cover: points of the small picture per point of the screen, and its size. coverBox: where on it cars are, coverNear: how far away the nearest one begins
  };
  const only = Object.assign(new Scene(), { overrideMaterial: new MeshBasicMaterial({ colorWrite: false, side: DoubleSide }) });
  let target;
  const ball = new Sphere(), box = uniforms.coverBox.value;
  /** Where cars can be on the small picture, from the balls around their parts: elsewhere no point of a puff has to look. */
  function bounds(cars, camera, w, h) {
    const { elements: P } = camera.projectionMatrix;
    let nearest = Infinity;
    box.set(w, h, -1, -1);
    for (const car of cars) car.traverseVisible(o => {
      if (!o.isMesh || !o.layers.isEnabled(COVER)) return;
      const from = o.isInstancedMesh || o.isBatchedMesh ? o : o.geometry;
      if (from === o || !from.boundingSphere) from.computeBoundingSphere();
      ball.copy(from.boundingSphere).applyMatrix4(o.matrixWorld);
      const { x, y, z } = ball.center.applyMatrix4(camera.matrixWorldInverse), r = ball.radius * 1.05 + 1, far = -z; // tyres bend a little
      if (far + r < camera.near) return;
      nearest = Math.min(nearest, far - r);
      if (far - r < camera.near) { box.set(-1, -1, w, h); return; }
      for (const d of [far - r, far + r]) { // the widest that the ball can look, seen from here
        const at = (v, k, off, size) => ((v * k / d - off) * 0.5 + 0.5) * size;
        box.x = Math.min(box.x, at(x - r, P[0], P[8], w) - 1.5); box.z = Math.max(box.z, at(x + r, P[0], P[8], w) + 1.5);
        box.y = Math.min(box.y, at(y - r, P[5], P[9], h) - 1.5); box.w = Math.max(box.w, at(y + r, P[5], P[9], h) + 1.5);
      }
    });
    uniforms.coverNear.value = nearest === Infinity ? 1e9 : nearest;
  }
  return {
    uniforms,
    /** car: from createCar(), once per picture after its update(). */
    follow({ hull, inner }) {
      inner.updateWorldMatrix(true, false);
      uniforms.hullFrom.value.copy(inner.matrixWorld).invert();
      uniforms.hull.value.set(hull.x0, hull.x1, hull.half, 1);
      uniforms.hullFloor.value = hull.floor;
      uniforms.hullTop.value = hull.top;
      uniforms.hullArches.value = hull.arches;
    },
    /** Before each picture. cars: groups in the scene, for the small picture. wanted: there is something in the air, and the eye is not in the car. */
    prepare(gl, camera, cars, wanted, width = gl.domElement.width, height = gl.domElement.height) {
      uniforms.cover.value.set(0, 0, 1, 1);
      if (!wanted && target) return; // the first one is made anyway, so that its shader is ready
      const small = Math.min(1, WIDEST / Math.max(width, height)), w = Math.max(1, Math.round(width * small)), h = Math.max(1, Math.round(height * small));
      if (!target) {
        target = new WebGLRenderTarget(w, h, { magFilter: NearestFilter, minFilter: NearestFilter, depthTexture: new DepthTexture(w, h, UnsignedIntType) });
        uniforms.coverMap.value = target.depthTexture;
      } else if (target.width !== w || target.height !== h) target.setSize(w, h);
      only.children = cars;
      const { autoUpdate } = gl.shadowMap;
      gl.shadowMap.autoUpdate = false;
      camera.layers.set(COVER);
      gl.setRenderTarget(target);
      gl.render(only, camera);
      if (wanted) bounds(cars, camera, w, h);
      gl.setRenderTarget(null);
      camera.layers.set(0);
      gl.shadowMap.autoUpdate = autoUpdate;
      only.children = [];
      if (!wanted) return;
      uniforms.cover.value.set(w / width, h / height, w, h);
      uniforms.coverRange.value = [camera.near, camera.far];
    },
  };
}
