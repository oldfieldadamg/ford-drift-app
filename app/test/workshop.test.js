// The new Car Workshop beside v4.8's: the same files give the same car (app/test/live/workshop.json, made by node tools/golden.mjs workshop).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { deflateRawSync, gunzipSync } from 'node:zlib';
import { MeshoptSimplifier as simplifier } from 'three/addons/libs/meshopt_simplifier.module.js';
import { CAR_FILES, MODELS, box, smallCar, toGlb, toMtl, toObj, toStl } from './own-cars.js';
import { data, live } from './load.js';
import { readSound } from '../src/audio/engines.js';
import { carCode } from '../src/builder/share.js';
import { carFileModel, readCarFile } from '../src/core/car-file.js';
import { fromBase64, toBase64 } from '../src/core/base64.js';
import { HEAVY, buildCar, guessSetup } from '../src/workshop/build.js';
import { draftOfFile, draftOfGame, draftOfModel, finish, modelOf, rebuild, setRole, tooHeavy, warnings } from '../src/workshop/draft.js';
import { readGltf } from '../src/workshop/gltf.js';
import { readFiles, readText } from '../src/workshop/import.js';
import { readObj, readStl } from '../src/workshop/shapes.js';
import { createSim } from '../src/physics/sim.js';
import { addLoops, readName, useEngine } from '../src/workshop/sound.js';
import { guessRoles } from '../src/workshop/source.js';

await simplifier.ready;
const buffer = b => b.buffer.slice(b.byteOffset, b.byteOffset + b.length);
const glb = (file, find = () => undefined, picture = () => null) => readGltf(buffer(file), find, picture);
async function read(files) {
  const [[name, main], extra] = Object.entries(files);
  return /obj$/.test(name) ? readObj(main.toString(), extra?.[1].toString()) : /stl$/.test(name) ? readStl(buffer(main)) : glb(main);
}
const near = (a, b, by, what) => a.forEach((v, i) => assert.ok(Math.abs(v - b[i]) <= by, `${what}: ${a}, v4.8 ${b}`));
function compare(src, set, old, what) {
  if (old.failed) { assert.throws(() => buildCar(src, set, simplifier), /same direction/); return; }
  const made = buildCar(src, set, simplifier), mine = made.wheels.map(w => [w.x, w.y, w.z, w.r, w.front]);
  near([made.dims.len, made.dims.wid, made.dims.h], old.dims, 2e-3, `${what} size`);
  assert.equal(made.how ?? null, old.how, `${what} wheels found`);
  assert.equal(mine.length, old.wheels.length, `${what} number of wheels`);
  old.wheels.forEach((w, i) => near(mine[i], w, 2e-3, `${what} wheel ${i}`));
  assert.deepEqual(made.parts.map(p => p.idx.length / 3), old.triangles, `${what} triangles`);
}

for (const [name, { files, sets }] of Object.entries(MODELS())) test(`a model gives the same car as in v4.8: ${name}`, async () => {
  const src = await read(files), old = live.workshop[name], guess = guessSetup(src);
  guessRoles(src);
  assert.deepEqual([guess.fwd, guess.up, guess.length], old.guess);
  src.mats.forEach((m, i) => { const [n, role, triangles, ...colour] = old.mats[i]; assert.deepEqual([m.name, m.role, m.triangles], [n, role, triangles]); near(m.average, colour, 2e-3, m.name); });
  sets.forEach((s, i) => compare(src, { ...guess, detail: 0, wheels: 'auto', ...s }, old.built[i], JSON.stringify(s)));
});

for (const name of CAR_FILES) test(`the wheels of ${name} are found as in v4.8`, () => {
  const { src, set } = draftOfFile(JSON.parse(fs.readFileSync(new URL(`../../cars/${name}.drcar.json`, import.meta.url), 'utf8')));
  const length = live.workshop[name].built[0].dims[0] / 10; // v4.8's page rounds it, the recording does not
  ['auto', 'shape', 'names'].forEach((wheels, i) => compare(src, { ...set, length, wheels }, live.workshop[name].built[i], wheels));
});

test('a new car becomes a car file that the game reads', async () => {
  const draft = draftOfModel('my_small-car.glb', await glb(toGlb(smallCar())), 'Someone');
  assert.equal(draft.file.name, 'my small car');
  rebuild(draft, simplifier);
  assert.deepEqual(warnings(draft), []);
  setRole(draft, 5, 'chrome');
  const file = JSON.parse(JSON.stringify(finish(draft))), car = readCarFile(file), { meta } = carFileModel(car, fromBase64(file.bin).buffer);
  assert.deepEqual([file.format, file.version, car.settings.name, car.settings.author], ['ford-racing-drift-car', 1, 'my small car', 'Someone']);
  assert.deepEqual(meta.parts.map(p => [p.name, p.t]), [['body', 160], ['wheel0', 60], ['wheel1', 60], ['wheel2', 60], ['wheel3', 60]]);
  assert.deepEqual(car.mesh.kinds, [1, 4, 2, 3, 0, 10]);
  assert.deepEqual(modelOf(draft).meta.parts.map(p => p.t), meta.parts.map(p => p.t));
  const again = draftOfFile(file);
  assert.equal(again.file.uid, file.uid);
  assert.deepEqual(again.file.mesh.mats.map(m => [m.name, m.role]), file.mesh.mats.map(m => [m.name, m.role]));
  assert.equal(finish(again).bin, file.bin, 'without a change of the setup the mesh stays byte by byte');
  again.set.fwd = '-x';
  rebuild(again, simplifier);
  assert.equal(again.file.mesh.wheels.filter(w => w.front).length, 2);
  assert.equal(again.built.how, 'part names');
});

test('a car of the game can be the start of an own one', () => {
  const id = 'ford_gt_2017', bin = new URL(`../data/models/${id}.bin`, import.meta.url), raw = gunzipSync(fs.readFileSync(bin)), draft = draftOfGame({ settings: data.cars[id], model: { meta: data.models[id], buffer: buffer(raw) } }, { hp: 647, kg: 1385, t60: 3 });
  assert.notEqual(draft.file.uid, id);
  assert.equal(draft.file.credit, data.cars[id].credit, 'the maker of the model stays named');
  const file = finish(draft);
  assert.equal(file.perf.hp, 647);
  assert.equal(readCarFile(file).settings.mesh.wheels.length, 4);
  assert.equal(modelOf(draft).meta.parts.reduce((s, p) => s + p.t, 0), data.models[id].parts.filter(p => !p.name.startsWith('lamps')).reduce((s, p) => s + p.t, 0)); // an own car has simple lamps
  draft.file.base.power += 50;
  assert.equal(finish(draft).perf, undefined, 'published times are for the car as it was');
  assert.equal(data.cars[id].name, 'Ford GT (2017)', 'the game\u2019s own stays as it is');
});

test('a copy of a car of the game is as quick as the original, to a tenth of a second', () => {
  const save = {}, sim = createSim({ save, colliders: data.colliders, tracks: {}, cars: data.cars }), copies = {}, first = {}, rows = s => s.garage.performance().rows.slice(0, 3).map(r => r[2]);
  for (const [id, settings] of Object.entries(data.cars)) {
    sim.choose({ car: id });
    first[id] = rows(sim);
    const raw = gunzipSync(fs.readFileSync(new URL(`../data/models/${id}.bin`, import.meta.url))), file = finish(draftOfGame({ settings, model: { meta: data.models[id], buffer: buffer(raw) } }, sim.garage.published(id)));
    copies[id] = { ...readCarFile(file).settings };
  }
  const other = createSim({ save: {}, colliders: data.colliders, tracks: {}, cars: Object.fromEntries(Object.values(copies).map(c => [c.uid, c])) });
  for (const id in copies) { other.choose({ car: copies[id].uid }); rows(other).forEach((t, i) => assert.ok(t === first[id][i] || Math.abs(parseFloat(t) - parseFloat(first[id][i])) < 0.11, `${id}: ${t}, original ${first[id][i]}`)); }
});

test('a car file with the id of the Mustang, which is always the game\u2019s own, gets another', async () => {
  const file = await own('Pony.glb');
  for (const uid of ['mustang', '__proto__', 'constructor']) assert.equal((await readText(JSON.stringify(file).replace(file.uid, uid))).cars[0].uid, `${uid}-own`);
});

test('a heavy model gets lighter, with its glass', async () => {
  const n = 300, pos = [], idx = []; // 180,000 triangles of a wavy sheet
  for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) pos.push(i / n * 4.5 - 2.25, 0.8 + Math.sin(i / 20) * 0.1, j / n * 1.6 - 0.8);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const a = i * (n + 1) + j; idx.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1); }
  const parts = [...smallCar(), { name: 'Sheet', mat: 'Paint', color: [1, 0, 0], pos, idx }], draft = draftOfModel('big.glb', await glb(toGlb(parts)));
  rebuild(draft, simplifier);
  assert.ok(draft.built.before > 180000 && draft.built.triangles < 90000, `${draft.built.triangles} triangles`);
  assert.equal(draft.built.how, 'part names');
  assert.equal(tooHeavy(draft), false);
  draft.set.detail = 0;
  rebuild(draft, simplifier);
  assert.ok(tooHeavy(draft) && draft.built.triangles === draft.built.before && draft.built.triangles > HEAVY);
  assert.match(warnings(draft)[0], /heavy/);
  draft.set.detail = 15000;
  rebuild(draft, simplifier);
  assert.ok(draft.built.triangles < 25000, `${draft.built.triangles} triangles`);
});

test('pictures, colours of points and files beside the model', async () => {
  const parts = [{ name: 'Body', mat: 'Skin', color: [1, 1, 1], ...box([0, 1, 0], [4, 1, 2]) }];
  const change = j => { // the points move into a file of their own, and the paint is a picture: red left, blue right
    j.images = [{ uri: 'textures/skin%20one.png' }];
    j.textures = [{ source: 0 }];
    j.materials[0].pbrMetallicRoughness.baseColorTexture = { index: 0 };
    j.meshes[0].primitives[0].attributes.TEXCOORD_0 = j.accessors.push({ bufferView: 0, componentType: 5126, count: 8, type: 'VEC2' }) - 1;
  }, asked = [];
  const src = await glb(toGlb(parts, { change }), n => { asked.push(n); return new ArrayBuffer(4); }, async () => ({ w: 2, h: 1, d: [255, 0, 0, 255, 0, 0, 255, 255] }));
  assert.deepEqual(asked, ['skin one.png']);
  for (let i = 0; i < 8; i++) assert.ok([[1, 0, 0], [0, 0, 1]].some(c => c.every((v, j) => Math.abs(v - src.col[i * 3 + j]) < 0.01)), 'each point has a colour of the picture');
  const shaded = await glb(toGlb([{ ...parts[0], col: Array(8).fill([1, 0.25, 0]).flat() }]));
  assert.ok(shaded.col[0] === 1 && Math.abs(shaded.col[1] - 0.25 ** (1 / 2.2)) < 1e-3);
});

test('broken and unsuitable files say what is wrong', async () => {
  const small = toGlb(smallCar()), with_ = change => glb(toGlb(smallCar(), { change }));
  await assert.rejects(glb(Buffer.from('not a model')), /not a 3D model/);
  await assert.rejects(glb(small.subarray(0, small.length - 500)), /cut off/);
  await assert.rejects(with_(j => { j.extensionsRequired = ['KHR_draco_mesh_compression']; }), /compressed/);
  await assert.rejects(with_(j => { j.buffers[0].uri = 'car.bin'; }), /\u201ccar\.bin\u201d belongs to this model/);
  await assert.rejects(with_(j => { j.meshes.forEach(m => { m.primitives[0].mode = 1; }); }), /no triangles/);
  await with_(j => { j.nodes[1].children = [0]; }); // a circle of nodes must end
  assert.throws(() => readObj('v 1 2 3'), /no triangles/);
  assert.throws(() => readStl(buffer(Buffer.from('solid\nvertex 0 0 0\nvertex 1 0 oops\nvertex 0 1 0'))), /damaged/);
  assert.throws(() => readStl(new ArrayBuffer(10)), /no triangles/);
  const src = readStl(buffer(toStl(smallCar()))), set = { fwd: '+x', up: '-x', length: 4.5, detail: 0, wheels: 'auto' };
  assert.throws(() => buildCar(src, set, simplifier), /same direction/);
  assert.match(buildCar(readObj(toObj([smallCar()[0]])), { ...set, up: '+y' }, simplifier).why, /no round/);
  assert.throws(() => draftOfFile({ format: 'x' }), /not a car package of this game/);
});

test('bytes as text and back', () => {
  const bytes = Uint8Array.from({ length: 70001 }, (_, i) => i * 7 % 256);
  assert.deepEqual(fromBase64(toBase64(bytes)), bytes);
});

/** A zip with stored and deflated entries, as zip programs write them. */
function zip(entries, { flags = 0 } = {}) {
  const parts = [], list = [];
  let at = 0;
  for (const [name, text, how] of entries) {
    const n = Buffer.from(name), raw = Buffer.from(text), body = how ? deflateRawSync(raw) : raw, head = Buffer.alloc(30), entry = Buffer.alloc(46);
    head.writeUInt32LE(0x04034b50, 0);
    head.writeUInt16LE(n.length, 26);
    entry.writeUInt32LE(0x02014b50, 0);
    entry.writeUInt16LE(flags, 8);
    entry.writeUInt16LE(how, 10);
    entry.writeUInt32LE(body.length, 20);
    entry.writeUInt32LE(raw.length, 24);
    entry.writeUInt16LE(n.length, 28);
    entry.writeUInt32LE(at, 42);
    parts.push(head, n, body);
    list.push(entry, n);
    at += 30 + n.length + body.length;
  }
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(at, 16);
  return Buffer.concat([...parts, ...list, end]);
}
const own = async name => { const d = draftOfModel(name, await glb(toGlb(smallCar()))); rebuild(d, simplifier); return finish(d); };

test('car packs from v4.8 bring their cars and tracks', async () => {
  const track = { format: 'ford-racing-drift-pack-track', version: 1, id: 'k1', spec: { name: 'Pack ring', raw: [[1, 1]], opts: {} } }, cars = [await own('One.glb'), await own('Two.glb')];
  const pack = { format: 'ford-racing-drift-pack', id: 'some.pack', name: 'Some pack', ver: '1.0' }, entries = [['pack.json', JSON.stringify(pack), 8], ['README.txt', 'Hello', 0], ['cars/', '', 0], ['__MACOSX/x.json', '{}', 0], ['cars/One.drcar.json', JSON.stringify(cars[0]), 8], ['cars/Two.drcar.json', JSON.stringify(cars[1]), 0], ['tracks/a.drtrack.json', JSON.stringify(track), 8], ['other.json', '{"a":1}', 0]];
  const got = await readFiles([new File([zip(entries)], 'Some_pack.zip')]);
  assert.deepEqual([got.cars.map(c => [c.name, c.pack.id]), got.tracks.map(t => [t.id, t.spec.name, t.spec.pack.name]), got.skipped], [[['One', 'some.pack'], ['Two', 'some.pack']], [[live.workshop.trackId, 'Pack ring', 'Some pack']], ['other.json']]);
  assert.equal(got.cars[0].bin, cars[0].bin);
  await assert.rejects(readFiles([new File([zip(entries, { flags: 1 })], 'a.zip')]), /password/);
  await assert.rejects(readFiles([new File([zip(entries).subarray(0, 900)], 'a.zip')]), /not a zip/);
  await assert.rejects(readFiles([new File([zip([['a.txt', 'x', 0]])], 'a.zip')]), /no cars in that zip/);
  await assert.rejects(readFiles([new File(['{"format":"ford-racing-drift-car"}'], 'a.json')]), /incomplete/);
  await assert.rejects(readFiles([new File(['<html>'], 'a.json')]), /not a car file/);
  assert.equal((await readFiles([new File([toMtl(smallCar())], 'c.mtl'), new File([toObj(smallCar())], 'c.obj')])).model.src.mats[1].name, 'Car_Paint_Red');
});

test('share codes of cars go both ways', async () => {
  const file = await own('Shared.glb'), code = await carCode(file), { cars } = await readText(code, code);
  assert.match(code, /^FRD1:C:Z:/);
  assert.deepEqual(cars[0], file);
  assert.deepEqual((await readText(JSON.stringify(file))).cars[0].uid, file.uid);
  assert.deepEqual(await readText('', live.tracks.texts?.code || 'FRD1:T:J:e30'), { track: true });
  await assert.rejects(readText('hello'), /not a share code/);
});

test('recordings of an engine', () => {
  assert.deepEqual([readName('on_3000.wav'), readName('V8 decel 4500rpm.mp3'), readName('idle.wav'), readName('lift-off 99999.ogg')], [{ rpm: 3000, load: 1 }, { rpm: 4500, load: 0 }, { rpm: 0, load: 1 }, { rpm: 20000, load: 0 }]);
  const b64 = 'A'.repeat(200), base = readSound({ type: 'synth', preset: 'v10', pops: 2, ind: 'turbo', fx: { pop: { name: 'p', b64 } } });
  const { sound, unnamed } = addLoops(base, ['a.wav', 'b.wav', 'c.wav'].map(name => ({ name, b64 })));
  assert.deepEqual([unnamed, sound.type, sound.files.map(f => f.rpm), sound.idle, sound.red, sound.pops, sound.ind], [3, 'samples', [800, 2350, 7000], 800, 7000, 2, 'turbo']);
  const more = addLoops(sound, [{ name: 'off_5000.wav', b64 }]).sound;
  assert.deepEqual([more.files.length, more.red, more.files[3].load], [4, 7000, 0]);
  const back = useEngine(more, 'v8fp');
  assert.deepEqual([back.type, back.preset, back.files, back.ind, back.pops, !!back.fx.pop], ['synth', 'v8fp', undefined, undefined, 2, true]);
});
