// Reads .zip archives: car packs. Entries are stored as they are or compressed with deflate, which every browser can undo.
const HEAD = 0x04034b50, ENTRY = 0x02014b50, END = 0x06054b50, DAMAGED = 'The zip archive is damaged.';

/** data: ArrayBuffer. Returns [{ name, size, read(): Promise of its bytes }]. */
export function openZip(data) {
  const bytes = new Uint8Array(data), view = new DataView(data), list = [], text = new TextDecoder();
  let end = -1;
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65558) && end < 0; i--) if (view.getUint32(i, true) === END) end = i;
  if (end < 0) throw new Error('That file is not a zip archive.');
  const count = view.getUint16(end + 10, true);
  let at = view.getUint32(end + 16, true);
  if (count === 0xFFFF || at === 0xFFFFFFFF) throw new Error('This zip is too big for the game. Make it again with fewer cars.');
  for (let k = 0; k < count; k++) {
    if (at + 46 > bytes.length || view.getUint32(at, true) !== ENTRY) throw new Error(DAMAGED);
    const flags = view.getUint16(at + 8, true), how = view.getUint16(at + 10, true), packed = view.getUint32(at + 20, true), size = view.getUint32(at + 24, true), head = view.getUint32(at + 42, true);
    const [nameSize, extra, comment] = [28, 30, 32].map(o => view.getUint16(at + o, true)), name = text.decode(bytes.subarray(at + 46, at + 46 + nameSize)).replaceAll('\\', '/');
    at += 46 + nameSize + extra + comment;
    if (name.endsWith('/') || /(^|\/)(__MACOSX|\.)/.test(name)) continue;
    if (flags & 1) throw new Error('This zip has a password. Make it again without one.');
    if (head + 30 > bytes.length || view.getUint32(head, true) !== HEAD) throw new Error(DAMAGED);
    const from = head + 30 + view.getUint16(head + 26, true) + view.getUint16(head + 28, true), body = bytes.subarray(from, from + packed);
    list.push({ name, size, read: () => unpack(body, how, name) });
  }
  return list;
}
async function unpack(body, how, name) {
  if (how === 0) return body;
  if (how !== 8) throw new Error(`\u201c${name}\u201d is compressed in a way the game cannot read. Make the zip again with a common zip program.`);
  if (typeof DecompressionStream === 'undefined') throw new Error('This browser is too old to open zip files.');
  try { return new Uint8Array(await new Response(new Blob([body]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()); } catch { throw new Error(DAMAGED); }
}
