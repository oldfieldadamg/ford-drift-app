// Reflections on wet roads. They are looked up in the picture before this one, so nothing is drawn twice: each wet pixel follows its mirrored line of sight and takes what was seen there.
// What was outside that picture cannot be mirrored; there the nearest edge is used, very blurred. The player's car is hit where it really stands, everything else is taken to be FAR away.
import { Matrix4 } from 'three';

const FAR = 420; // units: trees beside the road, about

/** The same objects for all materials. uSeen: the picture before, uSeenSoft: the same, small and with blurred steps, uSeenBy: the camera that saw it, uSeenCar: the same for what moves along with the player's car. uMirror: 0 without reflections. */
export const WET = { uSeen: { value: null }, uSeenSoft: { value: null }, uSeenBy: { value: new Matrix4() }, uSeenCar: { value: new Matrix4() }, uMirror: { value: 0 } };
const was = new Matrix4(), back = new Matrix4();
/** Before each picture, matrix: where the car is now. Its mirror image is looked up where the car was in the picture before; without this it lags behind the car. */
export function mirrorCar(matrix) {
  WET.uSeenCar.value.multiplyMatrices(WET.uSeenBy.value, was).multiply(back.copy(matrix).invert());
  was.copy(matrix);
}

export const WET_HEAD = `
uniform sampler2D uSeen, uSeenSoft; uniform mat4 uSeenBy, uSeenCar; float pool = 0.0;
/** Rings of rain drops: how much they tilt the water. */
vec2 rings(vec2 at, float seed) {
 vec2 cell = floor(at), p = fract(at) - 0.5; float who = fract(sin(dot(cell, vec2(127.1, 311.7)) + seed) * 43758.5), t = fract(uTime * 1.1 + who); p -= 0.44 * (vec2(fract(who * 57.3), fract(who * 91.7)) - 0.5);
 float d = length(p), off = d - t * 0.42;
 return p / max(d, 0.01) * sin(off * 60.0) * exp(-off * off * 500.0) * (1.0 - t);
}
/** What was seen from here along r after "to" units: as water shows it, or smeared as on damp asphalt. */
vec3 seenAt(mat4 by, vec3 r, float to, bool water) {
 vec4 q = by * vec4(vPlace + r * to, 1.0); vec2 at = q.xy / max(q.w, 1.0) * 0.5 + 0.5, in2 = clamp(at, 0.015, 0.985); float out2 = clamp(length(at - in2) * 9.0, 0.0, 1.0);
 vec3 soft = textureLod(uSeenSoft, in2, 2.0 + 3.0 * out2).rgb;
 if (water) return mix(textureLod(uSeen, in2, 0.0).rgb, soft, max(out2, 0.12));
 q = by * vec4(vPlace + vec3(r.x, r.y * 1.9 + 0.05, r.z) * to, 1.0);
 return mix(soft, textureLod(uSeenSoft, clamp(q.xy / max(q.w, 1.0) * 0.5 + 0.5, 0.015, 0.985), 3.0 + 2.0 * out2).rgb, 0.4);
}
vec3 mirrored(vec3 shown, vec3 up) {
 vec3 eye = normalize(vPlace - cameraPosition); if (up.y < 0.0) up = -up;
 float dist = length(vPlace - cameraPosition), flat1 = smoothstep(0.9, 0.97, up.y), water = pool * flat1;
 if (water > 0.01 && dist < 420.0) { vec2 tilt = rings(vPlace.xz / 7.0, 0.0) + rings(vPlace.zx / 5.0 + 0.37, 4.0); up = normalize(up + vec3(tilt.x, 0.0, tilt.y) * 0.14 * (1.0 - smoothstep(150.0, 420.0, dist))); }
 vec3 r = reflect(eye, up); r.y = max(r.y, 0.01);
 float facing = pow(1.0 - clamp(dot(up, -eye), 0.0, 1.0), 3.5), damp = min(wetness, 1.0) * flat1 * (0.1 + 0.7 * facing), hit = 0.0, near = 0.0; // water has 5 in place of 3.5, but the road is seen from so high that little would be left
 { // the player's car, a box with soft edges
  vec2 ahead = normalize(uLampTo.xz), aside = vec2(-ahead.y, ahead.x), off = vPlace.xz - uLampAt.xz, p = vec2(dot(off, ahead) + uBody.x, dot(off, aside)), way = vec2(dot(r.xz, ahead), dot(r.xz, aside)); way += vec2(lessThan(abs(way), vec2(1e-4))) * 1e-3;
  vec2 a = (-uBody - p) / way, b = (uBody - p) / way; near = max(max(min(a.x, b.x), min(a.y, b.y)), 0.0); float end = min(max(a.x, b.x), max(a.y, b.y));
  hit = smoothstep(0.0, 9.0, end - near) * (1.0 - smoothstep(7.0, 13.0, vPlace.y - uLampAt.y + 6.0 + r.y * near));
 }
 vec3 still = shown;
 if (water > 0.01) { still = seenAt(uSeenBy, r, ${FAR.toFixed(1)}, true); if (hit > 0.0) still = mix(still, seenAt(uSeenCar, r, near, true), hit); }
 if (water < 0.99) { vec3 wide1 = seenAt(uSeenBy, r, ${FAR.toFixed(1)}, false); if (hit > 0.0) wide1 = mix(wide1, seenAt(uSeenCar, r, near, false), hit); shown = mix(shown, wide1, damp); }
 return mix(shown, still, water * (0.32 + 0.63 * facing));
}
`;
export const WET_LOOK = '\nif (uMirror > 0.5 && wetness > 0.0 && (is(12.0) || is(8.0) || is(11.0))) gl_FragColor.rgb = mirrored(gl_FragColor.rgb, inverseTransformDirection(normalize(vNormal), viewMatrix));\n';
