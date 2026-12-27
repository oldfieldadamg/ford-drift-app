// The simulated engines without a browser: which car has which, what a gear change does, and what comes out of firing.wasm.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { readSound } from '../src/audio/engines.js';
import { createRevs } from '../src/audio/revs.js';
import { createShifts, createWatch, MOTORS, SIMULATED, simulated } from '../src/audio/simulated.js';
import { CARS } from '../src/core/choose.js';
import { v4pInfo } from '../src/physics/drivetrain.js';

const code = new WebAssembly.Module(fs.readFileSync(new URL('../src/audio/firing/firing.wasm', import.meta.url))), none = () => 8, RATE = 48000;
const start = ({ engine, settings }, mic = 0) => { const w = new WebAssembly.Instance(code, { wasi_snapshot_preview1: { fd_close: none, fd_seek: none, fd_write: none } }).exports; w._initialize(); w.begin(RATE, engine, ...settings); w.mic(mic); return w; };
/** How loud it is after settling: the mean square root of both ears, and whether every number was one. */
function listen(w, rpm, gas, secs, { cut = () => 0, skip = 0.3 } = {}) {
  let sum = 0, n = 0, fine = true;
  for (let t = 0; t < secs + skip; t += 128 / RATE) {
    const at = w.render(128, rpm, gas, cut(t)), pcm = new Float32Array(w.memory.buffer, at, 256);
    for (const v of pcm) { fine &&= Math.abs(v) <= 1; if (t >= skip) { sum += v * v; n++; } }
  }
  return { loud: Math.sqrt(sum / n), fine };
}

test('every car of the game has a simulated engine with its own redline', () => {
  assert.deepEqual(Object.keys(SIMULATED).sort(), Object.keys(CARS).sort());
  for (const [id, { motor, idle, red }] of Object.entries(SIMULATED)) {
    assert.ok(MOTORS[motor], motor);
    assert.ok(idle > 500 && idle < red / 2, id);
    const file = new URL(`../data/cars/${id}.json`, import.meta.url), pkg = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : undefined, { real, sp } = v4pInfo({ save: { opts: {} } }, { id, pkg, base: pkg?.base });
    if (real) assert.equal(red, sp.rpm || 7000, id);
  }
});

test('own cars and cars with own sounds keep them', () => {
  const b64 = 'A'.repeat(200);
  assert.equal(simulated('my car', readSound({ preset: 'v6tt' })), undefined);
  assert.equal(simulated('mustang', readSound({ type: 'samples', files: [{ rpm: 2000, load: 1, b64 }] })), undefined);
  assert.equal(simulated('mustang', readSound({ fx: { pop: { b64 } } })), undefined);
  assert.equal(simulated('mustang', readSound(undefined)).red, 7500);
});

test('every engine is heard at idle and at full gas, outside and from the seat, and off the gas it is quieter', () => {
  for (const id of Object.keys(SIMULATED)) {
    const s = simulated(id, readSound(null)), full = [];
    for (const [k, mic] of [0, 3].entries()) {
      const w = start(s, mic), idle = listen(w, s.idle, 0, 0.3), pull = listen(w, s.red * 0.8, 1, 0.4), lift = listen(w, s.red * 0.8, 0, 0.4);
      assert.ok(idle.fine && pull.fine && lift.fine, `${id}: odd numbers`);
      assert.ok(idle.loud > 0.005 && pull.loud > idle.loud && lift.loud < pull.loud, `${id} ${mic}: ${[idle, pull, lift].map(x => x.loud.toFixed(3))}`);
      full.push(pull.loud * s.levels[k]);
    }
    assert.ok(full.every(v => v > 0.04 && v < 0.25), `${id}: ${full}`);
  }
});

test('in the Dark Horse the uneven burble is heard, not only the pure firing beat', () => {
  const w = start(simulated('mustang', { type: 'synth' }), 3), x = [], n = RATE / 2;
  for (let k = 0; x.length < n; k++) { const at = w.render(128, 4500, 1, 0); if (k > 375) for (const v of new Float32Array(w.memory.buffer, at, 256).filter((_, i) => i % 2 === 0)) x.push(v); }
  const ear = f => f ** 4 / ((f * f + 20.6 ** 2) * Math.sqrt((f * f + 107.7 ** 2) * (f * f + 737.9 ** 2)) * (f * f + 12194 ** 2)); // A-weighting: how loud each pitch seems
  const power = order => { let re = 0, im = 0; for (let i = 0; i < n; i++) { const p = 2 * Math.PI * order * 75 * i / RATE, v = x[i] * (1 - Math.cos(2 * Math.PI * i / n)); re += v * Math.cos(p); im += v * Math.sin(p); } return (re * re + im * im) * ear(order * 75) ** 2; };
  const orders = Array.from({ length: 24 }, (_, i) => power((i + 1) / 2)), sum = l => l.reduce((a, b) => a + b, 0);
  const beat = sum(orders.filter((_, i) => i % 8 === 7)) / sum(orders);
  assert.ok(beat < 0.5, `the firing beat alone is ${Math.round(beat * 100)}% of the sound`);
});

test('a few missing sparks crack in the exhaust, but not much louder', () => {
  for (const id of ['mustang', 'redbull_rb22_2026', 'ford_gt_2017']) {
    const s = simulated(id, readSound(null)), loud = cut => listen(start(s), s.red * 0.95, 1, 0.1, { cut, skip: 0.4 }).loud, more = loud(t => (t > 0.4 && t < 0.42 ? 1 : 0)) / loud(() => 0);
    assert.ok(more > 1.05 && more < 2, `${id}: ${more}`);
  }
});

test('gear changes: a dual clutch leaves out sparks, an automatic takes back gas, by hand the foot comes off', () => {
  const after = (secs, shift, tc, { gas = 1, sh = shift, to = 2 } = {}) => { const f = createShifts(), c = { cd: 0, v4pS: { g: 1, sh: 0 }, v4pM: { shift, tc } }; for (let t = 0; t < secs; t += 0.01) f(0.01, c, gas); c.v4pS = { g: to, sh }; return f(0.01, c, gas); };
  assert.deepEqual(after(1, 0.06, 1), { gas: 1, cut: true });
  assert.deepEqual(after(1, 0.06, 1, { sh: 0.03 }), { gas: 1, cut: false });
  assert.deepEqual(after(1, 0.06, 1, { gas: 0 }), { gas: 0, cut: false });
  assert.deepEqual(after(1, 0.14, 1.9), { gas: 0.6, cut: false });
  assert.deepEqual(after(1, 0.35, 1.9), { gas: 0, cut: false });
  assert.deepEqual(after(0.2, 0.06, 1), { gas: 1, cut: false }, 'too soon');
  assert.deepEqual(after(1, 0.06, 1, { to: 0 }), { gas: 1, cut: false }, 'a lower gear');
  assert.deepEqual(createShifts()(0.01, {}, 0.5), { gas: 0.5, cut: false });
});

test('the limiter holds back the sparks and adds no noises of its own', () => {
  const noises = [], revs = createRevs({ burst: (...a) => noises.push(a) });
  revs.engine = { idle: 750, red: 7500, settings: { ind: 'na', pops: 0, lim: 'sparks' } };
  let cuts = 0;
  for (let i = 0; i < 240; i++) { revs.turn(1 / 120, 7575, 1, true); cuts += revs.cut; }
  assert.equal(revs.gas, 1);
  assert.ok(cuts > 20 && cuts < 200, `${cuts}`);
  for (let i = 0; i < 240; i++) revs.turn(1 / 120, 3000, 0, true);
  assert.equal(revs.cut, false);
  assert.equal(noises.length, 0);
});

test('a device that cannot keep up is found, a short hiccup is not one', () => {
  const run = shares => { const watch = createWatch(); return shares.map(watch).indexOf(true); };
  assert.equal(run([2, 2, 0.9, 0.9, 0.9, 0.9, 0.9, 0.9]), 7);
  assert.equal(run([2, 0.3, 0.9, 0.9, 0.9, 0.9, 0.3, 0.9, 0.9, 0.3]), -1);
  assert.equal(run(Array(50).fill(0.5)), -1);
});
