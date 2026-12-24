// Reading a track that a stranger shared. Only downloaded when one is saved, because it needs parts of the Track Builder.
import { readTrack } from '../builder/read.js';
import { trackFile } from '../builder/share.js';
import { createSketch } from '../builder/sketch.js';
import { pairs } from './community.js';

/** A stranger's track for the save. It goes through the same checks as an imported file; its road stays as it was drawn. Throws an error in plain words. */
export function readShared(text, name) {
  let o;
  try { o = JSON.parse(text); } catch { o = null; }
  if (!Array.isArray(o?.raw) || !o.opts || typeof o.opts !== 'object') throw new Error('The file of this track is damaged.');
  const read = readTrack(JSON.stringify(trackFile({ ...o, name }))), s = createSketch(), inside = read.pts.every(([x, y]) => x >= -1 && x <= 901 && y >= -1 && y <= 601);
  s.take(read);
  if (inside) s.open({ ...s.spec(), desc: undefined, raw: read.pts, branches: read.branches, handles: pairs(o.handles).slice(0, 2000), bh: Array.isArray(o.bh) ? o.bh.slice(0, 200).map(pairs) : undefined });
  if (!s.good) throw new Error(`The track could not be built. ${s.gen?.err || ''}`.trim());
  return s.spec();
}
