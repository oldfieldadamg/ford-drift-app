// Pictures on a car model, for what colours alone cannot show: badges, lamps, dashes. One picture a car (an atlas), at app/data/models/<id>.webp.
// A model has them if its meta says picture: true and parts have uv (see core/model.js). Points of material PICTURE then show the picture instead of
// their own colour, points of RELIEF the same with bumps (buttons, stitches: their directions are in the lower half of a cabin's picture), and points of COAT their own colour times the picture. A point's colour is the picture's average there: small copies, the Workshop and a picture that did not load use it.
import { SRGBColorSpace, Texture, Vector2 } from 'three';
import { COAT, PICTURE, PLAIN, RELIEF } from './materials.js';

const known = new WeakMap(); // model: its texture. The car and the cockpit share it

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
    const [like, more] = looks[k], m = own[k] = Object.assign(like.clone(), { map: textureOf(model), ...more, onBeforeCompile: like.onBeforeCompile, customProgramCacheKey: like.customProgramCacheKey });
    Object.defineProperty(m, 'envMap', { get: () => like.envMap }); // the sky can change while the car is there
    return m;
  };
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
    of: k => (model.picture && (looks[k]?.[0] || k === RELIEF ? shown(k) : model.liveryOf?.(k, kinds, textureOf(model)))) || kinds[k] || plain,
    dispose(all) { for (const k in own) { own[k].normalMap?.dispose(); own[k].dispose(); delete own[k]; } if (all) known.get(model)?.dispose(); },
  };
}
