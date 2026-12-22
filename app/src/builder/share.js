// Track files and share codes, the same as v4.8's, so that players of both can swap tracks.
//   FRD1:T:Z:...  T: a track (C: a car). Z: compressed, J: plain. Then base64 with - and _.
const MOST = 40e6; // unpacked; a small code can hold a huge file

/** A track from the save as a file. */
export function trackFile(spec) {
  const o = spec.opts || {};
  return {
    format: 'ford-racing-drift-track', version: 2, type: o.open ? 'stage' : 'circuit', name: spec.name, theme: spec.theme, stars: spec.stars, width: o.width, size: o.size, minR: o.minR, smooth: o.smooth, reverse: !!o.reverse, start: o.start,
    points: spec.raw, branches: spec.branches || [], handles: spec.handles, branchHandles: spec.bh, canvas: true, surf: o.surf || 'asphalt', jumps: o.jumps || 'none', hm: spec.hm || null, jmp: spec.jmp || [],
  };
}
export const fileName = name => `${(name || 'track').replace(/[^\p{L}\p{N}-]+/gu, '_')}.json`;

const through = (bytes, how) => new Blob([bytes]).stream().pipeThrough(how);
async function pack(kind, object) {
  let bytes = new TextEncoder().encode(JSON.stringify(object)), how = 'J';
  try { bytes = new Uint8Array(await new Response(through(bytes, new CompressionStream('deflate-raw'))).arrayBuffer()); how = 'Z'; } catch { /* an older browser: longer codes */ }
  let text = '';
  for (let i = 0; i < bytes.length; i += 0x8000) text += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return `FRD1:${kind}:${how}:${btoa(text).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '')}`;
}
/** Whole numbers and no handles keep it short. */
export function trackCode(spec) {
  const { handles, branchHandles, ...file } = trackFile(spec), whole = p => [Math.round(p[0]), Math.round(p[1])];
  return pack('T', { ...file, points: file.points.map(whole), branches: file.branches.map(b => b.map(whole)) });
}
/** The code in a pasted text or in the address of a shared link, if there is one. */
export const findCode = text => (String(text || '').match(/^\s*(?:\S*#frd=)?(FRD1(?::|%3A)[\s\S]*)$/i)?.[1] || '').replace(/%3A/gi, ':').replace(/\s+/g, '');

/** { kind: 'T' or 'C', text } of a share code. Throws an error in plain words. */
export async function openCode(code) {
  const [, kind, how, body] = String(code).replace(/\s+/g, '').match(/^FRD1:([TC]):([JZ]):([\w-]+)$/) || [];
  if (!body) throw new Error('That is not a complete share code.');
  let bytes;
  try { bytes = Uint8Array.from(atob(body.replaceAll('-', '+').replaceAll('_', '/')), c => c.charCodeAt(0)); } catch { throw new Error('The share code is damaged. Copy all of it.'); }
  if (how === 'J') return { kind, text: new TextDecoder().decode(bytes) };
  if (typeof DecompressionStream === 'undefined') throw new Error('This browser is too old to unpack the code.');
  const parts = [], reader = through(bytes, new DecompressionStream('deflate-raw')).getReader();
  let size = 0;
  try {
    for (let r = await reader.read(); !r.done; r = await reader.read()) { size += r.value.length; if (size > MOST) break; parts.push(r.value); }
  } catch { throw new Error('The share code is damaged. Copy all of it.'); }
  if (size > MOST) { reader.cancel().catch(() => {}); throw new Error('What is in the share code is too big.'); }
  return { kind, text: await new Blob(parts).text() };
}
