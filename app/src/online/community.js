// Community tracks: tracks/{player}_{track} is the entry in the list, trackData/{the same} the track itself. What comes from there was made by a stranger.
import { readTrack } from '../builder/read.js';
import { trackFile } from '../builder/share.js';
import { createSketch } from '../builder/sketch.js';
import { drawing } from '../core/track-card.js';
import { clamp } from '../physics/util.js';
import { safe } from './boards.js';
import { words } from './words.js';

const MOST = 800000, LIST = 300, PRIVATE = ['pack', 'comm', 'sh', 'desc']; // what stays in the player's save
const pairs = list => (Array.isArray(list) ? list : []).filter(p => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1])).map(p => [p[0], p[1]]);

/** A small outline for the list, as text. From sim.tracks.road(id). */
export function outline({ pts, br = [], width, open }) {
  const pick = (list, most, last) => { const step = Math.max(1, Math.ceil(list.length / most)), some = list.filter((_, i) => i % step === 0); return (last ? [...some, list.at(-1)] : some).flatMap(p => [Math.round(p[0]), Math.round(p[1])]); };
  return JSON.stringify({ w: Math.round(width), o: open ? 1 : 0, p: pick(pts, 120, open), b: br.slice(0, 6).map(b => pick(b.pts, 40, b.open)) });
}
/** The drawing of such an outline for a card, or undefined when it is damaged. */
export function cardOf(text) {
  const points = list => { const n = (Array.isArray(list) ? list : []).slice(0, 2000), out = []; for (let i = 0; i + 1 < n.length; i += 2) out.push([n[i], n[i + 1]]); return pairs(out); };
  try {
    const o = JSON.parse(text), pts = points(o.p), more = (Array.isArray(o.b) ? o.b : []).slice(0, 6).map(points).filter(b => b.length > 1);
    return pts.length > 2 ? drawing({ pts, more, width: clamp(+o.w || 200, 50, 600), open: !!o.o, len: 0 }) : undefined;
  } catch { return undefined; }
}
/** An entry of the list with everything of the expected kind. */
const entry = m => ({
  id: words(m.id, 80), uid: words(m.uid, 40), author: words(m.author, 16) || '?', name: words(m.name, 40) || 'Track', open: m.type === 'stage', tags: words(m.tags, 40).split(' '),
  stars: clamp(m.stars | 0, 1, 3), metres: Math.max(0, +m.len || 0), at: +m.at || 0, card: cardOf(m.pv),
});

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

/** tracks: sim.tracks (a getter), version: goes into the entry. */
export function createCommunity({ store, names, save, changed, tracks, version }) {
  const custom = () => save().custom || {}, mine = m => !!m.uid && m.uid === store.uid;
  const local = id => Object.keys(custom()).find(k => custom()[k]?.comm?.id === id || custom()[k]?.sh?.id === id);
  let list;
  return {
    mine, local,
    /** The list, newest first. It is asked for once per visit, or again with `again`. */
    async all(again = false) { if (again || !list) list = (await store.list('tracks', { by: 'at', down: true, most: LIST })).map(entry); return list; },
    /** { id: where to keep it, spec }. */
    async fetch(m) {
      const data = await store.get(`trackData/${m.id}`);
      if (!data) throw new Error('This track is no longer shared.');
      const spec = readShared(data.data, m.name);
      if (mine(m)) spec.sh = { id: m.id, at: m.at }; else spec.comm = { id: m.id, uid: m.uid, author: m.author, at: m.at };
      let id = local(m.id) || `cm_${safe(m.id)}`;
      while (custom()[id] && local(m.id) !== id) id += '_';
      return { id, spec };
    },
    /** Shares a track of the player's, or puts its new version there. */
    async share(id) {
      const spec = custom()[id], def = tracks().def(id);
      if (!spec || !def) throw new Error('this track cannot be driven');
      const author = await names.ensure(), { uid } = await store.signIn(), at = spec.sh?.id?.startsWith(`${uid}_`) ? spec.sh.id : `${uid}_${safe(id)}`;
      const data = JSON.stringify(Object.fromEntries(Object.entries(spec).filter(([k]) => !PRIVATE.includes(k))));
      if (data.length > MOST) throw new Error('this track is too big to share');
      const fields = {
        uid, author, name: words(spec.name, 40) || 'Track', type: def.open ? 'stage' : 'circuit', theme: words(spec.theme, 20), surf: words(def.surf || 'asphalt', 12), tags: words(tracks().tags(id).join(' '), 40),
        stars: clamp(spec.stars | 0, 1, 3), len: Math.round((def.info?.len || 0) / 10), pv: outline(tracks().road(id)), ver: version,
      };
      try { await store.write([{ path: `tracks/${at}`, fields, stamp: true }, { path: `trackData/${at}`, fields: { uid, data } }]); } catch (e) { if (e.status === 403) names.doubt(); throw e; }
      if (custom()[id]) custom()[id].sh = { id: at, at: Date.now() };
      list = undefined;
      changed();
    },
    /** Takes a track out of the list. The player's own copy stays. */
    async remove(at) {
      try { await store.write([{ path: `tracks/${at}`, gone: true }, { path: `trackData/${at}`, gone: true }]); } catch (e) {
        if (e.status !== 403 || await store.get(`tracks/${at}`)) throw e; // refused because it is not there any more, for example taken out in another tab
      }
      for (const spec of Object.values(custom())) if (spec?.sh?.id === at) delete spec.sh;
      list = list?.filter(m => m.id !== at);
      changed();
    },
  };
}
