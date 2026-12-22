// The look of everything that is not a car: asphalt grain, grass, wet roads, headlight beams. The numbers are the live game's shader.
import { DoubleSide, MeshStandardMaterial, Vector3 } from 'three';
import { STEP } from './build/chunks.js';
import { PERSON, PERSON_MOVES } from './person-shader.js';

const HEAD = `
varying vec3 vPlace;
#ifndef USE_MAP
varying vec4 vTint;
#endif
varying float vFlash;
uniform vec3 uSkyLight, uGroundLight, uLampAt, uLampTo, uCar;
uniform float uWet, uLamp, uSeeCar;
float kind, wetness;
bool is(float k) { return abs(kind - k) < 0.5; }
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
 return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y); }
float dots() { return fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5); }
`;
// What moves: spectators, see person-shader.js; trees sway; flag cloth ripples from its pole.
const MOVE = `#include <begin_vertex>
vFlash = 0.0;
#ifdef PEOPLE
 transformed = personAt;
 vTint = vec4(personColour * 255.0, 0.0);
 vFlash = personFlash;
#elif defined(USE_MAP)
 if (phase > 0.5) transformed += normal * sin(uTime * 6.0 - uv.x * 9.0 + position.y * 0.05) * 2.6 * uv.x;
#else
 vTint = tint;
 if (tint.w > 39.5 && tint.w < 59.5) {
  float turn = phase * 6.28, by = (tint.w - 40.0) * ${STEP.toFixed(1)} * 0.011;
  transformed.x += by * sin(uTime * 1.3 + turn) * (1.0 + 0.5 * sin(uTime * 0.37 + turn));
  transformed.z += by * 0.6 * cos(uTime * 1.1 + turn * 1.7);
  vTint.w = 40.0;
 }
#endif`;
// Runs where three.js applies vertex colours. "base" is a screen colour until the last line.
const COLOUR = `
wetness = 0.0;
#ifdef USE_MAP
 kind = 5.0;
#else
 float group = floor((vTint.w + 0.5) / 20.0); // 2 tree, 3 flag
 kind = vTint.w - group * 20.0;
 float dist = length(cameraPosition - vPlace);
 if (uSeeCar > 0.5) { // a mountainside or wall between the camera and the car turns to mesh
  vec3 to = uCar - cameraPosition; float far = length(to); to /= far; float along = dot(vPlace - cameraPosition, to); vec3 off = vPlace - cameraPosition - to * along;
  if (along > 0.0 && along < far - 22.0 && length(off) < 24.0 && off.y > -7.0 && dots() < 0.82) discard;
 }
 if (group > 1.5 && group < 2.5 && dist < 95.0 && dots() > smoothstep(30.0, 95.0, dist)) discard; // trees never blind the camera
 vec3 base = vTint.rgb / 255.0; vec2 at = vPlace.xz;
 if (is(4.0)) base = vec3(0.03, 0.04, 0.055);
 else if (is(11.0)) { float n = noise(at * 0.35) * 0.5 + noise(at * 0.06) * 0.5; base *= 0.8 + 0.34 * n + 0.14 * (hash(floor(at * 0.7)) - 0.5) / (1.0 + dist * 0.003); }
 else if (is(12.0)) { // patches, grain and light stones that fade with distance, sealed cracks
  float near = exp(-dist / 260.0), mid = 1.0 / (1.0 + dist * 0.004), g = hash(floor(at * 2.6) + 3.0);
  float crack = 1.0 - smoothstep(0.0, 0.018, abs(noise(at * 0.018 + vec2(4.1, 7.3)) - 0.5)); crack *= step(0.55, noise(at * 0.006));
  base *= 0.88 + 0.2 * noise(at * 0.04) + 0.09 * (noise(at * 0.3) - 0.5) + 0.08 * (hash(floor(at * 1.2)) - 0.5) * mid
   + (0.18 * (hash(floor(at * 5.5) + 17.0) - 0.5) + 0.22 * step(0.94, g) + 0.1 * (g - 0.5)) * near;
  base *= 1.0 - 0.35 * crack * mid;
 }
 if (uWet > 0.0) {
  float puddle = smoothstep(0.35, 0.75, noise(at * 0.012) + noise(at * 0.05) * 0.35);
  if (is(12.0)) { wetness = uWet * (0.55 + 0.45 * puddle); base *= 1.0 - 0.5 * wetness; }
  else if (is(11.0)) { wetness = uWet * 0.3 * puddle; base *= 1.0 - 0.15 * uWet - 0.12 * wetness; }
  else base *= 1.0 - 0.12 * uWet;
 }
 diffuseColor.rgb = pow(base, vec3(2.2));
#endif
`;
const ROUGH = `
roughnessFactor = is(4.0) ? 0.12 : is(10.0) ? 0.4 : is(12.0) ? mix(0.9, 0.22, wetness) : is(11.0) ? mix(1.0, 0.45, wetness) : 0.85;
`;
// The live game's shapes point their normals outwards but not their corners in order, so face the camera instead.
const NORMAL = `
vec3 normal = normalize(vNormal);
if (dot(normal, vViewPosition) < 0.0) normal = -normal;
vec3 nonPerturbedNormal = normal;
`;
const LIGHT = `
if (uLamp > 0.0) {
 vec3 ray = vPlace - uLampAt; float d = length(ray); ray /= max(d, 0.01); float c = dot(ray, uLampTo);
 float beam = smoothstep(0.8, 0.95, c) + 0.25 * smoothstep(0.35, 0.8, c) * step(d, 260.0);
 vec3 up = inverseTransformDirection(normal, viewMatrix);
 outgoingLight += diffuseColor.rgb * vec3(1.0, 0.93, 0.8) * beam / (1.0 + pow(d / 650.0, 2.0)) * (0.35 + 0.65 * max(dot(up, -ray), 0.0)) * uLamp * 3.2;
}
if (is(4.0) || is(10.0) || wetness > 0.0) {
 vec3 eye = normalize(vPlace - cameraPosition), n = inverseTransformDirection(normal, viewMatrix), r = reflect(eye, n);
 float edge = pow(1.0 - max(dot(n, -eye), 0.0), 4.0);
 vec3 seen = mix(uGroundLight, uSkyLight * 1.6, clamp(r.y * 0.6 + 0.5, 0.0, 1.0));
 if (is(4.0)) outgoingLight += seen * (0.25 + 0.7 * edge);
 else if (is(10.0)) outgoingLight += seen * (0.35 * diffuseColor.rgb + 0.1);
 outgoingLight += uSkyLight * wetness * (0.03 + 0.3 * edge);
}
outgoingLight += vFlash;
if (is(2.0) || is(6.0)) outgoingLight = diffuseColor.rgb * (is(2.0) ? 1.36 : 1.0); // lamps and signs shine by themselves
`;

/** One set for the page. shape() and picture(texture) make materials; light(sky), lamps(...) and see(...) change them all. */
export function createSurfaces() {
  const uniforms = {
    uSkyLight: { value: new Vector3() }, uGroundLight: { value: new Vector3() }, uWet: { value: 0 },
    uLamp: { value: 0 }, uLampAt: { value: new Vector3() }, uLampTo: { value: new Vector3(1, 0, 0) },
    uCar: { value: new Vector3() }, uSeeCar: { value: 0 }, uTime: { value: 0 }, uMood: { value: 0 }, uPace: { value: 0 },
  };
  const make = (map, people) => {
    const m = new MeshStandardMaterial({ map: map || null, side: DoubleSide, shadowSide: DoubleSide, roughness: 0.85 });
    m.onBeforeCompile = shader => {
      Object.assign(shader.uniforms, uniforms, people);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vPlace; varying float vFlash; uniform float uTime, uMood, uPace; uniform vec3 uCar;\n#ifndef USE_MAP\nvarying vec4 vTint;\n#endif\n#ifdef PEOPLE\n' + PERSON + '\n#else\nattribute float phase;\n#ifndef USE_MAP\nattribute vec4 tint;\n#endif\n#endif')
        .replace('#include <beginnormal_vertex>', PERSON_MOVES)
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
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\n' + HEAD)
        .replace('#include <color_fragment>', COLOUR)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + ROUGH)
        .replace('#include <normal_fragment_begin>', NORMAL)
        .replace('#include <opaque_fragment>', LIGHT + '#include <opaque_fragment>');
    };
    if (people) m.defines.PEOPLE = '';
    m.customProgramCacheKey = () => 'surface';
    return m;
  };
  return {
    shape: make(),
    picture: texture => make(texture),
    /** For spectators: { uMotion, uWho }, see render/spectators.js. */
    people: textures => make(null, textures),
    light(sky, wet) { uniforms.uSkyLight.value.set(...sky.ambSky); uniforms.uGroundLight.value.set(...sky.ambGnd); uniforms.uWet.value = wet; },
    /** power 0 to 1, from the car's nose. */
    lamps(power, pose, length) {
      uniforms.uLamp.value = power;
      const cos = Math.cos(pose.a), sin = Math.sin(pose.a);
      uniforms.uLampAt.value.set(pose.x + cos * length / 2, pose.z + 6, pose.y + sin * length / 2);
      uniforms.uLampTo.value.set(cos, -0.07, sin).normalize();
    },
    /** mood: how excited the crowd is, 0 to 1. speed: of the car. A game that is paused draws nothing, so everything stands still. */
    move(dt, mood, speed) { uniforms.uTime.value += dt; uniforms.uMood.value = mood; uniforms.uPace.value = Math.min(1, Math.abs(speed) / 400); },
    see(on, pose) { uniforms.uSeeCar.value = on ? 1 : 0; uniforms.uCar.value.set(pose.x, pose.z + 12, pose.y); },
  };
}
