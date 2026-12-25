// Photographed surfaces from polyhaven.com (CC0) on ground, roads, rock and walls: tools/photos.py makes data/photos.webp and reliefs.webp, photo-shader.js draws them.
// They are fetched after the first picture. Until then, and without them, the patterns of grain.js are drawn.
import { DataArrayTexture, LinearFilter, LinearMipmapNearestFilter, NoColorSpace, RGBAFormat, RepeatWrapping } from 'three';
import list from '../../data/photos.json' with { type: 'json' };

let job;
export const SIDE = list.side, LAYERS = list.layers; // LAYERS: [{ name, metres, ... }], from top to bottom in the pictures

function stack(data, depth, side) {
  const t = new DataArrayTexture(data, side, side, depth);
  return Object.assign(t, { format: RGBAFormat, colorSpace: NoColorSpace, wrapS: RepeatWrapping, wrapT: RepeatWrapping, magFilter: LinearFilter, minFilter: LinearMipmapNearestFilter, generateMipmaps: true, anisotropy: 2, needsUpdate: true }); // as in grain.js: more costs a lot and hardly shows
}

/** For the uniform of surface.js: starts as one middle grey point, which changes nothing. share goes from 0 to 1 once the photos are there. */
export function createPhotos() {
  const grey = () => stack(new Uint8Array(4).fill(128), 1, 1), photo = { value: grey() }, share = { value: 0 };
  let ready = false, on = true;
  return {
    photo, share,
    /** colours and slopes: pixels as RGBA, all layers below each other. They become one picture, so that one look at it is enough: how light, how warm, and the two slopes. */
    fill(colours, slopes) {
      for (let i = 0; i < colours.length; i += 4) {
        const r = colours[i], b = colours[i + 2];
        colours[i] = colours[i + 1];
        colours[i + 1] = 128 + 127 * (r - b) / (r + b + 1);
        colours[i + 2] = slopes[i]; colours[i + 3] = slopes[i + 1];
      }
      photo.value.dispose();
      photo.value = stack(colours, LAYERS.length, SIDE);
      photo.value.onUpdate = t => { t.source.data.data = null; }; // the graphics card has it now
      ready = true;
    },
    /** Before each picture. wanted: the setting. They come in softly the first time. */
    update(dt, wanted) { on = wanted; share.value = ready && on ? Math.min(1, share.value + Math.max(dt, 0) * 1.5) : 0; },
    /** The browser took the graphics memory back, as phones do in the background: fetch them again. */
    lost() { photo.value = grey(); share.value = 0; ready = false; job = undefined; },
    /** At once, for pictures of the showroom and for checks. */
    now() { if (ready && on) share.value = 1; },
    get ready() { return ready; },
  };
}

async function pixels(url) {
  const answer = await fetch(url, { priority: 'low' });
  if (!answer.ok) throw new Error(`${answer.status} ${url}`);
  const image = await createImageBitmap(await answer.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }), { width, height } = image;
  const canvas = typeof OffscreenCanvas === 'undefined' ? Object.assign(document.createElement('canvas'), { width, height }) : new OffscreenCanvas(width, height), c = canvas.getContext('2d', { willReadFrequently: true });
  c.drawImage(image, 0, 0);
  image.close();
  return new Uint8Array(c.getImageData(0, 0, width, height).data.buffer);
}

/** Before each picture; asks for the files once, a moment after the first one. Without a connection the game goes on without them and tries again every half minute. */
export function loadPhotos(photos) {
  job ||= new Promise(done => setTimeout(done, 800)).then(() => Promise.all([import('../../data/photos.webp?url'), import('../../data/reliefs.webp?url')])).then(([a, b]) => Promise.all([pixels(a.default), pixels(b.default)]))
    .then(([a, b]) => photos.fill(a, b)).catch(e => { console.info(e); setTimeout(() => { job = undefined; }, 30000); });
}
