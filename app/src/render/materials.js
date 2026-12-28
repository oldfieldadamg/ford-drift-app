// Material numbers in the car models, as three.js materials.
import { Color, DoubleSide, MeshPhysicalMaterial, MeshStandardMaterial, Vector3, Vector4, ShaderChunk } from 'three';
import { CAR_SUN, throughCanopy } from '../world/canopy.js';
import { createGrime } from './grime.js';
import { tyreMaterial } from './tyre.js';

export const PLAIN = 0, PAINT = 1, LIGHT = 2, TAIL = 3, GLASS = 4, METAL = 10, PICTURE = 11; // PICTURE: see car-pictures.js
/** Colours in the car files are screen values; the graphics card wants light: 0-255 to 0-65535. */
export const LINEAR = Uint16Array.from({ length: 256 }, (_, i) => Math.round((i / 255) ** 2.2 * 65535));

const STRIPE = { none: 0, lemans: 1, centre: 2, offset: 3, side: 4, full: 5, bee: 6 };
const NAVY = new Vector3(0.05, 0.07, 0.12), PALE = new Vector3(0.93, 0.93, 0.93), dim = v => v ** 2.2;

// The live game's stripes: x is the stripe, y its thin border, from the place on the car (x forward, z across).
const STRIPES = `
uniform vec4 stripe; uniform vec3 stripeColor, pinColor, carSize; varying vec3 onCar, facing; uniform vec4 room, wing; float lining = 0.0;
float band(float v, float a, float b) { float w = fwidth(v) * 0.75 + 0.02; return smoothstep(a - w, a + w, v) * (1.0 - smoothstep(b - w, b + w, v)); }
float pins(float v, float a, float b) { float p = 0.32; return band(v, a - p * 1.7, a - p * 0.5) + band(v, b + p * 0.5, b + p * 1.7); }
vec2 stripes() {
  int s = int(stripe.x + 0.5); float W = stripe.y, g = stripe.z, L = carSize.x, across = carSize.y, H = carSize.z, az = abs(onCar.z);
  vec2 m = vec2(0.0); bool top = facing.y > -0.35 && abs(facing.z) < 0.8, side = abs(facing.z) > 0.45;
  if (top && (s == 1 || s == 5)) { m.x = band(az, g, g + W); m.y = pins(az, g, g + W); }
  if (top && s == 2) { m.x = band(az, -1.0, W * 0.8); m.y = band(az, W * 0.8 + 0.16, W * 0.8 + 0.7); }
  if (top && s == 3) { float z = abs(onCar.z - across * 0.17); m.x = band(z, -1.0, W * 0.6); m.y = band(z, W * 0.6 + 0.16, W * 0.6 + 0.7); }
  if (side && (s == 4 || s == 5)) { float y0 = H * 0.25, y1 = y0 + W * 0.5, x = onCar.x / L, k = step(-0.43, x) * step(x, 0.39);
    m.x = max(m.x, band(onCar.y, y0, y1) * k); m.y = max(m.y, pins(onCar.y, y0, y1) * k); }
  if (s == 6 && onCar.y > H * 0.22) { float a = L * 0.29; m.x = band(onCar.x, a, a + W * 1.3); m.y = pins(onCar.x, a, a + W * 1.3); }
  return clamp(m, 0.0, 1.0);
}`;
// room: the space inside a car that is empty in its model (back x, front x, lowest y, half the width). wing: the door mirrors, which are not in it (back x, front x, from y, from z). There the inner side of the body is lined, not painted.
const PAINTED = `#include <color_fragment>
if (room.w > 0.0 && onCar.x > room.x && onCar.x < room.y && onCar.y > room.z && abs(onCar.z) < room.w && !(onCar.x > wing.x && onCar.x < wing.y && onCar.y > wing.z && abs(onCar.z) > wing.w)) {
  vec3 away = vec3((onCar.x - 0.5 * (room.x + room.y)) * 0.3, onCar.y - room.z - 7.0, onCar.z);
  lining = step(dot(gl_FrontFacing ? facing : -facing, normalize(away)), -0.15);
}
diffuseColor.rgb = max(mix(vec3(dot(diffuseColor.rgb, vec3(0.3, 0.6, 0.1))), diffuseColor.rgb, 1.12), 0.0); diffuseColor.rgb *= 0.88 - 0.24 * max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b)); // deep under the lacquer. No paint throws back all light: real white 65 to 80%, so in the sun it keeps its shape
if (stripe.x > 0.5) { vec2 m = stripes(); diffuseColor.rgb = mix(diffuseColor.rgb, stripeColor, m.x); if (stripe.w > 0.5) diffuseColor.rgb = mix(diffuseColor.rgb, pinColor, m.y * (1.0 - m.x)); }
if (lining > 0.5) diffuseColor.rgb = vec3(0.012);`;
// Imported models are not careful about which side of a panel is the front, so light the side you see.
const SEEN = '#include <normal_fragment_begin>\nif (dot(normal, vViewPosition) < 0.0) { normal = -normal; nonPerturbedNormal = normal; }';
// For the same reason: against its own shadow a surface is looked up a little in front of itself, and in front is where the sun is. By the model's own direction half the Bronco's panels were looked up inside the car, as dark patches with hard edges.
const SUNLIT = `#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
{ mat4 m = directionalShadowMatrix[0]; if (dot(transformedNormal, mat3(viewMatrix) * vec3(m[0][2], m[1][2], m[2][2])) > 0.0) transformedNormal = -transformedNormal; }
#endif
#include <shadowmap_vertex>`;
// Clouds and the sun's side of the sky are much brighter than the screen can show, blue sky and houses are not: so the lacquer mirrors with more contrast.
const LACQUER = '#include <lights_fragment_maps>\n#ifdef USE_CLEARCOAT\nclearcoatRadiance = min(clearcoatRadiance * (0.3 + 2.4 * clearcoatRadiance), 1.1);\n#endif';
// How closed in a point is, from tools/car-shade.mjs: less light from all around, and hardly any mirrored. shut: 255 is closed on both sides, 0 open, also for whatever has no such numbers.
const SHUT = '#include <common>\nattribute float shut; varying vec2 vShut;', SHUT_AT = '#include <begin_vertex>\nvShut = vec2(floor(shut / 8.0) / 31.0, mod(shut, 8.0) / 7.0);';
const CLOSED = '#include <common>\nvarying vec2 vShut;';
const CLOSE = `#include <aomap_fragment>
{
  float side = dot(normalize(vNormal), normalize(vViewPosition)); // which side is seen; at the edge of a round shape both are nearly the front
  float open = clamp(1.06 - 1.1 * mix(vShut.y, vShut.x, smoothstep(-0.4, -0.15, side)), 0.0, 1.0);
  vec3 back = material.diffuseColor * 0.6; // light that a bright surface throws back into its own corner
  reflectedLight.indirectDiffuse *= open * (1.0 + back * (1.0 - open));
  reflectedLight.directDiffuse *= min(1.0, 0.25 + 1.6 * open);
  float mirrors = smoothstep(0.25, 0.95, open);
  reflectedLight.indirectSpecular *= mirrors; reflectedLight.directSpecular *= mirrors;
#ifdef USE_CLEARCOAT
  clearcoatSpecularIndirect *= mirrors; clearcoatSpecularDirect *= mirrors;
#endif
}`;
// Clear windows: almost see-through from the front, more of a mirror at an angle.
const CLEAR = 'diffuseColor.a = 0.22 + 0.55 * pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 4.0);\n#ifdef DIRTY\ndiffuseColor.a = mix(diffuseColor.a, 1.0, max(grimeMud, 0.6 * grimeDust));\n#endif\n#include <opaque_fragment>';

const LENS = `{
  vec2 rib = vec2(onCar.z, onCar.y) / 0.34, wide = fwidth(rib), off = abs(fract(rib) - 0.5) * 2.0; float near = 1.0 - smoothstep(0.35, 0.9, max(wide.x, wide.y));
  float shape = mix(0.72, (0.4 + 0.6 * (1.0 - off.x * off.x)) * (0.72 + 0.28 * (1.0 - off.y * off.y)), near); // each rib is bright in its middle, and from far away they are one surface
  float bare = 1.0;
#ifdef DIRTY
  if (uGrimeOn > 0.5) bare -= max(grimeMud, 0.9 * grimeDust);
#endif
  totalEmissiveRadiance += vColor.rgb * diffuse.r * 1.35 * shape * bare;
  diffuseColor.rgb = mix(diffuseColor.rgb, vColor.rgb * (0.12 + 0.3 * shape), bare);
}`;

/** dirty: for the car that gets mud and dust on it, see grime.js. env: reflection texture. Returns { [material number]: material, trim, rim, clear, and setters }. trim is wheel paint, which has no stripes. */
export function carMaterials(env, dirty = false) {
  const grime = dirty ? createGrime() : null, named = name => (grime ? `${name}, dirty` : name), shared = { envMap: env, envMapIntensity: 0.7, side: DoubleSide };
  const lit = (Type, options, name, change) => {
    const m = new Type({ ...shared, ...options });
    if (grime) m.defines = { ...m.defines, DIRTY: '' };
    m.onBeforeCompile = shader => { shader.vertexShader = shader.vertexShader.replace('#include <shadowmap_vertex>', SUNLIT).replace('#include <common>', SHUT).replace('#include <begin_vertex>', SHUT_AT); shader.fragmentShader = shader.fragmentShader.replace('#include <normal_fragment_begin>', SEEN).replace('#include <lights_fragment_maps>', LACQUER).replace('#include <common>', `${CLOSED}\nuniform float uCarSun;`).replace('#include <aomap_fragment>', CLOSE); shader.uniforms.uCarSun = CAR_SUN; throughCanopy(shader, ShaderChunk.lights_fragment_begin, 'uCarSun'); change?.(shader); if (grime) grime.into(shader); };
    m.customProgramCacheKey = () => named(name);
    return m;
  };
  const matt = '\n#ifdef USE_CLEARCOAT\nclearcoatRadiance *= 1.0 - lining; radiance *= 1.0 - lining;\n#endif';
  const gloss = { roughness: 0.42, specularIntensity: 0.25, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 0.45 };
  const uniforms = { stripe: { value: new Vector4() }, stripeColor: { value: new Color() }, pinColor: { value: new Vector3() }, carSize: { value: new Vector3(52, 22, 14) }, onCarFrom: { value: new Vector4(0, 0, 0, 1) }, room: { value: new Vector4(0, 0, 0, 0) }, wing: { value: new Vector4(0, 0, 0, 0) } };
  const paint = lit(MeshPhysicalMaterial, gloss, 'car-stripes', shader => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nuniform vec4 onCarFrom; varying vec3 onCar, facing;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nonCar = position * onCarFrom.w + onCarFrom.xyz; facing = normal;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>${STRIPES}`).replace('#include <color_fragment>', PAINTED).replace(LACQUER, LACQUER + matt);
  });
  const dark = { color: new Color(0.004, 0.006, 0.01), roughness: 0.05, envMapIntensity: 1 };
  // Lamps: coloured plastic with fine ribs and a shine of its own. color is how bright they are, the points have their colour.
  const lamp = name => lit(MeshStandardMaterial, { vertexColors: true, roughness: 0.12, envMapIntensity: 0.9 }, name, shader => {
    shader.uniforms.onCarFrom = uniforms.onCarFrom;
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nuniform vec4 onCarFrom; varying vec3 onCar;').replace('#include <begin_vertex>', '#include <begin_vertex>\nonCar = position * onCarFrom.w + onCarFrom.xyz;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 onCar;').replace('#include <emissivemap_fragment>', LENS);
  }), tail = lamp('car-tail');
  const all = {
    [PLAIN]: lit(MeshStandardMaterial, { vertexColors: true, roughness: 0.55, envMapIntensity: 0.6 }, 'car'),
    [PAINT]: paint,
    [LIGHT]: lamp('car-light'),
    [TAIL]: tail,
    [GLASS]: lit(MeshPhysicalMaterial, dark, 'car'),
    [METAL]: lit(MeshPhysicalMaterial, { vertexColors: true, roughness: 0.32, metalness: 0.5, ior: 2, envMapIntensity: 1.4 }, 'car'),
    trim: lit(MeshPhysicalMaterial, gloss, 'car'),
    rim: lit(MeshPhysicalMaterial, gloss, 'car'),
    clear: lit(MeshPhysicalMaterial, { ...dark, ior: 2.3, envMapIntensity: 1.5, transparent: true, depthWrite: false }, 'car-window', shader => {
      shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', CLEAR);
    }),
  };
  let mirrored = env;
  return {
    ...all, grime,
    /** The rubber of the game's own tyres, made when a car needs it. kind: dirt or road. set: tyres with letters of their own. */
    tyre: (kind, set = '') => (all[`tyre-${kind}${set}`] ||= tyreMaterial(kind, mirrored, grime)),
    /** A material that only some wheels need, made when they do. */
    other: (name, options) => (all[name] ||= lit(MeshStandardMaterial, { ...options, envMap: mirrored }, name)),
    /** paint and finish: '#rrggbb', finish for the wheel style. look: from lookOf(). size: { len, wid, h }. body: the part's { c, sc }, to know where on the car a point is. room: see PAINTED. */
    dress({ paint: hex, finish, look, size, body, room }) {
      const { stripe, stripeColor, pinColor, carSize, onCarFrom } = uniforms, wide = Math.max(size.wid, 6);
      for (const m of [paint, all.trim]) m.color.set(hex);
      all.rim.color.set(finish || hex);
      stripe.value.set(STRIPE[look.stripe] || 0, wide * 0.12 * look.sW, wide * 0.045 * look.sW, look.pin ? 1 : 0);
      stripeColor.value.set(look.sCol);
      const [r, g, b] = [1, 3, 5].map(i => parseInt(look.sCol.slice(i, i + 2), 16) / 255), pin = r * 0.3 + g * 0.59 + b * 0.11 > 0.5 ? NAVY : PALE;
      pinColor.value.set(dim(pin.x), dim(pin.y), dim(pin.z));
      carSize.value.set(size.len, wide, size.h);
      onCarFrom.value.set(...body.c, body.sc);
      uniforms.room.value.set(...(room?.space || [0, 0, 0, 0]));
      uniforms.wing.value.set(...(room?.wing || [0, 0, 0, 0]));
    },
    dispose() { for (const m of Object.values(all)) m.dispose(); },
    /** power: of the headlights, see lampPower() in world/weather.js. By day they are off, but their glass is white. */
    setLamps: power => all[LIGHT].color.setScalar(0.12 + 0.88 * power),
    setBrake: on => tail.color.setScalar(dim(on ? 1.65 : 0.45)),
    setEnv(map) { mirrored = map; for (const m of Object.values(all)) if ('envMap' in m) m.envMap = map; },
  };
}
