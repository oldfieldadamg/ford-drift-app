// How a person moves and looks, worked out for each point on the graphics card.
// uMotion: the movements, see readMoves() in read.js. uMoves: a row per skeleton with two texels per movement: [x, y in uMotion, what is held, how much they watch], [mouth]; below it a row per group of 16 movements that someone picks from.
// uWho: SIX texels per person or thing they hold: [luck, keen, watches, yaw], [quiet group, excited group, skeleton, what this thing is held for], [layer of the picture, at work, smile, group in the rain + 1], [dye of the top, its brightness], [the same for the legs], [flag: x, y on the picture, 0, 0].
import { meta } from './read.js';

const { calm, stirred } = meta, f = v => v.toFixed(3);
export const SIX = 6, ACROSS = 128; // people beside each other in uWho
export const PARTS = { top: 1, legs: 2, cards: 3 };

const BOTH = `
uniform mediump sampler2DArray uPeople;
varying vec3 vSkin; // place on the picture, and which one
varying vec4 vDye, vPaint; // vPaint: far away one colour for each point, then a is 1. a -1: hair with holes
vec3 dyed(vec4 seen, vec4 dye) { return dye.a > 0.0 ? mix(seen.rgb, dye.rgb * min(dot(seen.rgb, vec3(0.3, 0.59, 0.11)) / dye.a, 1.6), seen.a) : seen.rgb; }
`;

export const HEAD = `${BOTH}
attribute vec4 made; // three bones, what it is part of (PARTS, 4: far away) + 16 * what it does in the face (1 jaw, 2 3 corners of the mouth, 4 5 lids) or 6 flag cloth
attribute vec4 share; // how much the first two bones count, how much of the face's movement it takes (for cloth: how far from the pole)
uniform highp sampler2D uMotion, uMoves, uWho;
uniform vec3 uFace[12]; // for each skeleton: both eyes, jaw
uniform float uAlarm, uWet, uNight;
uniform vec4 uPose; // for cards.js: holds everybody still, [movement + 1, row in it, smile]
vec3 personAt; float personFlash;
vec4 self, acts, does;
float weigh[4], shown, watching, mouth; vec2 spots[4]; ivec2 pictured; vec2 texel;
vec3 turned(vec4 q, vec3 v) { return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
vec3 swung(vec3 v, float a) { float c = cos(a), s = sin(a); return vec3(v.x * c + v.z * s, v.y, v.z * c - v.x * s); }
vec3 nodded(vec3 v, float a) { float c = cos(a), s = sin(a); return vec3(v.x * c - v.y * s, v.x * s + v.y * c, v.z); }
float luck(float a, float b) { return fract(sin(a * 127.1 + b * 11.7) * 43758.5453); }
// One movement after the other, each picked by chance from the group, and how much it counts now.
void pick(int k, int group, float turn, float t, float rate, float much) {
 weigh[k] = much;
 if (much <= 0.0) return;
 int which = int(texelFetch(uMoves, ivec2(int(luck(self.x * 7.0, turn) * 15.99), 4 + group), 0).x + 0.5);
 vec4 a = texelFetch(uMoves, ivec2(which * 2, int(acts.z + 0.5)), 0), b = texelFetch(uMoves, ivec2(which * 2 + 1, int(acts.z + 0.5)), 0);
 spots[k] = vec2(a.x + 0.5, a.y + 0.5 + t * rate);
 if (abs(a.z - acts.w) < 0.5) shown += much;
 watching += much * a.w; mouth += much * b.x;
}
void act(float time, float stir) {
 bool dry = uWet < 0.5 || does.w < 0.5; if (!dry) stir = 0.0; // nobody jumps with an umbrella, and its movement has the calm ones' pace
 shown = watching = mouth = 0.0; time *= 0.94 + 0.12 * self.x;
 for (int k = 0; k < 2; k++) {
  float much = k == 0 ? 1.0 - stir : stir, span = k == 0 ? ${f(calm[0])} : ${f(stirred[0])}, rate = k == 0 ? ${f(calm[2])} : ${f(stirred[2])}, t = time + self.x * span * 7.0, turn = floor(t / span);
  t -= turn * span; float now = smoothstep(0.0, ${f(calm[1])}, t); int group = int((dry ? (k == 0 ? acts.x : acts.y) : does.w - 1.0) + 0.5);
  pick(k * 2, group, turn, t, rate, much * now);
  pick(k * 2 + 1, group, turn - 1.0, t + span, rate, much * (1.0 - now));
 }
}
void pose() {
 vec4 a = texelFetch(uMoves, ivec2(int(uPose.x - 0.5) * 2, int(acts.z + 0.5)), 0);
 for (int k = 0; k < 4; k++) weigh[k] = 0.0;
 weigh[0] = 1.0; spots[0] = vec2(a.x + 0.5, a.y + 0.5 + uPose.y); shown = abs(a.z - acts.w) < 0.5 ? 1.0 : 0.0; watching = mouth = 0.0;
}
vec4 stateOf(int texelAt) { vec4 sum = vec4(0.0); for (int k = 0; k < 4; k++) if (weigh[k] > 0.0) sum += weigh[k] * textureLod(uMotion, (spots[k] + vec2(float(texelAt), 0.0)) * texel, 0.0); return sum; }
void bone(int b, inout vec4 q, inout vec4 d, float much) {
 for (int k = 0; k < 4; k++) if (weigh[k] > 0.0) {
  vec2 at = spots[k] + vec2(float(b * 2), 0.0); vec4 turn = textureLod(uMotion, at * texel, 0.0), way = textureLod(uMotion, (at + vec2(1.0, 0.0)) * texel, 0.0); float s = weigh[k] * much * (dot(q, turn) < 0.0 ? -1.0 : 1.0);
  q += s * turn; d += s * way;
 }
}
void skin(vec3 at, vec3 way, out vec3 p, out vec3 n) {
 vec4 q = vec4(0.0), d = vec4(0.0); vec3 much = vec3(share.xy, 255.0 - share.x - share.y) / 255.0;
 for (int i = 0; i < 3; i++) if (much[i] > 0.004) bone(int(made[i] + 0.5), q, d, much[i]);
 float l = 1.0 / max(length(q), 1e-4); q *= l; d *= l;
 p = turned(q, at) + 2.0 * (q.w * d.xyz - d.w * q.xyz + cross(q.xyz, d.xyz)); n = turned(q, way);
}
`;

const B = meta.bones, upper = B.map((b, i) => [b.split('.')[0], i]).filter(([b]) => ['chest', 'neck', 'head', 'collar', 'arm', 'fore', 'hand', 'fingers', 'tips', 'thumb'].includes(b)).map(([, i]) => i);
const isUpper = b => `(${b} > 1.5 && ${b} < ${B.indexOf('thigh.L')}.0 - 0.5 || ${b} > ${B.indexOf('collar.R')}.0 - 0.5 && ${b} < ${B.indexOf('thigh.R')}.0 - 0.5)`;
if (upper.join() !== B.map((_, i) => i).filter(i => (i > 1.5 && i < B.indexOf('thigh.L')) || (i >= B.indexOf('collar.R') && i < B.indexOf('thigh.R'))).join()) throw new Error('The bones are in another order');

export const MOVES = `#include <beginnormal_vertex>
{
 int row = int(getIndirectIndex(gl_DrawID)); ivec2 at = ivec2((row % ${ACROSS}) * ${SIX}, row / ${ACROSS});
 self = texelFetch(uWho, at, 0); acts = texelFetch(uWho, at + ivec2(1, 0), 0); does = texelFetch(uWho, at + ivec2(2, 0), 0); texel = 1.0 / vec2(textureSize(uMotion, 0));
 int part = int(made.w + 0.5), what = part / 16; part = part % 16; bool distant = part > 3; part = part % 4;
 vec2 away = uCar.xz - batchingMatrix[3].xz; float far = length(away);
 float stir = does.y > 0.5 ? uAlarm * (1.0 - smoothstep(1500.0, 3000.0, far)) : max(uMood * (1.0 - smoothstep(250.0, 1100.0, far)), 0.62 * uPace * (1.0 - smoothstep(260.0, 620.0, far)));
 stir = smoothstep(self.y - 0.05, self.y + 0.05, stir);
 if (uPose.x > 0.5) { pose(); stir = uPose.z; } else act(uTime, stir);
 float held = acts.w; bool gone = held > 6.5 ? uWet > 0.5 || uNight > 0.5 : held > 0.5 && shown < 0.5; // 7: sunglasses, for dry days
  float films = clamp(watching * 5.0 - 4.0, 0.0, 1.0);
 vec3 p = position, n = objectNormal; float much = share.z / 200.0;
 if (what > 0 && what < 6 && !distant) { // the face
  int like = int(acts.z + 0.5) * 3; vec3 jaw = uFace[like + 2];
  float chat = abs(sin(uTime * 7.3 + self.x * 40.0) * sin(uTime * 4.1 + self.x * 17.0)), open = mouth * (mouth < 0.55 ? chat : 0.55 + 0.45 * chat), smile = min(1.0, does.z + 0.5 * stir + smoothstep(0.55, 0.75, mouth)), wink = fract(uTime * (0.14 + 0.1 * self.x) + self.x * 9.0);
  if (what == 1) { p = jaw + nodded(p - jaw, -0.26 * open * much); }
  else if (what < 4) p += much * (vec3(-0.005, 0.006, what == 2 ? -0.004 : 0.004) * smile + vec3(0.0, -0.008, 0.0) * open);
  else { vec3 eye = uFace[like + what - 4]; p = eye + nodded(p - eye, -much * max(0.85 * smoothstep(0.0, 0.012, wink) * (1.0 - smoothstep(0.02, 0.036, wink)), 0.12 + 0.22 * smile)); }
 }
 vec3 rest = p, along = n; skin(rest, along, p, n);
 // They follow the car: whoever films with the whole upper body, the others more with the head.
 float side = atan(-away.y, away.x) - self.w; side = mod(side + 3.14159, 6.28319) - 3.14159;
 float look = clamp(side, -1.7, 1.7) * (1.0 - smoothstep(2.1, 2.9, abs(side))) * (1.0 - smoothstep(900.0, 1500.0, far)) * self.z * mix(watching, max(watching, 0.85), stir * (1.0 - step(0.5, does.y))) * step(uPose.x, 0.5);
 float top = 0.0, high = 0.0; for (int i = 0; i < 3; i++) { float s = i == 0 ? share.x : i == 1 ? share.y : 255.0 - share.x - share.y, b = made[i]; if (${isUpper('b')}) top += s; else if (abs(b - 1.0) < 0.5) top += 0.4 * s; if (b > 2.5 && b < 4.5) high += s; }
 vec3 waist = stateOf(${B.length * 2}).xyz, neck = stateOf(${B.length * 2 + 1}).xyz; float a = look * mix(0.34, 0.85, films) * top / 255.0, h = look * mix(0.5, 0.08, films) * high / 255.0;
 if (h != 0.0) { p = neck + swung(p - neck, h); n = swung(n, h); }
 p = waist + swung(p - waist, a); n = swung(n, a);
 if (what == 6) { // a flag: at the pole now, further out where the pole was a moment ago, and the wind takes it
  float late = 0.1 + 0.3 * much; vec3 was, x; vec3 pole = n;
  act(uTime - late, stir); skin(rest, along, was, x); was = waist + swung(was - waist, a);
  vec3 wind = swung(vec3(0.75, 0.0, 0.45), -self.w), way = (was - p) / max(late, 0.1) * 0.55 + wind * (0.45 + 0.12 * sin(uTime * 0.9 + self.x * 5.0)) + vec3(0.0, -0.42, 0.0);
  way = normalize(way - pole * dot(way, pole) * 0.55); vec3 across = normalize(cross(way, pole) + vec3(0.0, 1e-4, 0.0)); float ripple = uTime * 9.0 - much * 11.0 + self.x * 20.0 + dot(p, pole) * 3.0;
  p += way * much + across * sin(ripple) * 0.07 * min(much * 2.0, 1.0); n = normalize(across + way * cos(ripple) * 0.6);
 }
 personAt = gone ? vec3(0.0) : p; objectNormal = n;
 vSkin = vec3(uv, does.x);
 if (what == 7) { // the shade on the ground, from the feet away from the sun
  vec2 to = -uSunWay.xz / max(length(uSunWay.xz), 0.001), slope = texelFetch(uWho, at + ivec2(5, 0), 0).zw; float l = min(1.72 * length(uSunWay.xz) / max(uSunWay.y, 0.1), 4.5), along = mix(-0.5, l + 0.4, position.x), across = position.z * 0.55;
  vec2 g = to * along + vec2(-to.y, to.x) * across; personAt = vec3(g.x, 0.045 + dot(g, slope) + 0.012 * abs(along), g.y); objectNormal = vec3(0.0, 1.0, 0.0); vSkin = vec3(along, across, l);
 }
 if (what == 6) vSkin.xy += texelFetch(uWho, at + ivec2(5, 0), 0).xy;
 vDye = part == 1 ? texelFetch(uWho, at + ivec2(3, 0), 0) : part == 2 ? texelFetch(uWho, at + ivec2(4, 0), 0) : vec4(0.0);
 vPaint = what == 7 ? vec4(0.0, 0.0, 0.0, -2.0) : distant ? vec4(dyed(textureLod(uPeople, vSkin, 3.0), vDye), 1.0) : vec4(0.0, 0.0, 0.0, part == 3 ? -1.0 : 0.0);
 personFlash = held > 0.5 && held < 1.5 && !gone ? step(0.985 - 0.03 * stir, luck(self.x, floor(uTime * 4.0 + self.x * 13.0))) * 2.5 : 0.0; // phones in the dark
}`;

export const LOOK = `${BOTH}`;
export const COLOUR = `
wetness = goo = 0.0; kind = 5.0;
if (vPaint.a < -1.5) { // the shade: legs, shoulders, head, softer the further they are from the ground, and dark right at the feet
 float along = vSkin.x, across = abs(vSkin.y), l = max(vSkin.z, 0.05), t = clamp(along / l, 0.0, 1.0), soft = 0.05 + 0.035 * max(along, 0.0), wide = t < 0.5 ? mix(0.13, 0.19, t * 2.0) : t < 0.82 ? mix(0.24, 0.22, smoothstep(0.55, 0.82, t)) : 0.11, sunny = 0.0;
 float body = (1.0 - smoothstep(wide - soft, wide + soft, across)) * smoothstep(-0.1, 0.05, along) * (1.0 - smoothstep(l - soft, l + soft, along));
#if NUM_DIR_LIGHTS > 0
 vec3 light = vec3(0.3, 0.59, 0.11); float sun = dot(directionalLights[0].color, light) * max(uSunWay.y, 0.0) * underClouds(vPlace), sky = 0.05;
#if NUM_HEMI_LIGHTS > 0
 sky += dot(hemisphereLights[0].skyColor, light);
#endif
 sunny = sun / (sun + sky);
#endif
 diffuseColor = vec4(0.0, 0.0, 0.0, max(body * sunny, 0.62 * exp(-8.0 * dot(vSkin.xy, vSkin.xy))));
} else {
 vec4 seen = vPaint.a > 0.5 ? vPaint : texture(uPeople, vSkin);
 if (vPaint.a < -0.5 && seen.a < 0.35) discard;
 diffuseColor.rgb = pow(max(vPaint.a > 0.5 ? seen.rgb : dyed(seen, vPaint.a < -0.5 ? vec4(0.0) : vDye), 0.0), vec3(2.2));
}
`;
export const NORMAL = `
vec3 normal = normalize(vNormal), toEye = normalize(vViewPosition); { float facing = dot(normal, toEye); if (facing < 0.0) normal = facing < -0.35 ? -normal : normalize(normal - toEye * facing); }
vec3 nonPerturbedNormal = normal;
`;
