// What the HUD and the results screen say, and when the picture gets less sharp.
import test from 'node:test';
import assert from 'node:assert/strict';
import { endRun } from '../src/core/results.js';
import { lapTime, stageTime } from '../src/core/format.js';
import { createSim } from '../src/physics/sim.js';
import { createSharpness, mostSharp } from '../src/render/sharpness.js';
import { readouts, revs, tachScale } from '../src/ui/readouts.js';
import { data, seeded } from './load.js';

function run({ track, mode, save, car = 'mustang' }, seconds, drive = () => ({ throttle: 1 })) {
  const seen = { finish: null }, sim = createSim({ ...data, save, random: seeded(1), onEvent: (t, d) => { if (t === 'error') throw d.error; seen[t] = d; } });
  sim.start({ car, track, mode });
  for (let i = 0; i < seconds * 60 && sim.mode === 'play'; i++) sim.step(1 / 60, drive(i, sim));
  return { sim, seen, read: () => readouts(sim.state, sim.track) };
}

test('times are written like in the live game', () => {
  assert.deepEqual([lapTime(65.432), lapTime(9), stageTime(125.06), lapTime(undefined)], ['1:05.43', '0:09.00', '2:05.1', '0:00.00']);
});

test('drift: score, time left, slide, speed and gear', () => {
  const start = run({ track: 'depot', mode: 'drift' }, 0).read();
  assert.deepEqual([start.score.total, start.score.chain, start.clock, start.gear, start.speed, start.angle.text], ['0', '', '1:30', 'N', '0', '0°']);
  const { sim, read } = run({ track: 'depot', mode: 'drift' }, 6);
  assert.equal(read().laps, ''); // one clock is enough
  assert.ok(+read().speed > 20, read().speed);
  assert.match(read().gear, /^[1-9]$/);
  Object.assign(sim.state, { chain: 1234.5, mult: 3, drifting: true });
  assert.deepEqual(read().score, { total: Math.floor(sim.state.score).toLocaleString('en-US'), chain: '+1,234', mult: 'x3', grace: 1 });
});

test('every other kind of run has its own readouts', () => {
  const pad = run({ track: 'skid', mode: 'drift' }, 4).read();
  assert.deepEqual([pad.clockLabel, pad.clock, pad.laps], ['CONES HIT', '0', '']);
  const ta = run({ track: 'fair', mode: 'ta' }, 5).read();
  assert.deepEqual([ta.score, ta.angle, ta.mode.label, ta.mode.big, ta.mode.small], [null, null, 'TIME TRIAL', 'LAP 1/3', 'Best -']);
  assert.match(ta.clock, /^0:0\d\.\d\d$/);
  const stage = run({ track: 'haruna', mode: 'drift' }, 6).read();
  assert.match(stage.clockLabel, /^STAGE \d+%$/);
  for (const mode of ['ta', 'race']) for (const track of ['haruna', 'depot']) assert.ok(run({ track, mode }, 4).read().mode.big, `${mode} ${track}`);
  assert.equal(run({ track: 'drag', mode: 'drag' }, 2).read().mode.label, 'DRAG 1/4 MILE');
});

test('the tach: scale past the redline, idle when stopped, follows the engine', () => {
  assert.deepEqual([tachScale(7500).max, tachScale(7500).marks.length, tachScale(12000).max], [8000, 9, 14000]);
  assert.equal(revs({ sp: 0 }, 7500, 800, undefined, 0), 900);
  assert.equal(revs({ sp: 300, v4p: {}, v4px: 0.8 }, 7500, 800, undefined, 0), 6000);
  assert.ok(revs({ sp: 300, v4p: {}, v4px: 0.8 }, 7500, 800, 900, 1 / 60) < 6000);
  assert.equal(run({ track: 'depot', mode: 'drift', car: 'redbull_rb22_2026' }, 0).sim.redline, 12000);
});

test('a drift run ends with a score and a record', () => {
  const { sim, seen } = run({ track: 'depot', mode: 'drift', save: { opts: { time: 5 } } }, 20);
  assert.deepEqual(seen.finish, { done: false });
  sim.state.score = 5000;
  const first = endRun(sim.state, sim.track, sim.save, false);
  assert.equal(first.title, 'NEW PERSONAL BEST!');
  assert.equal(sim.save.best['mustang|depot'], 5000);
  sim.state.score = 400;
  assert.equal(endRun(sim.state, sim.track, sim.save, false).title, 'RUN COMPLETE');
  assert.equal(sim.save.best['mustang|depot'], 5000);
});

test('time attack and stages keep their records, and giving up keeps none', () => {
  const save = { wx: { sky: 'rain', tod: 'night' } }, car = { id: 'x' };
  const laps = { gm: 'ta', noScore: true, track: 't', car, laps: 2, lbest: { t: 60 }, lap: { n: 2, laps: [61, 60], sbest: 60 } };
  const r = endRun(laps, {}, save, true);
  assert.equal(r.title, 'TIME TRIAL COMPLETE');
  assert.deepEqual([save.ta['x|t|2'], Object.fromEntries(r.rows)['Lap 2'], Object.fromEntries(r.rows).Conditions], [121, '1:00.00  ★', 'Rain · Night']);
  assert.equal(endRun({ ...laps, lap: { n: 2, laps: [60, 60], sbest: 60 } }, {}, save, true).title, 'NEW TIME TRIAL RECORD!');
  const stage = { gm: 'ta', noScore: true, stage: true, track: 's', car, t: 90 };
  assert.equal(endRun(stage, { open: true, len: 4000 }, save, false).title, 'STAGE ABANDONED');
  assert.equal(save.bestT['x|s'], undefined);
  assert.equal(endRun(stage, { open: true, len: 4000 }, save, true).title, 'STAGE COMPLETE');
  assert.equal(save.bestT['x|s'], 90);
  assert.equal(endRun({ ...stage, gm: 'drift', noScore: false, t: 80, score: 100, bestChain: 100, maxAngle: 30 }, { open: true, len: 4000 }, save, true).title, 'NEW STAGE RECORD!');
});

test('fewer pixels on a slow device, more again when there is room', () => {
  const s = createSharpness(2), run = (seconds, cost) => { for (let t = 0; t < seconds;) { const dt = cost(s.ratio); s.frame(dt); t += dt; } };
  run(20, r => 0.008 * r * r + 0.004); // 36 ms at full sharpness
  assert.ok(s.ratio < 1.6 && s.ratio > 1, `${s.ratio}`);
  run(200, () => 1 / 60);
  assert.equal(s.ratio, 2);
  run(20, () => 1 / 30); // a phone saving power: fewer pixels do not help
  assert.equal(s.ratio, 2);
  s.frame(5);
  assert.equal(s.ratio, 2);
  const slow = createSharpness(1);
  slow.frame(0.5);
  for (let i = 0; i < 90; i++) slow.frame(1 / 60);
  assert.equal(slow.ratio, 1, 'one long picture is no reason');
  for (let i = 0; i < 40; i++) slow.frame(0.5 * slow.ratio ** 2);
  assert.ok(slow.ratio < 0.7, `${slow.ratio}: a device that only ever draws long pictures gets fewer pixels too`);
  assert.deepEqual([mostSharp(3, 1), mostSharp(2, 0.5), mostSharp(undefined, undefined)], [2, 1, 1]);
});

test('between 45 and 54 pictures a second it gives up one step of sharpness, and only if that helps', () => {
  const s = createSharpness(2), run = (seconds, cost) => { for (let t = 0; t < seconds;) { const dt = cost(s.ratio); s.frame(dt); t += dt; } };
  run(3, r => 0.0052 * r * r + 0.0008); // 46 a second at full sharpness
  assert.ok(Math.abs(s.ratio - 1.64) < 0.01, `${s.ratio}`);
  run(3, () => 1 / 48); // still not fast: no further
  assert.ok(Math.abs(s.ratio - 1.64) < 0.01, `${s.ratio}`);
  const other = createSharpness(2); let least = 2;
  for (let t = 0; t < 25; t += 1 / 48) least = Math.min(least, other.frame(1 / 48)); // what is slow has nothing to do with pixels
  assert.ok(Math.abs(least - 1.64) < 0.01 && other.ratio === 2, `${least} ${other.ratio}`);
});

test('the picture does not go up and down all the time', () => {
  const s = createSharpness(2), seen = [];
  for (let t = 0; t < 120;) { const dt = s.ratio > 1.7 ? 0.025 : 0.012; const was = s.ratio; if (s.frame(dt) !== was) seen.push(t); t += dt; }
  assert.ok(seen.length < 14, `${seen.length} changes in two minutes`);
});
