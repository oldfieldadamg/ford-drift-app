// Fetches the people of data/people/, each once for the page.
import { HIGH, WIDE, meta, own, readMoves, readShape } from './read.js';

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
  return { moves: readMoves(moved), held: Object.fromEntries(Object.entries(meta.held).map(([like, things]) => [like, Object.fromEntries(Object.entries(things).map(([k, levels]) => [k, levels.map(([points, corners, at]) => own(readShape(held, points, [corners], at)[0]))]))])) };
});
/** One of the people: { levels: [geometry], wear: { cap: [near, far] ... } }. */
export const loadPerson = (bytes, name) => once(name, async () => {
  const { points, levels, wear } = meta.people[name], data = await load(bytes, name);
  return { levels: readShape(data, points, levels).map(g => own(g)), wear: Object.fromEntries(Object.entries(wear).map(([k, two]) => [k, two.map(([p, c, at]) => own(readShape(data, p, [c], at)[0]))])) };
});
