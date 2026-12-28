// The shots before and after a run: they find room on every track, the way to the player's camera goes round the car, and the last seconds and the three figures are right.
import assert from 'node:assert/strict';
import test from 'node:test';
import { data, seeded } from './load.js';
import { MODES, TRACKS, modesFor } from '../src/core/choose.js';
import { endRun } from '../src/core/results.js';
import { createSim } from '../src/physics/sim.js';
import { clear, framed, glide, shotsBefore, swing } from '../src/render/bookend-views.js';
import { readPose, rivalPose } from '../src/render/pose.js';
import { createPlayback, createRecording } from '../src/replay/recording.js';
import { obstacles } from '../src/replay/obstacles.js';

const start = (track, mode, gm = {}) => {
  const sim = createSim({ ...data, random: seeded(5), save: { gm: { bots: 7, ...gm }, opts: {} }, onEvent: (type, d) => { if (type === 'error') throw d.error; } });
  const low = ['rocktrail', 'river', 'park', 'proving'].includes(track), car = low ? 'ford_bronco_4dr_2022' : sim.garage.allowed(track, 'mustang') === 'yes' ? 'mustang' : 'f150_raptor_r';
  sim.start({ car, track, mode });
  const { state } = sim, poses = () => (state.dg?.opp ? [state.dg.opp] : state.bots).map(o => ({ ...rivalPose(o, state, sim.track) }));
  sim.step(1 / 120); // puts the car on the ground
  return { sim, poses };
};
const screens = [[390, 844, { left: 24, top: 300, width: 342, height: 400 }], [1280, 720, { left: 480, top: 28, width: 776, height: 660 }]];

test('before a run there are free shots on every track, in every race type', () => {
  for (const track of Object.keys(TRACKS)) for (const mode of modesFor(track).filter(m => MODES[m] && m !== 'tandem')) {
    const { sim, poses } = start(track, mode), pose = readPose(sim.state), others = poses(), { len = 52, h = 14 } = sim.state.car, air = obstacles(sim.track, sim.state.props);
    if (!pose.z) pose.z = pose.gh;
    for (const [width, height, box] of screens) {
      const look = (shot, k, p) => framed(shot, k, p, { len, h }, box, { width, height }), list = shotsBefore({ pose, others, look, air });
      assert.ok(list.length >= (track === 'haruna' && mode === 'race' ? 1 : 2), `${track} ${mode} ${width}: ${list.length} shots`);
      for (const { shot, pose: p } of list) for (const k of [0, 0.5, 1]) {
        const view = look(shot, k, p);
        assert.ok(view.eye.every(Number.isFinite) && view.fov > 10 && view.fov < 80, `${track} ${mode}: ${view.fov}`);
        assert.ok(clear(view, air) && others.every(o => Math.hypot(o.x - view.eye[0], o.y - view.eye[2]) > 26), `${track} ${mode}: something is in the way`);
      }
    }
  }
});

test('the glide begins at the shot, ends at the player\u2019s view and never goes through the car', () => {
  const car = { x: 100, y: 50 }, from = { eye: [60, 20, 90], target: [100, 5, 50], fov: 40, near: 2, aside: [0, -60] }, to = { eye: [10, 30, 50], target: [160, 7, 50], fov: 62, near: undefined };
  const near = (a, b) => a.eye.concat(a.target, a.fov).every((v, i) => Math.abs(v - b.eye.concat(b.target, b.fov)[i]) < 1e-6);
  assert.ok(near(glide(from, to, 0, car), from) && near(glide(from, to, 1, car), to));
  for (let k = 0; k <= 1; k += 0.05) { const { eye } = glide(from, to, k, car); assert.ok(Math.hypot(eye[0] - 100, eye[2] - 50) > 50, `${eye}`); }
  assert.ok(Math.abs(swing(from, to, car) - 45) < 1e-6);
});

test('the end of a race is remembered with everybody in it, and only the end', () => {
  const { sim, poses } = start('suzuka', 'race'), rec = createRecording();
  sim.state.cd = 0;
  let all;
  for (let k = 0; k < 120 * 20; k++) { sim.step(1 / 120, { steer: 0, throttle: 0.6, brake: 0 }); rec.add(readPose(sim.state), sim.state, 0, undefined, all = poses()); }
  assert.ok(rec.seconds > 7 && rec.seconds <= 10.1 && !rec.whole, `${rec.seconds} s`);
  const { others } = createPlayback(rec.film).show(rec.seconds);
  assert.equal(others.length, 7);
  others.forEach((o, i) => assert.ok(Math.hypot(o.x - all[i].x, o.y - all[i].y) < 25, `car ${i}`));
});

test('the figures after a run', () => {
  const save = () => ({ credits: 0 }), { sim } = start('suzuka', 'race'), c = sim.state;
  Object.assign(c, { rt: 283.49, fin: 283.49, lap: { sbest: 93.87 }, lbest: { t: 93.87 } });
  c.bots.forEach(b => { b.fin = null; });
  assert.deepEqual(endRun(c, sim.track, save(), true).short, { said: '', head: ['1', 'st'], facts: [['Total time', '4:43.49'], ['Best lap', '1:33.87', 'New record'], ['Credits', '+1,500']] });
  assert.deepEqual(endRun(c, sim.track, save(), false).short.head, ['Race ended']);
  for (const [track, mode] of [['fair', 'drift'], ['suzuka', 'ta'], ['haruna', 'ta'], ['haruna', 'drift'], ['drag', 'drag'], ['skid', 'drift']]) for (const done of [true, false]) {
    const run = start(track, mode).sim, { short } = endRun(run.state, run.track, save(), done);
    assert.ok(short.head[0] && short.facts.length <= 3 && short.facts.every(([name, value]) => name && value !== '-' && !/NaN|undefined/.test(value)), `${track} ${mode}: ${JSON.stringify(short)}`);
  }
});
