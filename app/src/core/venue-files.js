// Our own scenery (tools/scenery/): which pieces stand on a track, their models and pictures. Fetched with the track that has them; without them the game goes on, with nothing there and nothing to hit.
import { SRGBColorSpace, LinearFilter, LinearMipmapLinearFilter, Texture } from 'three';
import { THEMES } from '../world/themes.js';
import { placeOf } from './layouts.js';

const venues = import.meta.glob('../../data/venues/*.json', { import: 'default' });
const metas = import.meta.glob('../../data/scenery/*.json', { import: 'default' });
const bins = import.meta.glob('../../data/scenery/*.bin', { import: 'default', query: '?url' });
const pictures = import.meta.glob('../../data/scenery/*.webp', { import: 'default', query: '?url' });

const CITY = ['mctoday', 'depot', 'skid', 'ddc', 'drag']; // tracks under the hazy, bright sky of a city at night; any other can join, it needs nothing else
const FLOODLIT = ['irwindale']; // tracks whose floodlights light all of it after dark
const sets = new Map(), jobs = new Map(), ready = new Map(), pieces = new Map();
/** What is there for a track: { venue, kit: world/venue-kit.js, sets: { [name]: { meta, buffer } }, cells, texture }, or undefined. */
export const venueOf = track => ready.get(placeOf(track));
/** Sky, light and ground of a track: of its theme, or those of its region (world/build/regions.js). */
export function themeOf(track, theme) {
  const own = venueOf(track), look = own?.venue.country && own.kit.countryside.LOOK[own.venue.country];
  return { ...(look ? { ...THEMES[look.light], ...look } : THEMES[theme]), ...(CITY.includes(track) && { city: 1 }), ...(FLOODLIT.includes(track) && { flood: 1 }) };
}

function once(map, key, make) {
  if (!map.has(key)) { const job = make(); map.set(key, job); job.catch(() => map.delete(key)); }
  return map.get(key);
}
const file = name => `../../data/scenery/${name}`;
const loadSet = (name, bytes) => once(sets, name, async () => { const [meta, buffer] = await Promise.all([metas[file(`${name}.json`)](), bins[file(`${name}.bin`)]().then(bytes)]); return { meta, buffer }; });
const loadPicture = (name, bytes) => once(sets, `${name}.webp`, async () => {
  const image = await bytes(await pictures[file(`${name}.webp`)]()).then(b => createImageBitmap(new Blob([b], { type: 'image/webp' }), { imageOrientation: 'flipY' }));
  return Object.assign(new Texture(image), { flipY: false, colorSpace: SRGBColorSpace, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter, anisotropy: 4, needsUpdate: true });
});

/** One set of models, for the endless Rockies: { meta, buffer }, or undefined. */
export const sceneryOf = name => pieces.get(name);
export const loadScenery = (name, bytes) => loadSet(name, bytes).then(s => { pieces.set(name, s); }).catch(e => { console.info(e); });

/** bytes: from load.js. Returns the venue, for joinSolid in join-solid.js. */
export function loadVenue(of, bytes) {
  const track = placeOf(of);
  const get = venues[`../../data/venues/${track}.json`];
  return get && once(jobs, track, async () => {
    const venue = await get(), names = venue.sets, [kit, cells, texture, ...made] = await Promise.all([import('../world/venue-kit.js'), metas[file('cloths.json')](), loadPicture(venue.region, bytes), ...names.map(n => loadSet(n, bytes))]);
    ready.set(track, { venue, kit, sets: Object.fromEntries(names.map((n, i) => [n, made[i]])), cells: cells[venue.region], texture });
    return venue;
  }).catch(e => { console.info(e); });
}
