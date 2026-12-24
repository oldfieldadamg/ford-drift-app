// Four ways to make the same engine heard. Each voice: { at(t, revs, pedal, cut), end() }, t in the time of the audio context.
import { ENGINES as LOOPS, engineOf, readSound, rpmPoints } from '../work/app/src/audio/engines.js';
import { engineLoop } from '../work/app/src/audio/loops.js';
import { STEMS } from '../work/synth/engine-worklet.js';
import { presetParams } from '../work/synth/presets.js';
import { applyCharacter } from '../work/synth/profiles/character.js';

// even: Firing Order's level outside and in the cabin, game: today's. All are equally loud to the ear (-17 LUFS) on the drive. The order is that of cars.h.
export const CARS = {
  mustang: { name: 'Mustang GT', what: '5.0 V8', game: { preset: 'v8sc', ind: 'na' }, synth: 'ford-mustang-gt', red: 7000, idle: 700, echo: ['minimal_muffling_01'], even: [0.673, 0.653], level: { game: 1.778, physics: 0.582, synth: 0.646 } },
  ae86: { name: 'AE86', what: '1.6, throttle bodies', game: { preset: 'i4t', ind: 'na' }, synth: 'honda-civic-type-r-ek9', change: { 'engine.vtecRPM': 0 }, red: 7600, idle: 850, echo: ['minimal_muffling_01'], even: [0.473, 0.335], level: { game: 1.288, physics: 0.462, synth: 0.676 } },
  gt3: { name: '911 GT3 RS', what: '4.0 flat six', game: { preset: 'v8fp', ind: 'na' }, synth: 'porsche-911-gt3', red: 9000, idle: 900, echo: ['minimal_muffling_01'], even: [0.593, 0.444], level: { game: 1.66, physics: 0.595, synth: 0.716 } },
  darkhorse: { name: 'Dark Horse SC', what: '5.2 V8, supercharger', game: { preset: 'v8sc', ind: 'sc' }, red: 7500, idle: 750, even: [0.624, 0.661], level: { game: 1.445 } },
  mustanggt3: { name: 'Mustang GT3', what: '5.4 race V8', red: 8000, idle: 1200, even: [0.653, 0.519], level: {} },
  fordgt: { name: 'Ford GT', what: '3.5 EcoBoost V6', game: { preset: 'v6tt', ind: 'turbo' }, red: 7000, idle: 850, even: [0.724, 0.519], level: { game: 1.698 } },
  rb22: { name: 'RB22', what: '1.6 V6 turbo, F1', game: { preset: 'v6tt', ind: 'turbo' }, red: 12000, idle: 4000, even: [0.495, 0.902], level: { game: 1.841 } },
  ae86stock: { name: 'AE86', what: 'stock intake', red: 7600, idle: 850, even: [0.599, 0.437], level: {}, hidden: true },
  corvette: { name: 'Corvette C8', what: '6.2 V8', game: { preset: 'v8sc', ind: 'na' }, red: 6600, idle: 650, even: [0.668, 0.596], level: { game: 1.6 } },
};
/** What the game's rev model has to know about this car. */
export const engineFor = id => ({ ...engineOf(readSound({ type: 'synth', ...(CARS[id].game || { preset: 'v8sc' }) })), idle: CARS[id].idle, red: CARS[id].red });

import SETTINGS from './firing/settings.json';
const loops = new Map();
export async function game(ctx, id, out) {
  const { preset } = CARS[id].game, E = LOOPS[preset], points = rpmPoints(E), key = `${preset} ${ctx.sampleRate}`;
  if (!loops.has(key)) loops.set(key, [1, 0].map(load => points.map(rpm => engineLoop(E, rpm, load, ctx.sampleRate))));
  const tone = ctx.createBiquadFilter(), bus = ctx.createGain();
  tone.type = 'lowpass'; tone.Q.value = 0.5; tone.connect(bus).connect(out);
  const voices = loops.get(key).map(side => side.map(chans => {
    const b = ctx.createBuffer(2, chans[0].length, ctx.sampleRate), s = ctx.createBufferSource(), g = ctx.createGain();
    chans.forEach((c, i) => b.getChannelData(i).set(c));
    Object.assign(s, { buffer: b, loop: true }); g.gain.value = 0;
    s.connect(g).connect(tone); s.start(0);
    return { s, g };
  }));
  return {
    at(t, revs) {
      const m = revs.mix(false), glide = (p, v, secs) => p.setTargetAtTime(v, t, secs);
      ['on', 'off'].forEach((side, k) => voices[k].forEach(({ s, g }, i) => { glide(g.gain, m[side][i][0], 0.025); glide(s.playbackRate, m[side][i][1], 0.025); }));
      glide(tone.frequency, m.tone, 0.05); glide(bus.gain, m.bus, 0.05);
    },
    end() { voices.flat().forEach(({ s }) => s.stop()); bus.disconnect(); },
  };
}

/** The echo without its long tail, which sounds like a tube. */
function shorter(ctx, b, ms) {
  if (!ms) return b;
  const n = Math.round(ms / 1000 * b.sampleRate), out = ctx.createBuffer(1, n, b.sampleRate), x = b.getChannelData(0), y = out.getChannelData(0);
  let top = 0; for (let i = 0; i < x.length; i++) if (Math.abs(x[i]) > Math.abs(x[top])) top = i;
  const from = Math.max(0, top - Math.round(0.001 * b.sampleRate));
  for (let i = 0; i < n; i++) y[i] = (x[from + i] || 0) * Math.cos(Math.PI / 2 * i / n) ** 2;
  return out;
}
export async function physics(ctx, id, out, echoes, quality = {}) {
  const { ms = 25, shelf = 8, echo = CARS[id].echo[0] } = quality;
  const node = new AudioWorkletNode(ctx, 'engine-sim', { numberOfInputs: 0, outputChannelCount: [2], processorOptions: { engine: id, ...quality } });
  const split = ctx.createChannelSplitter(2), join = ctx.createChannelMerger(2), level = new AudioWorkletNode(ctx, 'engine-level', { outputChannelCount: [2] }), bus = ctx.createGain();
  node.connect(split);
  const sides = id === 'ae86' ? [0] : [0, 1];
  for (const i of sides) { // each pipe has its own echo and is a little nearer to one ear
    const c = ctx.createConvolver(); c.normalize = false; c.buffer = shorter(ctx, echoes[echo], ms); c.channelCount = 1; c.channelCountMode = 'explicit';
    split.connect(c, i);
    for (const ear of [0, 1]) { const g = ctx.createGain(); g.gain.value = sides.length === 1 ? 0.7 : ear === i ? 0.82 : 0.38; c.connect(g).connect(join, 0, ear); }
  }
  const tone = Object.entries({ lowshelf: [100, 0.7, 0], highshelf: [450, 0.7, shelf], lowpass: [2600, 0.6, 0] }).map(([type, [hz, Q, gain]]) => { const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = hz; f.Q.value = Q; f.gain.value = gain; return f; });
  [join, ...tone, level, bus, out].reduce((a, b) => a.connect(b)); // the outside air: tuned by the recording of a Mustang GT
  const { rpm, gas, cut } = Object.fromEntries(node.parameters);
  return {
    at(t, revs, pedal, off) { rpm.setTargetAtTime(revs.rpm, t, 0.008); gas.setTargetAtTime(pedal, t, 0.02); cut.setValueAtTime(off ? 1 : 0, t); tone[0].gain.setTargetAtTime(7 * (1 - revs.load), t, 0.05); tone[2].frequency.setTargetAtTime(300 + 400 * revs.load + 2500 * revs.share, t, 0.05); bus.gain.setTargetAtTime(0.28 + 0.62 * revs.load, t, 0.05); },
    end() { node.port.postMessage(0); bus.disconnect(); },
  };
}

const codes = {};
/** mic: 0 outside, 3 in the cabin (firing/cabin.h). */
export async function firing(ctx, id, out, _, { mic = 0 } = {}) {
  const code = codes.firing ||= await (await fetch('./firing.wasm')).arrayBuffer();
  const node = new AudioWorkletNode(ctx, 'engine-firing', { numberOfInputs: 0, outputChannelCount: [2], processorOptions: { code, car: Object.keys(CARS).indexOf(id), settings: SETTINGS[id], rpm: CARS[id].idle, mic } });
  const level = ctx.createGain(); level.gain.value = CARS[id].even[mic ? 1 : 0]; node.connect(level).connect(out);
  const { rpm, gas, cut } = Object.fromEntries(node.parameters);
  return {
    at(t, revs, pedal, off) { rpm.setTargetAtTime(revs.rpm, t, 0.008); gas.setTargetAtTime(pedal, t, 0.02); cut.setValueAtTime(off ? 1 : 0, t); },
    end() { node.port.postMessage(0); level.disconnect(); },
  };
}

export async function synth(ctx, id, out, _, { bare = true, solo } = {}) {
  const params = { ...presetParams(CARS[id].synth), 'engine.idle': CARS[id].idle, 'engine.redline': CARS[id].red, 'engine.limiter': CARS[id].red * 0.985, ...CARS[id].change }, mix = applyCharacter(params);
  const node = new AudioWorkletNode(ctx, 'engine-synth', { numberOfInputs: 0, numberOfOutputs: STEMS.length, outputChannelCount: STEMS.map(() => 2), processorOptions: { params, rpm: CARS[id].idle, seed: 42 } });
  const sum = ctx.createGain(), press = ctx.createDynamicsCompressor();
  STEMS.forEach((s, i) => { if (solo ? s !== solo : bare && (s === 'chassis' || s === 'transmission')) return; const g = ctx.createGain(); g.gain.value = 10 ** ((+mix['mix.' + s] || 0) / 20) * (s === 'chassis' ? 0.6 : 1); node.connect(g, i); g.connect(sum); });
  Object.entries({ threshold: -16, ratio: 3, knee: 8, attack: 0.005, release: 0.12 }).forEach(([k, v]) => { press[k].value = v; });
  sum.connect(press).connect(out);
  node.port.postMessage({ type: 'gear', value: 2 });
  const rpm = node.parameters.get('rpm'), gas = node.parameters.get('throttle');
  return {
    at(t, revs, pedal, off, wanted) { rpm.setTargetAtTime(wanted > CARS[id].red * 0.98 && pedal > 0.5 ? CARS[id].red + 30 : revs.rpm, t, 0.012); gas.setTargetAtTime(pedal, t, 0.012); },
    end() { node.port.postMessage({ type: 'kill' }); press.disconnect(); },
  };
}
export const KINDS = { firing, physics, synth, game };
