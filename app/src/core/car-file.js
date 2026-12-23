// Reads a car file (.drcar.json, format version 1), the live game's validatePkg: whatever is missing or odd gets a safe value.
import { CAR, PARAM_DEFS, VKINDS, WR } from '../physics/car-data.js';
import { sanitizeLook } from '../physics/cars.js';
import { clamp } from '../physics/util.js';
import { findTail, packParts, readPart } from './model.js';
import { oneSided } from './two-sided.js';

const FORMAT = 'ford-racing-drift-car';
export const KIND = { paint: 1, plain: 0, glass: 4, chrome: 10, head: 2, tail: 3 }; // material numbers, see render/materials.js
const text = (v, most, or = '') => String(v || or).slice(0, most);

/** Returns { settings, mesh }: settings is what createSim takes in `cars`. Throws an Error with a message for the player. */
export function readCarFile(p) {
  if (!p || p.format !== FORMAT) throw new Error('That is not a Ford Racing Drift car package.');
  if (!p.mesh || !Array.isArray(p.mesh.parts) || !p.mesh.parts.length || typeof p.bin !== 'string') throw new Error('The car package is incomplete.');
  const list = v => (Array.isArray(v) ? v : []), isWheel = q => /^wheel\d$/.test(q?.name);
  let parts = p.mesh.parts.filter(q => q && typeof q === 'object');
  let wheels = list(p.mesh.wheels).slice(0, 8).map(w => ({ x: +w?.x || 0, y: +w?.y || WR, z: +w?.z || 0, r: clamp(+w?.r || WR, 0.5, 40), front: w?.front ? 1 : 0 }));
  if (parts.filter(isWheel).length !== wheels.length) { parts = parts.filter(q => !isWheel(q)); wheels = []; }
  if (!parts.some(q => q.name === 'body')) throw new Error('The car package has no body mesh.');
  const uid = text(p.uid, Infinity).replace(/[^\w-]/g, '').slice(0, 40), { bin, ...rest } = p, dims = p.dims || {};
  if (!uid) throw new Error('The car package has no id.');
  const settings = {
    ...rest, uid, name: text(p.name, 40, 'Imported car'), author: text(p.author, 40), desc: text(p.desc, 300),
    color: /^#[0-9a-f]{6}$/i.test(p.color || '') ? p.color.toLowerCase() : '#b3090b',
    kind: Object.hasOwn(VKINDS, p.kind) ? p.kind : 'car', drive: ['fwd', 'awd'].includes(p.drive) ? p.drive : 'rwd', look: sanitizeLook(p.look),
    dims: { len: clamp(+dims.len || 52, 5, 300), wid: clamp(+dims.wid || 22, 2, 150), h: clamp(+dims.h || 14, 1, 150) },
    base: Object.fromEntries(PARAM_DEFS.map(d => [d.k, p.base && Number.isFinite(+p.base[d.k]) ? clamp(+p.base[d.k], d.min, d.max) : CAR.base[d.k]]).filter(([, v]) => v !== undefined)),
    mesh: { wheels },
  };
  return { settings, mesh: { parts, kinds: list(p.mesh.mats).slice(0, 256).map(m => (Object.hasOwn(KIND, m?.role) ? KIND[m.role] : 0)) } };
}

/** The 3D model in a car file. buffer: its `bin`, decoded. */
export function carFileModel({ settings, mesh }, buffer) {
  const parts = mesh.parts.filter(p => p.name === 'body' || /^wheel\d$/.test(p.name)).map(p => oneSided(readPart(buffer, p, mesh.kinds)));
  const packed = packParts(parts.map(p => (p.name === 'body' ? findTail(p) : p)));
  return { meta: { dims: settings.dims, wheels: settings.mesh.wheels, parts: packed.parts }, buffer: packed.buffer };
}
