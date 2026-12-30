// A building lit by floodlights, with rooms behind its windows: Michigan Central Station as it is since 2024. One draw with a material of its own, made only on a track that has one.
// Corners come from world/build/station.js: 12 numbers as everywhere, the two for a picture say what lights the corner: [metres from the axis of the lamp, which lamp], or for a pane of glass where on the window it is.
// Lamps: 1 at the foot of the tower's piers, 2 on the ledge below the arcade, 3 between the columns of the waiting room, 4 along its cornice, 5 between the windows of the low wings, 6 under the canopy, 7 along the ledge, 8 light from all around, as strong as the first number.
import { BufferAttribute, BufferGeometry, DoubleSide, Mesh, MeshStandardMaterial, Vector3 } from 'three';

const AMBER = [1.15, 0.66, 0.2], GOLD = [1.1, 0.74, 0.36];
/** What the lights have shown so far, on photos: amber on most nights, violet and blue in July 2023, blue on game days. [tower, arcade and cornice, cornice of the waiting room, its columns and the wings]. Stone and brick are yellow, so the light needs far more blue than its look. */
export const SHOWS = { amber: [AMBER, AMBER, GOLD, GOLD], violet: [[0.05, 0.045, 0.14], [0.52, 0.36, 3.9], [0.02, 0.09, 3.2], [0.12, 0.09, 0.2]], blue: [[0.01, 0.52, 3.9], [0.01, 0.6, 4.4], [0.1, 0.42, 1.9], GOLD.map(v => v * 0.75)] };
const ORDER = ['amber', 'violet', 'blue'], HOLD = 45, FADE = 4; // seconds

const VERTEX = '#include <common>\nattribute vec2 spot; varying vec2 vSpot;', HEAD = `#include <common>
varying vec2 vSpot; uniform vec3 uTower, uCrown, uBand, uFoot; uniform float uBase; float pane = 0.0; const vec3 GOLDEN = vec3(1.1, 0.74, 0.36);
vec3 roomSeen(vec3 up1) { // the room behind the glass: where the eye's way through the window meets its walls, floor or ceiling
  vec3 what = vTint.rgb / 255.0, eye = normalize(vPlace - cameraPosition), across = vec3(up1.z, 0.0, -up1.x);
  if (what.b > 0.75) return vec3(0.0);
  bool office = what.b < 0.15, hall = what.b > 0.4;
  vec3 size = office ? vec3(1.9, 3.1, 6.0) : hall ? vec3(10.25, 16.5, 20.0) : vec3(2.2, 8.0, 9.0), d = vec3(dot(eye, across), eye.y, max(-dot(eye, up1), 0.02)), p = vec3(vSpot, 0.0);
  vec3 to = vec3(((d.x > 0.0 ? size.x : -size.x) - p.x) / d.x, ((d.y > 0.0 ? size.y : 0.0) - p.y) / d.y, size.z / d.z); if (!office) to.x = 1e4; // halls go on to the side
  float t = min(to.x, min(to.y, to.z)); vec3 hit = p + d * t; float bright, far = hit.z / size.z;
  if (t == to.y) bright = d.y > 0.0 ? office ? 0.62 + 1.1 * step(0.55, abs(hit.x)) * step(abs(hit.x), 0.95) * step(0.35, fract(hit.z / 1.9)) : 0.95 - 0.35 * step(0.86, max(fract(hit.x / 1.7), fract(hit.z / 1.7))) : office ? 0.24 : 0.5 + 0.12 * step(0.5, fract(hit.x / 3.0 + 0.5 * step(0.5, fract(hit.z / 3.0))));
  else if (t == to.z) { bright = 0.72 - 0.02 * hit.y; if (hall) { float x = abs(mod(hit.x + 10.25, 20.5) - 10.25), arch = hit.y < 9.0 ? x - 3.4 : length(vec2(x, hit.y - 9.0)) - 3.4; bright = arch < 0.0 ? 0.3 : 0.5 + 0.5 * exp(-arch * 1.4) + (hit.y > 9.0 ? 0.55 * smoothstep(0.35, 0.6, abs(fract(arch / 1.5) - 0.5) * 2.0) : 0.25 * step(0.8, fract(hit.y / 3.2))); } }
  else bright = 0.55;
  if (!office) bright *= (0.75 + 0.45 * exp(-hit.y / 9.0)) * 0.6;
  float blind = office ? 2.95 - 1.7 * max(0.0, fract(what.r * 37.0) - 0.45) : 99.0;
  if (vSpot.y > blind) bright = 0.7;
  return mix(vec3(0.86, 0.93, 1.0), office ? vec3(1.0, 0.76, 0.46) : vec3(1.0, 0.44, 0.1), what.g) * bright * mix(1.0, 0.72, far) * what.r;
}
float around(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
vec3 stones() { // limestone in courses and brick, instead of the patterns of the other tracks; glass has no colour of its own
  if (pane > 0.5) { return vec3(0.045); }
  bool cut = abs(kind - 7.0) < 0.5, brick = abs(kind - 1.0) < 0.5; if (!cut && !brick) return vTint.rgb / 255.0;
  kind = 0.0; vec3 up1 = inverseTransformDirection(normalize(vNormal), viewMatrix), base = vTint.rgb / 255.0; if (abs(up1.y) > 0.7) return base;
  vec2 at = vec2(dot(vPlace.xz, normalize(vec2(-up1.z, up1.x))), vPlace.y - uBase) / 10.17, size = cut ? vec2(1.42, 0.61) : vec2(0.21, 0.068), p = at / size; p.x += 0.5 * mod(floor(p.y), 2.0);
  vec2 soft = fwidth(p), cell = floor(p), e = 0.5 - abs(fract(p) - 0.5), gap = (cut ? 0.009 : 0.005) / size, joint = 1.0 - smoothstep(gap, gap + soft, e); joint *= min(vec2(1.0), 2.0 * gap / soft + step(soft, gap));
  float near = 1.0 - smoothstep(0.25, 0.8, max(soft.x, soft.y)), who = around(cell), slow = texture2D(uGrain, at / vec2(9.0, 23.0)).r;
  base *= 1.0 + near * (cut ? 0.13 : 0.3) * (who - 0.5); base = mix(base, base * vec3(0.93, 0.89, 0.87), near * step(0.8, around(cell + 7.0)));
  return base * (0.9 + 0.2 * slow) * (1.0 - (cut ? 0.42 : 0.2) * max(joint.x, joint.y));
}
vec3 floodlight(vec3 up1) {
  float lamp = floor(vSpot.y + 0.5), x = vSpot.x, y = (vPlace.y - uBase) / 10.17;
  if (lamp < 0.5) return vec3(0.0);
  if (lamp < 1.5) { float h = y - 16.2, w = 0.42 + 0.03 * h; return uTower * (1.7 * exp(-x * x / (2.0 * w * w)) * exp(-h / 19.0) + 0.2 * exp(-h / 45.0) + 0.1); }
  if (lamp < 2.5) { float h = y - 58.6; return uCrown * (up1.y < -0.5 ? 1.25 : 0.42 + 1.25 * exp(-x * x / 0.5) * exp(-h / 7.0) + 0.7 * smoothstep(7.4, 9.6, h) * step(h, 10.35)); }
  if (lamp < 3.5) { float h = y + 1.0; return uFoot * (0.95 * exp(-x * x / 1.3) * exp(-h / 12.0) + 0.1 + 0.12 * exp(-h / 5.0)); }
  if (lamp < 4.5) return uBand * (up1.y < -0.5 ? 1.2 : (0.62 + 0.45 * exp(-(y - 13.0) / 1.5)) * (1.0 - 0.94 * smoothstep(0.35, 0.95, up1.y)));
  if (lamp < 5.5) { float h = y, w = 0.35 + 0.11 * h; return uFoot * (0.85 * exp(-x * x / (2.0 * w * w)) * exp(-h / 6.0) + 0.06); }
  if (lamp < 6.5) return vec3(1.0, 0.68, 0.27) * max(0.12, 0.95 - 0.15 * x);
  if (lamp > 7.5) return GOLDEN * x;
  return uCrown * (up1.y < -0.5 ? 1.4 : 1.0);
}`;
const LIGHT = `vec3 out1 = inverseTransformDirection(normal, viewMatrix);
if (pane > 0.5) { vec3 what = vTint.rgb / 255.0; outgoingLight += what.b > 0.75 ? vec3(1.0, 0.8, 0.5) * (0.35 + 1.3 * uNight) : roomSeen(out1) * mix(0.16, 1.25, uNight); }
else outgoingLight += diffuseColor.rgb * floodlight(out1) * uNight * 1.5;
outgoingLight += vFlash;`;

/** lit: { vertices, base: the height of the forecourt } from buildWorld(). shape: a material for shapes, from createSurfaces(). */
export function createFloodlit({ vertices: a, base }, shape) {
  const n = a.length / 12, place = new Float32Array(n * 3), normal = new Float32Array(n * 3), tint = new Uint8Array(n * 4), spot = new Float32Array(n * 2);
  for (let i = 0, k = 0; i < n; i++, k += 12) {
    for (let j = 0; j < 3; j++) { place[i * 3 + j] = a[k + j]; normal[i * 3 + j] = a[k + 3 + j]; tint[i * 4 + j] = Math.max(0, Math.min(255, Math.round(a[k + 6 + j] * 255))); }
    tint[i * 4 + 3] = a[k + 11]; spot[i * 2] = a[k + 9]; spot[i * 2 + 1] = a[k + 10];
  }
  const geometry = new BufferGeometry().setAttribute('position', new BufferAttribute(place, 3)).setAttribute('normal', new BufferAttribute(normal, 3)).setAttribute('tint', new BufferAttribute(tint, 4)).setAttribute('spot', new BufferAttribute(spot, 2));
  const colours = ['uTower', 'uCrown', 'uBand', 'uFoot'].map(() => new Vector3()), material = new MeshStandardMaterial({ side: DoubleSide, roughness: 0.85 });
  Object.assign(material.defines, shape.defines);
  material.onBeforeCompile = shader => {
    shape.onBeforeCompile(shader);
    Object.assign(shader.uniforms, { uTower: { value: colours[0] }, uCrown: { value: colours[1] }, uBand: { value: colours[2] }, uFoot: { value: colours[3] }, uBase: { value: base } });
    shader.vertexShader = shader.vertexShader.replace('#include <common>', VERTEX).replace(/vFlash ?= ?0\.0;/, 'vFlash = 0.0; vSpot = spot;');
    const cut = shader.fragmentShader.indexOf('void main()'); // after everything the surfaces declare
    shader.fragmentShader = `${shader.fragmentShader.slice(0, cut)}${HEAD.replace('#include <common>', '')}\n${shader.fragmentShader.slice(cut)}`
      .replace(/kind ?= ?vTint\.w ?- ?group ?\* ?20\.0;/, '$& if (kind > 18.5) { pane = 1.0; kind = 4.0; }').replace(/vec3 base ?= ?vTint\.rgb ?\/ ?255\.0/, 'vec3 base = stones()').replace(/if ?\(is\(4\.0\)\) ?outgoingLight ?\+= ?seen/, 'if (is(4.0)) outgoingLight += (pane > 0.5 ? 1.0 - 0.8 * uNight : 1.0) * seen').replace(/outgoingLight ?\+= ?vFlash;/, LIGHT);
  };
  material.customProgramCacheKey = () => 'floodlit';
  const mesh = new Mesh(geometry, material); mesh.receiveShadow = true; mesh.matrixAutoUpdate = false;
  let time = 0;
  const show = t => { const k = Math.floor(t / HOLD), f = Math.min(1, Math.max(0, (t % HOLD - HOLD + FADE) / FADE)), from = SHOWS[ORDER[k % 3]], to = SHOWS[ORDER[(k + 1) % 3]]; colours.forEach((c, i) => c.set(...from[i].map((v, j) => v + (to[i][j] - v) * f))); };
  show(0);
  return {
    mesh,
    /** dt: seconds since the last picture. The lights change their colour slowly while the game runs. */
    update(dt) { show(time += dt); },
    /** For pictures: the show with this name. */
    pick(name) { time = ORDER.indexOf(name) * HOLD; show(time); },
    dispose() { geometry.dispose(); material.dispose(); },
  };
}
