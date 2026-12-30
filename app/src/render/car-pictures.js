// Pictures on a car model, for what colours alone cannot show: badges, lamps, dashes. One picture a car (an atlas), at app/data/models/<id>.webp.
// A model has them if its meta says picture: true and parts have uv (see core/model.js). Points of material PICTURE then show the picture instead of
// their own colour, points of RELIEF the same with bumps (buttons, stitches: their directions are in the lower half of a cabin's picture), and points of COAT their own colour times the picture. A point's colour is the picture's average there: small copies, the Workshop and a picture that did not load use it.
import { BufferAttribute, BufferGeometry, DataTexture, Group, Mesh, SRGBColorSpace, Texture, Vector2 } from 'three';
import { isLamps } from '../core/lamp-jobs.js';
import { COAT, LIGHT, PICTURE, PLAIN, RELIEF, TAIL } from './materials.js';

const known = new WeakMap(); // model: its texture. The car and the cockpit share it
const BLANK = Object.assign(new DataTexture(new Uint8Array(4), 1, 1), { colorSpace: SRGBColorSpace, needsUpdate: true }); // stands in a material that waits for its next car
const ANY = { picture: BLANK.image }; // any car with a picture, for its shaders
known.set(ANY, BLANK);

function textureOf(model) {
  if (!known.has(model)) known.set(model, Object.assign(new Texture(model.picture), { flipY: false, colorSpace: SRGBColorSpace, anisotropy: 4, needsUpdate: true }));
  return known.get(model);
}

/** The lower half of the picture: which way its surface leans. */
const leaning = model => { const t = Object.assign(new Texture(model.picture), { flipY: false, anisotropy: 4, needsUpdate: true }); t.offset.y = 0.5; return t; };

/**
 * What to draw each material number of this model with. kinds: from carMaterials(), shared by all cars.
 * Returns { of(number), wear(livery), dispose() }. wear() fetches the picture of another livery and puts it on when it is there. dispose(true) also frees the picture; it is sent again if the model is used once more.
 */
export function materialsFor(model, kinds) {
  const own = {}, plain = kinds[PLAIN], looks = { [PICTURE]: [plain, { vertexColors: false, alphaTest: 0.5 }], [COAT]: [kinds[COAT], {}] }, shown = k => {
    if (own[k]) return own[k];
    if (k === RELIEF) looks[k] = [plain, { vertexColors: false, alphaTest: 0.5, normalMap: leaning(model), normalScale: new Vector2(1, -1) }];
    const [like, more] = looks[k], used = kinds.waiting[k]?.pop();
    if (used) return own[k] = Object.assign(used, { map: textureOf(model), ...more });
    const m = own[k] = Object.assign(like.clone(), { map: textureOf(model), ...more, onBeforeCompile: like.onBeforeCompile, customProgramCacheKey: like.customProgramCacheKey });
    Object.defineProperty(m, 'envMap', { get: () => like.envMap }); // the sky can change while the car is there
    return m;
  };
  const lens = model.meta?.parts.some(p => isLamps(p.name)) && kinds.lens; // what shines on this car is a part of its own
  let wanted = model.livery;
  return {
    async wear(livery = 'original') {
      if (!model.pictureIn || livery === wanted) return;
      wanted = livery;
      const next = livery !== model.livery && await model.pictureIn(livery);
      if (!next) return;
      if (livery !== wanted) { next.close(); return; }
      const texture = textureOf(model), before = model.picture;
      Object.assign(model, { picture: next, livery });
      Object.assign(texture, { image: next, needsUpdate: true });
      before?.close();
    },
    of: k => (lens && (k === LIGHT || k === TAIL) ? lens : model.picture && (looks[k]?.[0] || k === RELIEF ? shown(k) : model.liveryOf?.(k, kinds, textureOf(model)))) || kinds[k] || plain,
    dispose(all) {
      for (const k in own) { // the materials wait for the next car: three.js throws a shader away with its last material, and making it again stops the page, on a phone for a long time
        own[k].normalMap?.dispose();
        (kinds.waiting[k] ||= []).push(Object.assign(own[k], { map: BLANK }, own[k].normalMap && { normalMap: BLANK }));
        delete own[k];
      }
      if (all) known.get(model)?.dispose();
    },
  };
}

/** What a car's picture is drawn with, as something that renderer.prepare() can make the shaders of before the car is seen; without a model that of any car. Call done() afterwards. */
export function rehearsal(model = ANY, kinds) {
  const group = new Group(), drawn = materialsFor(model, kinds), shape = new BufferGeometry();
  for (const [name, n] of [['position', 3], ['normal', 3], ['color', 3], ['uv', 2]]) shape.setAttribute(name, new BufferAttribute(new Float32Array(3 * n), n)); // as partGeometry() makes them: without directions it would be another shader
  const seen = model === ANY ? [PICTURE, COAT] : new Set(model.picture ? model.meta.parts.flatMap(p => [...new Set(new Uint8Array(model.buffer, p.mat, p.v))]) : []);
  for (const k of seen) if (k >= PICTURE) group.add(new Mesh(shape, drawn.of(k)));
  return { group, done: () => drawn.dispose() };
}
