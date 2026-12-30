// The cars of the garage that drive in Woodward's traffic: app/data/traffic/<id>.bin and .json from app/data/models/ and models-small/, with the simple shapes made as those of the everyday cars (less.mjs). The ones in models-small/ look torn from the side, in a race one hardly sees that.
//   node --max-old-space-size=6000 tools/traffic/ours.mjs [id ...]     after a change to one of these models, 10 s a car; then bake.mjs and bodies.mjs
//   node --max-old-space-size=6000 tools/traffic/ours.mjs --lot [id ...]     the cars parked at MotorLand SP, into app/data/parked/, with one shape more for a full lot: speck; then bake.mjs --lot
import fs from 'node:fs';
import { gunzipSync, gzipSync } from 'node:zlib';
import { MeshoptSimplifier } from 'three/addons/libs/meshopt_simplifier.module.js';
import { packParts, readPart } from '../../app/src/core/model.js';
import { far, outside } from '../../app/src/core/simple-model.js';
import { lightOf } from '../car-light.mjs';
import { METAL, PAINT, PLAIN, assemble } from '../detailed-car.mjs';
import { less } from './less.mjs';
import { plates, together, wheel } from './round.mjs';

const LOT = process.argv.includes('--lot'), FOLDER = LOT ? 'parked' : 'traffic', OURS = LOT ? ['nissan_silvia_s13_1992', 'toyota_ae86_trueno', 'toyota_ae86_trueno_coupe_beams', 'bmw_525i_e34_1990'] : ['mustang', 'ford_mustang_mach1_2021', 'f150_raptor_r', 'ford_bronco_4dr_2022', 'chevrolet_corvette_c8', 'bmw_525i_e34_1990'], data = new URL('../../app/data/', import.meta.url);
const DENSE = 45000, MOST = LOT ? { body: 6000, far: 2200, tiny: 620, speck: 240 } : { body: 8000, far: 3200, tiny: 550 }, MORE = { mustang: 3600 }, COAT = 12; // MORE: with fewer its front fender gets a hole

function open(dir, id) {
  const meta = JSON.parse(fs.readFileSync(new URL(`${dir}/${id}.json`, data))), raw = fs.readFileSync(new URL(`${dir}/${id}.bin`, data)), b = raw[0] === 0x1f && raw[1] === 0x8b ? gunzipSync(raw) : raw;
  return { meta, parts: meta.parts.map(p => readPart(b.buffer.slice(b.byteOffset, b.byteOffset + b.length), p)) };
}

function make(id) {
  const whole = open('models', id).parts.find(p => p.name === 'body'), { meta: { dims, wheels } } = open('models-small', id);
  const body = { name: 'body', c: whole.c, sc: whole.sc, pos: whole.pos, nor: whole.nor, idx: whole.idx, mat: whole.mat.map(m => (m <= METAL ? m : m === COAT ? PAINT : PLAIN)), col: whole.col }; // no pictures and no cloth in traffic
  const seen = outside(less(body, DENSE).part), near = less(seen, MOST.body), simple = less(near.part, MORE[id] || MOST.far), least = less(simple.part, MOST.tiny), speck = LOT && less(simple.part, MOST.speck, 4);
  const round = (corners, few) => wheels.map((w, i) => assemble(`wheel${i}`, [wheel(w.r, w.r * 0.68, (w.width || w.r * 0.68) / 2, w.z < 0 ? -1 : 1, corners, few)], (x, y, z) => [x, y, z], [0, 0, 0]).part);
  const plate = part => together(part, assemble('body', [plates(near.part, dims)], (x, y, z) => [x, y, z], [0, 0, 0]).part);
  const packed = packParts([plate(near.part), ...round(26), far([plate(simple.part), ...round(16, true)], wheels), { ...far([least.part, ...round(9, true)], wheels), name: 'tiny' }, ...(speck ? [{ ...far([speck.part, ...round(6, true)], wheels), name: 'speck' }] : [])]), small = { meta: { dims, wheels, parts: packed.parts }, buffer: packed.buffer }, light = lightOf(small);
  let end = small.buffer.byteLength;
  small.meta.parts.forEach((q, i) => { q.shade = end; end += light[i].length; });
  const zip = gzipSync(Buffer.concat([Buffer.from(small.buffer), ...light]), { level: 9 });
  fs.writeFileSync(new URL(`${FOLDER}/${id}.bin`, data), zip);
  fs.writeFileSync(new URL(`${FOLDER}/${id}.json`, data), JSON.stringify(small.meta, (_, v) => (typeof v === 'number' && !Number.isInteger(v) && Math.abs(v) > 0.01 ? +v.toFixed(4) : v)) + '\n');
  console.log(`${id}: ${small.meta.parts.map(q => `${q.name} ${q.t}`).join(', ')}; ${(zip.length / 1000).toFixed(0)} KB`);
}

await MeshoptSimplifier.ready;
const names = process.argv.slice(2).filter(a => !a.startsWith('--'));
for (const id of names.length ? names : OURS) make(id);
