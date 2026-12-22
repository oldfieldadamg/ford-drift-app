// The car on the Workshop's bench: a car file, its mesh, and where that mesh came from. What may be changed and what follows from it. No screen here.
import { fromBase64, toBase64 } from '../core/base64.js';
import { KIND, carFileModel, readCarFile } from '../core/car-file.js';
import { packParts, readPart } from '../core/model.js';
import { VERSION } from '../core/version.js';
import { readSound } from '../audio/engines.js';
import { CAR, LOOK_DEF, PARAM_DEFS } from '../physics/car-data.js';
import { clamp } from '../physics/util.js';
import { DETAIL, HEAVY, buildCar, guessSetup } from './build.js';
import { ROLES, createSource, guessRoles } from './source.js';

const FORMAT = 'ford-racing-drift-car', MOST_MATERIALS = 256;
const PUBLISHED = ['power', 'maxSpeed', 'mass']; // published times are only true with these as they were
const newId = () => `u${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
const tidy = (v, most) => String(v || '').trim().slice(0, most);

/** A new car of a 3D model. src: from a reader. name: of its file. */
export function draftOfModel(name, src, author = '') {
  guessRoles(src);
  const file = { uid: newId(), name: tidy(name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' '), 40), author, desc: '', color: '#b3090b', kind: 'car', drive: 'rwd', look: {}, base: { ...CAR.base }, sound: readSound(), mesh: { mats: [] } };
  return { file, src, set: { ...guessSetup(src), detail: DETAIL[0][0], wheels: 'auto' }, bytes: null, built: null, was: null, fresh: true };
}

/** A car file: one of the player's cars, or one that is being opened. Its mesh stays as it is until the setup changes. */
export function draftOfFile(data) {
  const { settings, mesh } = readCarFile(data);
  let bytes;
  try { bytes = fromBase64(data.bin); } catch { throw new Error('Corrupt mesh data'); }
  return draftOf({ ...settings, mesh: { ...settings.mesh, parts: mesh.parts, mats: Array.isArray(data.mesh.mats) ? data.mesh.mats : [] } }, bytes);
}

/** A copy of a car that comes with the game. car: from loadCar(). perf: its published figures, so that the copy drives the same. */
export function draftOfGame({ settings, model }, perf) {
  const names = Object.fromEntries(Object.entries(KIND).map(([role, n]) => [n, role])), { credit, ...rest } = settings, mats = Array.from({ length: 11 }, (_, n) => ({ name: names[n] ? ROLES[names[n]] : 'Other parts', role: names[n] || 'plain' }));
  const file = { ...rest, uid: newId(), name: `My ${settings.name}`.slice(0, 40), ...(credit && { credit }), ...(perf && { perf }), dims: model.meta.dims, mesh: { parts: model.meta.parts.map(p => ({ ...p })), wheels: model.meta.wheels, mats } };
  delete file.pack;
  return { ...draftOf(readable(file), new Uint8Array(model.buffer)), fresh: true };
}
/** Through the reader, so that a copy is as good as a file. */
const readable = file => { const { settings, mesh } = readCarFile({ ...file, format: FORMAT, bin: '' }); return { ...settings, mesh: { ...settings.mesh, parts: mesh.parts, mats: file.mesh.mats } }; };

function draftOf(file, bytes) {
  const mats = file.mesh.mats.slice(0, MOST_MATERIALS).map(m => ({ name: tidy(m?.name, 60) || 'Material', role: Object.hasOwn(ROLES, m?.role) ? m.role : 'plain', color: Array.isArray(m?.color) ? [0, 1, 2].map(j => clamp(+m.color[j] || 0, 0, 1)) : [0.7, 0.7, 0.7] }));
  if (!mats.length) mats.push({ name: 'Material', role: 'plain', color: [0.7, 0.7, 0.7] });
  const src = sourceOf(file.mesh, bytes, mats), triangles = src.idx.length / 3;
  file.mesh.mats = matsOf(src);
  file.sound = readSound(file.sound);
  file.base = { ...CAR.base, ...file.base };
  return {
    file, src, bytes, set: { fwd: '+x', up: '+y', length: Math.round(file.dims.len) / 10, detail: 0, wheels: 'auto' }, was: { ...file.base, drive: file.drive, color: file.color }, fresh: false,
    built: { triangles, before: triangles, dims: file.dims, how: file.mesh.wheels.length ? 'the car file' : undefined, why: 'This car file has no separate wheels' },
  };
}

/** The mesh of a car file as if it had just been read from a 3D model. */
function sourceOf({ parts, wheels }, bytes, mats) {
  const source = createSource(mats);
  for (const p of parts) {
    const w = wheels[+/^wheel(\d)$/.exec(p.name)?.[1]], at = w ? [w.x, w.y, w.z] : [0, 0, 0];
    if (!w && p.name !== 'body') continue;
    const { pos, nor, col, mat, c, sc, idx } = readPart(bytes.buffer, p);
    source.add({ pos: Float32Array.from(pos, (v, i) => v * sc + c[i % 3] + at[i % 3]), nor: Float32Array.from(nor, v => v / 127), col: Float32Array.from(col, v => v / 255), mat: mat.map(m => Math.min(m, mats.length - 1)), wheel: !!w, idx });
  }
  return source.finish();
}
const matsOf = src => src.mats.slice(0, MOST_MATERIALS).map(m => ({ name: m.name, role: m.role, color: m.average.map(v => Math.round(v * 1000) / 1000) }));

/** Makes the car of the model again, after a change to draft.set. Throws an Error with a message for the player; the car before stays then. */
export function rebuild(draft, simplifier) {
  const made = buildCar(draft.src, draft.set, simplifier), { parts, buffer } = packParts(made.parts);
  draft.bytes = new Uint8Array(buffer);
  Object.assign(draft.file, { dims: made.dims, mesh: { parts, wheels: made.wheels, mats: matsOf(draft.src) } });
  draft.built = { triangles: made.triangles, before: made.before, dims: made.dims, how: made.how, why: made.why };
}
/** Too many triangles for a phone? Then fewer, as for a new model. */
export const tooHeavy = draft => draft.built.triangles > HEAVY;

export function setRole(draft, i, role) { draft.src.mats[i].role = role; if (draft.file.mesh.mats[i]) draft.file.mesh.mats[i].role = role; }

/** What the renderer takes: { meta, buffer }. */
export const modelOf = draft => carFileModel(readCarFile({ ...draft.file, format: FORMAT, bin: '' }), draft.bytes.buffer);
export const lookOfDraft = ({ file }) => ({ look: { ...LOOK_DEF, ...file.look }, paint: file.color, ride: +file.base.ride || 0, builtin: false });

/** The finished car file, the same format as v4.8's. */
export function finish(draft, now = new Date()) {
  const { file, was, bytes } = draft, out = { format: FORMAT, version: 1, app: VERSION, ...file, name: tidy(file.name, 40) || 'My car', author: tidy(file.author, 40), desc: tidy(file.desc, 300), created: file.created || now.toISOString(), updated: now.toISOString() };
  if (was && (file.drive !== was.drive || PUBLISHED.some(k => file.base[k] !== was[k]))) delete out.perf;
  out.base = Object.fromEntries(PARAM_DEFS.map(d => [d.k, clamp(+file.base[d.k], d.min, d.max)]).filter(([, v]) => Number.isFinite(v)));
  out.bin = toBase64(bytes);
  readCarFile(out);
  return out;
}
export const carFileName = name => `${(name || 'car').replace(/[^\p{L}\p{N}-]+/gu, '_')}.drcar.json`;

/** What a player should know about the size of the car: [text]. */
export function warnings({ built }) {
  const { dims: d } = built, list = [];
  if (d.h > d.wid * 1.6 || d.wid > d.len * 0.9) list.push('The proportions look unusual for a car. Check the front and the top.');
  if (built.triangles > HEAVY) list.push('This is a heavy model: it may run slowly on phones. Choose less detail.');
  return list;
}
