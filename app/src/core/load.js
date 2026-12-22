// Fetches data files. Each track and car is its own download.
import mustangBin from '../../data/models/mustang.bin?url';
import mustang from '../../data/models/mustang.json';

async function bytes(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${r.status} loading ${url}`);
  const data = await r.arrayBuffer(), head = new Uint8Array(data, 0, 2);
  if (head[0] !== 0x1f || head[1] !== 0x8b) return data; // the server already unpacked it
  return new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}

export const loadMustang = async () => ({ meta: mustang, buffer: await bytes(mustangBin) });
export const loadSkidPad = async () => (await import('../../data/colliders/skid.json')).default;
