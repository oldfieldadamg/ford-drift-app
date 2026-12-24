// What the player picked, dropped or pasted: a 3D model, car files, a car pack with cars and tracks, or a share code.
import { openCode } from '../builder/share.js';
import { readCarFile } from '../core/car-file.js';
import { openZip } from './zip.js';

const CAR = 'ford-racing-drift-car', PACK = 'ford-racing-drift-pack', PACK_TRACK = 'ford-racing-drift-pack-track', TOO_BIG = 200 * 1024 * 1024, PIXELS = 1024;
export const MODEL = /\.(glb|gltf|obj|stl)$/i;
export const MODEL_TYPES = '.glb,.gltf,.obj,.mtl,.stl,.bin,.png,.jpg,.jpeg,.webp', CAR_TYPES = '.json,.drcar,.zip,application/json,application/zip';
const text = (v, most) => String(v || '').slice(0, most);

/** A picture as { w, h, d: rgba }. Small is enough: only the points of the model get a colour. */
async function picture(blob) {
  const image = await createImageBitmap(blob), k = Math.min(1, PIXELS / Math.max(image.width, image.height)), w = Math.max(1, Math.round(image.width * k)), h = Math.max(1, Math.round(image.height * k));
  const g = Object.assign(document.createElement('canvas'), { width: w, height: h }).getContext('2d', { willReadFrequently: true });
  g.drawImage(image, 0, 0, w, h);
  image.close();
  return { w, h, d: g.getImageData(0, 0, w, h).data };
}
async function readModel(main, files) {
  const [{ readGltf }, { readObj, readStl }] = await Promise.all([import('./gltf.js'), import('./shapes.js')]); // few players open a model of their own
  const beside = name => files.find(f => f.name.toLowerCase() === name.toLowerCase());
  if (/\.obj$/i.test(main.name)) return readObj(await main.text(), await files.find(f => /\.mtl$/i.test(f.name))?.text());
  if (/\.stl$/i.test(main.name)) return readStl(await main.arrayBuffer());
  return readGltf(await main.arrayBuffer(), name => beside(name)?.arrayBuffer(), picture);
}

/** files: [File]. Returns { model: { name, src } }, or { cars: [car file], tracks: [{ id, spec }], pack, skipped: [name] }. */
export async function readFiles(files) {
  const model = files.find(f => MODEL.test(f.name));
  if (model) return { model: { name: model.name, src: await readModel(model, files) } };
  const found = { cars: [], tracks: [], pack: null, skipped: [] };
  let zip = '';
  for (const f of files) {
    if (f.size > TOO_BIG) throw new Error(`\u201c${f.name}\u201d is too big.`);
    if (!/\.zip$/i.test(f.name)) { take(found, f.name, await f.text()); continue; }
    zip ||= f.name.replace(/\.zip$/i, '');
    for (const e of openZip(await f.arrayBuffer())) { if (/\.json$/i.test(e.name) && e.size < TOO_BIG) take(found, e.name, new TextDecoder().decode(await e.read())); else if (!/readme|\.(txt|md|png|jpe?g)$/i.test(e.name)) found.skipped.push(e.name); }
  }
  if (!found.cars.length && !found.tracks.length) throw new Error(zip ? 'There are no cars in that zip file.' : found.why || 'That is not a car file. Car files end in .drcar.json, car packs in .zip.');
  if (!found.pack && zip && found.cars.length + found.tracks.length > 1) found.pack = { id: `zip.${zip.replace(/[^\w-]+/g, '_').slice(0, 60)}`, name: zip.replaceAll('_', ' ').slice(0, 60), ver: '', author: '' };
  if (found.pack) for (const c of found.cars) c.pack = { ...found.pack };
  found.tracks = found.tracks.map((t, i) => ({ id: found.pack ? trackId(found.pack.id, String(t.id || t.spec.name)) : `c${Date.now().toString(36)}${i}`, spec: { ...t.spec, name: text(t.spec.name || 'Pack track', 40), ...(found.pack && { pack: { ...found.pack } }) } }));
  return found;
}
function take(found, name, content) {
  let o;
  try { o = JSON.parse(content); } catch { o = null; }
  if (o?.format === CAR) try { const { uid } = readCarFile(o).settings; if (uid === 'mustang' || uid in {}) o.uid = `${uid}-own`; found.cars.push(o); } catch (e) { found.why = e.message; found.skipped.push(name); }
  else if (o?.format === PACK) { const id = text(o.id, 200).replace(/[^\w.-]/g, '').slice(0, 80); if (id) found.pack = { id, name: text(o.name || 'Car pack', 60), ver: text(o.ver, 16), author: text(o.author, 40) }; }
  else if (o?.format === PACK_TRACK && Array.isArray(o.spec?.raw) && o.spec.opts) found.tracks.push(o);
  else found.skipped.push(name);
}
/** The same id as in v4.8, so that a new version of a pack takes the place of the old one. */
function trackId(pack, track) {
  let h = 2166136261;
  for (const c of `${pack}|${track}`.split('')) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return `k${(h >>> 0).toString(36)}`;
}

/** A pasted text or share code: the same as from readFiles(), or { track: true } for the code of a track. */
export async function readText(content, code) {
  const { kind, text: inside } = code ? await openCode(code) : { kind: 'C', text: content };
  if (kind === 'T') return { track: true };
  const found = { cars: [], tracks: [], pack: null, skipped: [] };
  take(found, '', inside);
  if (!found.cars.length) throw new Error(found.why || 'That is not a share code or a car file.');
  return found;
}
