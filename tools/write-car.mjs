// Writes a car's 3D model for the game: app/data/models/<id>.bin (gzipped, because GitHub Pages may not compress binary files) and <id>.json,
// its picture <id>.webp if it has one, and the small copy for the other cars in a race in app/data/models-small/.
import fs from 'node:fs';
import { gzipSync } from 'node:zlib';
import { MeshoptSimplifier } from 'three/addons/libs/meshopt_simplifier.module.js';
import { packParts } from '../app/src/core/model.js';
import { simpleModel } from '../app/src/core/simple-model.js';

const at = f => new URL('../app/data/' + f, import.meta.url);

/** parts: as from readPart() in app/src/core/model.js. picture: bytes of a .webp file. livery: it is drawn by app/src/render/livery.js. plain: a part without materials that the small copies don't know. near: see simpleModel(). panels: the parts that open, for damage later: [{ name, from, to (triangles of the body), hinge: two points on the axis, open: radians }]. lined: its panels all face outwards, so their backs are dark. MeshoptSimplifier has to be ready. Returns the sizes in MB. */
export function writeCar(id, { dims, wheels, parts, picture, livery, plain = p => p, near, panels, lined }) {
  const { parts: table, buffer } = packParts(parts), full = { meta: { dims, wheels, ...(picture && { picture: true }), ...(livery && { livery }), ...(panels && { panels }), ...(lined && { lined }), parts: table }, buffer };
  const write = (folder, model) => {
    fs.mkdirSync(at(folder + '/'), { recursive: true });
    const zip = gzipSync(new Uint8Array(model.buffer), { level: 9 });
    fs.writeFileSync(at(`${folder}/${id}.bin`), zip);
    fs.writeFileSync(at(`${folder}/${id}.json`), JSON.stringify(model.meta) + '\n');
    return (zip.length / 1e6).toFixed(2);
  };
  const small = livery && packParts(parts.map(plain));
  if (picture) fs.writeFileSync(at(`models/${id}.webp`), picture);
  const size = write('models', full), little = write('models-small', simpleModel({ id, ...(livery ? { meta: { dims, wheels, parts: small.parts }, buffer: small.buffer } : full) }, MeshoptSimplifier, { near })), count = parts.reduce((n, p) => n + p.idx.length / 3, 0);
  const lamps = parts.reduce((n, p) => n + p.idx.reduce((m, i) => m + (p.mat[i] === 3), 0) / 3, 0);
  console.log(`${id}: ${count.toLocaleString()} triangles, ${lamps} in tail lamps, ${size} MB${picture ? ` and a picture of ${(picture.length / 1e6).toFixed(2)} MB` : ''}, small copy ${little} MB`);
}

/** The inside of a car at full detail, for app/src/cockpit/cabin-model.js: app/data/cabins/<id>.*. eye, anchor (where the dice hang), wheel: { at, axis }. more: whatever else its .json holds (race, open). */
export function writeCabin(id, { eye, anchor, wheel, parts, picture, more }) {
  const { parts: table, buffer } = packParts(parts), zip = gzipSync(new Uint8Array(buffer), { level: 9 }), round = list => list.map(v => +v.toFixed(4));
  fs.mkdirSync(at('cabins/'), { recursive: true });
  fs.writeFileSync(at(`cabins/${id}.bin`), zip);
  fs.writeFileSync(at(`cabins/${id}.json`), JSON.stringify({ eye: round(eye), anchor: round(anchor), wheel: { at: round(wheel.at), axis: round(wheel.axis) }, ...(picture && { picture: true }), ...more, parts: table }) + '\n');
  if (picture) fs.writeFileSync(at(`cabins/${id}.webp`), picture);
  console.log(`${id}, cabin: ${parts.reduce((n, p) => n + p.idx.length / 3, 0).toLocaleString()} triangles, ${(zip.length / 1e6).toFixed(2)} MB${picture ? ` and a picture of ${(picture.length / 1e6).toFixed(2)} MB` : ''}`);
}
