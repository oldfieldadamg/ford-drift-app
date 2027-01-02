// The ghost of the best run: off in Drift and Tandem until the player wants it, on against the clock, and its switch works at once, also in the middle of a run.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cleanSave } from '../src/core/clean-save.js';
import { hasGhost } from '../src/core/sides.js';
import { createSim } from '../src/physics/sim.js';
import { data, seeded } from './load.js';

const best = { t: 60, d: [0, 0, 0, 0, 10, 0, 0, 0, 20, 0, 0, 0], v: 1 };
function start(mode, opts = {}, { track = 'motorland', practice = false, gm = {}, car = 'toyota_ae86_trueno' } = {}) {
  const sim = createSim({ ...data, random: seeded(3), ghost: () => best, save: { opts, gm }, onEvent: (kind, d) => { if (kind === 'error') throw d.error; } });
  sim.start({ car, track, mode, practice });
  return sim;
}
const shown = (...how) => !!start(...how).state.ghost;

test('no ghost in Drift and Tandem by default, also for players who had the one old switch on; against the clock it is there', () => {
  for (const opts of [{}, { ghost: true }]) assert.deepEqual([shown('drift', opts), shown('drift', opts, { gm: { tandem: true } }), shown('drift', opts, { practice: true }), shown('ta', opts)], [false, false, false, true]);
  assert.deepEqual([shown('drift', { ghostDr: true }), shown('drift', { ghostDr: true }, { gm: { tandem: true } }), shown('ta', { ghostDr: true, ghost: false })], [true, true, false]);
});

test('the switch works in the middle of a run, each for its own game types', () => {
  const sim = start('drift'), c = sim.state;
  sim.save.opts.ghost = true; sim.ghost.show();
  assert.equal(c.ghost, null, 'that one is for the other game types');
  sim.ghost.on = true;
  assert.deepEqual([c.ghost, sim.ghost.on, sim.save.opts.ghostDr], [best, true, true]);
  sim.choose({ mode: 'ta' }); // the menu over a paused run
  assert.equal(sim.ghost.on, true, 'still about the run');
  sim.ghost.on = false;
  assert.deepEqual([c.ghost, sim.save.opts.ghostDr, sim.save.opts.ghost], [null, false, true]);
});

test('runs that never have one offer no switch, in the pause menu and on the DRIVE page alike', () => {
  const truck = 'ford_bronco_4dr_2022';
  for (const [track, mode, more] of [['motorland', 'drift'], ['motorland', 'drift', { practice: true }], ['motorland', 'drift', { practice: true, gm: { plain: true } }], ['motorland', 'drift', { gm: { plain: true } }], ['suzuka', 'ta'], ['suzuka', 'race'], ['haruna', 'ta'], ['drag', 'drag'], ['skid', 'drift', { practice: true }],
    ['park', 'ta', { car: truck }], ['endlesstrail', 'ta', { car: truck }], ['woodward', 'ta']]) {
    const sim = start(mode, { ghostDr: true }, { track, ...more }), offered = hasGhost({ track, mode, practice: !!more?.practice }, !!more?.gm?.plain);
    assert.deepEqual([sim.ghost.can, offered], [!!sim.state.ghost, !!sim.state.ghost], `${track} ${mode} ${JSON.stringify(more)}`);
  }
});

test('a best lap in Drift brings no ghost while it is off, but is kept for later', () => {
  const kept = [], sim = createSim({ ...data, random: seeded(3), save: {}, onEvent: (kind, d) => { if (kind === 'ghost') kept.push(d); } });
  sim.start({ car: 'toyota_ae86_trueno', track: 'motorland', mode: 'drift' });
  const c = sim.state, n = sim.track.pts.length;
  for (let i = 0; i < 400; i++) sim.step(1 / 60, {}); // over the countdown
  const put = k => { const p = sim.track.pts[((k % n) + n) % n]; Object.assign(c, { x: p[0], y: p[1], vx: 0, vy: 0 }); sim.step(1 / 60, {}); };
  for (let k = 5; k < n + 30; k += 3) put(k);
  for (let k = 30; k < n + 30; k += 3) put(k);
  assert.ok(kept.length, 'a lap was driven');
  assert.equal(c.ghost, null);
});

test('a damaged switch is off again', () => { assert.equal(cleanSave({ opts: { ghostDr: {} } }).opts.ghostDr, undefined); });
