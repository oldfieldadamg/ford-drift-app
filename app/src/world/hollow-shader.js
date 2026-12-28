// Shader parts for soft ground with a real shape, put together in surface.js. The pictures they read are made in render/hollows.js: uSoft has the holes and heaps, uTopShape and uTopLook the untouched ground seen from above.
import { CELL, PHASES, WIDE } from '../physics/earth-map.js';

const SIDE = Math.round(WIDE / CELL);
/** For the ground itself and for the net over it. */
export const HOLLOW_HEAD = `
uniform sampler2D uSoft, uTopShape, uTopLook;
uniform vec3 uSoftAt; // the car on the map, and how far around it the ground has a shape; 0: nowhere
uniform vec3 uTopAt, uTopPlane; // corner of the pictures on the map and 1 / their size; the plane that heights are measured from
vec4 softAt(vec2 p) { return textureLod(uSoft, p / ${WIDE.toFixed(1)}, 0.0); } // height, how freshly turned, place in the tread, how near the middle of a tyre's print
float changed(vec2 p, float r) { return max(max(abs(softAt(p + vec2(r, r)).r), abs(softAt(p - vec2(r, r)).r)), max(abs(softAt(p + vec2(r, -r)).r), abs(softAt(p - vec2(r, -r)).r))); } // the most it was moved around a point
bool shaped(vec2 p) { vec2 off = abs(p - uSoftAt.xy); return max(off.x, off.y) < uSoftAt.z; }
float untouched(vec2 p, float over) { return uTopPlane.x + dot(uTopPlane.yz, p - uTopAt.xy) + over; }
`;
/** In the ground: leaves out what a wheel has changed. The net of render/hollows.js is there instead. Also what lies just under it, such as the field under a road. */
export const HOLLOW_CUT = `
 if ((is(8.0) || is(9.0) || is(11.0) || is(12.0)) && shaped(vPlace.xz)) {
  vec4 soft = softAt(vPlace.xz);
  if ((soft.g > 0.0 || soft.r != 0.0) && (soft.g > 0.15 || changed(vPlace.xz, 0.4) > 0.1) && abs(vPlace.y - untouched(vPlace.xz, textureLod(uTopShape, (vPlace.xz - uTopAt.xy) * uTopAt.z, 0.0).r)) < 8.0) discard;
 }
`;
/** The net: its corners go to the ground, lower or higher by what happened there. Where nothing did it hides just under the ground, but it comes out a little before the ground stops, so that there is no gap. */
export const HOLLOW_MOVE = `
 vec2 onMap = position.xz + spot.xy; vec4 soft = softAt(onMap), top = textureLod(uTopShape, (onMap - uTopAt.xy) * uTopAt.z, 0.0);
 vSoil = spot.z;
 transformed = vec3(onMap.x, untouched(onMap, top.r) + soft.r + mix(-0.22, 0.05, max(smoothstep(0.0, 0.08, soft.g), smoothstep(0.01, 0.05, max(changed(onMap, 1.0), changed(onMap, 0.5))))), onMap.y);
`;
export const HOLLOW_LOOK = `
varying float vSoil; uniform vec4 uEarths[11]; // colour of the soils when turned over, and how well they keep a print, and 2 more for what is sticky
vec3 hollowNormal; vec4 topLook;
float hollowKind() { // what the ground is here, before anything else is worked out
 vec2 at = (vPlace.xz - uTopAt.xy) * uTopAt.z;
 topLook = textureLod(uTopLook, at, 0.0); vTrail = textureLod(uTopShape, at, 0.0).a;
 float k = floor(texelFetch(uTopLook, ivec2(at * vec2(textureSize(uTopLook, 0))), 0).a * 255.0 + 0.5);
 if (k < 0.5 || !shaped(vPlace.xz)) discard;
 return k;
}
`;
/** Colour and direction of the net. "base" is the colour of the untouched ground. */
export const HOLLOW = `
 {
  vec2 p = vPlace.xz; vec4 soft = softAt(p), earth = uEarths[int(vSoil + 0.5)]; float sticky = step(1.5, earth.a); earth.a -= 2.0 * sticky; vec3 ground = textureLod(uTopShape, (p - uTopAt.xy) * uTopAt.z, 0.0).gba;
  float e = ${CELL.toFixed(1)}, r = 3.0;
  vec2 slope = vec2(softAt(p + vec2(e, 0.0)).r - softAt(p - vec2(e, 0.0)).r, softAt(p + vec2(0.0, e)).r - softAt(p - vec2(0.0, e)).r) / (2.0 * e);
  float around = 0.25 * (softAt(p + vec2(r, 0.0)).r + softAt(p - vec2(r, 0.0)).r + softAt(p + vec2(0.0, r)).r + softAt(p - vec2(0.0, r)).r);
  // The tread: its place along the print starts again after ${PHASES} bars, so the four squares around are read one by one.
  vec2 cell = p / ${CELL.toFixed(1)} - 0.5, q = fract(cell); ivec2 i = ivec2(floor(cell));
  vec4 a = texelFetch(uSoft, i & ${SIDE - 1}, 0), b = texelFetch(uSoft, (i + ivec2(1, 0)) & ${SIDE - 1}, 0), c = texelFetch(uSoft, (i + ivec2(0, 1)) & ${SIDE - 1}, 0), d = texelFetch(uSoft, (i + ivec2(1, 1)) & ${SIDE - 1}, 0);
  vec3 on = vec3(b.b, c.b, d.b) - a.b; on -= floor(on + 0.5); // steps from the first square
  float aside = 2.0 - 2.0 * mix(mix(a.a, b.a, q.x), mix(c.a, d.a, q.x), q.y), bar = (a.b + mix(mix(0.0, on.x, q.x), mix(on.y, on.z, q.x), q.y)) * ${PHASES.toFixed(1)} + aside * 0.6, whole = step(0.4, min(min(a.a, b.a), min(c.a, d.a)));
  float tread = whole * earth.a * (1.0 - smoothstep(0.75, 0.95, aside)) * (smoothstep(0.1, 0.25, abs(fract(bar) - 0.5)) - 0.6) * (1.0 - smoothstep(0.3, 0.8, length(vec2(dFdx(p.x) + dFdy(p.x), dFdx(p.y) + dFdy(p.y))) * 0.9));
  vec2 way = vec2(on.x + on.z - on.y, on.y + on.z - on.x); way /= max(length(way), 1e-4);
  hollowNormal = vec3(ground.x, sqrt(max(1.0 - dot(ground.xy, ground.xy), 0.01)), ground.y);
  hollowNormal = normalize(hollowNormal / hollowNormal.y - vec3(slope.x, 0.0, slope.y) + vec3(way.x, 0.0, way.y) * tread * 0.25);
  float n = texture2D(uGrain, p / 9.0).g, turned = clamp(soft.g * 1.1 + (n - 0.5) * 0.7 * step(0.05, soft.g), 0.0, 1.0);
  base = mix(base, earth.rgb * (0.8 + 0.4 * n), turned * 0.85);
  if (turned > 0.4) kind = 11.0;
  goo = sticky * smoothstep(0.1, 0.5, turned) * (0.55 + 0.45 * n);
  base *= (1.0 + 0.16 * tread) / (1.0 + 0.28 * max(around - soft.r, 0.0)); // less sky down there
#if NUM_DIR_LIGHTS > 0
  vec3 sun = inverseTransformDirection(directionalLights[0].direction, viewMatrix); vec2 to = sun.xz / max(length(sun.xz), 0.01); float up = max(sun.y, 0.05) / max(length(sun.xz), 0.01), over = 0.0;
  for (int k = 0; k < 4; k++) { float t = 0.7 + float(k * k) * 0.5; over = max(over, softAt(p + to * t).r - soft.r - t * up); }
  base *= 1.0 - 0.35 * smoothstep(0.0, 0.5, over);
#endif
 }
`;
