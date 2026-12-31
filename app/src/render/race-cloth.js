// The fine surfaces of a race car's cabin: nylon, gathered seams, scuffed satin paint, worn leather, bare metal, wood, rubber, webbing. Loaded with the cabin of a car that has them (cockpit/cabin-model.js).
// Like cloth.js one material and one draw, but each surface also has its own roughness from point to point, metal or not, and a second, larger pattern over the first: smudges and dust, or folds.
// What they mirror depends on the cabin: the sky only where the mirrored ray leaves through a window (meta.open, from tools/openness.mjs), else the dark inside of the car.
import { AdditiveBlending, DataArrayTexture, DataTexture, LinearFilter, LinearMipmapLinearFilter, Matrix4, MeshPhysicalMaterial, RGBAFormat, RedFormat, RepeatWrapping, UnsignedByteType, Vector3, Vector4 } from 'three';
import { RACE, RACE_FROM, TILES } from '../core/cloth-kinds.js';
import { raceSlopes } from './cloth-slopes.js';
import file from '../../data/cloth/race.webp?url';

const SIZE = 512, COUNT = Object.keys(RACE).length, SMUDGE = RACE.smudge - RACE_FROM, CRUMPLE = RACE.crumple - RACE_FROM;
/**
 * steep: of its slopes. mean: its usual brightness, which leaves the colour as it is. rough: added to the picture's own. metal. nap: light its fibres catch at a flat angle.
 * over: the larger pattern, how many of its squares go into one of the first, how strongly it bends the light. bare: from which brightness on something paler shows through, and how much of it. dust: how much of the smudges' dust lies on it. shine: how much it mirrors. soft: see raceSlopes().
 */
const LOOKS = {
  nylon: { steep: 1.5, mean: 0.8, rough: -0.1, nap: 0.35, over: [CRUMPLE, 0.075, 0.32], dust: 0.25, shine: 1.7 },
  pucker: { steep: 3, mean: 0.84, rough: -0.1, nap: 0.35, over: [CRUMPLE, 0.4, 0.12], dust: 0.2, shine: 1.7, soft: 1 },
  satin: { steep: 0.6, mean: 0.6, rough: -0.14, over: [SMUDGE, 0.31, 0.06], bare: [0.7, 0.05], dust: 0.35, shine: 2.4 },
  worn: { steep: 0.65, mean: 0.56, rough: -0.14, over: [SMUDGE, 0.09, 0.2], bare: [0.66, 0.06], dust: 0.2, shine: 1.4 },
  brushed: { steep: 0.1, mean: 0.85, rough: -0.1, metal: 0.95, over: [SMUDGE, 0.2, 0.05], dust: 0.3, shine: 1 },
  wood: { steep: 0.35, mean: 0.6, rough: -0.18, over: [SMUDGE, 0.06, 0.05], shine: 1.5 },
  grit: { steep: 1.9, mean: 0.72, rough: -0.05, over: [SMUDGE, 0.04, 0.1], dust: 0.4, shine: 1.2 },
  webbing: { steep: 2.4, mean: 0.82, rough: -0.1, nap: 0.3, over: [CRUMPLE, 0.12, 0.2], dust: 0.4, shine: 0.8 },
  smudge: { steep: 12, soft: 5 }, crumple: { steep: 9, soft: 3 },
};
const pick = f => Object.values(LOOKS).map(l => new Vector4(...f(l)));

async function load() {
  const r = await fetch(file);
  if (!r.ok) throw new Error(`${r.status} loading the fine surfaces`);
  const picture = await createImageBitmap(await r.blob()), canvas = document.createElement('canvas'), all = new Uint8Array(SIZE * SIZE * 4 * COUNT);
  Object.assign(canvas, { width: picture.width, height: SIZE });
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  for (const [n, { steep, soft = 0 }] of Object.values(LOOKS).entries()) { // one after the other with a pause, or the run would halt
    ctx.drawImage(picture, 0, -n * SIZE);
    all.set(raceSlopes(ctx.getImageData(0, 0, picture.width, SIZE).data.filter((_, i) => i % 4 === 0), 0, steep, soft, SIZE), n * SIZE * SIZE * 4);
    await new Promise(done => setTimeout(done));
  }
  return Object.assign(new DataArrayTexture(all, SIZE, SIZE, COUNT), { format: RGBAFormat, type: UnsignedByteType, wrapS: RepeatWrapping, wrapT: RepeatWrapping, magFilter: LinearFilter, minFilter: LinearMipmapLinearFilter, generateMipmaps: true, anisotropy: 8, needsUpdate: true });
}
let pictures;

/** Where light comes in, seen from inside. into(matrix): the cabin's place in the world, before each picture. */
function openings() {
  const u = { uOpen: { value: null }, uOpenAt: { value: new Vector3() }, uOpenBox: { value: new Vector3(1, 1, 1) }, uCabin: { value: new Matrix4() } };
  return { u, into: m => u.uCabin.value.copy(m).invert(), set({ at, half, wide, high, map }) {
    u.uOpen.value?.dispose();
    u.uOpen.value = Object.assign(new DataTexture(Uint8Array.from(atob(map), c => c.charCodeAt(0)), wide, high, RedFormat, UnsignedByteType), { wrapS: RepeatWrapping, magFilter: LinearFilter, minFilter: LinearMipmapLinearFilter, generateMipmaps: true, unpackAlignment: 1, needsUpdate: true });
    u.uOpenAt.value.set(...at); u.uOpenBox.value.set(...half);
  } };
}
const OPEN = `
uniform sampler2D uOpen; uniform vec3 uOpenAt, uOpenBox; uniform mat4 uCabin;
float window(vec3 toEye, vec3 n, float rough) { // the cabin as a box: where the mirrored ray meets it, and whether there is a window
  vec3 way = mat3(uCabin) * inverseTransformDirection(reflect(-toEye, n), viewMatrix), p = (uCabin * vec4(cameraPosition + inverseTransformDirection(-vViewPosition, viewMatrix) * length(vViewPosition), 1.0)).xyz - uOpenAt;
  vec3 t = (sign(way) * uOpenBox - p) / (way + vec3(1e-5) * (step(0.0, way) * 2.0 - 1.0)); vec3 q = normalize(p + way * max(min(t.x, min(t.y, t.z)), 0.0));
  return textureLod(uOpen, vec2(atan(q.z, q.x) / 6.2831853 + 0.5, acos(clamp(q.y, -1.0, 1.0)) / 3.1415927), 0.5 + 4.0 * rough).r;
}`;
const HEAD = `
uniform sampler2DArray uCloth; uniform float uFiner; uniform vec4 uLook[${COUNT}], uOver[${COUNT}], uWear[${COUNT}]; varying vec2 vCloth; flat varying float vKind; vec4 look, over, wear, weave, large; float nap = 0.0;${OPEN}`;
const LOOK_UP = `#include <color_fragment>
{
  int k = clamp(int(vKind + 0.5) - ${RACE_FROM}, 0, ${COUNT - 1}); look = uLook[k]; over = uOver[k]; wear = uWear[k];
  weave = texture(uCloth, vec3(vCloth, float(k)), uFiner); large = texture(uCloth, vec3(vCloth * over.y, over.x), uFiner);
  float light = weave.b / look.x, dust = max(0.0, large.b - 0.62) * step(over.x, ${SMUDGE}.5) + 0.25 * max(0.0, large.a - 0.5);
  diffuseColor.rgb *= light * light * (0.86 + 0.2 * large.b);
  diffuseColor.rgb += vec3(0.5, 0.49, 0.47) * (max(0.0, weave.b - wear.x) * wear.y + dust * wear.z * 0.16);
}`;
/** Blacks and bare metal stay neutral, as eyes and cameras see them: in sun they would turn brown and in shade blue. */
const BALANCE = `
{
  float most = max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b)), colour = 1.0 - min(diffuseColor.r, min(diffuseColor.g, diffuseColor.b)) / max(most, 1e-4);
  outgoingLight = mix(outgoingLight, dot(outgoingLight, vec3(0.2126, 0.7152, 0.0722)) * vec3(0.985, 1.0, 1.02), 0.72 * (1.0 - smoothstep(0.12, 0.3, colour)));
}`;
const TILT = `
{
  vec3 q0 = dFdx(-vViewPosition), q1 = dFdy(-vViewPosition); vec2 st0 = dFdx(vCloth), st1 = dFdy(vCloth);
  vec3 q1p = cross(q1, normal), q0p = cross(normal, q0), t = q1p * st0.x + q0p * st1.x, b = q1p * st0.y + q0p * st1.y;
  float big = max(dot(t, t), dot(b, b)), k = big == 0.0 ? 0.0 : inversesqrt(big);
  vec2 lean = weave.rg * 2.0 - 1.0 + (large.rg * 2.0 - 1.0) * over.z;
  normal = normalize(normal * sqrt(max(0.05, 1.0 - dot(lean, lean))) + (t * lean.x + b * lean.y) * k);
  nap = over.w * pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 2.5);
}`;

/** { fine, lens, open }: the material of all these surfaces, that of the glass over the dials, and the cabin's windows. plain: the game's own for plain colours, whose light and shade the first shares. */
export async function raceMaterials(plain) {
  const map = await (pictures ||= load().catch(e => { pictures = undefined; throw e; })), fine = plain.clone(), open = openings();
  fine.onBeforeCompile = (shader, renderer) => {
    plain.onBeforeCompile(shader, renderer);
    Object.assign(shader.uniforms, open.u, { uCloth: { value: map }, uLook: { value: pick(l => [l.mean || 1, l.rough || 0, l.metal || 0, l.shine ?? 1]) }, uOver: { value: pick(l => [...(l.over || [SMUDGE, 1, 0]), l.nap || 0]) }, uWear: { value: pick(l => [...(l.bare || [2, 0]), l.dust || 0, 0]) } });
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute float kind; varying vec2 vCloth; flat varying float vKind;').replace('#include <begin_vertex>', `#include <begin_vertex>\nvCloth = uv * ${TILES}.0; vKind = kind;`);
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vCloth; flat varying float vKind;').replace('#include <lights_physical_pars_fragment>', `#include <lights_physical_pars_fragment>${HEAD.replace('varying vec2 vCloth; flat varying float vKind; ', '')}`)
      .replace('#include <color_fragment>', LOOK_UP).replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(weave.a + look.y + (large.a - 0.5) * 0.3, 0.08, 1.0);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = look.z;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>${TILT}`)
      .replace('#include <opaque_fragment>', `${BALANCE}\n#include <opaque_fragment>`)
      .replace('#include <lights_fragment_maps>', '#include <lights_fragment_maps>\nradiance *= 0.05 + 0.6 * look.z + 1.5 * window(geometryViewDir, normal, material.roughness);')
      .replace('float mirrors = smoothstep(0.25, 0.95, open);', 'float mirrors = smoothstep(0.0, 0.3, open) * look.w; reflectedLight.indirectDiffuse *= 1.45 * (1.0 + 2.0 * nap); reflectedLight.directDiffuse *= 1.0 + nap;');
  };
  fine.customProgramCacheKey = () => `${plain.customProgramCacheKey()}, race cloth`;
  const lens = new MeshPhysicalMaterial({ color: 0, roughness: 0.04, transparent: true, depthWrite: false, blending: AdditiveBlending });
  lens.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, open.u);
    shader.fragmentShader = shader.fragmentShader.replace('#include <lights_physical_pars_fragment>', `#include <lights_physical_pars_fragment>${OPEN}`).replace('#include <lights_fragment_maps>', '#include <lights_fragment_maps>\nradiance *= 1.6 * window(geometryViewDir, normal, 0.0);');
  };
  for (const m of [fine, lens]) Object.defineProperty(m, 'envMap', { get: () => plain.envMap, set() {} }); // the sky can change while the driver sits there
  return { fine, lens, open };
}
