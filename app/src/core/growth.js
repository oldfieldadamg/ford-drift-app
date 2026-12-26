// Trees, bushes and grass (tools/trees.mjs): only fetched for a track that has them. Without them the game goes on. Two sets: trees for the off-road park, woods for the mountain roads.
import { LinearFilter, LinearMipmapLinearFilter, NoColorSpace, Texture } from 'three';

const SETS = {
  trees: () => [import('../../data/trees.json'), import('../../data/trees.bin?url'), import('../../data/trees.webp?url')],
  woods: () => [import('../../data/woods.json'), import('../../data/woods.bin?url'), import('../../data/woods.webp?url')],
};
const jobs = {}, files = {};
/** { set, meta, buffer, texture }, or undefined as long as they are not there. */
export const growth = set => files[set];

async function fetchAll(bytes, set) {
  const [{ default: meta }, { default: shapes }, { default: picture }] = await Promise.all(SETS[set]());
  const [buffer, image] = await Promise.all([bytes(shapes), bytes(picture).then(b => createImageBitmap(new Blob([b], { type: 'image/webp' }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }))]);
  const texture = new Texture(image);
  Object.assign(texture, { flipY: false, colorSpace: NoColorSpace, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter, needsUpdate: true });
  files[set] = { set, meta, buffer, texture };
}
/** bytes: from load.js. set: trees or woods. */
export function loadGrowth(bytes, set) {
  jobs[set] ||= fetchAll(bytes, set).catch(e => { console.info(e); delete jobs[set]; });
  return jobs[set];
}
