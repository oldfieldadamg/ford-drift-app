// Other exhausts on the simulated engines: from parts to pipes (audio/exhaust.js), and what comes out of firing.wasm with them.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fit, headersFor, LIMITS, readParts, sideLength, stockSizes } from '../src/audio/exhaust.js';
import { MOTORS, SIMULATED } from '../src/audio/simulated.js';

const code = new WebAssembly.Module(fs.readFileSync(new URL('../src/audio/firing/firing.wasm', import.meta.url))), none = () => 8, RATE = 48000;
function start(motor) { const { at, settings } = MOTORS[motor], w = new WebAssembly.Instance(code, { wasi_snapshot_preview1: { fd_close: none, fd_seek: none, fd_write: none } }).exports; w._initialize(); w.begin(RATE, at, ...settings); return w; }
const paper = w => new Float64Array(w.memory.buffer, w.exhaust(), 80), hang = (w, sheet) => { paper(w).set(sheet.slice(0, 80)); w.refit(); };
const red = motor => Object.values(SIMULATED).find(s => s.motor === motor).red;
/** The loudness, and how strong one pitch is (hz). */
function listen(w, rpm, { gas = 1, secs = 0.3, skip = 0.3, hz } = {}) {
  let sum = 0, n = 0, re = 0, im = 0, fine = true;
  for (let k = 0; k * 128 < (secs + skip) * RATE; k++) {
    const x = new Float32Array(w.memory.buffer, w.render(128, rpm, gas, 0), 256);
    for (let i = 0; i < 128; i++) { const v = (x[2 * i] + x[2 * i + 1]) / 2, t = k * 128 + i - skip * RATE; fine &&= Math.abs(v) <= 1; if (t < 0) continue; sum += v * v; n++; if (hz) { const a = 2 * Math.PI * hz * t / RATE; re += v * Math.cos(a); im += v * Math.sin(a); } }
  }
  return { loud: Math.sqrt(sum / n), fine, note: Math.hypot(re, im) / n };
}
const each = Object.keys(MOTORS);

test('without other parts every engine keeps its own exhaust, to the last digit', () => {
  for (const motor of each) {
    const a = start(motor), b = start(motor), own = Array.from(paper(a)), sheet = fit(motor, own, {});
    own.forEach((v, i) => // 3, 4, 10 to 12: sizes of pipes that it doesn't have
      assert.ok(Math.abs(sheet[i] - v) < 1e-12 || (i === 5 && v < 0) || [3, 4, 10, 11, 12].includes(i), `${motor}, number ${i}: ${sheet[i]} instead of ${v}`));
    hang(b, sheet);
    for (let k = 0; k < 40; k++) { const [x, y] = [a, b].map(w => new Float32Array(w.memory.buffer, w.render(128, 3000, 1, 0), 256)); for (let i = 0; i < 256; i++) assert.ok(Math.abs(x[i] - y[i]) < 1e-6, `${motor}: the sound differs`); }
  }
});

test('any parts, also the smallest and the largest, give a sound without odd numbers', () => {
  const ends = k => Object.fromEntries(Object.entries(LIMITS).map(([key, l]) => [key, l[k]]));
  for (const motor of each) for (const [i, header] of headersFor(motor).entries()) {
    for (const parts of [{ header, pairs: 'uneven', muf: 'chambers', res: 'packed', cat: 'none', cross: 'x', ...ends(i % 2) }, { header, muf: 'quiet', cross: 'h', side: 100, ...ends((i + 1) % 2) }]) {
      const w = start(motor), sheet = fit(motor, Array.from(paper(w)), parts);
      assert.ok(sheet[13] <= 10 && sheet.slice(0, 80).every(Number.isFinite), `${motor} ${header}`);
      assert.ok(sheet[5] < sheet[13] - 1 && sheet[10] < sheet[13] - 1, `${motor} ${header}: joined behind the tip`);
      hang(w, sheet);
      const { fine, loud } = listen(w, red(motor) * 0.8, { secs: 0.05, skip: 0.1 });
      assert.ok(fine && loud > 0.01, `${motor} ${JSON.stringify(parts)}: ${loud}`);
    }
  }
});

test('open pipes are louder and a three-pass muffler is quieter', () => {
  for (const motor of ['coyote', 'beams', 'm50']) {
    const with_ = parts => { const w = start(motor); hang(w, fit(motor, Array.from(paper(w)), parts)); return listen(w, red(motor) * 0.7).loud; }, own = with_({});
    assert.ok(with_({ cat: 'none', res: 'none', muf: 'none' }) > own * (motor === 'beams' ? 1.1 : 1.4), motor); // the BEAMS engine's open trumpets are as loud as its pipe
    if (motor !== 'beams') assert.ok(with_({ muf: 'quiet' }) < own, motor);
  }
});

test('a V8 loses its uneven beat when the headers cross over', () => { // half the firing beat of each bank: order 1.5 and its neighbours come from two pulses 90 degrees apart
  const with_ = parts => { const w = start('coyote'); hang(w, fit('coyote', Array.from(paper(w)), parts)); return listen(w, 4000, { hz: 1.5 * 4000 / 60, secs: 0.6 }).note; };
  assert.ok(with_({ header: 'crossed' }) < with_({}) * 0.35);
});

test('a J-pipe swallows the note it is made for', () => {
  const rpm = 4500, hz = rpm / 30, with_ = parts => { const w = start('beams'); hang(w, fit('beams', Array.from(paper(w)), parts)); return listen(w, rpm, { hz, secs: 0.6 }); }, own = with_({}), side = with_({ side: hz });
  assert.ok(side.note < own.note * 0.6, `${side.note} of ${own.note}`);
  assert.ok(Math.abs(sideLength(100) - 1.325) < 1e-9);
});

test('sizes for the sliders, and parts from a link', () => {
  const own = stockSizes('beams', Array.from(paper(start('beams'))));
  assert.deepEqual([own.dia, own.mufDia, own.has.resonator, own.has.turbo], [57, 110, false, false]);
  assert.deepEqual(readParts({ header: 'pairs', pairs: 'even', primary: '9', cat: 'gold', side: '', dia: 'x', muf: 'quiet', other: 1 }), { header: 'pairs', primary: 1.5, muf: 'quiet' });
  assert.deepEqual(readParts(null), {});
});
