// Practice with Drift handling and "Zones and score" off: just the car and the road, on every track that has it. The driving model stays exactly the one of Drift.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cleanSave } from '../src/core/clean-save.js';
import { TRACKS } from '../src/core/choose.js';
import { endRun } from '../src/core/results.js';
import { listedFor, tidy } from '../src/core/sides.js';
import { boardsOf } from '../src/online/boards.js';
import { createSim } from '../src/physics/sim.js';
import { readouts } from '../src/ui/readouts.js';
import { data, seeded } from './load.js';

const tracks = side => Object.keys(TRACKS).filter(t => listedFor(t, 'practice', side) && tidy({ track: t, mode: 'drift', practice: true }).mode === 'drift');
function start(track, { plain = true, practice = true, mode = 'drift', save = {}, car = listedFor(track, 'practice', 'off') ? 'ford_bronco_4dr_2022' : 'toyota_ae86_trueno' } = {}) {
  const said = [], sim = createSim({ ...data, random: seeded(3), onEvent: (kind, d) => { if (kind === 'error') throw d.error; if (kind === 'toast' || kind === 'note') said.push(d.text); }, save: { ...save, gm: { plain } } });
  sim.start({ car, track, mode, practice });
  return { sim, said };
}
/** Donuts with full gas, so that it slides all the time. */
const slide = (sim, seconds, say) => { const way = []; for (let i = 0; i < seconds * 60; i++) { sim.step(1 / 60, { throttle: 1, steer: i < 400 ? 0 : 0.6, hand: i > 400 && i < 430 }); say?.(); if (i % 30 === 0) way.push([sim.state.x, sim.state.y, sim.state.a]); } return way; };

test('no zones, cones, laps, ghost or score on any track with Drift handling in Practice', () => {
  const all = [...tracks('on'), ...tracks('off')];
  assert.ok(all.length > 20 && all.includes('motorland') && all.includes('irwindale') && all.includes('skid'), String(all));
  for (const track of all) {
    const { sim } = start(track), c = sim.state;
    assert.deepEqual([c.gm, c.plain, c.zones.length, c.judged, c.lap, c.ghost, c.noScore], ['drift', true, 0, null, null, null, true], track);
    assert.equal(c.props.filter(p => p.t === 'cone').length, 0, `${track}: cones`);
    const { score, mode, clock, zone, laps, angle } = readouts(c, sim.track);
    assert.deepEqual([score, mode, clock, zone, laps, angle.text], [null, null, null, '', '', '0°'], track);
  }
});

test('it drives exactly as with zones and score', () => {
  for (const track of ['motorland', 'depot']) {
    const [bare, judged] = [true, false].map(plain => { const { sim } = start(track, { plain, save: { opts: { props: false } } }); return slide(sim, 12); });
    assert.deepEqual(bare, judged, track);
  }
});

test('sliding says nothing and scores nothing; the end tells the drive itself', () => {
  const { sim, said } = start('depot', { save: { best: { 'toyota_ae86_trueno|depot': 500 }, credits: 0 } });
  slide(sim, 25);
  assert.ok(sim.state.maxAngle > 20, String(sim.state.maxAngle));
  assert.deepEqual([sim.state.score, sim.state.chain, sim.state.drifts], [0, 0, 0]);
  assert.deepEqual(said.filter(t => !/^(RESET|CLUTCH KICK|\d|GO)/.test(t)), []);
  const { title, rows, short } = endRun(sim.state, sim.track, sim.save, false), names = rows.map(([n]) => n);
  assert.equal(title, 'RUN COMPLETE');
  assert.deepEqual(names, ['Distance', 'Time', 'Max slip angle', 'Credits earned']);
  assert.equal(short.said, 'Driven');
  assert.ok(+short.head[0] > 0.05 && rows[1][1] === '0:22.0', JSON.stringify(rows));
  assert.equal(sim.save.best['toyota_ae86_trueno|depot'], 500);
  assert.ok(sim.save.credits > 0);
  assert.deepEqual(boardsOf({ state: sim.state, track: sim.track, done: false }), []);
});

test('only in Practice with Drift handling: every other run keeps its zones, laps and score', () => {
  for (const how of [{ practice: false }, { plain: false }]) {
    const { sim } = start('depot', how), c = sim.state;
    assert.ok(!c.plain && c.judged && c.zones.length && c.lap && !c.noScore && c.props.some(p => p.t === 'cone'), JSON.stringify(how));
  }
  const { sim } = start('depot', { mode: 'ta' });
  assert.ok(!sim.state.plain && sim.state.lap);
});

test('the choice is kept, and a damaged one is dropped', () => {
  assert.deepEqual(cleanSave({ gm: { plain: true } }).gm, { plain: true });
  assert.deepEqual(cleanSave({ gm: { plain: 'x' } }).gm, {});
});
