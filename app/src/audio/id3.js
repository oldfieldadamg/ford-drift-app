// Title, artist, album and cover out of an MP3 file: ID3 v2.2 to v2.4 at the start of the file, v1 in its last 128 bytes. The live game's reader.
const text = (bytes, code) => { try { return new TextDecoder(code).decode(bytes); } catch { return ''; } };
const clean = s => s.replace(/\0[\s\S]*$/, '').replace(/[\u0000-\u001f]/g, '').trim();
const seven = (b, i) => (b[i] & 127) << 21 | (b[i + 1] & 127) << 14 | (b[i + 2] & 127) << 7 | (b[i + 3] & 127), eight = (b, i) => (b[i] << 24 | b[i + 1] << 16 | b[i + 2] << 8 | b[i + 3]) >>> 0;
const NAMES = { TIT2: 'title', TT2: 'title', TPE1: 'artist', TP1: 'artist', TALB: 'album', TAL: 'album' };

function words(b, encoding) {
  if (encoding === 1) return b[0] === 0xfe && b[1] === 0xff ? text(b.subarray(2), 'utf-16be') : text(b[0] === 0xff && b[1] === 0xfe ? b.subarray(2) : b, 'utf-16le');
  return text(b, ['latin1', '', 'utf-16be', 'utf-8'][encoding] || 'latin1');
}

function picture(f, short) {
  const wide = f[0] === 1 || f[0] === 2;
  let i = 1, mime;
  if (short) { mime = `image/${text(f.subarray(1, 4), 'latin1').toLowerCase().replace('jpg', 'jpeg')}`; i = 4; } else {
    const end = f.indexOf(0, 1);
    if (end < 0) return undefined;
    mime = text(f.subarray(1, end), 'latin1') || 'image/jpeg';
    i = end + 1;
  }
  i++; // the kind of picture
  if (wide) { while (i + 1 < f.length && (f[i] || f[i + 1])) i += 2; i += 2; } else { while (i < f.length && f[i]) i++; i++; }
  return i < f.length ? { mime: mime.includes('/') ? mime : `image/${mime.toLowerCase()}`, data: f.slice(i) } : undefined;
}

/** How long the tag at the start of a file is, in bytes; 0 without one. */
export const tagSize = b => (b.length >= 10 && b[0] === 0x49 && b[1] === 0x44 && b[2] === 0x33 ? 10 + seven(b, 6) : 0);

/** b: Uint8Array with the start of the file. Returns { title, artist, album, art: { mime, data } }, with only what it has. */
export function readTag(b) {
  const size = tagSize(b), out = {}, version = b[3], flags = b[5];
  if (!size) return out;
  let d = b.subarray(10, Math.min(b.length, size)), p = 0;
  if (flags & 0x80 && version < 4) d = d.filter((v, i) => !(v === 0 && d[i - 1] === 0xff)); // "unsynchronised"
  if (flags & 0x40 && version >= 3) p = version === 4 ? seven(d, 0) : eight(d, 0) + 4; // a second header
  const short = version === 2, idLength = short ? 3 : 4, header = short ? 6 : 10;
  while (p + header <= d.length) {
    const id = text(d.subarray(p, p + idLength), 'latin1'), length = short ? d[p + 3] << 16 | d[p + 4] << 8 | d[p + 5] : version === 4 ? seven(d, p + 4) : eight(d, p + 4);
    if (!/^[A-Z0-9]{3,4}$/.test(id) || !length || p + header + length > d.length) break;
    const f = d.subarray(p + header, p + header + length), name = NAMES[id];
    p += header + length;
    if (name) out[name] ||= clean(words(f.subarray(1), f[0]));
    else if (id === 'APIC' || id === 'PIC') out.art ||= picture(f, short);
  }
  return out;
}

/** b: Uint8Array that ends where the file ends. */
export function readOldTag(b) {
  const t = b.subarray(-128);
  if (t.length < 128 || text(t.subarray(0, 3), 'latin1') !== 'TAG') return {};
  const [title, artist, album] = [[3, 33], [33, 63], [63, 93]].map(([from, to]) => clean(text(t.subarray(from, to), 'latin1')));
  return { title, artist, album };
}

/** Reads only the parts of the file that it needs. Never throws: a song without tags is fine. */
export async function fetchTag(url, get = fetch) {
  try {
    if (!/\.mp3$/i.test(url)) return {};
    const part = range => get(url, { headers: { Range: `bytes=${range}` } }), r = await part('0-131071');
    if (!r.ok) return {};
    let b = new Uint8Array(await r.arrayBuffer());
    const size = tagSize(b);
    if (size) {
      if (size > b.length && r.status === 206 && size < 4e6) b = new Uint8Array(await (await part(`0-${size - 1}`)).arrayBuffer()); // a big cover
      return readTag(b);
    }
    if (r.status === 200) return readOldTag(b);
    const end = await part('-128');
    return end.status === 206 ? readOldTag(new Uint8Array(await end.arrayBuffer())) : {};
  } catch { return {}; }
}
