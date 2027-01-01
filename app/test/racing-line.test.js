// The racing line and its braking zones: does it stay on the road, is it quicker, and does a car that obeys it get round?
import test from 'node:test';
import assert from 'node:assert/strict';
import { BRAKE, GO, LATE } from '../src/physics/braking-zones.js';
import { lineGround, lineShape, racingLine } from '../src/physics/racing-line.js';
import { data } from './load.js';
import { follow, startOn } from './line-driver.js';

const GT3 = 'porsche_911_gt3rs_992_2023', RAPTOR = 'f150_raptor_r';
/** Seconds for a lap on this line, braking in time and gaining 0.5 g. */
function lapTime(car, track, line) {
  const sim = startOn(car, track), T = sim.track;
  if (line) T._line = line(T);
  const { line: { ds }, safe } = sim.guide.ahead(100);
  let v = safe[0], time = 0;
  for (let i = 0; i < ds.length - 1; i++) { const next = Math.min(safe[i + 1], Math.sqrt(v * v + 100 * ds[i])); time += 2 * ds[i] / (v + next); v = next; }
  return time;
}
/** What is shown to a car on the line, this many points before point i. */
function shown(sim, i, mph, length = 3200) {
  const c = sim.state, line = lineShape(sim.track), a = Math.atan2(line.y[i + 3] - line.y[i], line.x[i + 3] - line.x[i]), v = mph / 0.22;
  Object.assign(c, { x: line.x[i], y: line.y[i], a, vx: v * Math.cos(a), vy: v * Math.sin(a) });
  const s = sim.guide.ahead(length), first = s.zone.subarray(0, s.count).findIndex(z => z >= BRAKE);
  return { ...s, red: first < 0 ? Infinity : s.far[first] / 10 };
}

test('the line stays on the road and is quicker than the middle of it, on every track', () => {
  for (const track of Object.keys(data.colliders)) {
    if (['skid', 'drag', 'proving', 'park', 'grangepad', 'grangepadrev'].includes(track)) continue; // no line is drawn there, and nobody races; Grange's pad is a round ring, where no line is quicker than another
    const car = ['offroad', 'dirttest'].includes(track) ? RAPTOR : 'mustang', T = startOn(car, track).track, line = racingLine(T);
    assert.equal(line.length, T.pts.length, track);
    assert.ok(line.every(v => Math.abs(v) <= T.width / 2 - 16), track);
    const [ours, middle] = [lapTime(car, track), lapTime(car, track, t => new Float32Array(t.pts.length))];
    assert.ok(ours < middle * 0.97, `${track}: ${ours.toFixed(1)} s against ${middle.toFixed(1)} s`);
  }
});

test('a driver who brakes only on red gets round without leaving the road', () => {
  for (const [car, track, how] of [['mustang', 'laguna'], ['mustang', 'tsukuba', { sky: 'rain' }], [GT3, 'suzuka'], [RAPTOR, 'fair'], ['toyota_ae86_trueno', 'haruna']]) {
    const lap = follow(car, track, how);
    assert.ok(!lap.lost && lap.time < 400 && lap.off < 0.05, `${car} on ${track}: ${lap.time.toFixed(0)} s, ${lap.off.toFixed(2)} s off the road`);
  }
});

test('red starts earlier the faster you go, and in the rain', () => {
  const dry = startOn(GT3, 'laguna'), wet = startOn(GT3, 'laguna', { sky: 'rain' }), reds = [70, 90, 110].map(mph => shown(dry, 313, mph).red);
  assert.ok(reds[0] > reds[1] + 5 && reds[1] > reds[2] + 5 && reds[2] < 90, reds.join(', '));
  assert.ok(shown(wet, 313, 90).red < reds[1] - 5);
});

test('green on a straight, pink when it is too late, and nothing against the direction, in Drift or on a pad', () => {
  const sim = startOn(GT3, 'laguna');
  assert.equal(shown(sim, 313, 60).zone[0], GO);
  assert.equal(shown(sim, 453, 150).zone[0], LATE);
  sim.state.a += Math.PI;
  assert.equal(sim.guide.ahead(3200), null);
  assert.equal(startOn('mustang', 'depot', { mode: 'drift' }).guide.ahead(3200), null);
  assert.equal(startOn('mustang', 'skid').guide.ahead(3200), null);
});

test('the zones follow a tune made during the run', () => {
  const sim = startOn('mustang', 'laguna'), before = shown(sim, 313, 90).red;
  sim.params.grip *= 0.5;
  assert.ok(shown(sim, 313, 90).red < before - 5);
});

test('in a dip the weight presses harder on the tyres, the downforce does not', () => {
  const T = startOn('redbull_rb22_2026', 'suzuka').track, { side } = lineGround(T), v = 600, dip = [...T.pts.keys()].reduce((a, i) => (side(i, v, 100) - side(i, 0, 100) > side(a, v, 100) - side(a, 0, 100) ? i : a), 0);
  assert.ok(side(dip, v, 200) - side(dip, 0, 200) > 50, 'there is a dip');
  assert.ok(Math.abs(side(dip, v, 500, 200) - side(dip, v, 200, 200) - 300) < 0.01);
});
