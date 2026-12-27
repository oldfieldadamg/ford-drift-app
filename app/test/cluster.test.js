// The sports car cluster: its drawings, where the readouts beside the car stand, and the live gap to the best run.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createGap } from '../src/modes/ghost.js';
import { readouts } from '../src/ui/readouts.js';
import { dial, nearestSpot, slide } from '../src/ui/cluster.js';

test('the rev counter has the numbers of its engine, round or flat, inside its box', () => {
  const round = dial(7500, 105), flat = dial(7500, 75, true), f1 = dial(12000, 105), words = d => [...d.svg.matchAll(/>(\d+)<\/text>/g)].map(m => +m[1]);
  assert.deepEqual([words(round), words(flat), words(f1)], [[0, 1, 2, 3, 4, 5, 6, 7, 8], [], [0, 2, 4, 6, 8, 10, 12, 14]]);
  for (const d of [round, flat, f1, slide()]) {
    assert.equal(d.svg.match(/data-live/g).length, 1);
    assert.ok(!/NaN|undefined/.test(d.svg));
    const [x, y, w, h] = d.box;
    for (const [, X, Y] of d.svg.matchAll(/[ML](-?[\d.]+),(-?[\d.]+)/g)) assert.ok(+X >= x && +X <= x + w && +Y >= y && +Y <= y + h, `${X},${Y} in ${d.box}`);
  }
});

test('a readout beside the car goes to the nearest free place, and nowhere when the screen is full', () => {
  const area = { left: 0, top: 0, right: 400, bottom: 800 }, size = { width: 100, height: 40 };
  assert.deepEqual(nearestSpot(size, area, [], { x: 150, y: 500 }), { x: 150, y: 500 });
  assert.deepEqual(nearestSpot(size, area, [], { x: 390, y: -20 }), { x: 300, y: 0 });
  const pedal = { left: 200, top: 480, right: 400, bottom: 800 }, at = nearestSpot(size, area, [pedal], { x: 150, y: 500 });
  assert.ok(at.x + 100 < 200 && at.y === 500, JSON.stringify(at));
  assert.equal(nearestSpot(size, area, [area], { x: 0, y: 0 }), undefined);
});

test('the live gap: behind or ahead of the best lap at the same place', () => {
  // A round lap of 60 s, one place every tenth of a second.
  const place = s => [Math.cos(s / 60 * 2 * Math.PI) * 3000, Math.sin(s / 60 * 2 * Math.PI) * 3000], d = [];
  for (let i = 0; i <= 600; i++) d.push(...place(i / 10).map(Math.round), 0, 0);
  const ghost = { t: 60, d }, drive = pace => { const gap = createGap(), seen = []; for (let t = 0; t < 40; t += 1 / 60) { const [x, y] = place(t * pace); seen.push(gap({ lap: { on: true, t }, ghost, x, y })); } return seen; };
  const slow = drive(0.9), fast = drive(1.1);
  assert.equal(slow[30], null, 'no gap in the first second');
  assert.ok(Math.abs(slow.at(-1) - 4) < 0.02 && Math.abs(fast.at(-1) + 4) < 0.02, `${slow.at(-1)} ${fast.at(-1)}`);
  assert.ok(slow.slice(70).every((g, i, all) => !i || Math.abs(g - all[i - 1]) < 0.02), 'it does not jump');
  const gap = createGap();
  assert.equal(gap({ lap: { on: true, t: 5 }, ghost: null, x: 0, y: 0 }), null);
  assert.equal(gap({ lap: { on: false, t: 0 }, ghost, x: 0, y: 0 }), null, 'before the first line');
  gap({ lap: { on: true, t: 59 }, ghost, x: place(59)[0], y: place(59)[1] });
  assert.ok(Math.abs(gap({ lap: { on: true, t: 2 }, ghost, x: place(1.5)[0], y: place(1.5)[1] }) - 0.5) < 0.02, 'the next lap starts again');
});

test('time attack on a circuit shows the time of this lap, and the total below', () => {
  const state = { gm: 'ta', noScore: true, rt: 141.7, t: 0, laps: 3, sp: 0, gear: 1, bots: [], lap: { n: 1, t: 48.21, last: 93.44, laps: [93.44] }, lbest: { t: 92.87 } };
  const r = readouts(state, {});
  assert.deepEqual([r.clock, r.laps, r.mode.big, r.mode.small], ['0:48.21', 'LAST 1:33.44\nTOTAL 2:21.7', 'LAP 2/3', 'Best 1:32.87']);
});
