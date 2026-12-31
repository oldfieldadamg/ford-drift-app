// Shadows of what stands still: one picture of the scenery as the sun sees it, taken when a run starts and again when something was knocked over. The sun does not move in a run, so each pixel costs one look-up and nothing is drawn twice.
// A small track is in the picture as a whole (art.still in the world of build/burnyard.js); on all others the picture follows the car (FOLLOW), taken again after every 40 m. The shadow of the player's car is still the one of render/renderer.js. docs/light.md
import { BatchedMesh, DepthTexture, DoubleSide, LessEqualCompare, LinearFilter, Matrix4, MeshBasicMaterial, NearestFilter, OrthographicCamera, Scene, UnsignedIntType, Vector3, WebGLRenderTarget } from 'three';

const SIDE = 2048, AGAIN = 0.2; // points along a side of the picture; seconds between two while things are flying about
const FOLLOW = { half: 1750, step: 400, ahead: 550 }; // units: half the width of the picture, how far the car drives until the next one, and how far in front of it the middle is
const picture = side => { const d = new DepthTexture(side, side, UnsignedIntType); d.compareFunction = LessEqualCompare; d.minFilter = d.magFilter = LinearFilter; return new WebGLRenderTarget(side, side, { depthTexture: d, minFilter: NearestFilter, magFilter: NearestFilter }); };
const none = picture(1);
/** For all materials: the same objects for every one of them. */
export const STILL = { uStill: { value: none.depthTexture }, uStillTo: { value: new Matrix4() }, uStillOn: { value: 0 }, uStillShown: { value: 1 }, uStillSun: { value: new Vector3(0, 1, 0) }, uStillStep: { value: 1 } };
export const STILL_HEAD = `
uniform highp sampler2DShadow uStill; uniform mat4 uStillTo; uniform float uStillOn, uStillShown, uStillStep; uniform vec3 uStillSun;
/** How much of the sun gets past the scenery. n: the way the surface faces, in the world. */
float stillSun(vec3 place, vec3 n) {
 if (uStillOn * uStillShown <= 0.0) return 1.0;
 float facing = clamp(dot(n, uStillSun), 0.0, 1.0);
 vec3 q = (uStillTo * vec4(place + n * uStillStep * (0.7 + 2.4 * (1.0 - facing)) + uStillSun * 0.4, 1.0)).xyz; vec2 off = abs(q.xy - 0.5);
 float edge = 1.0 - smoothstep(0.46, 0.498, max(off.x, off.y)); if (edge <= 0.0) return 1.0;
 vec2 t = vec2(0.8, 0.3) / ${SIDE}.0;
 float sun = texture(uStill, vec3(q.xy + t, q.z)) + texture(uStill, vec3(q.xy - t, q.z)) + texture(uStill, vec3(q.xy + vec2(-t.y, t.x), q.z)) + texture(uStill, vec3(q.xy + vec2(t.y, -t.x), q.z));
 return mix(1.0, sun * 0.25, edge * uStillOn);
}
`;

/** Writes depth only. The ground (kinds 8, 11, 12, 15 and 16) throws no shadow: it would get stripes of its own. joined: for land.js, whose points already are where they belong. */
function caster(joined) {
  const m = new MeshBasicMaterial({ side: DoubleSide, colorWrite: false });
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 tint;').replace('#include <project_vertex>', `#include <project_vertex>
float kind = tint.w - floor((tint.w + 0.5) / 20.0) * 20.0; if (kind > 7.5 && kind < 8.5 || kind > 10.5 && kind < 12.5 || kind > 14.5 && kind < 16.5) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);`);
    if (joined) s.vertexShader = s.vertexShader.replace('#include <batching_vertex>', 'mat4 batchingMatrix = mat4(1.0);');
  };
  m.customProgramCacheKey = () => `still ${joined}`;
  return m;
}

export function createStillShade(gl) {
  gl.initRenderTarget(none); gl.setRenderTarget(none); gl.clear(); gl.setRenderTarget(null); // a depth picture that nobody drew hides whatever reads it
  const camera = new OrthographicCamera(), half = new Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1), sun = STILL.uStillSun.value, p = new Vector3();
  let kinds, target, track, area, seen, at, wait = 0;
  function take() {
    const scene = new Scene(), land = track.land.casting(kinds[0], area === true && [at[0], at[1], FOLLOW.half * 1.6]), swapped = track.group.children.flatMap(m => (m.userData.still ? m.children : m)).filter(m => m instanceof BatchedMesh && m.castShadow) /* userData.still: a group of what never moves, such as a parking lot */.map(m => [m, m.material]);
    for (const [m] of swapped) m.material = kinds[1];
    scene.children.push(land, ...swapped.map(([m]) => m)); // without taking them out of the track
    const { autoClear } = gl, { autoUpdate, needsUpdate } = gl.shadowMap, before = gl.getRenderTarget();
    gl.shadowMap.autoUpdate = gl.shadowMap.needsUpdate = false; gl.autoClear = true;
    gl.setRenderTarget(target); gl.render(scene, camera); gl.setRenderTarget(before); STILL.uStill.value = target.depthTexture;
    gl.autoClear = autoClear; Object.assign(gl.shadowMap, { autoUpdate, needsUpdate });
    for (const [m, material] of swapped) m.material = material;
  }
  /** Puts the picture around the car if that has driven far enough. */
  function follow({ x, y, z, a }) {
    if (at && Math.hypot(x - at[2], y - at[3]) < FOLLOW.step) return false;
    const { half: r, ahead } = FOLLOW; at = [x + Math.cos(a) * ahead, y + Math.sin(a) * ahead, x, y];
    camera.position.set(at[0], z, at[1]).addScaledVector(sun, 9000); camera.up.set(0, 1, 0); camera.lookAt(at[0], z, at[1]); camera.updateMatrixWorld();
    // in steps of whole points, so that the edges of the shadows stay where they are from one picture to the next
    const step = 2 * r / SIDE, right = p.setFromMatrixColumn(camera.matrixWorld, 0), over = right.dot(camera.position); camera.position.addScaledVector(right, Math.round(over / step) * step - over);
    const up = p.setFromMatrixColumn(camera.matrixWorld, 1), high = up.dot(camera.position); camera.position.addScaledVector(up, Math.round(high / step) * step - high); camera.updateMatrixWorld();
    Object.assign(camera, { left: -r, right: r, top: r, bottom: -r, near: 2000, far: 14000 }); camera.updateProjectionMatrix();
    STILL.uStillTo.value.copy(half).multiply(camera.projectionMatrix).multiply(camera.matrixWorldInverse); STILL.uStillStep.value = step;
    return true;
  }
  return {
    /** next: from createTrack(). sky: from skyFor(). weather: { sky, tod }. next.still: [x0, z0, x1, z1, y0, y1], the part of the ground that is in the picture, or true for one that follows the car. Without it nothing happens. */
    set(next, { sun: [x, y, z] }, weather) {
      track = next; area = next.still; STILL.uStillOn.value = 0; STILL.uStill.value = none.depthTexture; // until take() has drawn one: at night, or with the setting off, nobody does
      seen = at = undefined; if (!area) return;
      kinds ||= [caster(true), caster(false)]; target ||= picture(SIDE);
      const l = Math.hypot(x, z) || 1; sun.set(x / l, Math.max(0.2, y / l), z / l).normalize(); // a sun that is almost down would leave nothing in the light
      STILL.uStillOn.value = { clear: 1, overcast: 0.4, rain: 0.25 }[weather.sky] ?? 1; if (area === true) { if (weather.tod === 'night') { area = undefined; STILL.uStillOn.value = 0; } return; } // the moon's shade is not worth a look-up for each point
     
      const mid = [(area[0] + area[2]) / 2, (area[4] + area[5]) / 2, (area[1] + area[3]) / 2]; camera.position.set(...mid).addScaledVector(sun, 5000); camera.up.set(0, 1, 0); camera.lookAt(...mid); camera.updateMatrixWorld();
      let r = 0, t = 0; for (const a of [0, 2]) for (const b of [1, 3]) for (const c of [4, 5]) { p.set(area[a], area[c], area[b]).applyMatrix4(camera.matrixWorldInverse); r = Math.max(r, Math.abs(p.x)); t = Math.max(t, Math.abs(p.y)); }
      Object.assign(camera, { left: -r, right: r, top: t, bottom: -t, near: 1500, far: 9000 }); camera.updateProjectionMatrix();
      STILL.uStillTo.value.copy(half).multiply(camera.projectionMatrix).multiply(camera.matrixWorldInverse); STILL.uStillStep.value = 2 * r / SIDE;
    },
    /** Before each picture. dt: seconds since the last. on: the setting. pose: { x, y, z, a } of the car. */
    update(dt, on = true, pose) {
      STILL.uStillShown.value = area && on ? 1 : 0;
      if (!area || !on) return;
      if (area === true && follow(pose)) seen = undefined;
      wait -= dt; if (track.moved === seen || wait > 0 && seen !== undefined) return;
      seen = track.moved; wait = AGAIN; take();
    },
    /** How much stronger the sun should be beside the light from the sky: tracks with a picture of their own have colours made for it. */
    get contrast() { return area === true ? STILL.uStillOn.value * STILL.uStillShown.value : 0; },
    dispose() { target?.dispose(); },
  };
}
