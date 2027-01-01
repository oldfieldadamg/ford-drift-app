// Material numbers in the car models, as three.js materials.
import { Color, DoubleSide, MeshPhysicalMaterial, MeshStandardMaterial, Vector3, Vector4, ShaderChunk } from 'three';
import { COUNT, FIRST, JOBS, lampLevels } from '../core/lamp-jobs.js';
import { AIR, AIR_FOG, AIR_HEAD } from '../world/air.js';
import { POLES, POLES_HEAD } from '../world/pole-light.js';
import { STILL, STILL_HEAD } from '../world/still-shade.js';
import { CANOPY, CANOPY_WIDE, CAR_SUN, throughCanopy } from '../world/canopy.js';
import { FINER } from './finer.js';
import { createGrime } from './grime.js';
import { tyreMaterial } from './tyre.js';

export const PLAIN = 0, PAINT = 1, LIGHT = 2, TAIL = 3, GLASS = 4, METAL = 10, PICTURE = 11, COAT = 12, RELIEF = 15, WEAVE = 16; // 13 and 14: livery.js. WEAVE: carbon fibre under lacquer. PICTURE: see car-pictures.js. RELIEF: its picture with the relief below it, only in cabins. COAT: lacquer over colours of the model's own, such as a livery, and over its picture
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
// LINED: a model whose panels all face outwards (lined in its .json), so every back is dark.
const LINED = [1, 0, 0, 0];
// room: the space inside a car that is empty in its model (back x, front x, lowest y, half the width; or LINED). wing: the door mirrors, which are not in it (back x, front x, from y, from z). There the inner side of the body is lined, not painted.
const PAINTED = `#include <color_fragment>
if (room.w > 0.0 && onCar.x > room.x && onCar.x < room.y && onCar.y > room.z && abs(onCar.z) < room.w && !(onCar.x > wing.x && onCar.x < wing.y && onCar.y > wing.z && abs(onCar.z) > wing.w)) {
  vec3 away = vec3((onCar.x - 0.5 * (room.x + room.y)) * 0.3, onCar.y - room.z - 7.0, onCar.z);
  lining = step(dot(gl_FrontFacing ? facing : -facing, normalize(away)), -0.15);
}
if (room.x > room.y && !gl_FrontFacing) lining = 1.0;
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
const LACQUER = '#include <lights_fragment_maps>\n#ifdef USE_CLEARCOAT\nclearcoatRadiance = min(clearcoatRadiance * (0.3 + 2.4 * clearcoatRadiance), glare) * passing(geometryViewDir, normal);\n#endif';
const GLARE = 'uniform float glare, uCarSun, uIndoors;'; // glare: how bright the lacquer may mirror, in the shop, whose lamps are close, more than under the sky. uIndoors: 1 in the shop, whose picture for the reflections is as bright as it really is, and where no trees pass
// How closed in a point is, from tools/car-shade.mjs: less light from all around, and hardly any mirrored. shut: 255 is closed on both sides, 0 open, also for whatever has no such numbers.
const SHUT = '#include <common>\nattribute float shut; varying vec2 vShut;', SHUT_AT = '#include <begin_vertex>\nvShut = vec2(floor(shut / 8.0) / 31.0, mod(shut, 8.0) / 7.0);';
const CLOSED = '#include <common>\nvarying vec2 vShut;';
const CLOSE = `#include <aomap_fragment>
if (uPoles > 0.0 && uIndoors < 0.5) reflectedLight.directDiffuse += poleLight(IN_WORLD, inverseTransformDirection(normal, viewMatrix), inverseTransformDirection(normalize(vViewPosition), viewMatrix), material.diffuseColor, 0.25);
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
// Windows. Both faces of a pane mirror 4% each from the front and nearly everything at a flat angle (Fresnel; n = 1.79 stands for the two together).
const PANES = { ior: 1.79, envMapIntensity: 1 };
/** Beside a white car in the sun a blue sky is only a fifth as bright, a cloud as bright and the sky around the sun much more. The game's own sky, made for the screen, has them close together: in glass this pulls them apart again. */
export const SPARKLE = 'radiance *= 0.06 + 1.5 * pow(max(dot(radiance, vec3(0.3, 0.6, 0.1)), 0.001), 2.6);';
// Trees go by over glass and lacquer: that picture is taken once, so what is mirrored from above looks up the shade of the forest (canopy.js) where the mirrored ray meets the crowns, 8 m up.
const PASSING_HEAD = `
uniform sampler2D uCanopy; uniform float uShaded; uniform vec3 uSunWay;
float passing(vec3 toEye, vec3 n) {
  if (uShaded < 0.5 || uIndoors > 0.5) return 1.0;
  vec3 way = inverseTransformDirection(reflect(-toEye, n), viewMatrix), at = cameraPosition + inverseTransformDirection(-vViewPosition, viewMatrix) * length(vViewPosition);
  vec2 crown = at.xz + (way.xz / max(way.y, 0.2) - uSunWay.xz / max(uSunWay.y, 0.42)) * 90.0;
  return 1.0 - 0.75 * smoothstep(0.1, 0.35, way.y) * smoothstep(0.1, 0.8, texture2D(uCanopy, crown * TILE).r);
}`.replace('TILE', (1 / CANOPY_WIDE).toFixed(8));
// No shade of the gaps on glass: a large pane has points only along its edge, and would be dark from there far into its middle.
// Clear ones, drawn in one go (three.js would draw the triangles that are wound the other way first, with their directions turned round: the Bronco's panes were a patchwork): what a pane mirrors is added to what is seen through it, never thinned out by how clear it is, so they are not blended like other see-through things (GLAZED).
// From inside, a pane mirrors the dark cabin and not the sky, so the windows on the far side leave out what they would add, and the near one has the tint of both: then it does not matter which is drawn first.
const PANE = `#include <lights_fragment_maps>
vec3 outside = vec3((onCar.x + 0.04 * carSize.x) * 0.3, onCar.y - 0.45 * carSize.z, onCar.z);
float inFront = smoothstep(-0.15, 0.15, dot(normalize(vNormal), normalize(vViewPosition)) * sign(dot(facing, outside)));
if (uIndoors < 0.5) { ${SPARKLE} }
radiance *= inFront * passing(geometryViewDir, normal);`;
const GLAZED = `{
  float through = mix(1.0, 0.4, inFront), bright = max(dot(gl_FragColor.rgb, vec3(0.3, 0.6, 0.1)), 0.001); // some phones make an invalid number of a power of nothing
#ifdef DIRTY
  through *= 1.0 - max(grimeMud, 0.6 * grimeDust);
#endif
  gl_FragColor.a = 1.0 - clamp(pow(pow(bright, 2.2) + through, 1.0 / 2.2) - bright, 0.0, 1.0); // added as light, though the picture holds screen values
}`;

// Carbon fibre, a 2 x 2 twill: each strand passes over two others, one place further in every row, and the strands that run across the view shine more than those along it. TOW: how wide a strand is, 3.5 mm (the real one's 2 mm would vanish from a few steps away).
const WOVEN = `#include <color_fragment>
{
  vec3 face = abs(vWoveN); vec2 at = (face.y > max(face.x, face.z) ? vWove.xz : face.z > face.x ? vWove.xy : vWove.zy) / TOW, wide = fwidth(at), cell = floor(at), in1 = fract(at) - 0.5;
  bool under = mod(cell.x - cell.y, 4.0) < 1.5; vec2 to = normalize((face.y > max(face.x, face.z) ? vWoveTo.xz : face.z > face.x ? vWoveTo.xy : vWoveTo.zy) + 0.001);
  float across = under ? in1.x : in1.y, shine = under ? to.x * to.x : to.y * to.y, near = 1.0 - smoothstep(0.35, 0.9, max(wide.x, wide.y));
  diffuseColor.rgb *= mix(1.0, (under ? 0.76 : 1.24) * (0.4 + 1.5 * shine) * (1.15 - 1.8 * across * across), near);
}`.replace('TOW', '0.027');

const LENS = glow => `{
  vec2 rib = vec2(onCar.z, onCar.y) / 0.34, wide = fwidth(rib), off = abs(fract(rib) - 0.5) * 2.0; float near = 1.0 - smoothstep(0.35, 0.9, max(wide.x, wide.y));
  float shape = mix(0.72, (0.4 + 0.6 * (1.0 - off.x * off.x)) * (0.72 + 0.28 * (1.0 - off.y * off.y)), near); // each rib is bright in its middle, and from far away they are one surface
  float bare = 1.0;
#ifdef DIRTY
  if (uGrimeOn > 0.5) bare -= max(grimeMud, 0.9 * grimeDust);
#endif
  totalEmissiveRadiance += vColor.rgb * ${glow} * 1.35 * shape * bare;
  diffuseColor.rgb = mix(diffuseColor.rgb, vColor.rgb * (0.12 + 0.3 * shape), bare);
}`;

// The lamps of a car are one piece: each point knows its job (core/lamp-jobs.js) and uLamps how bright that shines. What is off is not drawn, and one sees the lens behind it.
const SHINING = `#include <begin_vertex>
int job = int(kind + 0.5) - ${FIRST}; vShine = uLamps[job];
if (vShine < 0.01) transformed = vec3(0.0);
if (kind > ${JOBS.DUAL - 0.5} && kind < ${JOBS.DUAL + 0.5} && uLamps[${JOBS.MARK - FIRST}] < 0.01) vColor.rgb = vec3(0.83, 0.89, 1.0);`;

/** The F1 car's rear light goes on and off three times a second. */
export const blinking = () => performance.now() % 333 < 167;

/** dirty: for the car that gets mud and dust on it, see grime.js. env: reflection texture. Returns { [material number]: material, trim, rim, clear, and setters }. trim is wheel paint, which has no stripes. */
export function carMaterials(env, dirty = false) {
  const grime = dirty ? createGrime() : null, named = name => (grime ? `${name}, dirty` : name), shared = { envMap: env, envMapIntensity: 0.7, side: DoubleSide }, glare = { value: 1.1 }, uIndoors = { value: 0 };
  const lit = (Type, options, name, change) => {
    const m = new Type({ ...shared, ...options });
    if (grime) m.defines = { ...m.defines, DIRTY: '' };
    m.onBeforeCompile = shader => { shader.uniforms.uFiner = FINER; shader.vertexShader = shader.vertexShader.replace('#include <shadowmap_vertex>', SUNLIT).replace('#include <common>', SHUT).replace('#include <begin_vertex>', SHUT_AT); shader.fragmentShader = shader.fragmentShader.replace('#include <normal_fragment_begin>', SEEN).replace('#include <lights_fragment_maps>', LACQUER).replace('#include <common>', `${CLOSED}\n${GLARE}`).replace('#include <lights_physical_pars_fragment>', `#include <lights_physical_pars_fragment>${PASSING_HEAD}`).replace('#include <aomap_fragment>', CLOSE).replace('void main() {', `${AIR_HEAD}${STILL_HEAD}${POLES_HEAD}\n#define IN_WORLD (cameraPosition + inverseTransformDirection(-normalize(vViewPosition), viewMatrix) * length(vViewPosition))\nvoid main() {`).replace('#include <fog_fragment>', AIR_FOG); Object.assign(shader.uniforms, AIR, STILL, POLES, { glare, uIndoors, uCarSun: CAR_SUN, uCanopy: CANOPY.uCanopy, uShaded: CANOPY.uShaded, uSunWay: CANOPY.uSunWay }); throughCanopy(shader, ShaderChunk.lights_fragment_begin, '(uIndoors > 0.5 ? 1.0 : uCarSun * stillSun(IN_WORLD, inverseTransformDirection(normal, viewMatrix)))'); change?.(shader); if (grime) grime.into(shader); };
    m.customProgramCacheKey = () => named(name);
    return m;
  };
  const matt = '\n#ifdef USE_CLEARCOAT\nclearcoatRadiance *= 1.0 - lining; radiance *= 1.0 - lining;\n#endif';
  const gloss = { roughness: 0.42, specularIntensity: 0.25, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 0.45 };
  const uniforms = { stripe: { value: new Vector4() }, stripeColor: { value: new Color() }, pinColor: { value: new Vector3() }, carSize: { value: new Vector3(52, 22, 14) }, onCarFrom: { value: new Vector4(0, 0, 0, 1) }, room: { value: new Vector4(0, 0, 0, 0) }, wing: { value: new Vector4(0, 0, 0, 0) } };
  const painted = shader => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nuniform vec4 onCarFrom; varying vec3 onCar, facing;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nonCar = position * onCarFrom.w + onCarFrom.xyz; facing = normal;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>${STRIPES}`).replace('#include <color_fragment>', PAINTED).replace(LACQUER, LACQUER + matt);
  }, paint = lit(MeshPhysicalMaterial, gloss, 'car-stripes', painted), specials = [];
  const dark = { color: new Color(0.004, 0.006, 0.01), roughness: 0.05, ...PANES };
  // Lamps: coloured plastic with fine ribs and a shine of its own. color is how bright they are, the points have their colour.
  const shine = { value: lampLevels({}) }, lamp = (name, jobs) => lit(MeshStandardMaterial, { vertexColors: true, roughness: 0.12, envMapIntensity: 0.9, ...(jobs && { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 }) }, name, shader => {
    shader.uniforms.onCarFrom = uniforms.onCarFrom;
    if (jobs) {
      shader.uniforms.uLamps = shine;
      shader.vertexShader = shader.vertexShader.replace('#include <common>', `#include <common>\nattribute float kind; uniform float uLamps[${COUNT}]; varying float vShine;`).replace('#include <begin_vertex>', SHINING);
      shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vShine;');
    }
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nuniform vec4 onCarFrom; varying vec3 onCar;').replace('#include <begin_vertex>', '#include <begin_vertex>\nonCar = position * onCarFrom.w + onCarFrom.xyz;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 onCar;').replace('#include <emissivemap_fragment>', LENS(jobs ? 'vShine' : 'diffuse.r'));
  }), tail = lamp('car-tail'), lens = lamp('car-lens'), state = { power: 0, braking: false, back: false, blink: true };
  lens.color.setScalar(0.05); // off, but not black
  const all = {
    [PLAIN]: lit(MeshStandardMaterial, { vertexColors: true, roughness: 0.55, envMapIntensity: 0.6 }, 'car'),
    [PAINT]: paint,
    [LIGHT]: lamp('car-light'),
    [TAIL]: tail, lens, lamps: lamp('car-lamps', true),
    [GLASS]: lit(MeshPhysicalMaterial, dark, 'car-dark-window', shader => { shader.fragmentShader = shader.fragmentShader.replace(LACQUER, `#include <lights_fragment_maps>\nif (uIndoors < 0.5) { ${SPARKLE} } radiance *= passing(geometryViewDir, normal);`).replace(CLOSE, ''); }),
    [METAL]: lit(MeshPhysicalMaterial, { vertexColors: true, roughness: 0.32, metalness: 0.5, ior: 2, envMapIntensity: 1.4 }, 'car'),
    [COAT]: lit(MeshPhysicalMaterial, { ...gloss, vertexColors: true }, 'car-coat', shader => { shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nfloat lining = 0.0;').replace('#include <color_fragment>', '#include <color_fragment>\nif (!gl_FrontFacing) { lining = 1.0; diffuseColor.rgb = vec3(0.012); }').replace(LACQUER, LACQUER + matt); }),
    [WEAVE]: lit(MeshPhysicalMaterial, { ...gloss, vertexColors: true, clearcoat: 0.9, clearcoatRoughness: 0.07, envMapIntensity: 0.45 }, 'car-weave', shader => {
      shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWove, vWoveN, vWoveTo;').replace('#include <begin_vertex>', `#include <begin_vertex>
mat4 toWorld = modelMatrix;
#ifdef USE_INSTANCING
toWorld = toWorld * instanceMatrix;
#endif
vWove = position * length(toWorld[0].xyz); vWoveN = normal; vWoveTo = transpose(mat3(toWorld)) * (cameraPosition - (toWorld * vec4(position, 1.0)).xyz);`);
      shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWove, vWoveN, vWoveTo;').replace('#include <color_fragment>', WOVEN);
    }),
    trim: lit(MeshPhysicalMaterial, gloss, 'car'),
    rim: lit(MeshPhysicalMaterial, gloss, 'car'), second: lit(MeshPhysicalMaterial, gloss, 'car'), // second: the rear wheels, when they differ
    clear: lit(MeshPhysicalMaterial, { ...dark, transparent: true, premultipliedAlpha: true, depthWrite: false, forceSinglePass: true }, 'car-window', shader => {
      Object.assign(shader.uniforms, { onCarFrom: uniforms.onCarFrom, carSize: uniforms.carSize });
      shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nuniform vec4 onCarFrom; varying vec3 onCar, facing;').replace('#include <begin_vertex>', '#include <begin_vertex>\nonCar = position * onCarFrom.w + onCarFrom.xyz; facing = normal;');
      shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 carSize; varying vec3 onCar, facing;').replace(LACQUER, PANE).replace(CLOSE, '').replace('#include <premultiplied_alpha_fragment>', GLAZED);
    }),
  };
  let mirrored = env;
  return {
    ...all, grime,
    waiting: {}, // { [material number]: [materials] } of cars with a picture that are gone, see car-pictures.js
    /** The rubber of the game's own tyres, made when a car needs it. kind: a tread of tread.js. set: tyres with letters of their own. */
    tyre: (kind, set = '') => (all[`tyre-${kind}${set}`] ||= tyreMaterial(kind, mirrored, grime)),
    /** A material that only some wheels need, made when they do. change: of its shader, which then needs a name of its own (key). */
    other: (name, options, change, key = name) => (all[name] ||= lit(MeshStandardMaterial, { ...options, envMap: mirrored }, key, change)),
    /** Lacquer over a picture, made when a car needs it. print: shader text that puts the picture on, see livery.js. */
    special(name, Type, options, print) {
      if (!all[name]) {
        specials.push(all[name] = lit(Type, { ...gloss, ...options, envMap: mirrored }, `car-${name}`, shader => { painted(shader); shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', print); }));
        all[name].color.copy(paint.color);
      }
      all[name].map = options.map;
      return all[name];
    },
    /** paint: '#rrggbb'. look: from lookOf(). size: { len, wid, h }. body: the part's { c, sc }, to know where on the car a point is. room, lined: see PAINTED. */
    dress({ paint: hex, look, size, body, room, lined }) {
      const { stripe, stripeColor, pinColor, carSize, onCarFrom } = uniforms, wide = Math.max(size.wid, 6);
      for (const m of [paint, all.trim, ...specials]) m.color.set(hex);
      stripe.value.set(STRIPE[look.stripe] || 0, wide * 0.12 * look.sW, wide * 0.045 * look.sW, look.pin ? 1 : 0);
      stripeColor.value.set(look.sCol);
      const [r, g, b] = [1, 3, 5].map(i => parseInt(look.sCol.slice(i, i + 2), 16) / 255), pin = r * 0.3 + g * 0.59 + b * 0.11 > 0.5 ? NAVY : PALE;
      pinColor.value.set(dim(pin.x), dim(pin.y), dim(pin.z));
      carSize.value.set(size.len, wide, size.h);
      onCarFrom.value.set(...body.c, body.sc);
      uniforms.room.value.set(...(lined ? LINED : room?.space || [0, 0, 0, 0]));
      uniforms.wing.value.set(...(room?.wing || [0, 0, 0, 0]));
    },
    dispose() { for (const m of [...Object.values(all), ...Object.values(this.waiting).flat()]) m.dispose(); },
    /** power: of the headlights, see lampPower() in world/weather.js. By day they are off, but their glass is white. LIGHT and TAIL are the lamps of accessories, trailers and the player's own cars. */
    setLamps(power) { state.power = power; all[LIGHT].color.setScalar(0.12 + 0.88 * power); },
    get lit() { return state.power > 0; },
    /** For each picture. back: in reverse. */
    setBrake(on, back = false) { tail.color.setScalar(dim(on ? 1.65 : state.power > 0 ? 0.6 : 0.25)); lampLevels(Object.assign(state, { braking: on, back, blink: blinking() }), shine.value); },
    /** map: reflections. most: how bright the lacquer may mirror them. indoors: in the shop. */
    setEnv(map, most = 1.1, indoors = false) { mirrored = map; glare.value = most; uIndoors.value = indoors ? 1 : 0; for (const m of Object.values(all)) if ('envMap' in m) m.envMap = map; },
  };
}
