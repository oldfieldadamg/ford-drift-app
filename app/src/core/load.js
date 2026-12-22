// Fetches data files. Each track and car is its own download.
import mustangBin from '../../data/models/mustang.bin?url';
import mustang from '../../data/models/mustang.json';
import { filesFor } from './choose.js';

const colliderFiles = import.meta.glob('../../data/colliders/*.json', { import: 'default' });
const trackFiles = import.meta.glob('../../data/tracks/*.json', { import: 'default' });

async function bytes(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${r.status} loading ${url}`);
  const data = await r.arrayBuffer(), head = new Uint8Array(data, 0, 2);
  if (head[0] !== 0x1f || head[1] !== 0x8b) return data; // the server already unpacked it
  return new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}

export const loadMustang = async () => ({ meta: mustang, buffer: await bytes(mustangBin) });

/** The part of createSim's options that depends on the track: { colliders, tracks }. */
export async function loadTrack(track) {
  const need = filesFor(track), file = name => trackFiles[`../../data/tracks/${name}.json`]();
  const [solid, real, touge] = await Promise.all([
    colliderFiles[`../../data/colliders/${track}.json`](),
    need.real && file('real'), need.touge && file(`touge-${need.touge}`),
  ]);
  return { colliders: { [track]: solid }, tracks: { ...(real && { real }), ...(touge && { touge }) } };
}
