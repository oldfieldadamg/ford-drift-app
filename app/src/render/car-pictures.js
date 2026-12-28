// Pictures on a car model, for what colours alone cannot show: badges, lamps, dashes. One picture a car (an atlas), at app/data/models/<id>.webp.
// A model has them if its meta says picture: true and parts have uv (see core/model.js). Points of material PICTURE then show the picture instead of
// their own colour. That colour is the picture's average there: small copies, the Workshop and a picture that did not load use it.
import { SRGBColorSpace, Texture } from 'three';
import { PICTURE, PLAIN } from './materials.js';

const known = new WeakMap(); // model: its texture. The car and the cockpit share it

function textureOf(model) {
  if (!known.has(model)) known.set(model, Object.assign(new Texture(model.picture), { flipY: false, colorSpace: SRGBColorSpace, anisotropy: 4, needsUpdate: true }));
  return known.get(model);
}

/**
 * What to draw each material number of this model with. kinds: from carMaterials(), shared by all cars.
 * Returns { of(number), wear(livery), dispose() }. wear() fetches the picture of another livery and puts it on when it is there. dispose(true) also frees the picture; it is sent again if the model is used once more.
 */
export function materialsFor(model, kinds) {
  let own;
  const plain = kinds[PLAIN], shown = () => {
    if (own) return own;
    own = plain.clone();
    Object.assign(own, { map: textureOf(model), vertexColors: false, alphaTest: 0.5, onBeforeCompile: plain.onBeforeCompile, customProgramCacheKey: plain.customProgramCacheKey });
    Object.defineProperty(own, 'envMap', { get: () => plain.envMap }); // the sky can change while the car is there
    return own;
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
    of: k => (model.picture && (k === PICTURE ? shown() : model.liveryOf?.(k, kinds, textureOf(model)))) || kinds[k] || plain,
    dispose(all) { own?.dispose(); own = undefined; if (all) known.get(model)?.dispose(); },
  };
}
