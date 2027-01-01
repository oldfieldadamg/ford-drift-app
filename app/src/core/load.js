// Fetches data files. Each track and car is its own download.
import { furnish } from '../cockpit/interiors/index.js';
import { isPhone } from './device.js';
import { pictureOf } from './quality.js';
import { CARS, CRUISES, filesFor } from './choose.js';
import { courseOf, layoutFrom, placeOf } from './layouts.js';
import { loadGrowth } from './growth.js';
import { setFor } from '../world/grown.js';
import { loadSavedCar } from './saved-cars.js';
import { joinSolid } from './join-solid.js';
import { loadScenery, loadVenue, venueOf } from './venue-files.js';
import { openTandem } from '../modes/tandem-door.js';
import { openTraffic } from '../modes/traffic-door.js';
import { openGround } from '../physics/park-door.js';
import { openJudging } from '../physics/judging-door.js';
import { isEndless, openEndless } from '../physics/endless-door.js';
import { openMountain, openPark, openSurveyed } from '../world/build/door.js';
import { openEndlessLook } from '../world/endless-door.js';

const colliderFiles = import.meta.glob('../../data/colliders/*.json', { import: 'default' });
const carFiles = import.meta.glob('../../data/cars/*.json', { import: 'default' });
const modelFiles = import.meta.glob('../../data/models/*.json', { import: 'default' });
const modelBins = import.meta.glob('../../data/models/*.bin', { import: 'default', query: '?url', eager: true }); // addresses that are known from the start: asking for each first would be one more way to the server and back
const modelPictures = import.meta.glob('../../data/models/*.webp', { import: 'default', query: '?url', eager: true });
const modelShades = import.meta.glob('../../data/models-shade/*.shade', { import: 'default', query: '?url' });
const smallFiles = import.meta.glob('../../data/models-small/*.json', { import: 'default' });
const smallBins = import.meta.glob('../../data/models-small/*.bin', { import: 'default', query: '?url' });
const trackFiles = import.meta.glob('../../data/tracks/*.json', { import: 'default' });

let heard;
/** f(share): how much of the big file that is being fetched has arrived, 0 to 1. For the loading screen. */
export function onBytes(f) { heard = f; }

/** The whole answer, telling how much has come on the way. A packed answer has no honest length, so then it says nothing. */
async function body(r, tell) {
  const size = +r.headers.get('content-length');
  if (!tell || !size || !r.body || r.headers.get('content-encoding')) return r.arrayBuffer();
  const all = new Uint8Array(size), from = r.body.getReader();
  let at = 0;
  for (let part = await from.read(); !part.done; part = await from.read()) { all.set(part.value, at); at += part.value.length; tell(at / size); }
  return all.buffer;
}

const early = new Map(); // address: a file that was fetched ahead, as a Blob
/** fetch(), or what has been fetched ahead. */
function get(url, signal) {
  const there = early.get(url);
  early.delete(url);
  return there ? new Response(there) : fetch(url, { signal });
}

/** A file as an ArrayBuffer. tell: see onBytes. signal: stops it. */
export async function bytes(url, tell = heard, signal) {
  const r = await get(url, signal);
  if (!r.ok) throw new Error(`${r.status} loading ${url}`);
  const data = await body(r, tell), head = new Uint8Array(data, 0, 2);
  if (head[0] !== 0x1f || head[1] !== 0x8b) return data; // the server already unpacked it
  return new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}

const pictureAt = (id, livery) => [`${id}.${livery}`, id].map(name => modelPictures[`../../data/models/${name}.webp`]).find(Boolean), modelAt = id => modelBins[`../../data/models/${id}.bin`];
/** The picture of a car as an ImageBitmap, if it has one. Without it the car can still be drawn, in plain colours. livery: see LIVERIES in car-data.js. */
async function picture(id, livery = 'original', signal) {
  const url = pictureAt(id, livery);
  if (!url) return undefined;
  try {
    const r = await get(url, signal);
    if (!r.ok) throw new Error(`${r.status} loading the picture of ${id}`);
    return await createImageBitmap(await r.blob(), { premultiplyAlpha: 'none' });
  } catch (e) { if (!signal?.aborted) console.info(e); return undefined; }
}

/** { settings, model: { meta, buffer, picture, livery, pictureIn(livery) } } of a car that comes with the game, or of one the player made (saved: also a changed copy of one of the game's). The Mustang's settings are built in. livery: the one it wears. signal: stops the download, when another car has been picked. */
export async function loadCar(id, saved = !Object.hasOwn(CARS, id), livery = 'original', signal) {
  if (saved) { await furnish(id); return loadSavedCar(id); }
  const file = name => `../../data/${name}`;
  const [settings, meta, buffer, shown] = await Promise.all([ // all at once: each wait for the server is short, one after the other they add up
    carFiles[file(`cars/${id}.json`)]?.(), modelFiles[file(`models/${id}.json`)](), bytes(modelAt(id), heard, signal), picture(id, livery, signal), furnish(id),
  ]);
  return { settings, model: { id, meta, buffer, picture: shown, ...(meta.livery && { livery, pictureIn: name => picture(id, name), ...await import('../render/livery.js') }) } };
}

/** Fetches the large files of a car before it is picked. Those of the last two such cars wait, packed as they come. */
export async function fetchAhead(id, livery, signal) {
  await Promise.all([modelAt(id), pictureAt(id, livery)].map(async url => {
    if (!url || early.has(url)) return;
    const r = await fetch(url, { signal });
    if (r.ok) early.set(url, await r.blob());
  }));
  for (const old of [...early.keys()].slice(0, -4)) early.delete(old);
}

/** How closed in each point of a car of the game is (tools/car-shade.mjs), as bytes, or nothing for a car that has none. */
export async function loadShade(id) {
  const file = modelShades[`../../data/models-shade/${id}.shade`];
  return file && new Uint8Array(await bytes(await file(), null));
}

/** The settings of all cars that come with the game, for createSim: { [id]: settings }. The Mustang's are built in. */
export async function loadSettings() {
  const ids = Object.keys(CARS).filter(id => id !== 'mustang'), list = await Promise.all(ids.map(id => carFiles[`../../data/cars/${id}.json`]()));
  return Object.fromEntries(ids.map((id, i) => [id, list[i]]));
}

const small = new Map();
let trafficFile = () => undefined; // of the cars that only drive in a town, core/traffic-files.js
const meetCars = () => import('./traffic-files.js').then(files => { ({ trafficFile } = files); }); // where some of them are parked
const meetTown = () => Promise.all([import('./traffic-files.js'), import('../modes/traffic.js')]).then(([files, traffic]) => { ({ trafficFile } = files); openTraffic(traffic); });
const loadSkin = (id, lot) => import('../render/skins.js').then(m => m.loadSkins(isPhone(window), lot)).then(skinOf => skinOf(id)).catch(e => console.info('Without its skin:', id, e));
/** The small copy of a car, see simple-model.js. model: the full one of a car the player made; it is simplified here. */
export function loadSmall(id, model) {
  if (!model && small.has(id)) return small.get(id);
  const file = `../../data/models-small/${id}`, [meta, bin] = trafficFile(id) || [smallFiles[`${file}.json`], smallBins[`${file}.bin`]];
  const job = model ? Promise.all([import('three/addons/libs/meshopt_simplifier.module.js'), import('./simple-model.js')]).then(([{ MeshoptSimplifier: s }, { simpleModel }]) => s.ready.then(() => simpleModel(model, s)))
    : Promise.all([meta(), bin().then(bytes), trafficFile(id) && loadSkin(id)]).then(([meta, buffer, skin]) => ({ meta, buffer, skin }));
  if (!model) { small.set(id, job); job.catch(() => small.delete(id)); }
  return job;
}

let lot;
/** What fills a parking lot, see render/lot.js: { createLot, models: { [id]: as from loadSmall() }, rims: the wheels of other makers in the same form }. */
export function loadForLot(ids) {
  lot ||= Promise.all([import('./lot-files.js'), import('../render/lot.js')]);
  return lot.then(async ([{ lotFile }, { createLot }]) => {
    const one = async (id, skin) => { const [meta, bin] = lotFile(id), [m, buffer, s] = await Promise.all([meta(), bin().then(bytes), skin && loadSkin(id, true)]); return { meta: m, buffer, skin: s }; };
    const [rims, ...models] = await Promise.all([one('rims'), ...ids.map(id => one(id, true))]);
    return { createLot, rims, models: Object.fromEntries(ids.map((id, i) => [id, models[i]])) };
  }).catch(e => { lot = undefined; throw e; });
}
const meetJudges = () => Promise.all([import('../physics/judging.js'), import('../render/zones.js')]).then(([rules, paint]) => openJudging({ ...rules, ...paint }));
const loadMountain = () => import('../world/build/mountain.js').then(openMountain);
/** New ground for every run from the menu, but the Rockies stay (roam: save.roam). ?seed= in the address brings the same again. */
async function loadEndless(track, roam) {
  const need = filesFor(track), asked = +new URLSearchParams(location.search).get('seed'), stay = track === 'endlessrockies' && roam?.seed && (!asked || asked === roam.seed), seed = stay ? roam.seed : asked || 1 + Math.floor(Math.random() * 1e6);
  await Promise.all([import('../physics/endless.js').then(openEndless), import('../world/endless/index.js').then(openEndlessLook), loadGrowth(bytes, need.growth), ...need.also.map(set => loadGrowth(bytes, set)), need.scenery && loadScenery(need.scenery, bytes)]);
  return { colliders: { [track]: {} }, tracks: { real: { [track]: { seed, ...(stay && { at: roam.at }) } } } };
}

let ahead; // { crew: resolves to the helpers that build the park's scenery, or have built it for the next run there; over }
/** Begins with it, as soon as the files are there. A phone builds it while the player still picks a truck. */
function buildAhead(file) {
  if (ahead || typeof Worker === 'undefined') return;
  const mine = ahead = {}, files = venueOf('park');
  mine.crew = import('../world/crew.js').then(({ createCrew }) => (mine.over ? undefined : createCrew({ file, dressed: files?.venue, guests: files?.kit.guestsOf(files) }))).catch(() => undefined);
}
function dropAhead() { if (!ahead) return; ahead.over = true; ahead.crew.then(c => c?.stop()); ahead = undefined; }
/** The scenery that the helpers build, for one run. told(share): how far they are. Resolves to nothing where there are none: then the stage builds it. */
async function takeWorld(told) { const mine = ahead, crew = await mine?.crew; if (!crew) { if (ahead === mine) ahead = undefined; return undefined; } crew.told = told; const world = await crew.done; if (ahead === mine) ahead = undefined; return world; }

/** The part of createSim's options that depends on the track: { colliders, tracks }, and for the park takeWorld(). For a track that the player drew (own: { spec, lush }) also its scenery, { world }. */
export async function loadTrack(track, own, roam) {
  if (track !== 'park' || own?.spec) dropAhead();
  if (own?.spec) {
    const set = own.lush && setFor(own.spec.theme || 'fair');
    await Promise.all([set && loadGrowth(bytes, set), own.spec.theme === 'touge' && loadMountain(), meetJudges()]);
    const { world, colliders } = (await import('../world/solid.js')).buildOwn(track, own.spec, own.lush);
    return { colliders: { [track]: colliders }, tracks: {}, world };
  }
  if (isEndless(track)) return loadEndless(track, roam);
  const need = filesFor(track), file = name => trackFiles[`../../data/tracks/${name}.json`]();
  const measured = need.survey && file(`survey-${placeOf(track)}`), pieces = loadVenue(track, bytes), helped = track === 'park' && Promise.all([measured, pieces]).then(([survey]) => buildAhead(survey)).catch(() => {}); // they need not wait for the trees
  const [solid, touge, survey, venue] = await Promise.all([
    colliderFiles[`../../data/colliders/${courseOf(track)}.json`](),
    need.touge && file(`touge-${need.touge}`), measured, pieces, need.growth && loadGrowth(bytes, need.growth), ...need.also.map(set => loadGrowth(bytes, set)),
    track === 'park' ? Promise.all([import('../world/build/park.js').then(openPark), import('../physics/park.js').then(openGround)]) : need.touge && loadMountain(),
    Object.hasOwn(CRUISES, track) ? meetTown() : /^(mc.*|burnyard|irwindale|ddc|usair.*|grange.*)$/.test(track) && meetCars(),
    need.surveyed && import('../world/build/surveyed.js').then(openSurveyed),
    !/^(skid|park|woodward)$/.test(track) && meetJudges(), // these have no judged runs
  ]);
  await helped;
  return { ...(track === 'park' && { takeWorld }), colliders: { [track]: venue ? joinSolid(solid, venue) : solid }, tracks: { ...(survey && { real: { [track]: layoutFrom(survey, track) } }), ...(touge && { touge }) } };
}

/** The same for a run. want: { track, mode, draft }; draft: the sketch of a test drive. save: with the player's tracks. */
export async function loadFor({ track, mode, draft }, save) {
  if (mode === 'tandem') await import('../modes/partner.js').then(openTandem);
  const spec = draft || (Object.hasOwn(save?.custom || {}, track) && save.custom[track]);
  return loadTrack(track, spec && { spec, lush: pictureOf(save.opts || {}).lush }, save?.roam);
}
