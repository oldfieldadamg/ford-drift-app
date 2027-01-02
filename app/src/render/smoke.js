// Smoke, dust and spray in one draw, and the shade of tyre smoke on the road in another.
// A puff is a ball of mist, worked out for each point of the picture: how far the line of sight goes through it, from where it comes in to where it meets the road, the car or the other side. So smoke stands on the road and never hangs below a tyre. docs/smoke.md
import { BufferAttribute, CustomBlending, DataTexture, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, LinearFilter, LinearMipmapLinearFilter, MathUtils, Mesh, OneFactor, RepeatWrapping, ShaderMaterial, UniformsLib, UniformsUtils, Vector3, Vector4, ZeroFactor } from 'three';
import { smokeSize } from '../physics/smoke.js';
import { mulberry } from '../physics/util.js';
import { BESIDE, HULL, createCover } from './cover.js';

const PUFFS = 640, NONE = [], SIZE = 256, FEWER = { from: 0.12, to: 0.4, share: 0.6, few: 300, many: 430 };

/** Billows like the head of a cauliflower: domes on domes. Red: how high, green and blue: which way they lean, alpha: finer ones. Repeats without a seam. */
export function billows() {
  const random = mulberry(77), high = new Float32Array(SIZE * SIZE), fine = new Float32Array(SIZE * SIZE), out = new Uint8Array(SIZE * SIZE * 4);
  for (const [cells, weight, to] of [[4, 0.56, high], [8, 0.3, high], [16, 0.14, high], [16, 0.6, fine], [32, 0.4, fine]]) {
    const at = Float32Array.from({ length: cells * cells * 2 }, random), wide = SIZE / cells;
    for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
      const u = x / wide, v = y / wide, i = Math.floor(u), j = Math.floor(v);
      let near = 9;
      for (let b = j - 1; b <= j + 1; b++) for (let a = i - 1; a <= i + 1; a++) {
        const k = ((b + cells) % cells * cells + (a + cells) % cells) * 2, dx = a + at[k] - u, dy = b + at[k + 1] - v, d = dx * dx + dy * dy;
        if (d < near) near = d;
      }
      to[y * SIZE + x] += weight * Math.sqrt(Math.max(0, 1 - near));
    }
  }
  const w = v => v & (SIZE - 1), byte = v => Math.max(0, Math.min(255, Math.round(v * 255)));
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    const i = y * SIZE + x, dx = high[y * SIZE + w(x + 2)] - high[y * SIZE + w(x - 2)], dy = high[w(y + 2) * SIZE + x] - high[w(y - 2) * SIZE + x];
    out.set([byte((high[i] - 0.3) / 0.7), byte(0.5 - dx * 2.2), byte(0.5 - dy * 2.2), byte((fine[i] - 0.3) / 0.7)], i * 4);
  }
  return out;
}

const instanced = size => new InstancedBufferAttribute(new Float32Array(PUFFS * size), size).setUsage(DynamicDrawUsage);
function round(attributes) {
  const geometry = new InstancedBufferGeometry();
  const c = Math.SQRT2 - 1; // eight corners: a square around a round puff has a sixth more points, all of them empty
  geometry.setAttribute('position', new BufferAttribute(new Float32Array([-1, -c, -c, -1, c, -1, 1, -c, 1, c, c, 1, -c, 1, -1, c].flatMap((v, i) => i % 2 ? [v, 0] : [v])), 3)).setIndex([0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 5, 0, 5, 6, 0, 6, 7]);
  for (const [name, a] of Object.entries(attributes)) geometry.setAttribute(name, a);
  geometry.instanceCount = 0;
  return geometry;
}
const DARK = { uLamp: { value: 0 }, uLampAt: { value: new Vector3() }, uLampTo: { value: new Vector3(1, 0, 0) }, uTail: { value: new Vector4(0, 0, 1, 0) }, uBrake: { value: 0 } };
// Headlights and tail lamps in smoke and spray after dark: of the player's car, and the headlights of one other, the partner in tandem.
const LAMPS = `uniform vec3 uLampAt, uLampTo, otherAt, otherTo; uniform float uLamp, uBrake, otherLamp; uniform vec4 uTail;
float headlights(vec3 p, vec3 ray, vec3 lamp, vec3 to) {
 vec3 way = p - lamp; float d = max(length(way), 1.0); way /= d; float c = dot(way, to), ahead = max(-dot(ray, way), 0.0);
 return (smoothstep(0.78, 0.97, c) + 0.1 * smoothstep(0.0, 0.8, c)) / (1.0 + d * d / 22500.0) * d * d / (d * d + 1200.0) * 0.8 * (0.55 + 0.9 * ahead * ahead * ahead); // smoke sends most of the light on, towards an eye that looks at the lamp
}
vec3 lampsOn(vec3 p, vec3 ray) {
 vec2 off = p.xz - uTail.xy; float back = -dot(off, uTail.zw), aside = dot(off, vec2(-uTail.w, uTail.z)), d2 = dot(off, off) + (p.y - uLampAt.y - 2.0) * (p.y - uLampAt.y - 2.0);
 vec3 sum = vec3(1.0, 0.93, 0.8) * (uLamp * headlights(p, ray, uLampAt, uLampTo) + (otherLamp > 0.0 ? otherLamp * headlights(p, ray, otherAt, otherTo) : 0.0));
 return sum + vec3(1.0, 0.07, 0.04) * uLamp * uBrake * 1.1 * smoothstep(-4.0, 10.0, back) / (1.0 + d2 / 700.0);
}`;
const own = { transparent: true, depthWrite: false, blending: CustomBlending, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor };

/** update(parts) takes sim.state.parts: { x, y, h, l: age, m: lifetime, r: size, c: colour, a: strength }, and of tyre smoke also what physics/smoke.js adds. */
/** lamps: { uLamp, uLampAt, uLampTo, uTail, uBrake } from createSurfaces(): what the car's own lamps light up in the smoke. */
export function createSmoke(cover = createCover(), lamps = DARK) {
  const other = { otherAt: { value: new Vector3() }, otherTo: { value: new Vector3(1, 0, 0) }, otherLamp: { value: 0 } };
  const centre = instanced(4), tint = instanced(4), wind = instanced(2), shape = instanced(4), ground = instanced(3), dark = instanced(4);
  const map = { value: new DataTexture(new Uint8Array([128, 128, 128, 128]), 1, 1) }, sun = { value: new Vector3(0, 1, 0) }, bright = { value: new Vector3(1, 1, 1) }, sky = { value: new Vector3(1, 1, 1) }, below = { value: new Vector3(0.4, 0.4, 0.4) };
  map.value.needsUpdate = true;
  const mesh = new Mesh(round({ centre, tint, wind, shape, ground }), new ShaderMaterial({
    ...own, fog: true, uniforms: { ...UniformsUtils.clone(UniformsLib.fog), billowMap: map, sun, bright, sky, below, ...lamps, ...other, ...cover.uniforms },
    vertexShader: `attribute vec4 centre, tint; attribute vec4 shape; attribute vec3 ground; attribute vec2 wind; uniform vec3 sun; uniform mat4 hullFrom; uniform vec4 hull; varying vec4 colour, place; varying vec2 at, on; varying vec4 kind; varying vec3 toSun, up; varying vec4 floorAt; varying vec2 turned;
#include <fog_pars_vertex>
void main() { at = position.xy; colour = tint;
float seed = shape.x, roll = seed * 6.28 + (fract(seed * 7.3) - 0.5) * shape.y * 2.4; turned = vec2(cos(roll), sin(roll));
on = mat2(turned.x, turned.y, -turned.y, turned.x) * at * 0.3 + vec2(seed * 7.3, seed * 3.1);
vec4 mvPosition = viewMatrix * vec4(centre.xyz, 1.0); float away = -mvPosition.z;
vec2 blown = (viewMatrix * vec4(wind.x, 0.0, wind.y, 0.0)).xy; float drawn = length(blown); // dust in the wind is flat and long, as seen from here, and smoke that just left a tyre is a streak
mvPosition.xy += position.xy * centre.w * vec2(1.0, shape.w) + (drawn > 0.01 ? blown * dot(position.xy, blown / drawn) * centre.w : vec2(0.0)); gl_Position = projectionMatrix * mvPosition;
place = vec4(cameraPosition + transpose(mat3(viewMatrix)) * mvPosition.xyz, away);
kind = vec4(centre.w, shape.y, shape.z, smoothstep(0.7, 1.8, away / centre.w)); // size, age, how much sun gets here, and nothing right in front of the eye
toSun = mat3(viewMatrix) * sun; up = mat3(viewMatrix) * vec3(0.0, 1.0, 0.0);
vec2 car = (hullFrom * vec4(centre.xyz, 1.0)).xz; float reach = centre.w * (1.0 + length(wind)) + 1.0; // only puffs that touch the car have to ask where it is
floorAt = vec4(ground.x - dot(ground.yz, centre.xz), ground.yz, hull.w > 0.5 && car.x > hull.x - reach && car.x < hull.y + reach && abs(car.y) < hull.z + reach ? 1.0 : 0.0);
vec4 nearer = projectionMatrix * (mvPosition + vec4(0.0, 0.0, clamp(away - 13.0, 0.0, centre.w), 0.0)); // as near as the ball begins: the road and walls behind that are left to the shader
gl_Position.z = nearer.z / nearer.w * gl_Position.w;
#include <fog_vertex>
}`,
    fragmentShader: `varying vec4 colour, place; varying vec2 at, on; varying vec4 kind; varying vec3 toSun, up; varying vec4 floorAt; varying vec2 turned; uniform vec3 sun, bright, sky, below; uniform sampler2D billowMap; ${HULL} ${BESIDE} ${LAMPS}
#include <fog_pars_fragment>
void main() { float out2 = dot(at, at); if (out2 >= 1.0 || kind.w <= 0.0) discard;
float size = kind.x, deep = sqrt(1.0 - out2), from = -deep, to = deep; vec3 ray = normalize(place.xyz - cameraPosition);
// between here and there, in radii along the line of sight: above the road, and in front of the car
float high = (place.y - floorAt.x - dot(floorAt.yz, place.xz)) / size, fall = ray.y - dot(floorAt.yz, ray.xz);
if (fall < 0.0) to = min(to, high / max(-fall, 0.001)); else from = max(from, -high / max(fall, 0.001));
if (to <= from) discard;
// two layers of billows that slide over each other: it boils
float age = kind.y; vec4 small = texture2D(billowMap, on * 2.3 - vec2(age * 0.22, 0.1)), big = texture2D(billowMap, on + (small.gb - 0.5) * 0.16 + vec2(0.0, age * 0.16)); // the fine ones pull the large ones into curls
float billow = big.r * 0.6 + small.r * 0.28 + small.a * 0.12, edge = 1.0 - out2, body = smoothstep(0.0, 1.0, edge * 1.25 - (1.0 - billow) * (0.55 + 0.3 * age)) * smoothstep(0.0, 0.25, edge);
float dense = colour.a * body * (0.3 + 1.7 * billow * billow);
if (dense * (to - from) < 0.004) discard; // the troughs between the billows: what hides them does not matter
to = min(to, seenBeside(place.w, size) * 2.0 - 1.0);
if (to <= from) discard;
float free = 1.0, under = 0.0;
if (floorAt.w > 0.5) {
 vec3 amid = place.xyz + ray * size * (from + to) * 0.5; free = 1.0 - smoothstep(-0.5, 2.0, deepInHull(amid));
 vec3 mine = (hullFrom * vec4(amid, 1.0)).xyz; under = mine.y < hullFloor + 1.0 ? smoothstep(0.0, 4.0, min(hull.z - abs(mine.z), min(mine.x - hull.x, hull.y - mine.x))) : 0.0; // little of it gets under the car, and no light
 free *= 1.0 - 0.45 * under;
 if (free <= 0.0) discard;
}
float thick = dense * (to - from), clears = exp(-thick), alpha = (1.0 - clears) * free * kind.w;
if (alpha < 0.004) discard;
vec2 lean = (big.gb - 0.5) * 2.0 + (small.gb - 0.5) * 0.7; lean = vec2(turned.x * lean.x + turned.y * lean.y, -turned.y * lean.x + turned.x * lean.y);
vec3 n = normalize(vec3(at * 0.9 + lean * 0.9, deep * 0.8 + 0.5)); float facing = dot(n, toSun) * 0.5 + 0.5, open = dot(n, up) * 0.5 + 0.5;
float sunny = kind.z * (0.12 + 0.88 * facing * facing) * (1.0 - 0.6 * under), facesSun = max(dot(ray, sun), 0.0), glow = facesSun * facesSun; glow = glow * glow * glow * clears * sqrt(clears) * kind.z; // towards the sun its thin edges light up
vec3 lit = bright * (sunny + 0.35 * glow) + mix(below, sky, open * (0.45 + 0.55 * billow)) * (1.0 - 0.5 * under);
if (colour.b >= colour.r) lit *= mix(vec3(1.0), vec3(0.86, 0.96, 1.1), clears * sqrt(clears)); // droplets this fine scatter blue light most: thin smoke is bluish, dust is not
if (uLamp > 0.05) lit += lampsOn(place.xyz + ray * size * (from + to) * 0.5, ray) * (0.5 + 0.5 * open) * (1.0 - 0.7 * under);
gl_FragColor = vec4(colour.rgb * lit, alpha);
#include <colorspace_fragment>
#include <fog_fragment>
}`,
  }));
  mesh.renderOrder = 2;
  mesh.userData.airy = true; // for render/rebuild.js
  const shade = new Mesh(round({ dark, ground }), new ShaderMaterial({
    ...own,
    uniforms: { sun },
    vertexShader: `attribute vec4 dark; attribute vec3 ground; uniform vec3 sun; varying vec2 at; varying float a;
void main() { at = position.xy; a = dark.w; vec2 along = length(sun.xz) > 0.01 ? normalize(sun.xz) : vec2(1.0, 0.0), q = at.x * along * min(2.0, 1.0 / max(sun.y, 0.3)) + at.y * vec2(-along.y, along.x); // longer in low sun
vec2 to = dark.xy + q * dark.z; vec4 mvPosition = viewMatrix * vec4(to.x, ground.x + dot(ground.yz, q * dark.z) + 0.5, to.y, 1.0);
gl_Position = projectionMatrix * mvPosition; vec4 nearer = projectionMatrix * (mvPosition + vec4(0.0, 0.0, 1.2, 0.0)); gl_Position.z = nearer.z / nearer.w * gl_Position.w; }`,
    fragmentShader: 'varying vec2 at; varying float a; void main() { float edge = max(0.0, 1.0 - dot(at, at)); gl_FragColor = vec4(0.0, 0.0, 0.0, a * edge * edge); }',
  }));
  shade.renderOrder = 0.6; // over the road and under tyre marks
  mesh.frustumCulled = shade.frustumCulled = false;
  let painted = false, strong = 1;
  const order = [], place = new Float32Array(PUFFS), list = [];
  /** How much sun gets through the cloud to each puff. Every third one stands for the smoke that is in the way: which ones never changes, so nothing flickers. */
  const seed = p => p.m * 97.31 % 1, blocks = [];
  function shadeIn(n, sizes) {
    blocks.length = 0;
    for (let i = 0; i < n; i++) if (list[i].x0 != null && seed(list[i]) < 0.34) blocks.push(i);
    const { x: sx, y: sy, z: sz } = sun.value;
    return p => {
      let way = 0;
      for (const j of blocks) {
        const q = list[j], r = sizes[j], dx = q.x - p.x, dy = q.h - p.h, dz = q.y - p.y, along = dx * sx + dy * sy + dz * sz;
        if (along <= 0) continue;
        const beside = (dx * dx + dy * dy + dz * dz - along * along) / (r * r);
        if (beside < 1) way += q.a * (1 - q.l / q.m) * (1 - beside) * Math.min(1, along / r);
      }
      return 0.22 + 0.78 * Math.exp(-0.75 * way);
    };
  }
  const sizes = new Float32Array(PUFFS);
  /** Two cars in one cloud: old smoke is soft and covers most of the picture, layer over layer. So as it ages (k: 0 to 1) more than half of the puffs hand what they hold to the others: as much smoke along each line of sight, in fewer layers. Only where there are many (crowd: 0 to 1), since thin smoke would show its gaps. Gives how much of its own a puff still has. */
  const handedOver = (p, k, crowd) => { const gone = crowd * MathUtils.smoothstep(k, FEWER.from, FEWER.to); return p.m * 53.77 % 1 < FEWER.share ? 1 - gone : 1 + gone * FEWER.share / (1 - FEWER.share); };
  return {
    mesh, shade,
    /** The picture of the billows is worked out after the first pictures of the game; until then smoke is smooth. */
    paint() {
      if (painted) return;
      painted = true;
      const picture = new DataTexture(billows(), SIZE, SIZE);
      Object.assign(picture, { wrapS: RepeatWrapping, wrapT: RepeatWrapping, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter, generateMipmaps: true, needsUpdate: true });
      map.value.dispose(); map.value = picture;
    },
    /** blown: more puffs in the same form, with long: [x, y], the wind and how far it draws them out. view: { eye, target } of the camera: what is farther away is drawn first. */
    update(parts, blown = NONE, view) {
      const some = Math.min(parts.length, PUFFS - blown.length), n = some + blown.length, first = parts.length - some; // the newest: smoke never vanishes at the wheels
      for (let i = 0; i < n; i++) list[i] = i < blown.length ? blown[i] : parts[first + i - blown.length];
      list.length = order.length = n;
      const { eye = [0, 0, 0], target = [0, 0, 0] } = view || {}, d = [0, 1, 2].map(i => target[i] - eye[i]);
      for (let i = 0; i < n; i++) { const p = list[i]; order[i] = i; sizes[i] = smokeSize(p); place[i] = p.x * d[0] + p.h * d[1] + p.y * d[2]; }
      const from = eye[0] * d[0] + eye[1] * d[1] + eye[2] * d[2], whole = d[0] * d[0] + d[1] * d[1] + d[2] * d[2] || 1, clear = i => { if (!view) return 1; const t = Math.max(0, Math.min(1, ((place[i] - from) / whole - 0.35) / 0.6)); return 0.3 + 0.7 * t * t * (3 - 2 * t); }; // our own choice: thinner between the camera and the car, so that a chase camera still sees what it follows
      if (view) { // not those around the eye, which would only be a grey veil over all of the picture, nor those behind it
        const long = Math.sqrt(whole);
        let kept = 0;
        for (const i of order) if (place[i] - from > sizes[i] * 0.7 * long) order[kept++] = i;
        order.length = kept;
      }
      if (view) order.sort((a, b) => place[b] - place[a]);
      const sunAt = shadeIn(n, sizes), { x: sx, y: sy, z: sz } = sun.value, low = 1 / Math.max(sy, 0.3);
      let drawn = 0, shades = 0, crowd = 0;
      for (let i = 0; i < n; i++) crowd += list[i].x0 != null;
      crowd = MathUtils.smoothstep(crowd, FEWER.few, FEWER.many);
      for (const j of order) {
        const p = list[j], k = Math.max(0, p.l / p.m), tyre = p.x0 != null, holds = tyre ? handedOver(p, k, crowd) : 1;
        if (holds < 0.01) continue;
        const i = drawn++, r = sizes[j], g = tyre ? p.g + p.sx * (p.x - p.x0) + p.sy * (p.y - p.y0) + 0.3 : p.h - p.vh * Math.max(0, p.l) - 3;
        const h = tyre ? Math.max(p.h, g + r * 0.42) : p.h; // a ball that swells on the road is pushed up by it
        centre.setXYZW(i, p.x, h, p.y, r);
        if (p.long) wind.setXY(i, ...p.long); else if (tyre) wind.setXY(i, p.lx / r, p.ly / r); else wind.setXY(i, 0, 0);
        shape.setXYZW(i, seed(p), tyre ? Math.min(1, p.l / 3) : k, tyre ? sunAt({ x: p.x, y: p.y, h }) : 1, p.long ? 0.5 : 1);
        if (tyre) ground.setXYZ(i, g, p.sx, p.sy); else ground.setXYZ(i, j < blown.length ? -1e6 : g, 0, 0);
        // the same smoke in a larger ball is thinner, though less than by the book, since the puffs beside it fill in
        const a = tyre ? holds * p.a * Math.min(1, 0.3 + p.l * 20) * Math.min(1, (1 - k) * 1.4) ** 1.5 * 0.4 * Math.min(2.4, (9 / r) ** 0.8) * clear(j) : (1 - k) * 0.22 * (p.a || 1);
        tint.setXYZW(i, p.c[0] ** 2.2, p.c[1] ** 2.2, p.c[2] ** 2.2, a);
        const cast = tyre ? a * 0.32 * strong : 0, off = Math.min(h - g, r) * low;
        dark.setXYZW(i, p.x - sx * off, p.y - sz * off, cast > 0.01 ? r * 0.95 : 0, cast);
        shades += cast > 0.01;
      }
      mesh.geometry.instanceCount = drawn;
      shade.geometry.instanceCount = shades ? drawn : 0;
      shade.visible = shades > 0;
      for (const a of [centre, tint, wind, shape, ground, dark]) a.needsUpdate = true;
    },
    get count() { return list.length; },
    /** sky: from skyFor(). Smoke is as bright as the day. */
    /** The other car whose headlights shine into the smoke: { x, y, a }, or nothing. z: height of the road there, power: of the lamps. */
    partner(car, z, power) {
      other.otherLamp.value = car ? power : 0;
      if (car) { const c = Math.cos(car.a), s = Math.sin(car.a); other.otherAt.value.set(car.x + c * 20, z + 6, car.y + s * 20); other.otherTo.value.set(c, -0.07, s).normalize(); }
    },
    light({ ambSky, ambGnd = ambSky, sunCol, sun: to = [0, 1, 0] }) {
      sun.value.set(...to).normalize();
      bright.value.set(...sunCol).multiplyScalar(0.5); sky.value.set(...ambSky).multiplyScalar(0.8); below.value.set(...ambGnd).multiplyScalar(0.8);
      strong = Math.min(1, Math.max(...sunCol));
    },
  };
}
