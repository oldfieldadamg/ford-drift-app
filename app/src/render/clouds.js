// Clouds with a body: the space they fill is walked through step by step along each line of sight, and from each step on towards the sun, so that they are bright where the sun reaches them, dark below and glow at their edges.
// That is far too much work for each pixel of each picture. But clouds are a kilometre and more away and hardly change while one drives, so they go into a picture of the whole sky, a small piece in each frame, and the sky (renderer.js) only looks them up there, moved by what the car and the wind have done since.
// Loaded after the first picture. How it works, sources, own choices and cost: docs/clouds.md.
import { BufferAttribute, BufferGeometry, Color, LinearFilter, Mesh, NoBlending, OrthographicCamera, RepeatWrapping, Scene, ShaderMaterial, SRGBColorSpace, Vector2, Vector3, WebGL3DRenderTarget, WebGLRenderTarget } from 'three';
import { AIR, METRE, WIDE } from '../world/air.js';

const NOISE = 64, MAP = 256, SHADE = 512; // points along a side of the noise, of the map that says where clouds are, and of their shade
const FULL = [2048, 512], QUICK = [512, 128], PIECE = [64, 64], FADE = 1.2; // the picture of the sky, a small one to start with, what is drawn of it in one frame, seconds from one to the next
const PIECES = FULL[0] / PIECE[0] * FULL[1] / PIECE[1];
export const WIND = [7, 3]; // metres a second, x and z

const VERTEX = 'varying vec2 at; void main() { at = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }';
/** Noise that repeats: soft (Perlin's) and like cells (Worley's), several sizes of each. Red: the shape of a cloud, green: its curls. */
const MAKE_NOISE = `uniform float layer; varying vec2 at;
vec3 hash(vec3 p) { uvec3 q = uvec3(ivec3(p) + 64) * uvec3(1597334673u, 3812015801u, 2798796415u); q = (q.x ^ q.y ^ q.z) * uvec3(1597334673u, 3812015801u, 2798796415u); return vec3(q) / 4294967295.0; }
float cells(vec3 p, float n) {
 p *= n; vec3 c = floor(p), f = p - c; float d = 1.0;
 for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) { vec3 o = vec3(x, y, z), v = o + hash(mod(c + o, n)) - f; d = min(d, dot(v, v)); }
 return 1.0 - d;
}
float slope(vec3 c, vec3 o, vec3 f, float n) { return dot(hash(mod(c + o, n) + 17.0) * 2.0 - 1.0, f - o); }
float waves(vec3 p, float n) {
 p *= n; vec3 c = floor(p), f = p - c, u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0); vec2 o = vec2(0.0, 1.0);
 return mix(mix(mix(slope(c, o.xxx, f, n), slope(c, o.yxx, f, n), u.x), mix(slope(c, o.xyx, f, n), slope(c, o.yyx, f, n), u.x), u.y), mix(mix(slope(c, o.xxy, f, n), slope(c, o.yxy, f, n), u.x), mix(slope(c, o.xyy, f, n), slope(c, o.yyy, f, n), u.x), u.y), u.z);
}
void main() {
 vec3 p = vec3(at, layer); float soft = 0.0, much = 0.6;
 for (float n = 4.0; n < 40.0; n *= 2.0) { soft += waves(p, n) * much; much *= 0.5; }
 float round1 = cells(p, 4.0) * 0.625 + cells(p, 8.0) * 0.25 + cells(p, 16.0) * 0.125, curls = cells(p + 0.37, 6.0) * 0.55 + cells(p, 12.0) * 0.3 + cells(p, 24.0) * 0.15;
 soft = clamp(soft * 0.9 + 0.5, 0.0, 1.0);
 gl_FragColor = vec4(clamp((soft - (round1 - 1.0) * 0.85) / (1.0 - (round1 - 1.0) * 0.85) * 1.0, 0.0, 1.0) * round1, curls, soft, 1.0);
}`;
/** Where clouds stand, seen from above. Red: how likely one is, green: how tall it grows, blue: thin ice clouds high up. */
const MAKE_MAP = `varying vec2 at;
vec2 hash(vec2 p) { return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }
float soft(vec2 p, float n) { p *= n; vec2 c = floor(p), f = p - c, u = f * f * (3.0 - 2.0 * f), o = vec2(0.0, 1.0); return mix(mix(hash(mod(c, n)).x, hash(mod(c + o.yx, n)).x, u.x), mix(hash(mod(c + o.xy, n)).x, hash(mod(c + 1.0, n)).x, u.x), u.y); }
float cells(vec2 p, float n) { p *= n; vec2 c = floor(p), f = p - c; float sum = 0.0; for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) { vec2 o = vec2(x, y), v = o + 0.1 + 0.8 * hash(mod(c + o, n)) - f; sum += exp(-dot(v, v) * (5.0 + 9.0 * hash(mod(c + o, n) + 5.0).x)); } return 1.0 - exp(-1.3 * sum); }
void main() {
 float wide = soft(at, 5.0) * 0.6 + soft(at + 0.3, 11.0) * 0.4, one = cells(at, 10.0) * 0.74 + cells(at + 0.41, 27.0) * 0.26, ice = 0.0, much = 0.5;
 vec2 p = at + 0.05 * vec2(soft(at, 7.0), soft(at + 0.5, 7.0)); for (float n = 6.0; n < 200.0; n *= 2.0) { ice += soft(p, n) * much; much *= 0.55; }
 gl_FragColor = vec4(clamp(one * 0.8 + wide * 0.5 - 0.1, 0.0, 1.0), soft(at + 0.7, 9.0), ice, 1.0);
}`;

/** Metres everywhere. wide1: until everything repeats, a whole number of times the sizes of the noise. */
const AIRSPACE = `
uniform highp sampler3D noise; uniform sampler2D map; uniform vec3 toSun; uniform vec4 layer; uniform vec2 kind; uniform int looks; // layer: [bottom, height, how much of the sky, how thick]; kind: [0 heaps to 1 a closed blanket, how ragged]
const float WIDE1 = ${(WIDE / METRE).toFixed(1)}, EARTH = 6371000.0;
/** How much cloud there is at p, y above the ground. fine: with curls. */
float cloudAt(vec3 p, bool fine) {
 float h = (p.y - layer.x) / layer.y; if (h <= 0.0 || h >= 1.0) return 0.0;
 vec4 here = texture2D(map, p.xz / WIDE1);
 float likely = clamp(mix((here.r - 1.0 + layer.z) / max(layer.z, 0.05) * 1.9, 0.62 + 0.5 * here.r, kind.x), 0.0, 1.0); if (likely <= 0.0) return 0.0;
 float tall = mix(0.18 + 0.82 * pow(max(likely, 0.0), 0.7) * (0.35 + 0.65 * here.g), 0.22 + 1.1 * here.g * here.r + 0.2 * here.b, kind.x), shape = smoothstep(0.0, 0.05, h) * (1.0 - smoothstep(tall * 0.45, tall, h));
 vec3 q = vec3(p.x, p.y * 1.2, p.z);
 float body = smoothstep(0.2, 0.85, texture(noise, q * ${(8 / 24000).toExponential(6)}).r); body = mix(0.3 + 0.7 * body, body, smoothstep(0.0, 0.22, h)); float d = (0.45 + 0.55 * body) * shape - (1.0 - likely); // flat below, round above
 if (d <= 0.0) return 0.0;
 d /= likely;
 if (fine) { // heaps on heaps, at the bottom shreds instead
  float curl = texture(noise, q.yzx * ${(13 / 24000).toExponential(6)} + 0.2).g * 0.6 + texture(noise, q.zxy * ${(37 / 24000).toExponential(6)} + 0.6).g * 0.4; curl = smoothstep(0.42, 0.92, curl);
  d -= mix(curl, 1.0 - curl, clamp(h * 6.0, 0.0, 1.0)) * kind.y * (1.0 - d);
 }
 return clamp(d * 4.0, 0.0, 1.0) * (0.55 + 0.45 * h);
}
/** How much cloud lies between p and the sun, as an exponent. */
float overhead(vec3 p, vec3 way) {
 float sum = 0.0, step1 = layer.y * (looks > 5 ? 0.035 : 0.07), t = step1 * 0.5;
 for (int i = 0; i < 8; i++) { if (i >= looks) break; sum += cloudAt(p + way * t, looks > 5 && i < 3) * step1; t += step1 * 0.5; step1 *= looks > 5 ? 1.6 : 1.8; t += step1 * 0.5; }
 return sum * layer.w;
}
/** Metres along a line of sight up to a height, over the round earth. */
float reach(float up, float height) { float c = max(1.0 - up * up, 1e-6); return EARTH / c * (sqrt(up * up + 2.0 * height * c / EARTH) - up); }
`;
/** The picture of the sky. at.x: all the way round, at.y: from the horizon up. Colour of the clouds, and in alpha what they let through; the colours as roots, so that 8 bits are enough. */
const MARCH = `varying vec2 at; uniform vec2 from; uniform vec3 sunLight, top, side, ground; uniform float steps, ice, far;
${AIRSPACE}
/** Light bends mostly a little: forwards, and some straight back (Henyey and Greenstein). */
float bend(float c, float g) { return min((1.0 - g * g) / pow(max(1.0 + g * g - 2.0 * g * c, 0.0001), 1.5), 2.4); }
void main() {
 float turn = at.x * 6.2831853, high = 1.5707963 * pow(max(at.y, 0.0), 1.3333333), up = sin(high); vec3 d = vec3(cos(turn) * cos(high), up, sin(turn) * cos(high));
 float c = dot(d, toSun), t = reach(up, layer.x), end = min(reach(up, layer.x + layer.y), min(t + 14000.0, far * 2.5)), through = 1.0, seen = 0.0, weight = 0.0; vec3 sum = vec3(0.0);
 float grid = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))), small = max((end - t) / steps, layer.y / 45.0), was = 0.0; bool inside = false;
 // the light is scattered many times in a cloud. Each round keeps less, but also gets deeper and forgets its direction (Wrenninge)
 vec3 turned = vec3(mix(bend(c, 0.75), bend(c, -0.25), 0.4), mix(bend(c, 0.45), bend(c, -0.15), 0.4), 1.0) * vec3(0.6, 0.42, 0.22);
 t += small * grid;
 if (t < far * 2.2) for (int i = 0; i < 160; i++) {
  if (t > end || through < 0.015) break;
  vec3 p = d * t; p.y += (p.x * p.x + p.z * p.z) / (2.0 * EARTH); p.xz += from;
  float much = cloudAt(p, true);
  if (much > 0.0) {
   if (!inside) { inside = true; if (was > small * 1.5) { t -= was * 0.66; was = small; continue; } } // back to its edge
   float h = (p.y - layer.x) / layer.y, deep = overhead(p, toSun), lost = exp(-much * layer.w * small);
   vec3 light = sunLight * dot(turned, exp(-deep * vec3(1.0, 0.35, 0.11))) + mix(side * 0.25 + top * 0.4, top, smoothstep(0.0, 1.0, h)) * (0.4 + 0.5 * h) + ground * (1.0 - h) * 0.3;
   sum += through * (1.0 - lost) * light; weight += through * (1.0 - lost); seen += through * (1.0 - lost) * t; through *= lost;
   was = small;
  } else { inside = false; was = small * 2.4; }
  t += was;
 }
 float dist = weight > 0.0 ? seen / weight : 1.0, air = exp(-dist / far), clear = exp(-pow(max(dist / (far * 1.5), 0.0), 2.0)); // far clouds take on the colour of the air, and fade into it
 sum = mix(side * weight, sum, air) * clear; float shut = (1.0 - through) * clear;
 // ice, 9 km up: too thin for a shade of its own
 float t9 = reach(up, 9000.0); vec2 p9 = d.xz * t9 + from; float wisps = texture2D(map, p9 * vec2(1.4, 3.1) / WIDE1).b * 0.6 + texture2D(map, p9.yx * vec2(5.0, 2.0) / WIDE1 + 0.3).b * 0.4;
 float veil = ice * smoothstep(0.46, 0.8, wisps) * exp(-t9 / (far * 2.2)) * smoothstep(0.03, 0.2, up);
 sum += (1.0 - shut) * veil * (sunLight * (0.32 + 0.1 * bend(c, 0.7)) + top * 0.4); shut += (1.0 - shut) * veil;
 sum = shut > 0.004 ? sum / shut : sunLight * 0.45 + top * 0.4; // the colour alone, also where there is hardly any cloud: points in between are mixed, and would get a dark edge
 gl_FragColor = vec4(sqrt(clamp(sum / 2.0, 0.0, 1.0)) + (grid - 0.5) / 255.0, 1.0 - shut);
}`;
/** How much of the sun reaches the ground at each place. */
const MAKE_SHADE = `varying vec2 at;
${AIRSPACE}
void main() {
 vec3 p = vec3(at.x, 0.0, at.y) * WIDE1; p += toSun * (layer.x / toSun.y); vec3 way = toSun * (layer.y / toSun.y / 20.0); float sum = 0.0;
 for (int i = 0; i < 20; i++) sum += cloudAt(p + way * (float(i) + 0.5), false);
 gl_FragColor = vec4(vec3(exp(-sum * length(way) * layer.w * 0.35)), 1.0); // 0.35: light that was only bent a little still comes from the sun's side
}`;

/** The clouds of a weather: [bottom, height (metres), how much of the sky, light lost a metre], [heaps or blanket, raggedness], ice. */
const KINDS = {
  clear: { layer: [1150, 1350, 0.56, 0.024], kind: [0, 1.0], ice: 0.42, far: 32000, shade: 0.72, steps: 90 },
  overcast: { layer: [900, 900, 1, 0.012], kind: [0.85, 0.7], ice: 0, far: 15000, shade: 0.3, steps: 44 },
  rain: { layer: [450, 1300, 1, 0.009], kind: [1, 0.8], ice: 0, far: 7000, shade: 0, steps: 36 },
};

const screen = c => new Color().setRGB(...c, SRGBColorSpace);

/** gl: the WebGLRenderer. */
export function createClouds(gl) {
  const scene = new Scene(), flat = new OrthographicCamera(), quad = new Mesh(new BufferGeometry().setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)));
  quad.frustumCulled = false; scene.add(quad);
  const pass = (fragmentShader, uniforms = {}) => new ShaderMaterial({ vertexShader: VERTEX, fragmentShader, uniforms, depthTest: false, depthWrite: false, toneMapped: false, blending: NoBlending });
  const target = (w, h, wrapT) => new WebGLRenderTarget(w, h, { depthBuffer: false, minFilter: LinearFilter, magFilter: LinearFilter, wrapS: RepeatWrapping, ...(wrapT && { wrapT: RepeatWrapping }) });
  const noise = new WebGL3DRenderTarget(NOISE, NOISE, NOISE, { depthBuffer: false, minFilter: LinearFilter, magFilter: LinearFilter, wrapS: RepeatWrapping, wrapT: RepeatWrapping }), map = target(MAP, MAP, true), shade = target(SHADE, SHADE, true);
  noise.texture.wrapR = RepeatWrapping;
  const space = { noise: { value: noise.texture }, map: { value: map.texture }, layer: { value: [0, 0, 0, 0] }, kind: { value: [0, 0] }, looks: { value: 8 } }, sun = new Vector3(), lean = new Vector3();
  const makeNoise = pass(MAKE_NOISE, { layer: { value: 0 } }), makeMap = pass(MAKE_MAP), makeShade = pass(MAKE_SHADE, { ...space, toSun: { value: lean } });
  const u = { ...space, toSun: { value: sun }, from: { value: new Vector2() }, sunLight: { value: new Color() }, top: { value: new Color() }, side: { value: new Color() }, ground: { value: new Color() }, steps: { value: 80 }, ice: { value: 0 }, far: { value: 1 } }, march = pass(MARCH, u);
  const quick = target(...QUICK), full = [target(...FULL), target(...FULL)];
  let kind, low = 1, come = 0, made = false, next = 0, back = 0, fading = -1, dark, turn = 0;
  const wind = new Vector2(), eye = new Vector2(), work = new Vector2(), froms = new Map([[quick, new Vector2()], [full[0], new Vector2()], [full[1], new Vector2()]]);
  /** What the sky needs: the two pictures, how far the second has come in, and how far one has moved since each was made, for each metre of height. */
  const look = { uCloudsA: { value: quick.texture }, uCloudsB: { value: quick.texture }, uCloudMix: { value: 0 }, uMovedA: { value: new Vector2() }, uMovedB: { value: new Vector2() }, uClouds: { value: 0 } };
  let shown = quick, coming = quick;

  function run(material, into, layer1) {
    const was = gl.getRenderTarget(), clear = gl.autoClear, shadows = gl.shadowMap.autoUpdate;
    gl.autoClear = gl.shadowMap.autoUpdate = false;
    quad.material = material;
    gl.setRenderTarget(into, layer1);
    gl.render(scene, flat);
    gl.setRenderTarget(was);
    gl.autoClear = clear; gl.shadowMap.autoUpdate = shadows;
  }
  /** How far away in the clouds' own space, which drifts with the wind. */
  const place = to => to.set(eye.x - wind.x, eye.y - wind.y);
  const middle = () => kind.layer[0] + kind.layer[1] * 0.3;
  function moved(from, to) { place(to).sub(from).divideScalar(middle()); }

  return {
    look,
    /** The shaders, made while the pictures go on. */
    async prepare() {
      const all = new Scene(); all.add(...[makeNoise, makeMap, makeShade, march].map(m => new Mesh(quad.geometry, m)));
      gl.setRenderTarget(quick);
      const job = gl.extensions.has('KHR_parallel_shader_compile') ? gl.compileAsync(all, flat) : gl.compile(all, flat); // where the browser says when they are ready
      gl.setRenderTarget(null);
      await job;
      for (let z = 0; z < NOISE; z++) { makeNoise.uniforms.layer.value = (z + 0.5) / NOISE; run(makeNoise, noise, z); if (z % 8 === 7) await new Promise(done => setTimeout(done, 20)); } // a few in each frame
      run(makeMap, map);
      made = true;
    },
    /** sky: from skyFor(), toSun: direction. at: the camera, [x, z] in units. Works out the sky once, coarsely, and the shade; the rest follows in the next frames. */
    sky(sky, toSun, at) {
      if (!made) return;
      kind = KINDS[sky.weather] || KINDS.clear;
      eye.set(at[0] / METRE, at[1] / METRE);
      low = sky.lamplit ? 0 : 0.55 + 0.45 * Math.min(1, Math.max(0, (toSun.y - 0.2) / 0.3)); // in the evening light comes from the whole western sky; floodlights shine from below the clouds
      sun.copy(toSun); sun.y = Math.max(sun.y, 0.03); sun.normalize();
      lean.copy(toSun); lean.y = Math.max(lean.y, 0.4); lean.normalize(); // a sun that is almost down would leave the whole land in the shade
      space.layer.value = [...kind.layer]; space.kind.value = kind.kind; space.looks.value = sky.weather === 'clear' ? 8 : 4; // light in a closed blanket is soft
      u.ice.value = kind.ice; u.far.value = kind.far;
      const [r, g, b] = sky.sunCol, mean = (r + g + b) / 3, open = sky.weather === 'clear', red = open ? 0.65 : 0.1, much = (open ? 1 - 0.3 * sky.night : 1.9) * (sky.lamplit ? 0.07 : 1); // up there the sun is not as red as on the ground. The light of an overcast day is all in ambSky: the cloud above is what it comes through
      u.sunLight.value.setRGB(...[r, g, b].map(v => (v * red + mean * (1 - red)) * much)); u.top.value.copy(screen(sky.skyTop)); u.side.value.copy(screen(sky.skyHor)); u.ground.value.setRGB(...sky.ambGnd).multiplyScalar((open ? 1 : 0.2) * (sky.lamplit ? 0.15 : 1));
      if (open) u.top.value.multiplyScalar(1.5).lerp(u.side.value, 0.25);
      place(froms.get(quick)); u.from.value.copy(froms.get(quick)); u.steps.value = 32;
      run(march, quick);
      shown = coming = quick; next = 0; fading = -1;
      run(makeShade, shade);
      AIR.uCloudShade.value = shade.texture;
      AIR.uCloudLean.value.copy(lean).divideScalar(lean.y);
      dark = undefined; const mine = ++turn, pixels = new Uint8Array(SHADE * SHADE * 4);
      gl.readRenderTargetPixelsAsync(shade, 0, 0, SHADE, SHADE, pixels).then(() => { if (mine === turn) dark = pixels; }, () => {});
    },
    /** One frame on. at: the camera. The first time these clouds come in over the flat ones. */
    update(dt, at) {
      if (!kind) return;
      const on = come = Math.min(1, come + dt / FADE);
      wind.x += WIND[0] * dt; wind.y += WIND[1] * dt;
      eye.set(at.x / METRE, at.z / METRE);
      if (fading >= 0) { // the new picture comes in over the old one
        fading += dt / FADE;
        if (fading >= 1) { shown = coming; fading = -1; }
      } else {
        const into = full[back], [w, h] = PIECE, across = FULL[0] / w;
        if (!next) place(froms.get(into));
        u.from.value.copy(froms.get(into)); u.steps.value = kind.steps;
        for (let k = shown === quick ? 2 : 1; k > 0 && next < PIECES; k--) { // the first time quicker
          const i = next++ * 37 % PIECES; // here and there, so that no part of the work is much heavier than the next
          into.scissorTest = true; into.scissor.set(i % across * w, Math.floor(i / across) * h, w, h);
          run(march, into);
        }
        if (next === PIECES) { next = 0; coming = into; fading = 0; back = 1 - back; }
      }
      look.uCloudsA.value = shown.texture; look.uCloudsB.value = coming.texture; look.uCloudMix.value = Math.max(0, fading); look.uClouds.value = on;
      moved(froms.get(shown), look.uMovedA.value); moved(froms.get(coming), look.uMovedB.value);
      AIR.uCloudAt.value.set(-wind.x * METRE / WIDE % 1, -wind.y * METRE / WIDE % 1, on * kind.shade * low, 0);
    },
    /** How much of the sun reaches a car, 0 to 1. x, z, height: units. */
    sunAt(x, height, z) {
      const { x: a, y: b, z: much } = AIR.uCloudAt.value; if (!dark || !much) return 1;
      const to = (v, off, lean1) => { const s = (v - lean1 * height) / WIDE + off; return (s - Math.floor(s)) * SHADE - 0.5; };
      const px = to(x, a, AIR.uCloudLean.value.x), pz = to(z, b, AIR.uCloudLean.value.z), i = Math.floor(px), j = Math.floor(pz), f = px - i, g = pz - j, one = (k, l) => dark[(((l + SHADE) % SHADE) * SHADE + (k + SHADE) % SHADE) * 4] / 255;
      return 1 - much + much * ((one(i, j) * (1 - f) + one(i + 1, j) * f) * (1 - g) + (one(i, j + 1) * (1 - f) + one(i + 1, j + 1) * f) * g);
    },
    off() { AIR.uCloudAt.value.z = 0; look.uClouds.value = 0; },
    /** For the checks: the whole sky at once. */
    finish() { if (kind) { const until = coming; for (let k = 0; k < PIECES * 2 + 4 && (coming === until || fading >= 0); k++) this.update(fading >= 0 ? FADE : 0, { x: eye.x * METRE, z: eye.y * METRE }); } },
  };
}
