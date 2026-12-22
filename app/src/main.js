// Puts the game together: physics, picture, keys and save.
import { loadMustang, loadSkidPad } from './core/load.js';
import { createLoop } from './core/loop.js';
import { openSave } from './core/save.js';
import { createKeyboard } from './input/keyboard.js';
import { createSim } from './physics/sim.js';
import { CAMERAS, moveCamera } from './render/camera.js';
import { createCar } from './render/car.js';
import { createMarks, createSmoke } from './render/effects.js';
import { blendPose, readPose } from './render/pose.js';
import { createRenderer } from './render/renderer.js';
import { createHud } from './ui/hud.js';
import { createTrack } from './world/track.js';

const RUN = { car: 'mustang', track: 'skid', mode: 'drift' }; // the only one until slices 3 and 4
const hud = createHud(document.body);

function browserStorage() { try { return window.localStorage; } catch { return undefined; } } // some browsers block it

async function start() {
  hud.cover('Loading');
  const [model, skid] = await Promise.all([loadMustang(), loadSkidPad()]);
  const renderer = createRenderer(document.querySelector('canvas'));
  const file = openSave(browserStorage()), marks = createMarks(), smoke = createSmoke();
  let unsaved = false, paused = false;
  const events = {
    toast: hud.toast, note: hud.note, mark: marks.add,
    save() { unsaved = true; },
    error: d => console.error(d.error),
  };
  const sim = createSim({ save: file.data, colliders: { skid }, onEvent: (type, d) => events[type]?.(d) });
  const car = createCar(model, renderer.env);
  let track, before, after;

  function restart() {
    sim.start(RUN);
    if (!track) renderer.scene.add((track = createTrack({ track: sim.track, pad: sim.pad, colliders: skid })).group);
    car.setPaint(sim.save.color);
    marks.clear();
    before = readPose(sim.state);
    after = readPose(sim.state);
    pause(false);
  }
  function pause(on) { paused = on; hud.cover(on && 'Paused', 'Esc to go on'); }
  function flush() { if (unsaved) { unsaved = false; file.write(sim.save); } }

  let camera = CAMERAS.find(c => c.id === sim.save.opts.camDr) || CAMERAS[0]; // camDr: the live game's camera choice for Drift
  const press = {
    pause: () => pause(!paused),
    restart,
    reset: () => sim.reset(),
    camera() {
      camera = CAMERAS[(CAMERAS.indexOf(camera) + 1) % CAMERAS.length];
      sim.save.opts.camDr = camera.id;
      unsaved = true;
      hud.toast({ text: `CAMERA: ${camera.name}` });
    },
    up: () => sim.shift(1),
    down: () => sim.shift(-1),
  };
  const keys = createKeyboard(window, name => { if (!paused || name === 'pause' || name === 'restart') press[name](); });
  const loop = createLoop(dt => {
    [before, after] = [after, before];
    sim.step(dt, keys.read());
    readPose(sim.state, after);
  });

  restart();
  renderer.scene.add(car.group, marks.mesh, smoke.mesh);

  const pose = {};
  function draw(blend, dt, time) {
    const { state, params, save } = sim;
    blendPose(before, after, blend, pose);
    car.update(pose, { lock: sim.lock, hand: state.hand, braking: state.braking || state.cd > 0, cgHeight: state._g34?.h || 5 });
    track.update(state);
    smoke.update(state.parts);
    hud.update(state);
    const shown = Object.assign({ len: state.car.len, h: state.car.h, maxSpeed: params.maxSpeed, boosting: state.boosting }, pose);
    renderer.draw(moveCamera(sim.cam, shown, { camera, zoom: save.opts.zoom, time }, dt), [pose.x, pose.z, pose.y]);
  }
  let last;
  function frame(now) {
    requestAnimationFrame(frame); // first, so one bad frame never stops the game
    const seconds = Math.max(0, (now - (last ?? now)) / 1000);
    last = now;
    if (paused) return;
    draw(loop.advance(seconds), Math.min(seconds, 0.05), now / 1000);
    flush();
  }
  window.addEventListener('pagehide', flush);
  if (location.hash === '#test') window.game = { sim, renderer, pause, draw }; // for tools/drive-next.mjs
  requestAnimationFrame(frame);
}

start().catch(e => {
  console.error(e);
  hud.cover('The game could not start', 'This browser may be too old, or the download was cut off. Reload to try again.');
});
