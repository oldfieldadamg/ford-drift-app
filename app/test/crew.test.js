// The off-road park's scenery from several helpers (world/crew.js) is the one that the game builds by itself, to the last bit.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Worker } from 'node:worker_threads';
import { data } from './load.js';
import { createSim } from '../src/physics/sim.js';
import { buildWorld } from '../src/world/build/scene.js';
import * as countryside from '../src/world/build/countryside.js';
import { createCrew } from '../src/world/crew.js';
import { joinPoints } from '../src/world/join.js';

const dressed = JSON.parse(fs.readFileSync(new URL('../data/venues/park.json', import.meta.url), 'utf8')), file = data.tracks.real.park, about = { file, dressed, guests: [] };
/** A thread of Node that looks like one of the browser. */
function thread() {
  const own = new Worker(`const { parentPort } = require('node:worker_threads'); globalThis.self = { postMessage: (d, moved) => parentPort.postMessage(d, moved) };
    import(${JSON.stringify(new URL('../src/world/helper.js', import.meta.url).href)}).then(() => parentPort.on('message', data => self.onmessage({ data })));`, { eval: true });
  const w = { postMessage: (d, moved) => own.postMessage(d, moved), terminate: () => own.terminate() };
  own.on('message', data => w.onmessage({ data })); own.on('error', e => w.onerror(e));
  return w;
}

test('two helpers build the same park as the game', async () => {
  const sim = createSim({ ...data, random: () => 0.5 }), shares = []; sim.start({ car: 'f150_raptor_r', track: 'park', mode: 'ta' });
  const crew = createCrew(about, { cores: 4, thread }); crew.told = share => shares.push(share);
  const { chunks: land, ...rest } = await crew.done, { chunks, ...own } = buildWorld({ key: 'park', track: sim.track, pad: sim.pad, dressed, guests: [], countryside }), whole = joinPoints(chunks);
  for (const k of ['position', 'normal', 'tint', 'index']) assert.ok(Buffer.from(land[k].buffer, land[k].byteOffset, land[k].byteLength).equals(Buffer.from(whole[k].buffer, whole[k].byteOffset, whole[k].byteLength)), `${k} differs`);
  assert.deepEqual(land.blocks, whole.blocks);
  assert.deepEqual(rest, structuredClone(own)); // also: nothing in it that cannot be sent from a thread
  assert.ok(shares.length > 15 && shares.every((s, i) => s <= 1 && (!i || s >= shares[i - 1])), `the bar on the loading screen: ${shares}`);
});

test('when a helper fails, the game is told to build it by itself, and nobody waits', async () => {
  const warn = console.warn; console.warn = () => {};
  try {
    for (const broken of [() => { throw new Error('no threads'); }, () => { const w = { postMessage() { setTimeout(() => w.onmessage({ data: { error: 'out of memory' } })); }, terminate() { w.gone = true; } }; return w; }, () => { const w = { postMessage() { setTimeout(() => w.onerror({ message: 'not found' })); }, terminate() {} }; return w; }]) assert.equal(await createCrew(about, { cores: 4, thread: broken }).done, undefined);
    let many = 0; const crew = createCrew(about, { cores: 4, thread: () => { many++; return { postMessage() {}, terminate() { many--; } }; } }); assert.equal(many, 2); crew.stop(); assert.equal(await crew.done, undefined); assert.equal(many, 0); // another track was picked
  } finally { console.warn = warn; }
});
