// The last seconds after a run, in slow motion: the camera and the car have to move evenly, not in the steps of the recording.
import assert from 'node:assert/strict';
import test from 'node:test';
import { data, seeded } from './load.js';
import { createDrifter } from './drifter.js';
import { createSim } from '../src/physics/sim.js';
import { framed, steady } from '../src/render/bookend-views.js';
import { SHOTS } from '../src/render/gimbal.js';
import { readPose } from '../src/render/pose.js';
import { RATE, createPlayback, createRecording } from '../src/replay/recording.js';

const LAST = 6, SLOW = 0.4, PICTURE = 1 / 60, DEG = 180 / Math.PI;
const box = { left: 300, top: 20, width: 520, height: 340 }, screen = { width: 844, height: 390 };

test('slow motion after a drift turns evenly from picture to picture', () => {
  const rec = createRecording(), sim = createSim({ ...data, random: seeded(5), save: { gm: {}, opts: { time: 0 } }, onEvent: (type, d) => { if (type === 'error') throw d.error; } });
  sim.start({ car: 'mustang', track: 'depot', mode: 'drift' });
  const driver = createDrifter(sim);
  for (let k = 0; k < 30 * 120; k++) { sim.step(1 / 120, driver.input(1 / 120)); rec.add(readPose(sim.state), sim.state, sim.clutch); }
  const { film } = rec, show = createPlayback(film);
  for (const back of [0, 3, 7, 10]) { // the run may end anywhere in a slide
    const end = film.seconds - back, frames = film.frames.slice(0, Math.round(end * RATE) + 1), from = end - LAST, camera = [], car = [];
    for (let t = from; t < end; t += SLOW * PICTURE) {
      const { pose } = show.show(t), { eye, target } = framed(SHOTS[0], 0.5, { ...pose, a: steady(frames, t * RATE) }, { len: 52, h: 14 }, box, screen);
      camera.push(Math.atan2(target[2] - eye[2], target[0] - eye[0]) * DEG);
      car.push(pose.a * DEG);
    }
    const speeds = list => list.slice(1).map((v, i) => { const d = v - list[i]; return d - 360 * Math.round(d / 360); });
    const jerk = list => { const v = speeds(list); return Math.max(...v.slice(1).map((w, i) => Math.abs(w - v[i]))); };
    const quick = Math.max(...speeds(camera).map(Math.abs));
    console.log(`the camera turns up to ${quick.toFixed(2)} degrees a picture, unevenly by ${jerk(camera).toFixed(3)}, the car by ${jerk(car).toFixed(3)}`);
    assert.ok(quick > 0.1, 'it goes along with the car');
    assert.ok(jerk(camera) < 0.05, `the camera jumps by ${jerk(camera)} degrees`);
    assert.ok(jerk(car) < 0.15, `the car jumps by ${jerk(car)} degrees`);
  }
});
