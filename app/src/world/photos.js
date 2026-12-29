// Photographed surfaces from polyhaven.com (CC0) on ground, roads, rock and walls: tools/photos.py makes data/photos.webp, reliefs.webp and surfaces/, photo-shader.js draws them.
// They are fetched after the first picture, by photo-files.js. Until then, and without them, the patterns of grain.js are drawn.
import { DataArrayTexture, LinearFilter, LinearMipmapNearestFilter, NoColorSpace, RGBAFormat, RepeatWrapping } from 'three';
import list from '../../data/photos.json' with { type: 'json' };

let job, asked;
export const SIDE = list.side, LAYERS = list.layers; // LAYERS: [{ name, metres, ... }], from top to bottom in the pictures

function stack(data, depth, side) {
  const t = new DataArrayTexture(data, side, side, depth);
  return Object.assign(t, { format: RGBAFormat, colorSpace: NoColorSpace, wrapS: RepeatWrapping, wrapT: RepeatWrapping, magFilter: LinearFilter, minFilter: LinearMipmapNearestFilter, generateMipmaps: true, anisotropy: 2, needsUpdate: true }); // as in grain.js: more costs a lot and hardly shows
}

const perUnit = metres => metres.map(m => 1 / (m * 10.17));

/** For the uniforms of surface.js: starts as one middle grey point, which changes nothing. share goes from 0 to 1 once the photos are there. */
export function createPhotos() {
  const grey = () => stack(new Uint8Array(4).fill(128), 1, 1), photo = { value: grey() }, share = { value: 0 }, tiles = { value: perUnit(LAYERS.map(l => l.metres)) }, snowFrom = { value: 1e9 }, snowTo = { value: 1e9 }; // tiles: how often each photo fits into a unit. snowFrom: east of here lies snow, in units; snowTo: up to here pale grey ground counts as snow, beyond only what is blue
  let ready = false, on = true;
  return {
    photo, share, tiles, snowFrom, snowTo,
    /** pixels, metres: from photo-files.js. */
    fill({ pixels, metres }) {
      photo.value.dispose();
      photo.value = stack(pixels, LAYERS.length, SIDE);
      tiles.value = perUnit(metres);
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

/** Before each picture. own: the surfaces that this track has instead of the usual ones (`photos` in build/regions.js). Asks for the files once, a moment after the first picture, and again when own changes. Without a connection the game goes on without them and tries again every half minute. */
export function loadPhotos(photos, own) {
  if (job && asked === own) return;
  const mine = job = new Promise(done => setTimeout(done, job ? 0 : 800)).then(() => import('./photo-files.js')).then(m => m.readPhotos(own)).then(made => { if (job === mine) photos.fill(made); })
    .catch(e => { console.info(e); setTimeout(() => { if (job === mine) job = undefined; }, 30000); });
  asked = own;
}
