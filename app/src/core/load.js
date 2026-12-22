// Fetches data files. Each track and car is its own download.
import { CARS, filesFor } from './choose.js';
import { loadSavedCar } from './saved-cars.js';

const colliderFiles = import.meta.glob('../../data/colliders/*.json', { import: 'default' });
const carFiles = import.meta.glob('../../data/cars/*.json', { import: 'default' });
const modelFiles = import.meta.glob('../../data/models/*.json', { import: 'default' });
const modelBins = import.meta.glob('../../data/models/*.bin', { import: 'default', query: '?url' });
const trackFiles = import.meta.glob('../../data/tracks/*.json', { import: 'default' });

async function bytes(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${r.status} loading ${url}`);
  const data = await r.arrayBuffer(), head = new Uint8Array(data, 0, 2);
  if (head[0] !== 0x1f || head[1] !== 0x8b) return data; // the server already unpacked it
  return new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}

/** { settings, model: { meta, buffer } } of a car that comes with the game, or of one the player made. The Mustang's settings are built in. */
export async function loadCar(id, { saved = false } = {}) {
  if (saved) return loadSavedCar(id);
  if (!Object.hasOwn(CARS, id)) throw new Error(`Unknown car: ${id}`);
  const file = name => `../../data/${name}`;
  const [settings, meta, buffer] = await Promise.all([
    carFiles[file(`cars/${id}.json`)]?.(), modelFiles[file(`models/${id}.json`)](), modelBins[file(`models/${id}.bin`)]().then(bytes),
  ]);
  return { settings, model: { meta, buffer } };
}

/** The part of createSim's options that depends on the track: { colliders, tracks }. */
export async function loadTrack(track) {
  const need = filesFor(track), file = name => trackFiles[`../../data/tracks/${name}.json`]();
  const [solid, real, touge] = await Promise.all([
    colliderFiles[`../../data/colliders/${track}.json`](),
    need.real && file('real'), need.touge && file(`touge-${need.touge}`),
  ]);
  return { colliders: { [track]: solid }, tracks: { ...(real && { real }), ...(touge && { touge }) } };
}
