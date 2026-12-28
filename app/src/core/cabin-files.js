// The insides of the most detailed cars: files of their own (app/data/cabins/, made by the car's own script in tools/), fetched after the first picture of a run, because only the driver's seat shows them.
import { bytes } from './load.js';

const metas = import.meta.glob('../../data/cabins/*.json', { import: 'default' });
const bins = import.meta.glob('../../data/cabins/*.bin', { import: 'default', query: '?url' });
const pictures = import.meta.glob('../../data/cabins/*.webp', { import: 'default', query: '?url' });
const shades = import.meta.glob('../../data/cabins/*.shade', { import: 'default', query: '?url' });

/** Whether this car has a cabin of its own. */
export const hasCabin = id => Object.hasOwn(metas, `../../data/cabins/${id}.json`);

/** { id, meta: { eye, anchor, wheel, parts }, buffer, picture, light }. See writeCabin() in tools/write-car.mjs. */
export async function loadCabin(id) {
  const file = `../../data/cabins/${id}`, picture = async () => createImageBitmap(await (await fetch(await pictures[`${file}.webp`]())).blob());
  const [meta, buffer, shown, light] = await Promise.all([
    metas[`${file}.json`](), bins[`${file}.bin`]().then(u => bytes(u, null)), pictures[`${file}.webp`] && picture().catch(e => { console.info(e); }), shades[`${file}.shade`]?.().then(u => bytes(u, null)),
  ]);
  return { id, meta, buffer, picture: shown, light: light && new Uint8Array(light) };
}
