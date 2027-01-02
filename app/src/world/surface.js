// The look of everything that is not a car: asphalt, grass, walls, windows, leaves, wet roads, headlight beams. The patterns come from one small picture, see grain.js.
import { DoubleSide, MeshLambertMaterial, MeshStandardMaterial, ShaderChunk, Vector2, Vector3, Vector4 } from 'three';
import { STEP } from './build/chunks.js';
import { AIR, AIR_HEAD } from './air.js';
import { CANOPY, CANOPY_HEAD, throughCanopy } from './canopy.js';
import { CROWN } from './crown.js';
import { STILL, STILL_HEAD } from './still-shade.js';
import { POLES, POLES_HEAD } from './pole-light.js';
import { WORN, WORN_HEAD, WORN_LOOK, WORN_SHINE } from './worn-road.js';
import { grain } from './grain.js';
import { HOLLOW, HOLLOW_CUT, HOLLOW_HEAD, HOLLOW_LOOK, HOLLOW_MOVE } from './hollow-shader.js';
import { createPhotos } from './photos.js';
import { WET, WET_HEAD, WET_LOOK } from './wet.js';
import { PHOTO_HEAD, PHOTO_LOOK, PHOTO_NORMAL } from './photo-shader.js';
import { TRAIL_LOOK } from './trail-marks.js';
import { TREE_GLOW, TREE_HEAD, TREE_LOOK, TREE_MOVE, TREE_NORMAL } from './tree-shader.js';

const HEAD = `
varying vec3 vPlace;
#ifndef USE_MAP
varying vec4 vTint;
varying float vTrail;
#endif
varying float vFlash;
uniform vec3 uSkyLight, uGroundLight, uLampAt, uLampTo, uCar;
uniform float uWet, uBar, uLamp, uSeeCar, uNight, uDetail, uBrake, uTime, uMirror, uSheen;
uniform vec2 uBody, uTowed; uniform vec4 uTail;
uniform sampler2D uGrain;
float kind, laid = 0.0, wetness, glow, goo;
bool is(float k) { return abs(kind - k) < 0.5; }
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
// 1 on a line of this width at every whole number of v; fades out where the lines get too fine to draw
float lines(float v, float width) { float w = fwidth(v), d = abs(fract(v - 0.5) - 0.5); return (1.0 - smoothstep(width, width + w * 1.5, d)) * (1.0 - smoothstep(0.25, 0.6, w)); }
float dots() { return fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5); }
${CANOPY_HEAD}${AIR_HEAD}${STILL_HEAD}${POLES_HEAD}${WORN_HEAD}`;
// What moves: trees sway; flag cloth ripples from its pole.
const MOVE = `#include <begin_vertex>
vFlash = 0.0;
#ifdef USE_MAP
 if (phase > 0.5) { float out1 = phase > 1.0 ? phase - 1.0 : uv.x; transformed += normal * sin(uTime * 6.0 - out1 * 9.0 + position.y * 0.05) * 2.6 * out1; } // phase: 1, or for a flag whose picture is part of a bigger one 1 to 2, how far from its pole
#else
 vTint = tint; vTrail = abs(tint.w - 11.0) < 0.5 ? phase * 127.0 : 0.0;
#if defined(LAND) && !defined(CAVE)
 if (uRise > 0.0 && abs(tint.w - 11.0) > 0.5) transformed.y -= 45.0 * smoothstep(uRise * 0.8, uRise, length(position.xz - uCar.xz)); // endless ground: rocks and logs far away come up out of it as the truck gets closer
#endif
 if (tint.w > 39.5 && tint.w < 59.5) {
  float turn = phase * 6.28, by = (tint.w - 40.0) * ${STEP.toFixed(1)} * 0.011;
  transformed.x += by * sin(uTime * 1.3 + turn) * (1.0 + 0.5 * sin(uTime * 0.37 + turn));
  transformed.z += by * 0.6 * cos(uTime * 1.1 + turn * 1.7);
  vTint.w = 40.0;
 }
#endif`;
// A rut, see render/earth.js: the strip is flat, and each pixel follows the eye down into the hollow until it meets its floor, a wall or the ridge beside it.
const RUT_HEAD = `
uniform vec3 uSoftAt; varying vec4 vRut; varying vec4 vAcross; float rutAlpha; vec3 rutNormal;
float rutShape(float u, float half1) { // height at u, counted from the middle; the tyre is half1 wide to each side
 float a = abs(u) / half1;
 return -vRut.z * (1.0 - smoothstep(0.35 + 0.47 * vAcross.w, 1.08, a)) + vRut.w * smoothstep(0.98, 1.16, a) * (1.0 - smoothstep(1.16, 1.45, a));
}
`;
const RUT = `
 {
  float outer = length(vAcross.xz), half1 = outer / 1.45; vec3 side = vAcross.xyz * vec3(1.0, 0.0, 1.0) / outer, up = normalize(inverseTransformDirection(normalize(vNormal), viewMatrix)), eye = normalize(vPlace - cameraPosition);
  if (up.y < 0.0) up = -up;
  side = normalize(side - up * dot(side, up)); vec3 on = cross(side, up);
  float down = max(-dot(eye, up), 0.12), slant = clamp(dot(eye, side) / down, -4.0, 4.0), u = vRut.x * outer, most = vRut.w + vRut.z, was = 0.0, low = 0.0, here = vRut.w;
  for (int k = 1; k <= 7; k++) { // from the top of the ridges to the floor
   float t = most * float(k) / 7.0, y = vRut.w - t, gap = y - rutShape(u + slant * t, half1);
   if (gap <= 0.0) { low = mix(t - most / 7.0, t, was / max(was - gap, 1e-4)); break; }
   was = gap; low = t;
  }
  float at1 = u + slant * low, y = rutShape(at1, half1), e = 0.08 * half1, slope = (rutShape(at1 + e, half1) - rutShape(at1 - e, half1)) / (2.0 * e), along = vRut.y + clamp(dot(eye, on) / down, -4.0, 4.0) * low, a = abs(at1) / half1;
  float bar = along / 1.1 + a * 0.6, tread = (1.0 - smoothstep(0.75, 0.95, a)) * (smoothstep(0.1, 0.25, abs(fract(bar) - 0.5)) - 0.6) * (1.0 - smoothstep(0.3, 0.8, fwidth(bar))) * vAcross.w * smoothstep(0.12, 0.4, down);
  rutNormal = normalize(up - side * slope + on * tread * 0.25);
  float deepness = clamp(-y / 1.2, 0.0, 1.0), dark = 1.0 / (1.0 + 0.18 * max(-y, 0.0)); // less sky down there
#if NUM_DIR_LIGHTS > 0
  vec3 sun = inverseTransformDirection(directionalLights[0].direction, viewMatrix); float to = dot(sun, side), high = max(dot(sun, up), 0.05);
  dark *= 1.0 - 0.3 * smoothstep(-0.2, 0.5, -y - (half1 - at1 * sign(to)) * high / max(abs(to), 0.02) + vRut.w);
#endif
  base *= dark * (1.0 + 0.16 * tread);
  vec2 off = abs(vPlace.xz - uSoftAt.xy); // near the car the ground has a shape of its own, see hollow-shader.js
  rutAlpha = (uSoftAt.z > 0.0 ? smoothstep(uSoftAt.z - 16.0, uSoftAt.z - 4.0, max(off.x, off.y)) : 1.0) * vAcross.y * smoothstep(0.0, 0.12, vRut.z) * (1.0 - smoothstep(1.16, 1.45, a)) * (1.0 - smoothstep(0.86, 1.0, abs(vRut.x))) * mix(0.62, 1.0, smoothstep(0.2, 1.0, max(deepness, vRut.w)));
 }
`;
// Runs where three.js applies vertex colours. "base" is a screen colour until the last line.
const colour = (extra, before) => `
wetness = goo = 0.0;
#ifdef USE_MAP
 kind = 5.0;
#else
 float group = floor((vTint.w + 0.5) / 20.0); // 2 tree, 3 flag
 kind = vTint.w - group * 20.0;
 if (kind > 14.5) { laid = kind; kind = kind > 18.5 ? 14.0 : kind > 17.5 ? 1.0 : kind > 16.5 ? 3.0 : 11.0; } // 15 gravel, 16 grass, 17 sheet metal without rust, 18 brick or plaster without windows, 19 shop windows
${before}
 float dist = length(cameraPosition - vPlace);
#ifndef SOLID // pictures of what never has holes are quicker without any "discard"
 if (uSeeCar > 0.5) { // a mountainside or wall between the camera and the car turns to mesh
  vec3 to = uCar - cameraPosition; float far = length(to); to /= far; float along = dot(vPlace - cameraPosition, to); vec3 off = vPlace - cameraPosition - to * along;
  if (along > 0.0 && along < far - 22.0 && length(off) < (is(11.0) || is(12.0) ? 14.0 * along / far : 24.0) && off.y > -7.0 && dots() < 0.82) discard; // ground only where it hides the car: beside that one would see a hole with sky in it
 }
 if (group > 1.5 && group < 2.5 && dist < 95.0 && dots() > smoothstep(30.0, 95.0, dist)) discard; // trees never blind the camera
#endif
 vec3 base = vTint.rgb / 255.0, side = vec3(0.0, 1.0, 0.0);
 bool tree = group > 1.5 && group < 2.5, build = is(1.0) || is(3.0) || is(7.0) || is(9.0) || is(14.0), wall = false, drawn = uDetail > 0.5 && (tree || build || is(8.0) || is(11.0) || is(12.0));
 vec2 at = vPlace.xz; vec4 fine = vec4(0.5), wide = vec4(0.5);
${extra}
 if (is(11.0) && base.g < base.r * 0.76) goo = max(goo, 0.6 * smoothstep(0.125, 0.105, dot(base, vec3(0.3, 0.55, 0.15)))); // the darkest mud is the wettest
 if (goo > 0.0) { float pools = smoothstep(0.44, 0.6, textureLod(uGrain, vPlace.xz / 260.0, max(0.0, log2(dist / 260.0))).r); goo *= 0.3 + 0.7 * pools; base *= 1.0 - 0.3 * pools * goo; } // water stands on it here and there
 bool gravel = is(11.0) && base.g - max(base.r, base.b) < 0.05;
 if (drawn) { // A triangle has one material, so neighbouring pixels take the same way through here and the picture is read at the right size.
  if (tree || build) side = inverseTransformDirection(normalize(vNormal), viewMatrix);
  wall = build && abs(side.y) < 0.7;
  // Where on the picture: from above for the ground, along and up for walls. One look from close by and one wide and turned, so that it does not seem to repeat.
  if (wall) at = vec2(dot(vPlace.xz, normalize(vec2(-side.z, side.x))), vPlace.y);
  if (is(9.0)) at = vPlace.xz + vec2(0.7, -0.7) * vPlace.y; // rock: the same all the way round a mountain
  else if (tree && abs(side.y) < 0.75) at = abs(side.x) > abs(side.z) ? vPlace.zy : vPlace.xy;
  if (!is(14.0) && (tree || is(8.0) || uPhotos < 1.0 || is(9.0) || uWet > 0.0)) fine = texture2D(uGrain, at / (tree ? 90.0 : is(12.0) ? 34.0 : gravel ? 27.0 : is(11.0) ? 72.0 : is(9.0) ? 900.0 : 60.0), -0.5);
  if (!tree && !is(9.0) && !is(14.0)) wide = texture2D(uGrain, wall ? at * vec2(0.012, 0.0016) : mat2(0.8, 0.6, -0.6, 0.8) * at / 830.0);
 }
#ifndef USE_MAP
${TRAIL_LOOK}
#endif
${PHOTO_LOOK}
#ifndef USE_MAP
 bumps += trailBumps;
#endif
 glow = 0.0;
 if (!drawn) {
  if (is(14.0)) kind = 4.0;
 } else if (tree) {
  bool leaf = base.g > base.r * 0.75 + 0.04 || base.r > 0.45;
  if (leaf) { // light and dark leaves, and a ragged outline
#ifndef SOLID
   if (dist < 900.0 && fine.a < 0.7 * (1.0 - smoothstep(0.1, 0.5, abs(dot(normalize(vNormal), normalize(vViewPosition)))))) discard;
#endif
   base *= (0.42 + fine.a) * (0.86 + 0.3 * side.y); // darker below
  } else base *= 0.7 + 0.6 * fine.g;
 } else if (is(11.0)) {
  float grass = laid > 14.5 ? step(15.5, laid) : smoothstep(0.02, 0.1, base.g - max(base.r, base.b));
  vec3 lawn = base * (pictured ? shown : vec3(0.55 + 0.9 * fine.b)) * (laid > 15.5 ? mix(vec3(1.02, 1.0, 1.0), mix(vec3(1.24, 1.02, 0.9), vec3(1.04, 0.96, 0.94), wide.r), smoothstep(0.02, 0.12, base.g - base.r)) : pictured ? mix(vec3(1.32, 1.02, 0.86), vec3(1.02, 0.93, 0.9), wide.r) : mix(vec3(1.3, 1.06, 0.78), vec3(0.74, 0.92, 0.95), wide.r)), gravel = base * (pictured ? shown : vec3(0.8 + 0.4 * fine.g)) * (0.78 + 0.44 * wide.r);
  base = mix(gravel, lawn, grass);
 } else if (is(12.0)) { // stones, patches and sealed cracks
  float mid = 1.0 / (1.0 + dist * 0.004), crack = (1.0 - smoothstep(0.0, 0.012, abs(wide.r - 0.5))) * step(0.1, sin(at.x * 0.0021) * sin(at.y * 0.0017));
  base *= pictured ? shown * (0.84 + 0.32 * wide.r) : vec3(0.84 + 0.32 * wide.r + 0.5 * (fine.g - 0.5) + 0.3 * smoothstep(0.93, 1.0, fine.g));
  base *= 1.0 - 0.4 * crack * mid;
${WORN_LOOK} } else if (is(8.0)) base = mix(base, vec3(0.24), 0.5 * smoothstep(0.7, 1.0, (pictured ? clamp(1.7 - 1.3 * shown.g, 0.0, 1.0) : fine.g) * 0.45 + wide.r * 0.55)) * (pictured ? mix(vec3(0.95), shown, 0.6) : vec3(0.88 + 0.14 * fine.g)); // worn paint
 else if (is(7.0)) { // concrete, in slabs, with streaks from the rain on walls
  base *= pictured ? shown : vec3(0.9 + 0.14 * fine.g);
  if (wall) base *= (0.8 + 0.34 * wide.r) * (1.0 - 0.22 * max(lines(at.x / 48.0, 0.004), lines(at.y / 26.0, 0.007)));
  if (wall && uWoods > 0.8) { // on a mountain road moss and ivy grow on it
   float slow = texture2D(uGrain, (vPlace.xz + vec2(0.6, -0.5) * vPlace.y) / 760.0).r, leafs = texture2D(uGrain, at / 46.0).a, more = texture2D(uGrain, at.yx / 29.0 + 0.3).a, on = slow * 1.1 - 0.42 + 0.34 * (leafs - 0.4);
   base = mix(base, base * vec3(0.62, 0.78, 0.44), smoothstep(0.35, 0.75, slow * 0.6 + wide.r * 0.4));
   base *= 1.0 - 0.45 * smoothstep(0.0, 0.1, on + 0.05); base = mix(base, mix(vec3(0.22, 0.38, 0.13), vec3(0.36, 0.47, 0.17), slow) * (0.42 + 0.5 * leafs + 0.45 * more), smoothstep(0.08, 0.13, on)); // its own shade, then the leaves
  }
  else base *= (0.86 + 0.24 * wide.r) * (1.0 - 0.35 * max(lines(at.x / 60.0, 0.006), lines(at.y / 60.0, 0.006)));
 } else if (is(3.0)) { // ribbed steel
  float rib = at.x / 2.6;
  if (pictured) base *= shown;
  else if (wall) base *= 1.0 + 0.24 * sin(rib * 6.283) * (1.0 - smoothstep(0.2, 0.5, fwidth(rib)));
  base = mix(base * (0.86 + 0.24 * fine.r), vec3(0.34, 0.2, 0.12), laid > 16.5 ? 0.0 : 0.55 * smoothstep(0.8, 1.0, wide.r));
 } else if (is(9.0)) base *= pictured ? shown : vec3(0.72 + 0.56 * fine.r);
 else if (is(1.0)) { // plaster or brick, with windows
  base *= pictured ? shown * (0.9 + 0.2 * wide.r) : vec3(0.84 + 0.2 * wide.r + 0.12 * fine.g);
  if (wall && laid < 17.5) {
   vec2 room = vec2(at.x / 15.0, at.y / 13.0), pane = fract(room), soft = fwidth(room); vec2 in2 = smoothstep(vec2(0.24, 0.26), vec2(0.24, 0.26) + soft, pane) * (1.0 - smoothstep(vec2(0.76, 0.8) - soft, vec2(0.76, 0.8), pane));
   float open = in2.x * in2.y; if (max(soft.x, soft.y) > 0.6) open = 0.28;
   base = mix(base * (1.0 - 0.18 * lines(at.y / 3.0, 0.07)), vec3(0.12, 0.15, 0.19), open);
   glow = open * step(0.62, hash(floor(room)));
  }
 } else if (is(14.0)) { // a strip of windows
  float bar = wall ? lines(at.x / (laid > 18.5 ? 17.0 : 9.0), laid > 18.5 ? 0.03 : 0.07) : 0.0;
  glow = (1.0 - bar) * step(0.6, hash(floor(vec2(at.x / 18.0, at.y / 14.0))));
  if (bar < 0.5) kind = 4.0; else base = vec3(0.3);
 }
 if (is(4.0)) base = vec3(0.03, 0.04, 0.055);
 if (uWoods > 0.5 && dist < 420.0 && (is(12.0) || is(8.0) || is(11.0))) { // fallen leaves on the road, in patches
  vec2 spot = vPlace.xz / 4.6, cell = floor(spot); float who = hash(cell), a = who * 40.0; vec2 p = fract(spot) - 0.5 - 0.22 * vec2(sin(a * 3.0), cos(a * 5.0)); p = vec2(p.x * cos(a) - p.y * sin(a), p.x * sin(a) + p.y * cos(a));
  if (fract(who * 91.7) < 0.42 * smoothstep(0.5, 0.95, texture2D(uGrain, vPlace.xz / 900.0).r)) base = mix(base, mix(vec3(0.62, 0.3, 0.12), vec3(0.74, 0.58, 0.24), fract(who * 17.3)) * (0.65 + 0.45 * fract(who * 53.1)), (1.0 - smoothstep(0.8, 1.0, p.x * p.x * 22.0 + abs(p.y) * 10.0)) * (1.0 - smoothstep(260.0, 420.0, dist)));
 }
 if (uWet > 0.0) {
  float puddle = smoothstep(0.42, 0.66, wide.r);
  if (uMirror > 0.5 && (is(12.0) || is(8.0))) pool = smoothstep(0.53, 0.59, wide.r * 0.45 + texture2D(uGrain, at.yx / 240.0).r * 0.42 + fine.g * 0.13);
  if (is(8.0) && uMirror > 0.5) { wetness = uWet * 0.7; base *= 1.0 - 0.25 * pool; }
  else if (is(12.0)) { wetness = uWet * (0.4 + 0.6 * puddle) * (0.8 + 0.4 * fine.g * (1.0 - puddle)); base *= 1.0 - (0.5 + 0.14 * uMirror) * max(wetness, pool); }
  else if (is(11.0)) { wetness = uWet * 0.3 * puddle; base *= 1.0 - 0.15 * uWet - 0.12 * wetness; }
  else base *= 1.0 - 0.12 * uWet;
 }
 diffuseColor.rgb = pow(max(base, 0.0), vec3(2.2));
#endif
`;
// How rough each kind of surface is, and where on it: the same photo that gives it its colour says where stones are polished and where tar has run dry. uSheen: how much of that, 0 for one number a surface.
const ROUGH = `
roughnessFactor = is(4.0) ? 0.12 : is(10.0) ? 0.4 : is(12.0) ? mix(0.9 - (0.06 + 0.1 * rubber) * uWorn, 0.36, wetness) : is(11.0) ? mix(mix(1.0, 0.45, max(wetness, slick)), 0.24, goo) : 0.85;
#ifndef USE_MAP
if (uSheen > 0.0) {
 float grit = pictured ? shown.g - 1.0 : fine.g - 0.5;
 if (is(12.0)) roughnessFactor -= uSheen * (1.0 - wetness) * (0.1 + 0.34 * (wide.r - 0.5) + 0.5 * grit);
 else if (is(8.0)) roughnessFactor -= uSheen * (0.3 + 0.3 * grit - 0.15 * wide.r);
 else if (is(3.0)) roughnessFactor -= uSheen * (0.42 - 0.3 * smoothstep(0.6, 1.0, wide.r) + 0.2 * grit);
 else if (is(7.0) || is(9.0)) roughnessFactor -= uSheen * (0.1 + 0.2 * (wide.r - 0.5) + 0.3 * grit);
 roughnessFactor = clamp(roughnessFactor, 0.2, 1.0);
}
#endif
`;
// The live game's shapes point their normals outwards but not their corners in order, so face the camera instead.
const NORMAL = `
vec3 normal = normalize(vNormal);
vec3 toEye = normalize(vViewPosition); float facing = dot(normal, toEye);
bool ground = (is(11.0) || is(12.0) || is(8.0)) && inverseTransformDirection(normal, viewMatrix).y > 0.0; // just over a crest the ground already faces away, but nobody sees it from below: turned round, it was a dark line
if (!ground && facing < 0.0) normal = is(9.0) && dot(vViewPosition, vViewPosition) < 6e6 ? normalize(normal - toEye * facing) : -normal; // the rim of a rock is round, not its far side. Mountains are seen from behind
vec3 nonPerturbedNormal = normal;
${PHOTO_NORMAL}`;
const LIGHT = `
outgoingLight *= 1.0 - 0.16 * deepShade; // less of the sky is seen there, too
if (uLamp > 0.0) {
 vec3 ray = vPlace - uLampAt; float d = length(ray); ray /= max(d, 0.01); float c = dot(ray, uLampTo);
 float beam = smoothstep(0.8, 0.95, c) + 0.25 * smoothstep(0.35, 0.8, c) * step(d, 260.0);
 vec3 up = inverseTransformDirection(normal, viewMatrix);
 outgoingLight += diffuseColor.rgb * vec3(1.0, 0.93, 0.8) * beam / (1.0 + pow(d / 650.0, 2.0)) * (0.35 + 0.65 * max(dot(up, -ray), 0.0)) * uLamp * (1.3 + 1.6 * smoothstep(20.0, 260.0, d));
 if (uBar > 0.0) { // a light bar on the roof: wide, flat, and with five times the light of high beams straight ahead, so half as bright only 2.3 times as far away
  ray = vPlace - uLampAt; ray.y -= 15.0; d = length(ray); ray /= max(d, 0.01);
  float wide = dot(ray.xz, uLampTo.xz) / max(length(ray.xz) * length(uLampTo.xz), 0.001);
  beam = (0.55 * smoothstep(0.62, 0.97, wide) + 0.45 * smoothstep(0.95, 0.995, wide)) * smoothstep(-0.6, -0.08, ray.y) * (1.0 - smoothstep(0.1, 0.3, ray.y));
  outgoingLight += diffuseColor.rgb * vec3(0.95, 0.98, 1.0) * beam / (1.0 + d * d / 2.25e6) * (0.35 + 0.65 * max(dot(up, -ray), 0.0)) * uLamp * uBar * (0.5 + 2.8 * smoothstep(80.0, 1000.0, d));
 }
}
if (is(4.0) || is(10.0) || max(wetness, goo) > 0.0) {
 vec3 eye = normalize(vPlace - cameraPosition), n = inverseTransformDirection(normal, viewMatrix), r = reflect(eye, n);
 float edge = pow(1.0 - clamp(dot(n, -eye), 0.0, 1.0), 4.0);
 vec3 seen = mix(uGroundLight, uSkyLight * 1.6, clamp(r.y * 0.6 + 0.5, 0.0, 1.0));
 if (is(4.0)) outgoingLight += seen * (laid > 18.5 ? 0.12 + 0.2 * edge : 0.25 + 0.7 * edge);
 else if (is(10.0)) outgoingLight += seen * (0.35 * diffuseColor.rgb + 0.1);
 outgoingLight += uSkyLight * wetness * (0.03 + 0.2 * edge) * (1.0 - uMirror) + seen * goo * (0.02 + 0.3 * edge);
}
outgoingLight += vFlash;
if (uPoles > 0.0 && !(is(8.0) || is(11.0) || is(12.0))) outgoingLight += poleLight(vPlace, inverseTransformDirection(normal, viewMatrix), -normalize(vPlace - cameraPosition), diffuseColor.rgb, 0.0); // the pools on the road are lamp-light.js
${WORN_SHINE}#ifndef USE_MAP
vec3 from = vPlace - uLampAt;
if (dot(from, from) < 28900.0) { // Around the player's car: hardly any light gets under it, and its tail lamps shine on the road.
 vec2 here = vec2(dot(from.xz, uLampTo.xz) + uBody.x, dot(from.xz, vec2(-uLampTo.z, uLampTo.x)));
 float level = 1.0 - smoothstep(2.0, 14.0, abs(from.y + 6.0));
 if (level > 0.0) {
  outgoingLight *= 1.0 - 0.72 * level * (1.0 - smoothstep(-3.0, 7.0, length(max(abs(here) - uBody * vec2(0.9, 0.82), 0.0)) - 1.0));
  vec2 tail = vPlace.xz - uTail.xy; tail = vec2(dot(tail, uTail.zw), dot(tail, vec2(-uTail.w, uTail.z))); // from the rear bumper: of the trailer, where there is one
  if (uTowed.x > 0.0) outgoingLight *= 1.0 - 0.72 * level * (1.0 - smoothstep(-3.0, 7.0, length(max(abs(tail - vec2(uTowed.x, 0.0)) - uTowed * vec2(0.9, 0.82), 0.0)) - 1.0));
  vec2 back = (tail + vec2(4.0, 0.0)) / vec2(26.0, 17.0);
  outgoingLight += (diffuseColor.rgb + 0.05 * wetness) * vec3(1.0, 0.05, 0.03) * uLamp * uBrake * level * exp(-dot(back, back));
 }
}
outgoingLight += vec3(1.0, 0.72, 0.38) * glow * uNight; // someone is home
#endif
if (is(2.0) || is(6.0)) outgoingLight = diffuseColor.rgb * (is(2.0) ? 1.36 : 1.0); // lamps and signs shine by themselves
`;

/** Far away everything fades into the haze, which is brighter and warmer towards the sun. In the forest it is thicker. */
const HAZE = `
#ifdef USE_FOG
float hazy = 1.0 - exp(-fogDensity * fogDensity * vFogDepth * vFogDepth - uWoods * vFogDepth * 0.00013 - (uMist.x > 0.0 ? mistOver(vPlace) * (0.45 + 1.1 * textureLod(uGrain, mix(vPlace.xz, cameraPosition.xz, 0.4) / 7000.0 + uMist.w, 0.0).r) : 0.0)); vec3 haze = hazeAt(vPlace - cameraPosition, fogColor);
#if NUM_DIR_LIGHTS > 0
float sunwards = max(dot(-normalize(vViewPosition), directionalLights[0].direction), 0.0); haze += directionalLights[0].color * (0.03 * sunwards * sunwards + 0.08 * pow(sunwards, 8.0)) * (1.0 - uNight) + uMistSun * pow(sunwards, 5.0);
#endif
gl_FragColor.rgb = mix(gl_FragColor.rgb, haze, hazy);
#endif
`;

// Caves, see world/endless/caves.js. The hole in a hillside: what of it lies inside the arch of a mouth is left out. at: foot of the arch, in: [way into the mountain, half width, height].
const MOUTH_CUT = `
 for (int i = 0; i < 2; i++) {
  vec4 to = uMouthIn[i]; if (to.z <= 0.0) continue;
  vec2 off = vPlace.xz - uMouthAt[i].xz; float deep = dot(off, to.xy), aside = abs(dot(off, vec2(-to.y, to.x))) / to.z, up = (vPlace.y - uMouthAt[i].y) / to.w;
  if (deep > -6.0 && deep < 250.0 && aside < 1.0 && up < 1.0 && up * to.w > (deep > 2.0 ? -5.0 : 15.0) && pow(max(aside, 0.0), 3.3333) + pow(max(up, 0.0), 2.6667) < 1.0) discard;
 }
`;
// Inside, daylight only comes in through the mouths (vDen.x), and crystals and lamps light the rock around them (vDen.yzw). uDeep: how used to the dark the eye is.
const CAVE_LIGHT = `
float faces = inverseTransformDirection(normal, viewMatrix).y;
outgoingLight = outgoingLight * vDen.x + diffuseColor.rgb * (vDen.yzw * 2.6 * (0.8 + 0.2 * faces) + uSkyLight * vDen.x * uDeep * 0.8 + mix(0.0, 1.0, uDeep) * vec3(0.05, 0.054, 0.066) * (0.75 + 0.25 * faces));
`;

/** One set for the page. shape() and picture(texture) make materials; light(sky), lamps(...) and see(...) change them all. cabin: for the inside of the car, which has places of its own and no forest around it. */
export function createSurfaces({ cabin } = {}) {
  const photos = createPhotos();
  const uniforms = {
    uSkyLight: { value: new Vector3() }, uGroundLight: { value: new Vector3() }, uWet: { value: 0 },
    uBar: { value: 0 }, uLamp: { value: 0 }, uLampAt: { value: new Vector3() }, uLampTo: { value: new Vector3(1, 0, 0) },
    uCar: { value: new Vector3() }, uSeeCar: { value: 0 }, uTime: { value: 0 }, uMood: { value: 0 }, uPace: { value: 0 }, uRise: { value: 0 }, uGrain: { value: grain() }, uNight: { value: 0 }, uSheen: { value: 1 }, uDetail: { value: 1 }, uPhoto: photos.photo, uPhotos: photos.share, uTile: photos.tiles, uSnowFrom: photos.snowFrom, uSnowTo: photos.snowTo, uBrake: { value: 0 }, uBody: { value: new Vector2(26, 11) }, uTowed: { value: new Vector2() }, uTail: { value: new Vector4(0, 0, 1, 0) }, ...CANOPY, ...AIR, ...WET, ...STILL, ...POLES, ...WORN, ...(cabin && { uWoods: { value: 0 }, uMirror: { value: 0 }, uCloudAt: { value: new Vector4() }, uMist: { value: new Vector4() }, uStillShown: { value: 0 }, uPoles: { value: 0 }, uWorn: { value: 0 } }),
  };
  const hollow = { uSoft: { value: null }, uTopShape: { value: null }, uTopLook: { value: null }, uSoftAt: { value: new Vector3() }, uTopAt: { value: new Vector3() }, uTopPlane: { value: new Vector3() }, uEarths: { value: Array.from({ length: 11 }, () => new Vector4()) } };
  const mouths = { uMouthAt: { value: [new Vector4(), new Vector4()] }, uMouthIn: { value: [new Vector4(), new Vector4()] } }, deep = { value: 0 };
  const make = (map, still, ruts, soft) => { // still: 'LAND' and maybe 'SOLID', for land.js. soft: 'ground' that can have holes, or the 'net' in them
    const m = new MeshStandardMaterial({ map: map || null, side: DoubleSide, shadowSide: DoubleSide, roughness: 0.85 });
    m.onBeforeCompile = shader => {
      Object.assign(shader.uniforms, uniforms, STILL, ruts && { uSoftAt: hollow.uSoftAt }, soft && hollow);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vPlace; varying float vFlash; uniform float uTime, uMood, uPace, uRise; uniform vec3 uCar;\n#ifndef USE_MAP\nvarying vec4 vTint; varying float vTrail; attribute vec4 tint;\n#endif\nattribute float phase;')
        .replace('#include <begin_vertex>', MOVE)
        .replace('#include <fog_vertex>', `#include <fog_vertex>
vec4 place = vec4(transformed, 1.0);
#ifdef USE_BATCHING
place = batchingMatrix * place;
#endif
#ifdef USE_INSTANCING
place = instanceMatrix * place;
#endif
vPlace = (modelMatrix * place).xyz;`);
      if (still) shader.vertexShader = shader.vertexShader.replace('#include <batching_vertex>', 'mat4 batchingMatrix = mat4(1.0);');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\n' + HEAD + WET_HEAD + PHOTO_HEAD + (soft ? HOLLOW_HEAD : '') + (soft === 'net' ? HOLLOW_LOOK : ''))
        .replace('#include <color_fragment>', colour(ruts ? RUT : soft === 'net' ? HOLLOW : '', soft === 'ground' ? HOLLOW_CUT : ''))
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + ROUGH)
        .replace('#include <normal_fragment_begin>', NORMAL)
        .replace('#include <opaque_fragment>', LIGHT + '#include <opaque_fragment>');
      shader.fragmentShader = shader.fragmentShader.replace('#include <fog_fragment>', WET_LOOK + HAZE);
      throughCanopy(shader, ShaderChunk.lights_fragment_begin, '(directSun = sunThrough(vPlace, 0.0, vViewPosition.z < 900.0) * underClouds(vPlace) * stillSun(vPlace, inverseTransformDirection(normalize(vNormal) * (dot(vNormal, vViewPosition) < 0.0 ? -1.0 : 1.0), viewMatrix)))');
    };
    if (ruts) {
      const before = m.onBeforeCompile;
      m.onBeforeCompile = shader => {
        before(shader);
        shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 rut, across; varying vec4 vRut, vAcross;').replace('vPlace = (', 'vRut = rut; vAcross = across;\nvPlace = (');
        shader.fragmentShader = shader.fragmentShader.replace('void main() {', RUT_HEAD + 'void main() {')
          .replace('vec3 nonPerturbedNormal = normal;', 'normal = normalize((viewMatrix * vec4(rutNormal, 0.0)).xyz);\nvec3 nonPerturbedNormal = normal;')
          .replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.a = rutAlpha;');
      };
      Object.assign(m, { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
      m.defines.SOLID = '';
    }
    if (still?.includes('MOUTHS')) {
      const before = m.onBeforeCompile;
      m.onBeforeCompile = shader => { before(shader); Object.assign(shader.uniforms, mouths); shader.fragmentShader = shader.fragmentShader.replace('uniform sampler2D uGrain;', 'uniform sampler2D uGrain; uniform vec4 uMouthAt[2], uMouthIn[2];').replace('float dist = length(cameraPosition', MOUTH_CUT + 'float dist = length(cameraPosition'); };
    }
    if (still?.includes('CAVE')) {
      const before = m.onBeforeCompile;
      m.onBeforeCompile = shader => {
        before(shader); shader.uniforms.uDeep = deep;
        shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 den; varying vec4 vDen; varying float vOver;').replace('vPlace = (', 'vDen = den; vOver = phase;\nvPlace = (');
        shader.fragmentShader = shader.fragmentShader.replace('uniform sampler2D uGrain;', 'uniform sampler2D uGrain; varying vec4 vDen; varying float vOver; uniform float uDeep;').replace('float dist = length(cameraPosition', 'if (vOver < 0.0) discard;\nfloat dist = length(cameraPosition').replace('outgoingLight *= 1.0 - 0.16 * deepShade;', CAVE_LIGHT).replace('vec3 haze = hazeAt(', 'hazy *= vDen.x; vec3 haze = hazeAt(');
      };
    }
    if (soft === 'net') {
      const before = m.onBeforeCompile;
      m.onBeforeCompile = shader => {
        before(shader);
        shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 spot; varying float vSoil;' + HOLLOW_HEAD).replace('vFlash = 0.0;', 'vFlash = 0.0;' + HOLLOW_MOVE);
        shader.fragmentShader = shader.fragmentShader.replace('floor((vTint.w + 0.5) / 20.0)', '0.0').replace('kind = vTint.w - group * 20.0;', 'kind = hollowKind();').replace('vTint.rgb / 255.0', 'topLook.rgb').replace('varying float vTrail;', 'float vTrail;')
          .replace('vec3 nonPerturbedNormal = normal;', 'normal = normalize((viewMatrix * vec4(hollowNormal, 0.0)).xyz);\nvec3 nonPerturbedNormal = normal;');
      };
      m.defines.SOLID = '';
    }
    for (const d of still || []) m.defines[d] = '';
    m.customProgramCacheKey = () => (ruts ? 'ruts' : soft || 'surface');
    return m;
  };
  /** For render/trees.js and grass.js. own: their uniforms, see TREE_HEAD. what: NEAR for the real shapes, GRASS, or nothing for the pictures of trees. */
  function trees(texture, own, what) {
    const m = new MeshLambertMaterial({ side: DoubleSide }), near = what === 'NEAR'; // leaves lie over each other many times and each layer is worked out, so without the mirror light of the other surfaces
    m.onBeforeCompile = shader => {
      Object.assign(shader.uniforms, uniforms, STILL, { uTrees: { value: texture }, ...own });
      shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPlace; varying float vFlash; uniform float uTime; uniform vec3 uCar, uSunWay;' + CROWN + TREE_HEAD)
        .replace('#include <color_vertex>', '').replace('#include <begin_vertex>', TREE_MOVE)
        .replace('#include <fog_vertex>', `#include <fog_vertex>\n${near ? 'vPlace = (batchingMatrix * vec4(transformed, 1.0)).xyz;' : 'vPlace = transformed;'}`);
      shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\n#define USE_MAP\n' + HEAD + '#undef USE_MAP\nvarying vec2 vLeaf; varying float vWood; varying vec3 vPaint; varying float vGrey, vNearness, vHigh, vLaid; varying vec2 vEgg; varying vec3 vToSun; uniform sampler2D uTrees; float sunny, through = 1.0;' + CROWN)
        .replace('#include <color_fragment>', TREE_LOOK)
        .replace('#include <normal_fragment_begin>', TREE_NORMAL).replace('#include <opaque_fragment>', TREE_GLOW + LIGHT.replace('#ifndef USE_MAP', '#if 0') + '#include <opaque_fragment>');
      shader.fragmentShader = shader.fragmentShader.replace('#include <fog_fragment>', HAZE);
      throughCanopy(shader, ShaderChunk.lights_fragment_begin, '(sunny = sunThrough(vPlace, vHigh, false) * through * underClouds(vPlace) * stillSun(vPlace, vec3(0.0, 1.0, 0.0)))');
    };
    m.defines = what ? { [what]: '' } : {};
    m.customProgramCacheKey = () => 'trees';
    return m;
  }
  /** For people/crowd.js and cards.js. code: people/shader.js and its uniforms; key: a name of its own for other code, place: where a point is on the track, soft: with shade that is seen through, flat: only the colours, for the pictures of cards.js. */
  function people({ key = 'people', place = '(batchingMatrix * vec4(transformed, 1.0)).xyz', soft = false, flat = false, ...code }) {
    const m = new MeshLambertMaterial({ side: DoubleSide, transparent: soft, forceSinglePass: true }); // three.js draws what is two-sided and seen through twice otherwise
    m.onBeforeCompile = shader => {
      Object.assign(shader.uniforms, uniforms, STILL, code.uniforms);
      shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPlace; varying float vFlash; uniform float uTime, uMood, uPace; uniform vec3 uCar, uSunWay;' + code.HEAD)
        .replace('#include <beginnormal_vertex>', code.MOVES).replace('#include <begin_vertex>', 'vec3 transformed = personAt; vFlash = personFlash;')
        .replace('#include <fog_vertex>', '#include <fog_vertex>\nvPlace = ' + place + ';');
      shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\n#define USE_MAP\n' + HEAD + '#undef USE_MAP\n' + code.LOOK)
        .replace('#include <color_fragment>', code.COLOUR).replace('#include <normal_fragment_begin>', code.NORMAL).replace('#include <opaque_fragment>', flat ? 'gl_FragColor = vec4(sqrt(max(diffuseColor.rgb * (0.7 + 0.3 * max(dot(normal, vec3(0.0, 0.6, 0.8)), 0.0)), 0.0)), 1.0);' : LIGHT.replace('outgoingLight *= 1.0 - 0.16 * deepShade;', '').replace('#ifndef USE_MAP', '#if 0').replace('outgoingLight += vFlash;', 'outgoingLight += vFlash * uNight;') + '#include <opaque_fragment>')
        .replace('#include <fog_fragment>', HAZE);
      throughCanopy(shader, ShaderChunk.lights_fragment_begin, 'sunThrough(vPlace, 0.0, true) * underClouds(vPlace) * stillSun(vPlace, vec3(0.0, 1.0, 0.0))');
    };
    m.customProgramCacheKey = () => key;
    return m;
  }
  return {
    trees, photos, shape: make(),
    /** Where the headlights shine, for lamp-light.js. */
    beam: { uLamp: uniforms.uLamp, uLampAt: uniforms.uLampAt, uLampTo: uniforms.uLampTo },
    /** The car's lamps, for smoke.js. */
    get lampsOn() { const { uLamp, uLampAt, uLampTo, uTail, uBrake } = uniforms; return { uLamp, uLampAt, uLampTo, uTail, uBrake }; },
    land: make(null, ['LAND', 'SOLID']), holes: make(null, ['LAND']),
    softLand: make(null, ['LAND', 'SOLID'], false, 'ground'), softHoles: make(null, ['LAND'], false, 'ground'), // the same for dirt tracks
    ruts: make(null, null, true), // for render/earth.js
    /** For the Endless Rockies: the inside of its caves, and a hillside with holes where they begin. */
    get caves() { return this.dug ||= { cave: make(null, ['LAND', 'CAVE']), hill: make(null, ['LAND', 'MOUTHS'], false, 'ground'), mouths, deep }; },
    rise: uniforms.uRise,
    net: make(null, null, false, 'net'), hollow, // for render/hollows.js
    picture: texture => make(texture),
    people,
    light(sky, wet) { uniforms.uSkyLight.value.set(...sky.ambSky); uniforms.uGroundLight.value.set(...sky.ambGnd); uniforms.uWet.value = wet; uniforms.uNight.value = Math.min(1, Math.max(0, 1.64 - 4 * sky.ambSky[1])); },
    /** power 0 to 1, from the car's nose. size: { len, wid } of the car. bar: with a light bar on the roof. tow: a trailer behind it, { x, y, a, len, wid } from its rear bumper. */
    lamps(power, pose, length, size, braking, bar, tow) {
      uniforms.uBar.value = bar ? 1 : 0;
      uniforms.uBody.value.set(length / 2, (size?.wid || 22) / 2);
      uniforms.uBrake.value = braking ? 0.8 : 0.25;
      uniforms.uLamp.value = power;
      const cos = Math.cos(pose.a), sin = Math.sin(pose.a);
      uniforms.uLampAt.value.set(pose.x + cos * length / 2, pose.z + 6, pose.y + sin * length / 2);
      uniforms.uLampTo.value.set(cos, -0.07, sin).normalize();
      uniforms.uTowed.value.set((tow?.len || 0) / 2, (tow?.wid || 0) / 2);
      if (tow) uniforms.uTail.value.set(tow.x, tow.y, Math.cos(tow.a), Math.sin(tow.a)); else uniforms.uTail.value.set(pose.x - cos * length / 2, pose.y - sin * length / 2, cos, sin);
    },
    /** on: patterns on roads, ground, walls and trees. Off: plain colours, for slow phones. */
    detail(on, sheen = on) { uniforms.uDetail.value = on ? 1 : 0; uniforms.uSheen.value = sheen ? 1 : 0; },
    /** mood: how excited the crowd is, 0 to 1. speed: of the car. A game that is paused draws nothing, so everything stands still. */
    move(dt, mood, speed) { uniforms.uTime.value += dt; uniforms.uMood.value = mood; uniforms.uPace.value = Math.min(1, Math.abs(speed) / 400); },
    see(on, pose) { uniforms.uSeeCar.value = on ? 1 : 0; uniforms.uCar.value.set(pose.x, pose.z + 12, pose.y); },
  };
}
