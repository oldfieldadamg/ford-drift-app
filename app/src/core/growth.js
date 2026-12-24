// The trees and bushes of the off-road park (tools/trees.mjs): only fetched for a track that has them. Without them the game goes on.
import { LinearFilter, LinearMipmapLinearFilter, NoColorSpace, Texture } from 'three';

let job, files;
/** { meta, buffer, texture }, or undefined as long as they are not there. */
export const growth = () => files;

async function fetchAll(bytes) {
  const [{ default: meta }, { default: shapes }, { default: picture }] = await Promise.all([import('../../data/trees.json'), import('../../data/trees.bin?url'), import('../../data/trees.webp?url')]);
  const [buffer, image] = await Promise.all([bytes(shapes), bytes(picture).then(b => createImageBitmap(new Blob([b], { type: 'image/webp' }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }))]);
  const texture = new Texture(image);
  Object.assign(texture, { flipY: false, colorSpace: NoColorSpace, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter, needsUpdate: true });
  files = { meta, buffer, texture };
}
/** bytes: from load.js. */
export function loadGrowth(bytes) {
  job ||= fetchAll(bytes).catch(e => { console.info(e); job = undefined; });
  return job;
}
