// Trees, bushes and grass (tools/trees.mjs): only fetched for a track that has them. Without them the game goes on. One set for each kind of country.
import { LinearFilter, LinearMipmapLinearFilter, NoColorSpace, Texture } from 'three';
import { arrived } from '../world/grown.js';

const metas = import.meta.glob(['../../data/trees*.json', '../../data/woods.json']), bins = import.meta.glob(['../../data/trees*.bin', '../../data/woods.bin'], { query: '?url' }), pictures = import.meta.glob(['../../data/trees*.webp', '../../data/woods.webp'], { query: '?url' });
/** set: trees for the off-road park, woods for the mountain roads, otherwise a region, as in world/grown.js. */
const parts = set => { const f = `../../data/${['trees', 'woods'].includes(set) ? set : `trees-${set}`}`; return [metas[`${f}.json`](), bins[`${f}.bin`](), pictures[`${f}.webp`]()]; };
const jobs = {};

async function fetchAll(bytes, set) {
  const [{ default: meta }, { default: shapes }, { default: picture }] = await Promise.all(parts(set));
  const [buffer, image] = await Promise.all([bytes(shapes), bytes(picture).then(b => createImageBitmap(new Blob([b], { type: 'image/webp' }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }))]);
  const texture = new Texture(image);
  Object.assign(texture, { flipY: false, colorSpace: NoColorSpace, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter, needsUpdate: true });
  arrived({ set, meta, buffer, texture });
}
/** bytes: from load.js. set: see parts(). */
export function loadGrowth(bytes, set) {
  jobs[set] ||= fetchAll(bytes, set).catch(e => { console.info(e); delete jobs[set]; });
  return jobs[set];
}
