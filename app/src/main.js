// Puts the game together: physics, picture, keys and save.
import { CARS, choose } from './core/choose.js';
import { loadCar, loadTrack } from './core/load.js';
import { createLoop } from './core/loop.js';
import { openSave } from './core/save.js';
import { listSavedCars } from './core/saved-cars.js';
import { createKeyboard } from './input/keyboard.js';
import { WFINS } from './physics/car-data.js';
import { createSim } from './physics/sim.js';
import { v30WallHit } from './physics/touge.js';
import { elevAt } from './physics/terrain.js';
import { CAMERAS, moveCamera } from './render/camera.js';
import { createCar } from './render/car.js';
import { createMarks, createSmoke } from './render/effects.js';
import { carMaterials } from './render/materials.js';
import { blendPose, readPose } from './render/pose.js';
import { createRain } from './render/rain.js';
import { createRenderer } from './render/renderer.js';
import { createHud } from './ui/hud.js';
import { createPicker } from './ui/picker.js';
import { loadSigns } from './world/signs.js';
import { createSurfaces } from './world/surface.js';
import { THEMES } from './world/themes.js';
import { createTrack, trackMaterials } from './world/track.js';
import { lampPower, skyFor } from './world/weather.js';

const hud = createHud(document.body);

function browserStorage() { try { return window.localStorage; } catch { return undefined; } } // some browsers block it
const nextFrame = () => new Promise(done => requestAnimationFrame(() => setTimeout(done)));

async function start() {
  hud.cover('Loading');
  const file = openSave(browserStorage()), saved = await listSavedCars(Object.keys(CARS)), first = choose(location.search, file.data, saved);
  const [signs, files] = await Promise.all([loadSigns(), loadTrack(first.track)]);
  const canvas = document.querySelector('canvas'), renderer = createRenderer(canvas), rain = createRain(canvas);
  const surfaces = createSurfaces(), materials = trackMaterials(surfaces, signs), marks = createMarks(), smoke = createSmoke();
  const kinds = carMaterials(null), own = { car: file.data?.car, wx: file.data?.wx, rally: file.data?.rally }; // the page address may change these for a run, never in the save
  let car, garage, sim, run, track, hills, before, after, lamps = 0, unsaved = false, paused = true, camera;
  const events = {
    toast: hud.toast, note: hud.note, mark: marks.add,
    save() { unsaved = true; },
    error: d => console.error(d.error),
  };

  /** Loads a car and a track and starts a run. choice: from choose(). If anything fails, the last run is still there. */
  async function open(choice, files) {
    paused = true;
    hud.cover('Loading');
    const same = garage?.id === choice.car, [{ colliders, tracks }, { settings, model }] = await Promise.all([files || loadTrack(choice.track), same ? garage : loadCar(choice.car, { saved: Object.hasOwn(saved, choice.car) })]);
    await nextFrame(); // "Loading" shows before the busy part
    const save = { ...(sim ? sim.save : file.data), wx: choice.weather, rally: { ...own.rally } };
    if (choice.track === 'offroad') save.rally[choice.car] = true; // road cars are not allowed there without the kit
    const next = createSim({ save, colliders, tracks, cars: settings ? { [choice.car]: settings } : {}, onEvent: (type, d) => events[type]?.(d) });
    const start = { car: choice.car, track: choice.track, mode: choice.mode };
    next.start(start);
    if (!same) {
      const made = createCar(model, kinds);
      if (car) { renderer.scene.remove(car.group); car.dispose(); }
      renderer.scene.add((car = made).group);
      garage = { id: choice.car, settings, model };
    }
    [sim, run] = [next, start];
    if (track) { renderer.scene.remove(track.group); track.dispose(); }
    const T = sim.track, sky = skyFor(THEMES[T.theme], choice.weather);
    track = createTrack({ key: choice.track, track: T, pad: sim.pad, zones: choice.mode === 'drift' && sim.save.opts.zones !== false }, materials);
    renderer.scene.add(track.group);
    hills = T.elev && { height: (x, y) => elevAt(T, x, y), wall: (x, h, y) => v30WallHit(T, x, h, y) };
    kinds.setEnv(renderer.setSky(sky));
    surfaces.light(sky, choice.weather.sky === 'rain' ? 1 : 0);
    lamps = lampPower(choice.weather);
    camera = CAMERAS.find(c => c.id === sim.save.opts.camDr) || CAMERAS[0]; // camDr: the live game's camera choice for Drift
    begin();
  }
  function begin() {
    sim.cam.pull = 1;
    const { look, paint, ride, builtin } = sim.car;
    car.dress({ look, paint, ride, builtin, finish: WFINS[look.wFin]?.[1], clearGlass: !builtin && sim.save.opts.clearGlass !== false });
    marks.clear();
    before = readPose(sim.state);
    after = readPose(sim.state);
    pause(false);
  }
  function pause(on) { paused = on; hud.cover(on && 'Paused', 'Esc to go on'); }
  function flush() { if (unsaved) { unsaved = false; file.write({ ...sim.save, ...own }); } }

  const press = {
    pause: () => pause(!paused),
    restart() { sim.start(run); begin(); },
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
  await open(first, files).catch(e => { // a broken car of the player's own, or an F1 car off-road: start with the Mustang
    if (first.car === 'mustang') throw e;
    console.warn(e);
    return open(Object.assign(first, { car: 'mustang' }), files);
  });
  const keys = createKeyboard(window, name => { if (!paused || name === 'pause' || name === 'restart') press[name](); });
  const loop = createLoop(dt => {
    [before, after] = [after, before];
    sim.step(dt, keys.read());
    readPose(sim.state, after);
  });
  createPicker(document.querySelector('[data-hud="picker"]'), first, saved, async (choice, what) => {
    try {
      await open(choice);
      if (what === 'car') { own.car = choice.car; unsaved = true; }
      return true;
    } catch (e) {
      if (e.refused) hud.cover('This car cannot go off-road', 'Esc goes back to the last run. Pick another car for the Off-Road Park.');
      else {
        console.error(e);
        hud.cover(`That ${what === 'car' ? 'car' : 'track'} could not be loaded`, `Esc goes back to the last run. ${Object.hasOwn(saved, choice.car) ? e.message : 'Check the connection and try again.'}`);
      }
    }
  });
  renderer.scene.add(marks.mesh, smoke.mesh);

  const pose = {};
  function draw(blend, dt, time) {
    const { state, params, save } = sim;
    blendPose(before, after, blend, pose);
    car.update(pose, { lock: sim.lock, hand: state.hand, braking: state.braking || state.cd > 0, cgHeight: state._g34?.h || 5 });
    track.update(state);
    smoke.update(state.parts);
    hud.update(state);
    surfaces.lamps(lamps, pose, state.car.len);
    surfaces.see(sim.track.theme === 'touge', pose);
    rain.draw(save.wx.sky === 'rain', { speed: Math.min(1.2, state.sp / 500), steer: Math.max(-1, Math.min(1, state.steer || 0)) }, dt);
    const shown = Object.assign({ len: state.car.len, h: state.car.h, maxSpeed: params.maxSpeed, boosting: state.boosting }, pose);
    renderer.draw(moveCamera(sim.cam, shown, { camera, zoom: save.opts.zoom, time, hills }, dt), [pose.x, pose.z, pose.y]);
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
  if (location.hash === '#test') { // for tools/drive-next.mjs
    window.game = {
      get sim() { return sim; }, renderer, pause, open, drawOnce: () => draw(1, 0, 0),
      /** Puts the car on the road at this share of the lap and draws one picture. */
      look(share) {
        const { state, track: T } = sim, i = Math.floor(share * (T.pts.length - 9)) + 4, [x, y] = T.pts[i], a = Math.atan2(T.tan[i][1], T.tan[i][0]);
        Object.assign(state, { x, y, a, z: null, vx: 0, vy: 0, gi: i });
        sim.step(1 / 240);
        Object.assign(sim.cam, { yaw: a, pull: 1 });
        before = readPose(state);
        after = readPose(state);
        for (let k = 0; k < 40; k++) moveCamera(sim.cam, { ...after, len: 52, maxSpeed: 1 }, { camera, hills }, 0.05); // let the camera settle
        draw(1, 0, 0);
        return renderer.info;
      },
    };
  }
  requestAnimationFrame(frame);
}

start().catch(e => {
  console.error(e);
  hud.cover('The game could not start', 'This browser may be too old, or the download was cut off. Reload to try again.');
});
