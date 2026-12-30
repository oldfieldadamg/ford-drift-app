// Fetches the people of data/people/, each once for the page.
import { inPieces } from '../core/pieces.js';
import { HIGH, WIDE, meta, movesIn, own, readShape } from './read.js';

const bins = import.meta.glob('../../data/people/*.bin', { import: 'default', query: '?url' }), pictures = import.meta.glob('../../data/people/*.webp', { import: 'default', query: '?url' });
const file = name => `../../data/people/${name}`;

const jobs = new Map(); // what has been asked for: files of people that several tracks have
const once = (name, f) => { if (!jobs.has(name)) { const job = f(); jobs.set(name, job); job.catch(() => jobs.delete(name)); } return jobs.get(name); };
const load = async (bytes, name) => new Uint8Array(await bytes(await bins[file(`${name}.bin`)](), null));
/** The picture of one of the people, or 'props'. half: of half the size, for phones. */
export const loadPicture = async (bytes, name, half) => {
  const data = new Blob([await bytes(await pictures[file(`${name}.webp`)](), null)], { type: 'image/webp' });
  return createImageBitmap(data, { premultiplyAlpha: 'none', colorSpaceConversion: 'none', ...(half && { resizeWidth: WIDE / 2, resizeHeight: HIGH / 2, resizeQuality: 'medium' }) });
};
/** The movements and what hands hold: { table, held }. bytes: from core/load.js. */
export const loadMoves = bytes => once('moves', async () => {
  const [moved, held] = await Promise.all([load(bytes, 'moves'), load(bytes, 'props')]);
  const shapes = inPieces(function* () {
    const all = {};
    for (const [like, things] of Object.entries(meta.held)) { all[like] = {}; for (const [k, levels] of Object.entries(things)) { all[like][k] = levels.map(([points, corners, at]) => own(readShape(held, points, [corners], at)[0])); yield; } }
    return all;
  }());
  return { moves: await inPieces(movesIn(moved)), held: await shapes };
});
/** One of the people: { levels: [geometry], wear: { cap: [near, far] ... } }. */
export const loadPerson = (bytes, name) => once(name, async () => {
  const { points, levels, wear } = meta.people[name], data = await load(bytes, name);
  return inPieces(function* () {
    const all = readShape(data, points, levels), made = { levels: [], wear: {} };
    for (const g of all) { yield; made.levels.push(own(g)); }
    for (const [k, two] of Object.entries(wear)) { yield; made.wear[k] = two.map(([p, c, at]) => own(readShape(data, p, [c], at)[0])); }
    return made;
  }());
});
