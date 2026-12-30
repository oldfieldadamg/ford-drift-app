// A building lit by floodlights, with rooms behind its windows: Michigan Central Station as it is since 2024. One draw with a material of its own, made only on a track that has one.
// Corners come from world/build/station.js: 12 numbers as everywhere, the two for a picture say what lights the corner: [metres from the axis of the lamp, which lamp], or for a pane of glass where on the window it is.
// Lamps: 1 at the foot of the tower's piers, 2 on the ledge below the arcade, 3 between the columns of the waiting room, 4 along its cornice, 5 between the windows of the low wings, 6 under the canopy, 7 along the ledge, 8 light from all around, as strong as the first number. Tens: which side of the building the wall is on, 0 front, 1 east, 2 back, 3 west, 4 a corner between two of them, lit without shadows.
// The lamps shine up along the walls, so everything that stands out throws its shadow upwards: createShadows() looks at the building once from below, side by side and storey by storey.
import { BufferAttribute, BufferGeometry, Camera, DepthTexture, DoubleSide, LessEqualCompare, LinearFilter, Mesh, MeshStandardMaterial, NearestFilter, NoBlending, RedFormat, Scene, ShaderMaterial, UnsignedShortType, Vector2, Vector3, Vector4, WebGLRenderTarget } from 'three';

const AMBER = [1.42, 0.86, 0.24], GOLD = [1.2, 0.82, 0.38];
/** What the lights have shown so far, on photos: amber on most nights, violet and blue in July 2023, blue on game days. [tower, arcade and cornice, cornice of the waiting room, its columns and the wings]. Stone and brick are yellow, so the light needs far more blue than its look. */
export const SHOWS = { amber: [AMBER, AMBER.map(v => v * 1.1), GOLD, GOLD], violet: [[0.05, 0.045, 0.14], [0.95, 0.52, 4.6], [0.02, 0.12, 3.8], [0.12, 0.09, 0.2]], blue: [[0, 0.72, 3.7], [0, 0.8, 4.2], [0.05, 0.62, 1.9], GOLD.map(v => v * 0.75)] };
const ORDER = ['amber', 'violet', 'blue'], HOLD = 45, FADE = 4; // seconds

const VERTEX = '#include <common>\nattribute vec2 spot; varying vec2 vSpot;', HEAD = `#include <common>
varying vec2 vSpot; uniform vec3 uTower, uCrown, uBand, uFoot; uniform vec2 uMiddle, uAlong, uOut, uFine, uSheet; uniform vec4 uTiles[16]; uniform sampler2DShadow uShade; const vec2 STEEP = vec2(0.4226, 0.9063); uniform float uBase; float pane = 0.0, rough = 0.0; const vec3 GOLDEN = vec3(1.1, 0.74, 0.36);
vec3 roomSeen(vec3 up1) { // the room behind the glass: where the eye's way through the window meets its walls, floor or ceiling
  vec3 what = vTint.rgb / 255.0, eye = normalize(vPlace - cameraPosition), across = vec3(up1.z, 0.0, -up1.x);
  if (what.b > 0.75) return vec3(0.0);
  bool office = what.b < 0.15, hall = what.b > 0.4;
  vec3 size = office ? vec3(1.9, 3.1, 6.0) : hall ? vec3(10.25, 16.5, 20.0) : vec3(2.2, 8.0, 9.0), d = vec3(dot(eye, across), eye.y, max(-dot(eye, up1), 0.02)), p = vec3(vSpot, 0.0);
  vec3 to = vec3(((d.x > 0.0 ? size.x : -size.x) - p.x) / d.x, ((d.y > 0.0 ? size.y : 0.0) - p.y) / d.y, size.z / d.z); if (!office) to.x = 1e4; // halls go on to the side
  float t = min(to.x, min(to.y, to.z)); vec3 hit = p + d * t; float bright, far = hit.z / size.z;
  if (t == to.y) bright = d.y > 0.0 ? office ? 0.42 + 1.9 * step(0.55, abs(hit.x)) * step(abs(hit.x), 0.95) * step(0.35, fract(hit.z / 1.9)) : 0.95 - 0.35 * step(0.86, max(fract(hit.x / 1.7), fract(hit.z / 1.7))) : office ? 0.24 : 0.5 + 0.12 * step(0.5, fract(hit.x / 3.0 + 0.5 * step(0.5, fract(hit.z / 3.0))));
  else if (t == to.z) { bright = office ? 0.62 - 0.24 * step(hit.y, 0.9 + 0.8 * fract(what.r * 53.0)) * step(0.4, fract(hit.x * 0.7 + what.r * 19.0)) : 0.72 - 0.02 * hit.y; if (hall) { float x = abs(mod(hit.x + 10.25, 20.5) - 10.25), arch = hit.y < 9.0 ? x - 3.4 : length(vec2(x, hit.y - 9.0)) - 3.4; bright = arch < 0.0 ? 0.3 : 0.5 + 0.5 * exp(-arch * 1.4) + (hit.y > 9.0 ? 0.55 * smoothstep(0.35, 0.6, abs(fract(arch / 1.5) - 0.5) * 2.0) : 0.25 * step(0.8, fract(hit.y / 3.2))); } }
  else bright = office ? 0.5 : 0.55;
  if (!office) bright *= (0.75 + 0.45 * exp(-hit.y / 9.0)) * 0.9;
  float blind = office ? 2.95 - 2.3 * max(0.0, fract(what.r * 37.0) - 0.5) : 99.0, lamps = fract(what.r * 83.0);
  if (vSpot.y > blind) bright = 0.36 + 0.05 * step(0.5, fract(vSpot.y * 9.0));
  vec3 cool = lamps < 0.3 ? vec3(0.84, 1.0, 0.7) : lamps < 0.72 ? vec3(1.0, 0.95, 0.8) : lamps < 0.88 ? vec3(0.8, 0.93, 1.0) : vec3(0.42, 0.66, 1.0); // tubes, warm white, daylight, a screen
  return mix(cool, office ? vec3(1.0, 0.76, 0.46) : vec3(1.0, 0.44, 0.1), what.g) * bright * mix(1.0, 0.72, far) * what.r;
}
float around(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
vec3 stones() { // limestone in courses and brick, instead of the patterns of the other tracks; glass has no colour of its own
  if (pane > 0.5) { return vec3(0.045); }
  bool cut = abs(kind - 7.0) < 0.5, brick = abs(kind - 1.0) < 0.5; if (!cut && !brick) return vTint.rgb / 255.0;
  kind = 0.0; vec3 up1 = inverseTransformDirection(normalize(vNormal), viewMatrix), base = vTint.rgb / 255.0; if (abs(up1.y) > 0.7) return base;
  vec2 at = vec2(dot(vPlace.xz, normalize(vec2(-up1.z, up1.x))), vPlace.y - uBase) / 10.17, size = cut ? vec2(1.42, 0.61) : vec2(0.21, 0.068), p = at / size; p.x += 0.5 * mod(floor(p.y), 2.0);
  vec2 soft = fwidth(p), cell = floor(p), e = 0.5 - abs(fract(p) - 0.5), gap = (cut ? 0.009 : 0.005) / size, joint = 1.0 - smoothstep(gap, gap + soft, e); joint *= min(vec2(1.0), 2.0 * gap / soft + step(soft, gap));
  float near = 1.0 - smoothstep(0.25, 0.8, max(soft.x, soft.y)), who = around(cell), slow = texture2D(uGrain, at / vec2(9.0, 23.0)).r, rows = texture2D(uGrain, at / vec2(94.0, 23.0)).g - 0.5, fine1 = texture2D(uGrain, at / vec2(37.0, 11.0) + 0.13).g - 0.5, patch1 = texture2D(uGrain, at / vec2(17.0, 5.1) + 0.37).r - 0.5, runs = texture2D(uGrain, at / vec2(2.3, 31.0) + 0.71).r;
  rough = cut ? 0.3 * patch1 + near * 0.2 * (around(cell + 3.0) - 0.5) : 0.75 * rows + 0.4 * fine1 + 0.22 * patch1 + near * 0.9 * (around(cell + 3.0) - 0.5); // light from below catches the rows of the brick that stand out
  if (cut) { // blocks from different beds, some gray, some brown, and what a hundred years of rain and coal smoke left
    float bed = around(cell + 7.0); base *= 1.0 + near * 0.16 * (who - 0.5); base *= mix(vec3(1.0), bed < 0.33 ? vec3(0.95, 0.96, 0.98) : bed < 0.6 ? vec3(1.02, 0.98, 0.93) : bed < 0.68 ? vec3(0.87, 0.84, 0.82) : vec3(1.0), near);
    base *= mix(vec3(1.0), vec3(0.6, 0.57, 0.56), 0.75 * smoothstep(0.5, 0.95, runs) + 0.35 * smoothstep(0.1, 0.5, patch1));
  } else { base *= 1.0 + near * 0.34 * (who - 0.5); base = mix(base, base * vec3(0.86, 0.8, 0.76), near * step(0.8, around(cell + 7.0))); base *= mix(vec3(1.0), vec3(0.84, 0.8, 0.78), smoothstep(0.55, 0.95, runs)); }
  return base * (0.86 + 0.28 * slow) * (1.0 - (cut ? 0.26 : 0.2) * max(joint.x, joint.y));
}
float around1(float v) { return fract(sin(v * 91.7) * 4371.3); }
// how much of the light from below gets here: 1 on a smooth wall that nothing shades. rough: which way the stone's own bumps lean
float skims(vec3 up1, float side, int storey, vec3 at) {
  vec2 out1 = side < 0.5 ? vec2(0.0, 1.0) : side < 1.5 ? vec2(1.0, 0.0) : side < 2.5 ? vec2(0.0, -1.0) : side < 3.5 ? vec2(-1.0, 0.0) : vec2(0.0);
  vec2 flat1 = vec2(dot(up1.xz, uAlong), dot(up1.xz, uOut)); float faces = side > 3.5 ? length(flat1) : dot(flat1, out1), full = max(0.0, (STEEP.x * faces - STEEP.y * up1.y) / STEEP.x);
  full *= max(0.0, 1.0 + rough * 1.7); if (side > 3.5) return min(full, 2.2);
  bool end = mod(side, 2.0) > 0.5; int k = int(side) * 4 + storey; vec4 tile = uTiles[k]; at += vec3(flat1.x, up1.y, flat1.y) * 0.07;
  vec2 q = (vec2(end ? at.z : at.x, dot(vec2(dot(at.xz, out1), at.y), STEEP.yx)) - tile.zw) * (end ? uFine.y : uFine.x) + tile.xy;
  return min(full, 2.2) * texture(uShade, vec3(q / uSheet, (dot(vec2(at.y, -dot(at.xz, out1)), STEEP.yx) - 0.09 + 60.0) / 150.0));
}
vec3 floodlight(vec3 up1) {
  float id = floor(vSpot.y + 0.5), side = floor(id / 10.0), lamp = id - side * 10.0, x = vSpot.x, y = (vPlace.y - uBase) / 10.17;
  if (lamp < 0.5) return vec3(0.0);
  if (lamp > 7.5) return GOLDEN * x;
  if (lamp > 5.5 && lamp < 6.5) return vec3(1.0, 0.68, 0.27) * max(0.12, 0.95 - 0.15 * x);
  vec2 from = (vPlace.xz - uMiddle) / 10.17; vec3 at = vec3(dot(from, uAlong), y, dot(from, uOut));
  if (lamp > 6.5) { vec4 far = abs(vec4(at.z, at.x - 52.5, at.z + 32.3, at.x + 52.5)); float near = min(min(far.x, far.y), min(far.z, far.w)); side = near == far.x ? 0.0 : near == far.y ? 1.0 : near == far.z ? 2.0 : 3.0; if (abs(at.x) < 34.0) side = at.z > -16.0 ? 0.0 : 2.0; }
  int storey = lamp < 1.5 ? 0 : lamp < 2.5 || lamp > 6.5 ? 1 : lamp > 3.5 && lamp < 4.5 && y > 15.86 ? 3 : 2;
  float got = 0.93 * skims(up1, side, storey, at) + 0.07;
  if (lamp < 1.5) { // each pier has a lamp of its own, some more orange than others; they fade on the way up
    float h = max(0.0, y - 15.0), w = 0.5 + 0.045 * h, pier = around1(floor((mod(side, 2.0) > 0.5 ? at.z : at.x) / 3.83 + 0.5) + side * 40.0), reach = side < 0.5 && abs(at.x) < 35.0 ? 15.0 : 11.0;
    vec3 warm = uTower.r > uTower.b ? mix(vec3(1.0, 1.04, 1.0), vec3(1.06, 0.8, 0.55), pier * pier) : vec3(1.0);
    return uTower * warm * got * (0.8 + 0.4 * around1(pier + 3.0)) * ((1.55 * exp(-x * x / (2.0 * w * w)) + 0.4) * exp(-h / reach) + 0.022);
  }
  if (lamp < 2.5) { float h = max(0.0, y - 59.0); return uCrown * got * (0.13 + 1.35 * exp(-x * x / 0.42) * exp(-h / 6.0) + 0.42 * smoothstep(6.8, 9.6, h)); }
  if (lamp < 3.5) { float h = max(0.0, y); return uFoot * got * ((1.05 * exp(-x * x / 0.95) + 0.07) * exp(-h / 11.0) + 0.02); }
  if (lamp < 4.5) return uBand * got * (y > 15.86 ? 0.5 + 0.35 * exp(-(y - 15.8) / 2.0) : 0.62);
  if (lamp < 5.5) { float h = max(0.0, y), w = 0.4 + 0.1 * h; return uFoot * got * (0.95 * exp(-x * x / (2.0 * w * w)) * exp(-h / 4.6) + 0.02); }
  return uCrown * got * 0.62;
}`;
const LIGHT = `vec3 out1 = inverseTransformDirection(normal, viewMatrix);
if (pane > 0.5) { vec3 what = vTint.rgb / 255.0; outgoingLight += what.b > 0.75 ? vec3(1.0, 0.8, 0.5) * (0.35 + 1.3 * uNight) : roomSeen(out1) * mix(0.16, 1.25, uNight); }
else outgoingLight += diffuseColor.rgb * floodlight(out1) * uNight * 1.5;
outgoingLight += vFlash;`;

/** lit: { vertices, base: the height of the forecourt } from buildWorld(). shape: a material for shapes, from createSurfaces(). */
export function createFloodlit({ vertices: a, base, axes }, shape) {
  const n = a.length / 12, place = new Float32Array(n * 3), normal = new Float32Array(n * 3), tint = new Uint8Array(n * 4), spot = new Float32Array(n * 2);
  for (let i = 0, k = 0; i < n; i++, k += 12) {
    for (let j = 0; j < 3; j++) { place[i * 3 + j] = a[k + j]; normal[i * 3 + j] = a[k + 3 + j]; tint[i * 4 + j] = Math.max(0, Math.min(255, Math.round(a[k + 6 + j] * 255))); }
    tint[i * 4 + 3] = a[k + 11]; spot[i * 2] = a[k + 9]; spot[i * 2 + 1] = a[k + 10];
  }
  const geometry = new BufferGeometry().setAttribute('position', new BufferAttribute(place, 3)).setAttribute('normal', new BufferAttribute(normal, 3)).setAttribute('tint', new BufferAttribute(tint, 4)).setAttribute('spot', new BufferAttribute(spot, 2)), parts = turnedAway(place, normal, base, axes);
  geometry.setIndex(new BufferAttribute(parts.index, 1));
  const colours = ['uTower', 'uCrown', 'uBand', 'uFoot'].map(() => new Vector3()), material = new MeshStandardMaterial({ side: DoubleSide, roughness: 0.85 });
  Object.assign(material.defines, shape.defines);
  const shadows = createShadows(geometry, base, axes);
  material.onBeforeCompile = shader => {
    shape.onBeforeCompile(shader);
    Object.assign(shader.uniforms, { uTower: { value: colours[0] }, uCrown: { value: colours[1] }, uBand: { value: colours[2] }, uFoot: { value: colours[3] }, uBase: { value: base }, ...shadows.uniforms });
    shader.vertexShader = shader.vertexShader.replace('#include <common>', VERTEX).replace(/vFlash ?= ?0\.0;/, 'vFlash = 0.0; vSpot = spot;');
    const cut = shader.fragmentShader.indexOf('void main()'); // after everything the surfaces declare
    shader.fragmentShader = `${shader.fragmentShader.slice(0, cut)}${HEAD.replace('#include <common>', '')}\n${shader.fragmentShader.slice(cut)}`
      .replace(/kind ?= ?vTint\.w ?- ?group ?\* ?20\.0;/, '$& if (kind > 18.5) { pane = 1.0; kind = 4.0; }').replace(/vec3 base ?= ?vTint\.rgb ?\/ ?255\.0/, 'vec3 base = stones()').replace(/if ?\(is\(4\.0\)\) ?outgoingLight ?\+= ?seen/, 'if (is(4.0)) outgoingLight += (pane > 0.5 ? 1.0 - 0.8 * uNight : 1.0) * seen').replace(/float beam ?= ?smoothstep\(0\.8,[^;]*;/, '$& beam *= 0.5 * (1.0 - 0.94 * smoothstep(0.0, 0.07, ray.y));').replace(/outgoingLight ?\+= ?vFlash;/, LIGHT); // the car's low beams end at the height of its lamps, or they would outshine the floodlights up to the roof
  };
  material.customProgramCacheKey = () => 'floodlit';
  const mesh = new Mesh(geometry, material); mesh.receiveShadow = true; mesh.matrixAutoUpdate = false;
  let drawn = false; const eye = new Vector3();
  mesh.onBeforeRender = (renderer, _, camera) => { if (!drawn) { drawn = true; geometry.setDrawRange(0, Infinity); shadows.draw(renderer); } geometry.setDrawRange(...parts.seenFrom(eye.setFromMatrixPosition(camera.matrixWorld))); };
  let time = 0;
  const show = t => { const k = Math.floor(t / HOLD), f = Math.min(1, Math.max(0, (t % HOLD - HOLD + FADE) / FADE)), from = SHOWS[ORDER[k % 3]], to = SHOWS[ORDER[(k + 1) % 3]]; colours.forEach((c, i) => c.set(...from[i].map((v, j) => v + (to[i][j] - v) * f))); };
  show(0);
  return {
    mesh,
    /** dt: seconds since the last picture. The lights change their colour slowly while the game runs. */
    update(dt) { show(time += dt); },
    /** For pictures: the show with this name. */
    pick(name) { time = ORDER.indexOf(name) * HOLD; show(time); },
    dispose() { geometry.dispose(); material.dispose(); shadows.dispose(); },
  };
}

const SIDES = [[-600, -53], [-53, 53], [53, 600]], DEPTHS = [[24, 130], [130, 600]], LOW = [-12, 14], PLACES = DEPTHS.flatMap(v => SIDES.map(u => [u, v])); // in m: where a car can be in front of the building, left of it, before it and right of it, near and far
const SEEN = 0.0006; // ledges seen under a smaller angle are left out: less than half a point on a phone
/** The points of the building in seven orders, one behind the other: all of it, and for each of PLACES only what does not face away from every camera there. A third of it does: its back, one of its ends, the tops of its ledges. */
export function turnedAway(place, normal, base, { middle, along, out }) {
  const n = place.length / 3, lists = [[], ...PLACES.map(() => [])], corners = PLACES.map(([us, vs]) => us.flatMap(u => vs.flatMap(v => LOW.map(y => [middle[0] + (along[0] * u + out[0] * v) * 10.17, base + y * 10.17, middle[1] + (along[1] * u + out[1] * v) * 10.17]))));
  for (let i = 0; i < n; i += 3) {
    const [a, b, c] = [0, 3, 6].map(k => [0, 1, 2].map(j => place[i * 3 + k + j])), p = b.map((v, j) => v - a[j]), q = c.map((v, j) => v - a[j]), face = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
    const side = Math.sign([0, 1, 2].reduce((s, j) => s + face[j] * (normal[i * 3 + j] + normal[i * 3 + 3 + j] + normal[i * 3 + 6 + j]), 0));
    lists[0].push(i, i + 1, i + 2);
    const flat = Math.abs(face[1]) > 0.95 * Math.hypot(...face), out3 = [a, b, c].map(s => ((s[0] - middle[0]) * out[0] + (s[2] - middle[1]) * out[1]) / 10.17), deep = Math.max(...out3) - Math.min(...out3), high = (a[1] - base) / 10.17 + 12;
    corners.forEach((from, k) => { const near = PLACES[k][1][0] - Math.max(...out3); if (flat && near > 60 && high * deep / near / near < SEEN) return; if (!side || from.some(f => side * (face[0] * (f[0] - a[0]) + face[1] * (f[1] - a[1]) + face[2] * (f[2] - a[2])) > 0)) lists[k + 1].push(i, i + 1, i + 2); });
  }
  const index = new Uint32Array(lists.reduce((s, l) => s + l.length, 0)), ranges = []; let at = 0;
  for (const l of lists) { index.set(l, at); ranges.push([at, l.length]); at += l.length; }
  return {
    index, ranges,
    /** eye: { x, y, z } of the camera. Returns [first, count] in the index. */
    seenFrom({ x, y, z }) {
      const e = (x - middle[0]) / 10.17, s = (z - middle[1]) / 10.17, u = e * along[0] + s * along[1], v = e * out[0] + s * out[1], h = (y - base) / 10.17, k = PLACES.findIndex(([us, vs]) => u >= us[0] && u <= us[1] && v > vs[0] && v <= vs[1]);
      return ranges[k >= 0 && h > LOW[0] && h < LOW[1] ? k + 1 : 0];
    },
  };
}

/** What the lamps see of the building, all of them shining steeply up along the walls. axes: { middle, along, out }: where the building stands, in game units, and its two directions. One sheet of depths, one tile for each side and storey (0 the shaft of the tower, 1 its arcade and cornice, 2 waiting room and wings, 3 the gables), drawn once. */
export const SHEET = [2048, 3072], STEEP = [0.4226, 0.9063];
const FINE = [18.9, 12.6]; // points to a metre: front and back, the two ends
/** [side, storey, from there on up, lowest and highest line across the light] */
const TILES = [[0, 0, 15, -2, 27.2], [0, 1, 59.9, 16.6, 32], [0, 2, 0.9, 15.6, 33.4], [0, 3, 15.84, 25.8, 35.6], [2, 0, 15, 27.5, 56.6], [2, 1, 59.9, 46.4, 61], [1, 0, 15, 52.4, 76], [1, 1, 59.9, 72.6, 79.6], [1, 2, 0.9, 32.4, 57.4], [1, 3, 15.84, 40, 47.6], [3, 0, 15, 52.4, 76], [3, 1, 59.9, 72.6, 79.6], [3, 2, 0.9, 32.4, 57.4], [3, 3, 15.84, 40, 47.6]];
/** Where each tile lies: { side, storey, clip, place: [x, y, width, height] in points, first: [across, up] of its corner in metres }. */
export function sheet() {
  const next = [0, 0, 0]; // rows used by the long sides, by the east and by the west
  const long = TILES.filter(t => t[0] % 2 === 0), ends = TILES.filter(t => t[0] % 2), out = [];
  for (const [side, storey, clip, low, high] of [...long, ...ends]) {
    const end = side % 2, column = end ? (side === 1 ? 1 : 2) : 0, fine = FINE[end], height = Math.ceil((high - low) * fine);
    if (end && !next[column]) next[column] = next[0];
    out.push({ side, storey, clip, place: [column === 2 ? 1024 : 0, next[column], end ? 1024 : 2048, height], first: [end ? -57.6 : -54.1, low] }); next[column] += height;
  }
  return out;
}
function createShadows(geometry, base, { middle, along, out }) {
  const tiles = sheet(), target = new WebGLRenderTarget(...SHEET, { format: RedFormat, minFilter: NearestFilter, magFilter: NearestFilter, depthTexture: new DepthTexture(...SHEET, UnsignedShortType) }), depth = target.depthTexture;
  depth.compareFunction = LessEqualCompare; depth.minFilter = depth.magFilter = LinearFilter;
  const table = Array.from({ length: 16 }, () => new Vector4()); for (const { side, storey, place, first } of tiles) table[side * 4 + storey].set(place[0], place[1], ...first);
  const uniforms = { uShade: { value: depth }, uTiles: { value: table }, uFine: { value: new Vector2(...FINE) }, uSheet: { value: new Vector2(...SHEET) }, uMiddle: { value: new Vector2(...middle) }, uAlong: { value: new Vector2(...along) }, uOut: { value: new Vector2(...out) } };
  return {
    uniforms,
    draw(renderer) {
      const own = { uBase: { value: base }, uMiddle: uniforms.uMiddle, uAlong: uniforms.uAlong, uOut: uniforms.uOut, uSide: { value: 0 }, uStorey: { value: 0 }, uClip: { value: 0 }, uTile: { value: new Vector4() } };
      const material = new ShaderMaterial({ side: DoubleSide, blending: NoBlending, uniforms: own, vertexShader: `attribute vec2 spot; varying vec3 vAt; varying float vLamp; uniform float uBase, uSide; uniform vec2 uMiddle, uAlong, uOut; uniform vec4 uTile;
void main() {
  vec2 from = (position.xz - uMiddle) / 10.17; vec3 at = vec3(dot(from, uAlong), (position.y - uBase) / 10.17, dot(from, uOut)); vAt = at; vLamp = spot.y;
  float away = uSide < 0.5 ? at.z : uSide < 1.5 ? at.x : uSide < 2.5 ? -at.z : -at.x, across = mod(uSide, 2.0) > 0.5 ? at.z : at.x;
  gl_Position = vec4((vec2(across, away * 0.9063 + at.y * 0.4226) - uTile.xy) / uTile.zw * 2.0 - 1.0, (at.y * 0.9063 - away * 0.4226 + 60.0) / 75.0 - 1.0, 1.0);
}`, fragmentShader: `varying vec3 vAt; varying float vLamp; uniform float uClip, uStorey;
void main() {
  if (vAt.y < uClip || (uStorey < 1.5 && (vAt.z > 3.0 || (abs(vAt.x) < 35.2 && vAt.z > -7.4 && vAt.y < 24.0))) || (vLamp > 7.5 && vLamp < 8.5) || (uStorey > 1.5 && uStorey < 2.5 && abs(vAt.x) < 5.8 && vAt.y < 9.0 && vAt.z > 23.0)) discard; // not the canopy, the park's wall, nor what is lower than the lamps
  gl_FragColor = vec4(1.0);
}` });
      const scene = new Scene(), mesh = new Mesh(geometry, material), camera = new Camera(), before = renderer.getRenderTarget(), clear = renderer.autoClear, shadow = renderer.shadowMap.autoUpdate;
      mesh.frustumCulled = false; scene.add(mesh); renderer.shadowMap.autoUpdate = false; renderer.autoClear = false; renderer.setRenderTarget(target); renderer.clear();
      for (const { side, storey, clip, place, first } of tiles) {
        own.uSide.value = side; own.uStorey.value = storey; own.uClip.value = clip; own.uTile.value.set(...first, place[2] / FINE[side % 2], place[3] / FINE[side % 2]);
        target.viewport.set(...place); target.scissor.set(...place); target.scissorTest = true; renderer.setRenderTarget(target); renderer.render(scene, camera);
      }
      renderer.setRenderTarget(before); renderer.autoClear = clear; renderer.shadowMap.autoUpdate = shadow; material.dispose();
    },
    dispose() { target.dispose(); depth.dispose(); },
  };
}
