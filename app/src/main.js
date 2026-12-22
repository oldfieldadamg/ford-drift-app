// Puts the game together: physics, picture, controls and save.
import { CARS, choose, trackAfter } from './core/choose.js';
import { firstDefaults, isIOS, isPhone, wantsTouch } from './core/device.js';
import { blockZoom, goFull, wantsHomeScreenTip } from './core/fullscreen.js';
import { openGhosts } from './core/ghosts.js';
import { loadCar, loadSettings, loadTrack } from './core/load.js';
import { createLoop } from './core/loop.js';
import { endRun } from './core/results.js';
import { openSave } from './core/save.js';
import { listSavedCars } from './core/saved-cars.js';
import { createGamepad } from './input/gamepad.js';
import { mergeInput, stagingInput } from './input/input.js';
import { createKeyboard } from './input/keyboard.js';
import { createTilt } from './input/tilt.js';
import { createTouch } from './input/touch.js';
import { WFINS } from './physics/car-data.js';
import { createSim } from './physics/sim.js';
import { v30WallHit } from './physics/touge.js';
import { elevAt } from './physics/terrain.js';
import { CAMERAS, cameraKey, moveCamera, nextCamera, savedCamera } from './render/camera.js';
import { createCar } from './render/car.js';
import { createMarks, createSmoke } from './render/effects.js';
import { carMaterials } from './render/materials.js';
import { blendPose, readPose } from './render/pose.js';
import { createRain } from './render/rain.js';
import { createRenderer } from './render/renderer.js';
import { createSharpness, mostSharp } from './render/sharpness.js';
import { createRivals } from './rivals.js';
import { createHud } from './ui/hud.js';
import { createPanel } from './ui/panel.js';
import { createPhoneSettings, createPicker } from './ui/picker.js';
import { loadSigns } from './world/signs.js';
import { createSurfaces } from './world/surface.js';
import { THEMES } from './world/themes.js';
import { createTrack, trackMaterials } from './world/track.js';
import { lampPower, skyFor } from './world/weather.js';

const at = id => document.getElementById(id);
const hud = createHud(document.body), touchRoot = at('touch'), fpsBox = at('fps');
let press = {}; // what the buttons and keys do; filled in once the game has loaded
const does = name => press[name]?.();
const panel = createPanel(at('shade'), does);

function browserStorage() { try { return window.localStorage; } catch { return undefined; } } // some browsers block it
const nextFrame = () => new Promise(done => requestAnimationFrame(() => setTimeout(done)));

async function start() {
  panel.show({ title: 'Loading' });
  const file = openSave(browserStorage()), ghosts = openGhosts(browserStorage()), saved = await listSavedCars(Object.keys(CARS)), first = choose(location.search, file.data, saved);
  const [signs, files] = await Promise.all([loadSigns(), loadTrack(first.track)]);
  const canvas = document.querySelector('canvas'), renderer = createRenderer(canvas), rain = createRain(canvas);
  const surfaces = createSurfaces(), materials = trackMaterials(surfaces, signs), marks = createMarks(), smoke = createSmoke(), rivals = createRivals(renderer.scene);
  const kinds = carMaterials(null), own = { car: file.data?.car, wx: file.data?.wx, rally: file.data?.rally }; // the page address may change these for a run, never in the save
  const tilt = createTilt(window, isIOS(window)), touch = createTouch(touchRoot, tilt, does), showFps = new URLSearchParams(location.search).has('fps');
  let car, garage, sim, run, track, hills, before, after, lamps = 0, unsaved = false, paused = true, camera, chosen, ended, noTilt = false, tiltCheck;
  const events = {
    toast: hud.toast, note: hud.note, mark: marks.add,
    save() { unsaved = true; },
    ghost: d => ghosts.store(d.key, d.ghost),
    finish: d => { ended = d; }, // shown after this step, in frame()
    error: d => console.error(d.error),
  };
  const opts = () => (noTilt ? { ...sim.save.opts, steerMode: 'stick' } : sim.save.opts);
  const tilting = () => touch.on && opts().steerMode === 'tilt';

  /** Loads a car and a track and starts a run. choice: from choose(). If anything fails, the last run is still there. */
  async function open(choice, files) {
    paused = true;
    panel.show({ title: 'Loading' });
    const same = garage?.id === choice.car, [{ colliders, tracks }, { settings, model }] = await Promise.all([files || loadTrack(choice.track), same ? garage : loadCar(choice.car, { saved: Object.hasOwn(saved, choice.car) })]);
    await nextFrame(); // "Loading" shows before the busy part
    const save = { ...(sim ? sim.save : { ...file.data, opts: firstDefaults(file.data?.opts, isPhone(window)) }), wx: choice.weather, rally: { ...own.rally } };
    if (choice.track === 'offroad') save.rally[choice.car] = true; // road cars are not allowed there without the kit
    save.gm = { ...save.gm, tandem: choice.mode === 'tandem' };
    const { botCars, dOpp } = save.gm, more = await loadSettings(choice.mode === 'race' && botCars === 'mixed' ? Object.keys(CARS) : choice.mode === 'drag' && Object.hasOwn(CARS, dOpp) ? [dOpp] : []);
    const next = createSim({ save, colliders, tracks, ghost: ghosts.load, cars: { ...more, ...(settings && { [choice.car]: settings }) }, onEvent: (type, d) => events[type]?.(d) });
    const start = { car: choice.car, track: choice.track, mode: choice.mode === 'tandem' ? 'drift' : choice.mode }, now = same ? garage : { id: choice.car, settings, model, own: Object.hasOwn(saved, choice.car) };
    next.start(start);
    await rivals.prepare(next, now);
    if (!same) {
      const made = createCar(model, kinds);
      if (car) { renderer.scene.remove(car.group); car.dispose(); }
      renderer.scene.add((car = made).group);
      garage = now;
    }
    [sim, run, chosen] = [next, start, choice];
    if (track) { renderer.scene.remove(track.group); track.dispose(); }
    const T = sim.track, sky = skyFor(THEMES[T.theme], choice.weather);
    track = createTrack({ key: choice.track, track: T, pad: sim.pad, zones: start.mode === 'drift' && sim.save.opts.zones !== false }, materials);
    renderer.scene.add(track.group);
    hills = T.elev && { height: (x, y) => elevAt(T, x, y), wall: (x, h, y) => v30WallHit(T, x, h, y) };
    const env = renderer.setSky(sky);
    kinds.setEnv(env);
    rivals.setEnv(env);
    surfaces.light(sky, choice.weather.sky === 'rain' ? 1 : 0);
    lamps = lampPower(choice.weather);
    camera = savedCamera(sim.save.opts, start.mode);
    begin();
  }
  function begin() {
    sim.cam.pull = 1;
    const { look, paint, ride, builtin } = sim.car;
    car.dress({ look, paint, ride, builtin, finish: WFINS[look.wFin]?.[1], clearGlass: !builtin && sim.save.opts.clearGlass !== false });
    marks.clear();
    rivals.begin(sim, garage);
    rivals.prepare(sim, garage).catch(e => console.error(e)); // after RETRY: other bots than last time
    before = readPose(sim.state);
    after = readPose(sim.state);
    tilt.centre();
    ended = undefined;
    controls();
    pause(false);
  }
  /** The phone controls and the readouts around them, after a start or a change of settings. */
  function controls() {
    touch.build({ show: wantsTouch(sim.save.opts, window), opts: opts(), mode: run.mode, clutch: !sim.state.v48off, manual: sim.manual });
    hud.start({ red: sim.redline, opts: sim.save.opts, touch: touch.on, track: sim.track });
    at('phone').hidden = !touch.on;
  }
  function pause(on) {
    paused = on;
    touch.release();
    if (!on) { panel.hide(); checkTilt(); return; }
    panel.show({ title: 'Paused', options: true, names: ['resume', 'restart', 'reset', 'camera', ...(tilting() ? ['centre'] : []), 'finish'], labels: { camera: `CAMERA: ${camera.name}` } });
  }
  function results({ done }) {
    paused = true;
    touch.release();
    const { title, rows, ghost } = endRun(sim.state, sim.track, sim.save, done);
    if (ghost) ghosts.store(ghost.key, ghost.ghost);
    panel.show({ title, facts: rows, names: ['retry', ...(trackAfter(run.track, chosen.mode) ? ['next'] : [])], options: true });
    unsaved = true;
    flush();
  }
  /** Phones may not give readings from the motion sensor. Then the thumb steers, until the player allows it. */
  function checkTilt() {
    clearTimeout(tiltCheck);
    if (!tilting()) return;
    tiltCheck = setTimeout(() => {
      if (paused || tilt.works || !tilting()) return;
      noTilt = true;
      controls();
      hud.toast({ text: 'DRAG TO STEER', color: '#ffb84a' });
      hud.note({ text: 'This phone gave no motion readings, so your thumb steers for now.', secs: 5 });
    }, 2500);
  }
  /** From a tap: full screen and the motion sensor may only be asked for then. */
  async function tapped() {
    if (!touch.on) return;
    const answer = sim.save.opts.steerMode === 'tilt' && tilt.allow(); // before full screen, which can use up the tap
    goFull(window, sim.save.opts);
    await answer;
    if (noTilt && tilt.works) { noTilt = false; tilt.centre(); controls(); }
  }
  function flush() { if (unsaved) { unsaved = false; file.write({ ...sim.save, ...own }); } }
  function restart() { sim.start(run); begin(); }

  press = {
    pause() { if (sim.mode === 'play') pause(!paused); else if (panel.main === 'resume') does('resume'); },
    ok() { if (panel.open) does(panel.main); },
    start() { tapped().then(restart); }, // the run waits for the player's answer about the motion sensor
    resume() { tapped(); if (sim.mode === 'play') pause(false); else restart(); },
    retry() { tapped(); restart(); },
    next() { tapped(); picker.pick('track', trackAfter(run.track, chosen.mode)); },
    restart() { if (panel.open && !panel.main) return; restart(); }, // not while loading
    reset() { sim.reset(); if (paused && panel.main === 'resume') pause(false); },
    finish() { sim.finish(); if (ended) { const d = ended; ended = undefined; results(d); } },
    centre() { tilt.centre(); hud.toast({ text: 'TILT CENTRED' }); if (paused) pause(false); },
    camera() {
      camera = nextCamera(camera);
      sim.save.opts[cameraKey(run.mode)] = camera.id;
      unsaved = true;
      if (paused) { panel.label('camera', `CAMERA: ${camera.name}`); draw(1, 0, performance.now() / 1000); } else hud.toast({ text: `CAMERA: ${camera.name}` });
    },
    up: () => sim.shift(1),
    down: () => sim.shift(-1),
  };
  await open(first, files).catch(e => { // a broken car of the player's own, or an F1 car off-road: start with the Mustang
    if (first.car === 'mustang') throw e;
    console.warn(e);
    return open(Object.assign(first, { car: 'mustang' }), files);
  });
  const ANYTIME = ['pause', 'restart', 'ok', 'camera'];
  const fromKeys = name => { if (panel.open ? ANYTIME.includes(name) && panel.main : name !== 'ok') does(name); };
  const keys = createKeyboard(window, fromKeys), pad = createGamepad(navigator, fromKeys);
  function advance(dt, input) {
    [before, after] = [after, before];
    sim.step(dt, input);
    readPose(sim.state, after);
    rivals.read();
  }
  const loop = createLoop(dt => {
    const thumbs = touch.read(), staging = sim.state.dg && sim.state.dg.left == null && touch.oneBar;
    advance(dt, mergeInput(keys.read(), pad.read(), staging ? stagingInput(thumbs) : thumbs));
  });
  const picker = createPicker(at('pickers'), first, saved, async (choice, what) => {
    try {
      await open(choice);
      if (what === 'car') { own.car = choice.car; unsaved = true; }
      return true;
    } catch (e) {
      if (!e.refused) console.error(e);
      panel.show({
        names: ['resume'], options: true,
        title: e.refused ? 'This car cannot go off-road' : `That ${what === 'car' ? 'car' : 'track'} could not be loaded`,
        detail: e.refused ? 'Pick another car for the Off-Road Park, or go on with the last run.' : Object.hasOwn(saved, choice.car) ? e.message : 'Check the connection and try again, or go on with the last run.',
      });
    }
  });
  createPhoneSettings(at('phone'), () => sim.save.opts, key => {
    unsaved = true;
    if (key === 'steerMode') { noTilt = false; tilt.centre(); tapped(); }
    controls();
  });
  renderer.scene.add(marks.mesh, smoke.mesh);
  const sharp = createSharpness(mostSharp(window.devicePixelRatio, sim.save.opts.res));
  renderer.setRatio(sharp.ratio);
  blockZoom(window, () => touch.on && !paused);
  let upright = window.innerHeight > window.innerWidth;
  window.addEventListener('resize', () => { // not on every change: a phone's address bar must not take the thumbs off the pedals
    if (upright !== (upright = window.innerHeight > window.innerWidth) && touch.on) controls();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (!paused && sim.mode === 'play') pause(true); flush(); } }); // phones may close the page without another word
  fpsBox.hidden = !showFps;

  const pose = {};
  function draw(blend, dt, time) {
    const { state, params, save } = sim;
    blendPose(before, after, blend, pose);
    car.update(pose, { lock: sim.lock, hand: state.hand, boosting: state.boosting, braking: state.braking || state.cd > 0, cgHeight: state._g34?.h || 5 });
    track.update(state);
    smoke.update(state.parts);
    rivals.update(blend, pose);
    hud.update(state, { track: sim.track, save, maxSpeed: params.maxSpeed, others: rivals, view: sim.cam.yaw }, dt);
    surfaces.lamps(lamps, pose, state.car.len);
    surfaces.see(sim.track.theme === 'touge', pose);
    rain.draw(save.wx.sky === 'rain', { speed: Math.min(1.2, state.sp / 500), steer: Math.max(-1, Math.min(1, state.steer || 0)) }, dt);
    const shown = Object.assign({ len: state.car.len, h: state.car.h, maxSpeed: params.maxSpeed, boosting: state.boosting }, pose);
    const view = moveCamera(sim.cam, shown, { camera, zoom: save.opts.zoom, time, hills }, dt);
    view.roll = tilt.horizon(tilting() && !camera.top, opts(), dt);
    renderer.draw(view, [pose.x, pose.z, pose.y]);
  }
  let last;
  function frame(now) {
    requestAnimationFrame(frame); // first, so one bad frame never stops the game
    const seconds = Math.max(0, (now - (last ?? now)) / 1000);
    last = now;
    pad.poll(); // also while paused, for the START button
    if (paused) return;
    draw(loop.advance(seconds), Math.min(seconds, 0.05), now / 1000);
    if (!(sim.state.cd > 2)) renderer.setRatio(sharp.frame(seconds)); // the first second is always slow
    if (showFps) { const { draws, triangles } = renderer.info; fpsBox.textContent = `${Math.round(sharp.fps)} fps, sharpness ${sharp.ratio.toFixed(2)}, ${draws} draws, ${Math.round(triangles / 1000)}k triangles`; }
    if (ended) { const d = ended; ended = undefined; results(d); return; }
    flush();
  }
  window.addEventListener('pagehide', flush);
  if (location.hash === '#test') { // for tools/drive-next.mjs
    window.game = {
      get sim() { return sim; }, get paused() { return paused; }, set camera(id) { camera = CAMERAS.find(c => c.id === id); }, renderer, sharp, touch, pause, open,
      /** Shows the phone controls of another mode or gearbox. */
      layout(mode, manual = false) {
        const { state, track } = sim, all = { ...state, gm: mode, noScore: mode !== 'drift', lap: state.lap || { n: 0, t: 0 }, rt: 0, pad: false, t: 90, bots: [], posN: 3, laps: 3, rp: { lap: 0 } };
        if (mode === 'drag') Object.assign(all, { dg: { dn: '1/4 mile', clk: 2, stageT: 1, amb: 3, green: 4, ft: 1320, half: 26, left: null } });
        if (mode === 'drift') Object.assign(all, { v39: { on: true, tan: 12, gap: 180, b: { state: 'go' } }, za: { z: { k: 1, clips: [1, 2] }, cl: [], td: 0 } });
        if (mode === 'ta') all.track = 'offroad'; // with the slope readout
        touch.build({ show: true, opts: sim.save.opts, mode, manual });
        hud.start({ red: 7000, opts: sim.save.opts, touch: true, track: { ...track, pad: false, dragStrip: mode === 'drag' } });
        hud.update(all, { track: { ...track, dragStrip: mode === 'drag' }, save: sim.save, maxSpeed: 800, others: { dots: [] } }, 1);
      },
      drawOnce: () => draw(1, 0, 0),
      /** Drives this many seconds without drawing, then draws one picture. driver(sim) gives the input. */
      async advance(seconds, driver) {
        for (let k = 0; k < seconds * 120 && sim.mode === 'play'; k++) advance(1 / 120, driver(sim));
        await new Promise(done => setTimeout(done, 500)); // a ghost may still be loading
        for (let k = 0; k < 60; k++) draw(1, 0.02, 0); // the camera settles
        return renderer.info;
      },
      /** Puts the car on the road at this share of the lap, with the other cars just ahead, and draws one picture. */
      look(share) {
        const { state, track: T } = sim, i = Math.floor(share * (T.pts.length - 9)) + 4, [x, y] = T.pts[i], a = Math.atan2(T.tan[i][1], T.tan[i][0]);
        Object.assign(state, { x, y, a, z: null, vx: 0, vy: 0, gi: i });
        sim.step(1 / 240);
        const all = state.dg?.opp ? [state.dg.opp] : state.bots;
        all.forEach((b, k) => { const j = (i + 3 + 2 * k) % (T.pts.length - 1), p = T.pts[j], n = T.nrm[j], s = (k % 2 ? 1 : -1) * T.width * 0.2; Object.assign(b, { x: p[0] + n[0] * s, y: p[1] + n[1] * s, a: Math.atan2(T.tan[j][1], T.tan[j][0]), i: j }); });
        rivals.begin(sim, garage);
        Object.assign(sim.cam, { yaw: a, pull: 1 });
        before = readPose(state);
        after = readPose(state);
        for (let k = 0; k < 40; k++) moveCamera(sim.cam, { ...after, len: 52, maxSpeed: 1 }, { camera, hills }, 0.05); // let the camera settle
        draw(1, 0, 0);
        return renderer.info;
      },
    };
  }
  if (touch.on) { // phones only allow full screen and the motion sensor after a tap
    pause(true);
    const tip = wantsHomeScreenTip(window, sim.save.opts);
    if (tip) { sim.save.opts.a2hs = 1; unsaved = true; }
    draw(1, 0, 0);
    panel.show({ title: 'Ready to drive', names: ['start'], options: true, detail: tip ? 'For full screen without the browser\u2019s bars: tap Share, then Add to Home Screen, and open the game from its new icon.' : '' });
  }
  requestAnimationFrame(frame);
}

start().catch(e => {
  console.error(e);
  panel.show({ title: 'The game could not start', detail: 'This browser may be too old, or the download was cut off. Reload to try again.' });
});
