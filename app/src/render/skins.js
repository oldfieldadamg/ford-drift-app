// The skins of the cars that drive in a town: data/traffic/<id>.webp, the maker's own file seen straight from the front, rear, side and above, and a wheel (tools/traffic/bake.mjs). Laid over our light shapes, so that grilles, lamps, gaps and wheels stay sharp however few triangles there are.
// All skins together are one texture. Where it is see-through the car has its paint. Loaded with such a town only, by core/load.js.
import { BufferAttribute, DataArrayTexture, LinearFilter, LinearMipmapLinearFilter, NoColorSpace, RGBAFormat } from 'three';
import { GLASS, LIGHT, METAL, PAINT, PLAIN } from './materials.js';
import { EDGE, HUB, PLATE, ROOM, SKIN, TILES } from './skin-tiles.js';

const DRIVING = import.meta.glob('../../data/traffic/*.webp', { import: 'default', query: '?url' }), PARKED = import.meta.glob('../../data/parked/*.webp', { import: 'default', query: '?url' }), WIDE = 1.25, KEY = 90; // WIDE: how far places on a car may lie outside of its box. KEY: windows are this blue, nothing else is
const [W, H] = SKIN, tile = name => { const [x, y, w, h] = TILES[name]; return `vec4(${[(x + EDGE) / W, (y + EDGE) / H, (w - 2 * EDGE) / W, (h - 2 * EDGE) / H].map(v => v.toFixed(6)).join()})`; };

/** The colours in the upper half of a picture and what is what in the lower (red: paint, green: windows) become one: see-through where the paint is. The paint is white in the picture; at its edges that white is taken out again, or everything would have a pale rim. */
export function joinSkin(from, into, to) {
  const half = from.length / 2;
  for (let i = 0; i < half; i += 4) {
    const own = Math.min(1, Math.max(0, 1.04 - from[half + i] / 245)), glass = Math.min(own, Math.max(0, from[half + i + 1] / 255 - 0.08) / 0.92), rest = own ? 1 - glass / own : 0;
    for (let k = 0; k < 3; k++) into[to + i + k] = Math.min(255 * own, Math.max(0, from[i + k] - 255 * (1 - own)) * rest + (k === 2 ? KEY : 0) * glass);
    into[to + i + 3] = 255 * own;
  }
}

async function read(url, w, h) {
  const answer = await fetch(url);
  if (!answer.ok) throw new Error(`${answer.status} ${url}`);
  const image = await createImageBitmap(await answer.blob(), { colorSpaceConversion: 'none' }), canvas = typeof OffscreenCanvas === 'undefined' ? Object.assign(document.createElement('canvas'), { width: w, height: h * 2 }) : new OffscreenCanvas(w, h * 2), c = canvas.getContext('2d', { willReadFrequently: true });
  c.imageSmoothingQuality = 'high';
  c.drawImage(image, 0, 0, w, h * 2);
  image.close();
  return c.getImageData(0, 0, w, h * 2).data;
}

const jobs = new Map(); // the traffic's and those of a parking lot are apart, so that a lot only fetches its own
/** small: for a phone, with 768 points instead of 1024. lot: the cars of a full parking lot, not of the traffic. Returns what a car has as its skin: skinOf(id), undefined for a car without one: { dress(geometry, part, meta), none(geometry), into(shader) } for car-mesh.js and others.js. */
export function loadSkins(small, lot = false) {
  const files = lot ? PARKED : DRIVING, names = Object.keys(files), known = jobs.get(lot);
  if (known) return known;
  const job = (async () => {
    const w = small ? W * 0.75 : W, h = small ? H * 0.75 : H, one = w * h * 4, all = new Uint8Array(one * names.length);
    await Promise.all(names.map(async (name, i) => joinSkin(await read(await files[name](), w, h), all, one * i)));
    const texture = Object.assign(new DataArrayTexture(all, w, h, names.length), { format: RGBAFormat, colorSpace: NoColorSpace, magFilter: LinearFilter, minFilter: LinearMipmapLinearFilter, generateMipmaps: true, anisotropy: 4, needsUpdate: true });
    return id => { const i = names.findIndex(n => n.endsWith(`/${id}.webp`)); return i < 0 ? undefined : { dress: (g, part, meta) => dress(g, part, meta, i), none: g => dress(g, '', { dims: { len: 1, h: 1, wid: 1 }, wheels: [] }, 255), into: shader => skinInto(shader, texture) }; };
  })().catch(e => { jobs.delete(lot); throw e; });
  jobs.set(lot, job);
  return job;
}

/** Tells every point of a geometry from car-mesh.js where on the car it is: spot, and which skin it has. part: its name. */
export function dress(geometry, part, { dims, wheels }, layer) {
  const { array: at, count } = geometry.getAttribute('position'), kind = geometry.getAttribute('kind').array, spot = new Int16Array(count * 3), own = new Uint8Array(count).fill(layer), one = /^wheel(\d)$/.exec(part);
  for (let i = 0; i < count; i++) {
    if (kind[i] === PLATE) { kind[i] = PLAIN; geometry.getAttribute('color').array.fill(65535, i * 3, i * 3 + 3); } // it lies in the dark, but its picture is that of the grille
    let [x, y, z] = [at[i * 3] / (dims.len / 2), at[i * 3 + 1] / dims.h, at[i * 3 + 2] / (dims.wid / 2)];
    if (kind[i] === HUB && wheels.length) {
      const w = one ? { ...wheels[one[1]], x: 0, y: 0, z: 0 } : wheels.reduce((a, b) => (Math.hypot(b.x - at[i * 3], b.z - at[i * 3 + 2]) < Math.hypot(a.x - at[i * 3], a.z - at[i * 3 + 2]) ? b : a));
      [x, y, z] = [(at[i * 3] - w.x) / w.r, (at[i * 3 + 1] - w.y) / w.r, (at[i * 3 + 2] - w.z) / w.width * 2];
    }
    [x, y, z].forEach((v, k) => { spot[i * 3 + k] = Math.round(Math.max(-1, Math.min(1, v / WIDE)) * 32767); });
  }
  geometry.setAttribute('spot', new BufferAttribute(spot, 3, true));
  geometry.setAttribute('skin', new BufferAttribute(own, 1));
}

/** Into the shader of others.js: made (what the point is made of), soft (its roughness) and the colour. */
export function skinInto(shader, texture) {
  shader.uniforms.skins = { value: texture };
  shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 spot; attribute float skin; varying vec3 vSpot, vFacing; flat varying int vSkin; flat varying vec4 vOwn;')
    .replace('#include <begin_vertex>', `#include <begin_vertex>\nvSpot = spot * ${WIDE.toFixed(3)}; vFacing = normal; vSkin = int(skin + 0.5); vOwn = own; if (vSkin < 255) vColor = vec4(color, 1.0);`);
  shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>
precision highp sampler2DArray; uniform sampler2DArray skins; varying vec3 vSpot, vFacing; flat varying int vSkin; flat varying vec4 vOwn;`)
    .replace('#include <color_fragment>', `
float glows = 0.0;
if (vSkin == 255) { diffuseColor.rgb *= vColor.rgb; }
else {
  vec3 n = normalize(vFacing) * (dot(vNormal, vViewPosition) < 0.0 ? -1.0 : 1.0), dx = dFdx(vSpot), dy = dFdy(vSpot); vec4 at = vec4(0.0), tile = vec4(0.0); // at: from the left, from the top; tile: which view
  mat2 step2 = mat2(0.0); vec4 look = vec4(0.0); bool known = true, above = false, wheel = made == ${HUB};
  if (wheel) { known = abs(n.z) > 0.45 && dot(vSpot.xy, vSpot.xy) < 0.985; tile = ${tile('wheel')}; at.xy = 0.5 - vSpot.xy * 0.5; step2 = mat2(-dx.xy * 0.5, -dy.xy * 0.5); look = vec4(vec3(0.012), 1.0); }
  else if (abs(n.x) > 0.36 && abs(n.x) > abs(n.z) * 1.1 && (abs(n.x) > n.y * 0.42)) {
    known = n.x > 0.0 ? vSpot.x > -0.15 : vSpot.x < -0.6 || vSpot.y > 0.62; // not the inside of a tailgate, or what stands in front of a truck's bed
    float s = n.x > 0.0 ? -0.5 : 0.5; tile = n.x > 0.0 ? ${tile('front')} : ${tile('rear')};
    at.xy = vec2(0.5 + s * vSpot.z / ${ROOM}, 1.0 - vSpot.y / ${ROOM}); step2 = mat2(vec2(s * dx.z, -dx.y) / ${ROOM}, vec2(s * dy.z, -dy.y) / ${ROOM});
  } else if (abs(n.z) > abs(n.y) * 0.75) { tile = ${tile('side')}; at.xy = vec2(0.5 - 0.5 * vSpot.x / ${ROOM}, 1.0 - vSpot.y / ${ROOM}); step2 = mat2(vec2(-0.5 * dx.x, -dx.y) / ${ROOM}, vec2(-0.5 * dy.x, -dy.y) / ${ROOM}); }
  else if (n.y > 0.0) { tile = ${tile('top')}; above = true; at.xy = vec2(0.5 + 0.5 * vSpot.x / ${ROOM}, abs(vSpot.z) / ${ROOM}); step2 = mat2(vec2(0.5 * dx.x, dx.z) / ${ROOM}, vec2(0.5 * dy.x, dy.z) / ${ROOM}); }
  else { known = false; look = vec4(vec3(0.03), 1.0); }
  if (known) look = textureGrad(skins, vec3(tile.xy + clamp(at.xy, 0.0, 1.0) * tile.zw, float(vSkin)), step2[0] * tile.zw, step2[1] * tile.zw);
  if (known && !wheel && look.a < 0.5 && abs(vSpot.x) > 0.7 && vSpot.y < 0.62 && abs(n.x) < 0.9 && abs(vSpot.z) < 0.8) { // paint that is hidden behind a grille
    float s = vSpot.x > 0.0 ? -0.5 : 0.5; vec4 end = vSpot.x > 0.0 ? ${tile('front')} : ${tile('rear')};
    if (textureLod(skins, vec3(end.xy + clamp(vec2(0.5 + s * vSpot.z / ${ROOM}, 1.0 - vSpot.y / ${ROOM}), 0.0, 1.0) * end.zw, float(vSkin)), 1.0).a > 0.6) look = vec4(vec3(0.05), 1.0);
  }
  if (above && look.a < 0.5 && (madeOf == ${PLAIN} || madeOf == ${METAL}) && vSpot.y < 0.75) { known = false; look = vec4(vColor.rgb * 0.03, 1.0); } // trim below something painted
  vec3 c = look.a > 0.004 ? look.rgb / look.a : vec3(0.0);
  float glass = known ? smoothstep(0.10, 0.22, c.b - max(c.r, c.g) * 1.15) : 0.0, light = max(c.r, max(c.g, c.b));
  c = known ? c * c * (0.3 + 0.6 * c) : c; // from the screen's colours
  c = mix(c, vec3(0.004, 0.006, 0.01), glass);
  if (look.a > 0.5) { made = glass > 0.5 ? ${GLASS} : wheel ? ${HUB} : ${PLAIN}; soft = mix(0.62, 0.24, smoothstep(0.3, 0.75, light)); }
  else made = ${PAINT};
  if (!wheel && look.a > 0.5 && glass < 0.5) glows = c.r > 0.05 && c.r > 3.0 * max(c.g, c.b) && vSpot.x < -0.5 ? (vOwn.a > 1.5 ? 2.6 : 0.25) : vSpot.x > 0.6 && madeOf == ${LIGHT} ? 0.12 * smoothstep(0.3, 0.7, light) : 0.0;
  diffuseColor.rgb = mix(vOwn.rgb, c, look.a) * vColor.rgb;
}`);
}
