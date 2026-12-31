// Asphalt that looks driven on: the low sun and the sky mirror in it, and dark rubber lies on the racing line, more of it in corners and where cars brake for them. Only the look, grip is the same everywhere. docs/light.md
import { BufferAttribute, BufferGeometry, Color, GLSL3, LinearFilter, LinearMipmapLinearFilter, Mesh, OrthographicCamera, RawShaderMaterial, Scene, Vector3, Vector4, WebGLRenderTarget } from 'three';
import { racingLine } from '../physics/racing-line.js';

const SIDE = 1024, WIDE = 9000, STEP = 900, BESIDE = 20; // points along a side of the map; units it shows; how far the car drives until the next one; how much of the ground beside the asphalt
const PUBLIC = 0.35, BRAKING = 900; // how much rubber a public road has beside a race track; from how far before a corner cars brake, units

/** For all materials. uWorn: 0 or 1, the setting. uRubber: how much rubber this track has. uLineAt: [corner of the map, x and z; one over its width; units from one side of the road to the other]. */
export const WORN = { uLine: { value: null }, uLineAt: { value: new Vector4(0, 0, 1, 1) }, uRubber: { value: 0 }, uWorn: { value: 0 }, uLowSun: { value: new Vector3(0, 1, 0) }, uSunLight: { value: new Color() }, uHorizon: { value: new Color() } };
export const WORN_HEAD = `
uniform sampler2D uLine; uniform vec4 uLineAt; uniform float uRubber, uWorn; uniform vec3 uLowSun, uSunLight, uHorizon; float rubber = 0.0, directSun = 1.0;
`;
/** Among the colours of asphalt: streaks along the road, from the place across it. */
export const WORN_LOOK = `  if (uRubber * uWorn > 0.0) {
   vec2 on = (vPlace.xz - uLineAt.xy) * uLineAt.z, out1 = abs(on - 0.5); float there = 1.0 - smoothstep(0.38, 0.49, max(out1.x, out1.y));
   if (there > 0.0) {
    vec4 line = texture2D(uLine, on); float across = line.g * uLineAt.w; vec2 slow = vPlace.xz / 2600.0;
    float streak = texture2D(uGrain, vec2(across / 60.0, slow.x + slow.y), -1.0).r * 0.55 + texture2D(uGrain, vec2(across / 23.0 + 0.3, slow.x - slow.y), -1.0).r * 0.45, blot = texture2D(uGrain, vPlace.xz / 1500.0).r;
    there *= uRubber * uWorn * line.b;
    rubber = clamp(line.r * (0.45 + 1.2 * smoothstep(0.32, 0.68, streak)) * (0.6 + 0.8 * blot), 0.0, 1.0) * there;
    base *= mix(vec3(1.0), vec3(1.14, 1.12, 1.07), (1.0 - line.r) * smoothstep(0.35, 0.7, streak * 0.5 + blot * 0.5) * 0.7 * there); // dust beside the line
    base *= mix(vec3(1.0), vec3(0.4, 0.41, 0.43), rubber * 0.95);
   }
  }
`;
/** Seen flat, worn stones mirror the sky above the horizon, and the sun in a long streak. */
export const WORN_SHINE = `if (uWorn > 0.0 && (is(12.0) || is(8.0))) {
 vec3 eye = normalize(vPlace - cameraPosition), n = inverseTransformDirection(normal, viewMatrix); float low = clamp(1.0 + eye.y, 0.0, 1.0), dry = uWorn * (1.0 - wetness);
 float sky = pow(max(low, 0.0), 7.0) * (0.2 + 0.16 * rubber) * dry; outgoingLight = outgoingLight * (1.0 - 0.5 * sky) + uHorizon * sky;
 float up = max(dot(n, normalize(uLowSun - eye)), 0.0);
 vec3 glitter = uSunLight * (1.0 - uNight) * dry * pow(max(up, 0.0), 80.0) * low * low * low * (0.012 + 0.035 * rubber) * directSun;
 outgoingLight += glitter / (1.0 + 5.0 * glitter); // the eye gets used to it: bright, but never a white spot
}
`;

const VERTEX = `in vec3 position; in vec2 across; uniform vec4 at; out vec2 vAt; out float vLoad;
void main() { vAt = across; vLoad = position.z; gl_Position = vec4((position.xy - at.xy) * at.z * 2.0 - 1.0, abs(across.x) * 0.9, 1.0); }`; // where roads lie beside or over each other, the nearer one counts
const FRAGMENT = `precision highp float; in vec2 vAt; in float vLoad; uniform float reach; out vec4 colour;
void main() { float d = abs(vAt.x * reach - vAt.y), band = 0.16 * (1.0 - smoothstep(34.0, 46.0, d)) + 0.2 * (1.0 - smoothstep(20.0, 32.0, d)) + 0.24 * (1.0 - smoothstep(9.0, 21.0, d)); colour = vec4(band * (0.5 + 0.6 * vLoad), vAt.x * 0.5 + 0.5, 1.0, 1.0); }`;

/** How hard tyres work at each point of the track, 0 to 1: in corners, and before them while the brakes are on. */
export function loadsOf(T) {
  const n = T.pts.length, load = Float32Array.from(T.kap, k => Math.min(1, Math.abs(k) * 500));
  let ahead = 0;
  for (let i = T.open ? n - 1 : 2 * n - 1; i >= 0; i--) {
    const [a, b] = [T.pts[i % n], T.pts[(i + 1) % n]];
    ahead = Math.max(load[i % n], ahead - Math.hypot(b[0] - a[0], b[1] - a[1]) / BRAKING);
    if (i < n) load[i] = Math.max(load[i], ahead * 0.85);
  }
  return load;
}
/** How much rubber lies on a track, 0 to 1. */
export const rubberOn = T => (!T.pts?.length || T.pts.length < 8 || T.surf === 'dirt' || T.endless || T.park || T.rocks || T.pad || T.dragStrip ? 0 : T.theme === 'touge' ? PUBLIC : 1);

/** Where the rubber of a measured track lies on the photo (T.venue.site.rubber: every so many metres of the lap, metres to the right of its middle): units to the right at each point of the track, or nothing. */
function rubberLine(T) { const list = T.venue?.site?.rubber, n = T.pts.length; return list && Float32Array.from(T.pts, (_, i) => { const u = i / n * list.length, k = Math.floor(u), f = u - k; return (list[k] * (1 - f) + list[(k + 1) % list.length] * f) * 10.17; }); }
/** The road as a flat strip for the map: three corners across at each point. */
export function stripOf(T) {
  const n = T.pts.length, line = rubberLine(T) || racingLine(T), load = loadsOf(T), reach = T.width / 2 + BESIDE, position = new Float32Array(n * 9), across = new Float32Array(n * 6), index = [];
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) {
    const s = k - 1, q = i * 3 + k;
    position.set([T.pts[i][0] + T.nrm[i][0] * s * reach, T.pts[i][1] + T.nrm[i][1] * s * reach, load[i]], q * 3); across.set([s, line[i]], q * 2);
    if (k < 2 && (i < n - 1 || !T.open)) { const a = q, b = q + 1, c = (q + 3) % (n * 3), d = (q + 4) % (n * 3); index.push(a, b, c, b, d, c); }
  }
  return { position, across, index, reach };
}

export function createWornRoad(gl) {
  const camera = new OrthographicCamera(), scene = new Scene(), at = WORN.uLineAt.value;
  let target, strip, track, place;
  function show(T) {
    if (strip) { scene.remove(strip); strip.geometry.dispose(); strip.material.dispose(); strip = undefined; }
    track = T; place = undefined;
    if (!(WORN.uRubber.value = rubberOn(T))) return;
    const { position, across, index, reach } = stripOf(T);
    const geometry = new BufferGeometry().setAttribute('position', new BufferAttribute(position, 3)).setAttribute('across', new BufferAttribute(across, 2)).setIndex(index);
    strip = new Mesh(geometry, new RawShaderMaterial({ glslVersion: GLSL3, vertexShader: VERTEX, fragmentShader: FRAGMENT, side: 2, uniforms: { at: { value: at }, reach: { value: reach } } }));
    strip.frustumCulled = false; scene.add(strip); at.w = reach * 2;
  }
  return {
    /** sky: from skyFor(). */
    light(sky) { WORN.uLowSun.value.set(...sky.sun).normalize(); WORN.uHorizon.value.setRGB(...sky.fog.map(v => v ** 2.2)); WORN.uSunLight.value.setRGB(...sky.sunCol); place = undefined; },
    /** Before each picture. T: sim.track. on: the setting. pose: { x, y } of the car. */
    update(T, on, pose) {
      WORN.uWorn.value = on ? 1 : 0;
      if (!on) return;
      if (track !== T) show(T);
      if (!strip || place && Math.hypot(pose.x - place[0], pose.y - place[1]) < STEP) return;
      place = [pose.x, pose.y]; at.set(pose.x - WIDE / 2, pose.y - WIDE / 2, 1 / WIDE, at.w);
      target ||= new WebGLRenderTarget(SIDE, SIDE, { generateMipmaps: true, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter }); WORN.uLine.value = target.texture;
      const { autoClear } = gl, shadows = gl.shadowMap.autoUpdate, before = gl.getRenderTarget(); gl.shadowMap.autoUpdate = false; gl.autoClear = true;
      gl.setRenderTarget(target); gl.render(scene, camera); gl.setRenderTarget(before); gl.autoClear = autoClear; gl.shadowMap.autoUpdate = shadows;
    },
  };
}
