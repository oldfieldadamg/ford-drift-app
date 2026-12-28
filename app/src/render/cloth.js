// Leather, seams, carpet, roof lining, speaker mesh, carbon and belts of the most detailed cabins. The patterns come from tools/cloth.py; core/cloth-kinds.js has their numbers.
// One material and one draw for all of them: each point says which pattern it has (kind) and where in it it is (uv).
import { DataArrayTexture, LinearFilter, LinearMipmapLinearFilter, RGBAFormat, RepeatWrapping, UnsignedByteType, Vector4 } from 'three';
import { CLOTHS, CLOTH_FROM, TILES } from '../core/cloth-kinds.js';
import file from '../../data/cloth/cloth.webp?url';

const SIZE = 512, COUNT = Object.keys(CLOTHS).length;
/** By order: how steep the slopes are (height of the pattern in its own pixels), how rough the surface is, how much light its hairs catch at a flat angle, and how much of the pattern's own brightness is used. */
const FEEL = { leather: [1.5, 0.5, 0, 1], holes: [3.6, 0.55, 0, 1], seam: [7, 0.62, 0.1, 1], rug: [4.5, 0.97, 0.5, 1], suede: [1.5, 0.95, 0.75, 1], mesh: [5, 0.42, 0, 1], carbon: [2.6, 0.24, 0, 1], belt: [3, 0.62, 0.12, 1] };

/** Heights to slopes: red and green the direction of the surface, blue its brightness. grey: a pixel a byte, height on the left, brightness on the right. */
export function slopes(grey, size = SIZE, count = COUNT) {
  const out = new Uint8Array(size * size * count * 4), steep = Object.values(FEEL);
  for (let n = 0; n < count; n++) for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const from = n * size, row = (from + y) * size * 2, at = ((from + y) * size + x) * 4, h = (dx, dy) => grey[(from + (y + dy + size) % size) * size * 2 + (x + dx + size) % size] / 255;
    const u = (h(-1, 0) - h(1, 0)) * steep[n][0], v = (h(0, -1) - h(0, 1)) * steep[n][0], l = Math.hypot(u, v, 1);
    out[at] = Math.round((u / l * 0.5 + 0.5) * 255);
    out[at + 1] = Math.round((v / l * 0.5 + 0.5) * 255);
    out[at + 2] = grey[row + size + x];
    out[at + 3] = 255;
  }
  return out;
}

async function load() {
  const r = await fetch(file);
  if (!r.ok) throw new Error(`${r.status} loading the fine surfaces`);
  const picture = await createImageBitmap(await r.blob()), canvas = document.createElement('canvas');
  Object.assign(canvas, { width: picture.width, height: picture.height });
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(picture, 0, 0);
  const grey = ctx.getImageData(0, 0, picture.width, picture.height).data.filter((_, i) => i % 4 === 0);
  return Object.assign(new DataArrayTexture(slopes(grey), SIZE, SIZE, COUNT), { format: RGBAFormat, type: UnsignedByteType, wrapS: RepeatWrapping, wrapT: RepeatWrapping, magFilter: LinearFilter, minFilter: LinearMipmapLinearFilter, generateMipmaps: true, anisotropy: 8, needsUpdate: true });
}
let pictures;

const HEAD = `
uniform sampler2DArray uCloth; uniform vec4 uFeel[${COUNT}]; varying vec2 vCloth; flat varying float vKind; vec4 feel; vec3 weave; float nap = 0.0;`;
const LOOK_UP = `#include <color_fragment>
{ int k = int(vKind + 0.5) - ${CLOTH_FROM}; feel = uFeel[clamp(k, 0, ${COUNT - 1})]; weave = texture(uCloth, vec3(vCloth, float(clamp(k, 0, ${COUNT - 1})))).rgb; diffuseColor.rgb *= weave.b * weave.b * 1.25; }`;
// The pattern's own directions on the surface, from how its place changes over the picture: no tangents in the file.
const TILT = `
{
  vec3 q0 = dFdx(-vViewPosition), q1 = dFdy(-vViewPosition); vec2 st0 = dFdx(vCloth), st1 = dFdy(vCloth);
  vec3 q1p = cross(q1, normal), q0p = cross(normal, q0), t = q1p * st0.x + q0p * st1.x, b = q1p * st0.y + q0p * st1.y;
  float big = max(dot(t, t), dot(b, b)), k = big == 0.0 ? 0.0 : inversesqrt(big);
  vec2 lean = weave.rg * 2.0 - 1.0;
  normal = normalize(normal * sqrt(max(0.05, 1.0 - dot(lean, lean))) + (t * lean.x + b * lean.y) * k);
  nap = feel.z * pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 2.5);
}`;

/** The material, or nothing if the patterns do not load: then these surfaces stay plain. plain: the game's own for plain colours, whose light and shade this one shares. */
export async function clothMaterial(plain) {
  const map = await (pictures ||= load().catch(e => { pictures = undefined; throw e; })), own = plain.clone();
  own.onBeforeCompile = (shader, renderer) => {
    plain.onBeforeCompile(shader, renderer);
    Object.assign(shader.uniforms, { uCloth: { value: map }, uFeel: { value: Object.values(FEEL).map(f => new Vector4(...f)) } });
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute float kind; varying vec2 vCloth; flat varying float vKind;').replace('#include <begin_vertex>', `#include <begin_vertex>\nvCloth = uv * ${TILES}.0; vKind = kind;`);
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>${HEAD}`).replace('#include <color_fragment>', LOOK_UP).replace('#include <roughnessmap_fragment>', 'float roughnessFactor = feel.y;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>${TILT}`).replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= 1.0 + 2.0 * nap; reflectedLight.directDiffuse *= 1.0 + nap; if (feel.z > 0.2) { reflectedLight.indirectSpecular *= 0.15; reflectedLight.directSpecular *= 0.15; }');
  };
  own.customProgramCacheKey = () => `${plain.customProgramCacheKey()}, cloth`;
  Object.defineProperty(own, 'envMap', { get: () => plain.envMap, set() {} }); // the sky can change while the driver sits there
  return own;
}
