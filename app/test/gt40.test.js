// The Ford GT40: parts that open, its own dials, and a sound with the notes of the real one.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { simulated } from '../src/audio/simulated.js';
import { liveDials } from '../src/cockpit/live-dials.js';
import { data } from './load.js';

const ID = 'ford_gt40_1968', meta = data.models[ID], bin = gunzipSync(fs.readFileSync(new URL(`../data/models/${ID}.bin`, import.meta.url))), buffer = bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.byteLength);
const body = meta.parts.find(p => p.name === 'body'), pos = new Int16Array(buffer, body.pos, body.v * 3), idx = new Uint32Array(buffer, body.idx, body.t * 3);
const box = ({ from, to }) => { const low = [99, 99, 99], high = [-99, -99, -99]; for (let k = from * 3; k < to * 3; k++) for (let j = 0; j < 3; j++) { const v = pos[idx[k] * 3 + j] * body.sc + body.c[j]; low[j] = Math.min(low[j], v); high[j] = Math.max(high[j], v); } return { low, high }; };

test('doors, nose and tail are pieces of their own in the body, each at its place', () => {
  assert.deepEqual(meta.panels.map(p => p.name), ['door_l', 'door_r', 'nose', 'tail']);
  let last = 0;
  for (const p of meta.panels) { assert.ok(p.from >= last && p.to > p.from + 1000 && p.to <= body.t, p.name); last = p.to; assert.equal(p.hinge.length, 2); assert.ok(Math.abs(p.open) > 0.5 && Math.abs(p.open) < 1.6); }
  const [left, right, nose, tail] = meta.panels.map(box);
  assert.ok(left.high[2] < 0 && right.low[2] > 0, 'doors on their sides');
  assert.ok(nose.low[0] > 4 && tail.high[0] < 0.5, 'nose in front, tail behind');
});

test('the live dials lie on the model\u2019s own faces, in front of the driver', async () => {
  const dials = liveDials(ID, { meta, buffer }, [-1, 8.6, 3.8]), at = dials.geometry.getAttribute('position'), uv = dials.geometry.getAttribute('uv');
  assert.ok(at.count > 60 && at.count === uv.count);
  for (let i = 0; i < at.count; i++) { assert.ok(at.getX(i) > 1 && at.getX(i) < 8 && at.getY(i) > 5 && at.getY(i) < 8.5); assert.ok(uv.getX(i) >= 0 && uv.getX(i) <= 1 && uv.getY(i) >= 0 && uv.getY(i) <= 1); }
  const face = await dials.face();
  assert.equal(face.top, 8, 'eight thousand on the dial');
  assert.equal(liveDials('mustang', { meta, buffer }, [0, 0, 0]), undefined);
});

test('from the seat its uneven notes stand beside the firing beat, as in recordings of real ones', () => {
  const RATE = 48000, none = () => 8, s = simulated(ID, { type: 'synth' }), w = new WebAssembly.Instance(new WebAssembly.Module(fs.readFileSync(new URL('../src/audio/firing/firing.wasm', import.meta.url))), { wasi_snapshot_preview1: { fd_close: none, fd_seek: none, fd_write: none } }).exports;
  w._initialize(); w.begin(RATE, s.engine, ...s.settings); w.mic(3);
  const level = (rpm, order) => {
    const x = [], n = RATE / 2;
    for (let k = 0; x.length < n; k++) { const at = w.render(128, rpm, 1, 0); if (k > 250) for (const [i, v] of new Float32Array(w.memory.buffer, at, 256).entries()) if (i % 2 === 0) x.push(v); }
    let re = 0, im = 0; for (let i = 0; i < n; i++) { const p = 2 * Math.PI * order * rpm / 60 * i / RATE, v = x[i] * (1 - Math.cos(2 * Math.PI * i / n)); re += v * Math.cos(p); im += v * Math.sin(p); }
    return 10 * Math.log10(re * re + im * im);
  };
  const mean = order => [5200, 5700, 6200].reduce((sum, rpm) => sum + level(rpm, order), 0) / 3, beat = mean(4);
  for (const order of [1.5, 2.5]) assert.ok(mean(order) > beat - 6, `order ${order}`);
});
