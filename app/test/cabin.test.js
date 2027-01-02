// What the driver hears beside the engine: which cabin each car has, and wind, road, loose ground and water.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { cabinNoise, cabinOf, under } from '../src/audio/cabin.js';
import { SIMULATED, simulated } from '../src/audio/simulated.js';
import { createSim } from '../src/physics/sim.js';
import { SOILS } from '../src/physics/soil.js';
import { data } from './load.js';

const at = (id, mph, more = {}, share = 0.3, gas = 0.2) => cabinNoise({ sp: mph / 0.22, on: true, ...more }, id, SOILS, share, gas), db = v => 20 * Math.log10(v);
const on = (soil, deep) => ({ soil: { wheels: [0, 1, 2, 3].map(() => ({ ground: { soil: SOILS[soil], deep } })) } }), BRONCO = 'ford_bronco_4dr_2022', RAPTOR = 'f150_raptor_r';

test('every car has a cabin of its own', () => {
  const plain = cabinOf('a player\u2019s car');
  for (const id of Object.keys(SIMULATED)) assert.notEqual(cabinOf(id), plain, id);
  assert.equal(cabinOf('constructor'), plain);
});

test('a truck with a car\u2019s engine does not have that car\u2019s cabin', () => {
  const none = () => 8, code = new WebAssembly.Module(fs.readFileSync(new URL('../src/audio/firing/firing.wasm', import.meta.url)));
  const seat = ({ engine, settings, levels }, cabin) => {
    const w = new WebAssembly.Instance(code, { wasi_snapshot_preview1: { fd_close: none, fd_seek: none, fd_write: none } }).exports;
    w._initialize(); w.begin(48000, engine, ...settings); if (cabin) w.cabin(cabin); w.mic(3);
    let sum = 0, steps = 0, n = 0;
    for (let k = 0, before = 0; k < 400; k++) for (const v of new Float32Array(w.memory.buffer, w.render(128, 4000, 1, 0), 256).filter((_, i) => i % 2 === 0)) { if (k > 150) { sum += v * v; steps += (v - before) ** 2; n++; } before = v; }
    return { loud: Math.sqrt(sum / n) * levels[1], bright: Math.sqrt(steps / sum) };
  };
  for (const id of [RAPTOR, BRONCO]) {
    const s = simulated(id, { type: 'synth' }), own = seat(s, s.cabin), borrowed = seat(s);
    if (id === BRONCO) assert.ok(Math.abs(db(own.loud / borrowed.loud)) > 0.8, `${id}: ${own.loud} and ${borrowed.loud}`);
    else assert.ok(Math.abs(own.bright / borrowed.bright - 1) > 0.05, `${own.bright} and ${borrowed.bright}`); // same engine: here the tone tells them apart, not the volume
    assert.ok(own.loud > 0.03 && own.loud < 0.4, `${id}: ${own.loud}`);
  }
});

test('wind and road: nothing at rest, wind takes over at speed, and full gas drowns more of them', () => {
  for (const id of [...Object.keys(SIMULATED), undefined]) {
    const still = at(id, 0), slow = at(id, 35), fast = at(id, 140);
    assert.deepEqual([still.wind, still.roll, still.stones, still.soft], [0, 0, 0, 0]);
    assert.ok(slow.roll > slow.wind && fast.wind > fast.roll, id);
    const cruise = at(id, 70), hard = at(id, 70, {}, 0.8, 1);
    assert.ok(hard.wind < cruise.wind && Math.hypot(cruise.wind, cruise.roll) < 0.5, id);
    assert.ok(Math.hypot(...['wind', 'roll'].map(k => at(id, [RAPTOR, BRONCO].includes(id) ? 115 : ['bmw_525i_e34_1990', 'nissan_silvia_s13_1992', 'toyota_ae86_trueno_coupe_beams'].includes(id) ? 143 : 220, {}, 1, 1)[k])) < 1.6, `${id} at top speed`);
  }
  const noise = id => { const n = at(id, 70, {}, 0.9, 1); return db(Math.hypot(n.wind, n.roll)); };
  assert.ok(noise(BRONCO) > noise(RAPTOR) + 3, 'the Bronco is the loudest at 70 mph against its engine');
});

test('the ground is heard: gravel rattles, sand and mud rush, water most of all, and nothing rolls in the air', () => {
  const gravel = at(RAPTOR, 25, on('gravel', 0.03)), dirt = at(RAPTOR, 25, on('loam', 0.015)), sand = at(RAPTOR, 25, on('sand', 0.5)), mud = at(RAPTOR, 25, on('mud', 0.16)), rock = at(RAPTOR, 25, on('red', 0)), road = at(RAPTOR, 25);
  assert.ok(gravel.stones > dirt.stones && dirt.stones > 0 && !sand.stones && !mud.stones && !rock.stones && !road.stones);
  const rumble = n => n.roll / n.wind; // the wind is the same for all
  assert.ok(rumble(sand) < rumble(road) && rumble(road) < rumble(rock) && rumble(rock) < rumble(gravel));
  assert.ok(mud.soft > sand.soft && sand.soft > gravel.soft && !rock.soft && !road.soft && mud.hz < sand.hz);
  const wet = at(RAPTOR, 10, { water: { in: true } });
  assert.ok(wet.soft > at(RAPTOR, 10, on('mud', 0.16)).soft && wet.soft > wet.roll);
  const flies = at(RAPTOR, 40, { ...on('gravel', 0.03), air: true });
  assert.ok(!flies.roll && !flies.stones && !flies.soft && flies.wind > 0);
  assert.ok(at(undefined, 40, { on: false }).stones > 0, 'beside the asphalt');
  assert.equal(under({ soil: { wheels: [{}, {}] }, on: true }, SOILS).length, 1); // before the first step on dirt
});

test('on real runs: asphalt hums, the dirt road rattles, the river rushes', () => {
  const drive = (car, track, seconds) => {
    const sim = createSim({ ...data, save: { padLayout: 'open', parkStart: 'river', opts: { time: 0 } }, onEvent(t, d) { if (t === 'error') throw d.error; } }), most = { wind: 0, roll: 0, stones: 0, soft: 0 };
    sim.start({ car, track, mode: 'ta' });
    sim.state.cd = 0;
    for (let k = 0; k < seconds * 120; k++) {
      sim.step(1 / 120, { steer: 0, throttle: 0.6, brake: 0 });
      const n = cabinNoise(sim.state, car, SOILS, 0.4, 0.6);
      for (const name of Object.keys(most)) { assert.ok(Number.isFinite(n[name]) && n[name] >= 0 && n[name] < 2, `${track}: ${name} ${n[name]}`); most[name] = Math.max(most[name], n[name]); }
    }
    return most;
  };
  const road = drive('mustang', 'skid', 5), dirt = drive(BRONCO, 'dirttest', 5), river = drive(BRONCO, 'park', 14);
  assert.ok(road.roll > 0.05 && !road.stones && !road.soft);
  assert.ok(dirt.stones > 0.05 && dirt.soft > 0);
  assert.ok(river.soft > dirt.soft);
});
