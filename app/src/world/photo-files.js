// Fetches the photographed surfaces of photos.js and puts them together: the usual ones, and those a track has in their place. Its own file, because it is needed only after the first picture.
import { atOnce, inPieces } from '../core/pieces.js';
import places from '../../data/surfaces.json' with { type: 'json' };
import { LAYERS, SIDE } from './photos.js';

const files = import.meta.glob('../../data/surfaces/*.webp', { import: 'default', query: '?url' });

async function read(url) {
  const answer = await fetch(url, { priority: 'low' });
  if (!answer.ok) throw new Error(`${answer.status} ${url}`);
  const image = await createImageBitmap(await answer.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }), { width, height } = image;
  const canvas = typeof OffscreenCanvas === 'undefined' ? Object.assign(document.createElement('canvas'), { width, height }) : new OffscreenCanvas(width, height), c = canvas.getContext('2d', { willReadFrequently: true });
  c.drawImage(image, 0, 0);
  image.close();
  return new Uint8Array(c.getImageData(0, 0, width, height).data.buffer);
}

/** Into the pixels of all layers, from byte "to" on. colours and slopes: RGBA. They become one picture, so that one look at it is enough: how light, how warm, and the two slopes. */
export const join = (into, to, colours, slopes) => atOnce(joined(into, to, colours, slopes));
function* joined(into, to, colours, slopes) {
  for (let i = 0, n = colours.length; i < n;) {
    for (const end = Math.min(n, i + 65536); i < end; i += 4) {
      const r = colours[i], b = colours[i + 2];
      into[to + i] = colours[i + 1];
      into[to + i + 1] = 128 + 127 * (r - b) / (r + b + 1);
      into[to + i + 2] = slopes[i]; into[to + i + 3] = slopes[i + 1];
    }
    yield;
  }
}

/** own: names from data/surfaces.json, or nothing. Returns { pixels: of all layers below each other, metres: how wide each is }, for fill(). */
export async function readPhotos(own = []) {
  const [colours, slopes, ...theirs] = await Promise.all([import('../../data/photos.webp?url').then(m => read(m.default)), import('../../data/reliefs.webp?url').then(m => read(m.default)), ...own.map(name => files[`../../data/surfaces/${name}.webp`]().then(read))]);
  const metres = LAYERS.map(l => l.metres), one = SIDE * SIDE * 4;
  await inPieces(joined(colours, 0, colours, slopes));
  for (const [k, name] of own.entries()) {
    const at = LAYERS.findIndex(l => l.name === places[name].place);
    await inPieces(joined(colours, at * one, theirs[k].subarray(0, one), theirs[k].subarray(one)));
    metres[at] = places[name].metres;
  }
  return { pixels: colours, metres };
}
