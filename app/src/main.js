// Puts the game together: physics, picture, controls, menu and save.
import { CARS, choose, namesRun, trackAfter } from './core/choose.js';
import { firstDefaults, isIOS, isPhone, wantsTouch } from './core/device.js';
import { blockZoom, goFull, wantsHomeScreenTip } from './core/fullscreen.js';
import { openGhosts } from './core/ghosts.js';
import { loadCar, loadSettings, loadTrack } from './core/load.js';
import { createLoop } from './core/loop.js';
import { endRun } from './core/results.js';
import { SAVE_KEY, openSave } from './core/save.js';
import { listSavedCars } from './core/saved-cars.js';
import { VERSION } from './core/version.js';
import { createGamepad } from './input/gamepad.js';
import { mergeInput, stagingInput } from './input/input.js';
import { createKeyboard } from './input/keyboard.js';
import { createTilt } from './input/tilt.js';
import { createTouch } from './input/touch.js';
import { createSim } from './physics/sim.js';
import { cameraKey, moveCamera, nextCamera, savedCamera } from './render/camera.js';
import { blendPose, readPose } from './render/pose.js';
import { createSharpness, mostSharp } from './render/sharpness.js';
import { createShowroom } from './render/showroom.js';
import { createRivals } from './rivals.js';
import { createStage } from './stage.js';
import { ask } from './ui/ask.js';
import { createFocus } from './ui/focus.js';
import { createHud } from './ui/hud.js';
import { createLiveTuning, createMenu } from './ui/menu.js';
import { createPanel } from './ui/panel.js';
import { whatsNew } from './ui/settings.js';
import { loadSigns } from './world/signs.js';

const at = id => document.getElementById(id);
const hud = createHud(document.body), fpsBox = at('fps');
let press = {}; // what the buttons and keys do; filled in once the game has loaded
const does = name => press[name]?.();
const panel = createPanel(at('shade'), does);
const PARKED = 'skid', TIP = 'For full screen without the browser\u2019s bars: tap Share, then Add to Home Screen, and open the game from its new icon.';

function browserStorage() { try { return window.localStorage; } catch { return undefined; } } // some browsers block it
const nextFrame = () => new Promise(done => requestAnimationFrame(() => setTimeout(done)));

async function start() {
  panel.show({ title: 'Loading' });
  const file = openSave(browserStorage()), { cars: own, broken } = await listSavedCars(Object.keys(CARS));
  const choice = choose(location.search, file.data, own), direct = namesRun(location.search); // direct: straight into the run that the page address names
  const [signs, files, shipped, firstCar] = await Promise.all([loadSigns(), loadTrack(direct ? choice.track : PARKED), loadSettings(), loadCar(choice.car, Object.hasOwn(own, choice.car)).catch(e => { if (choice.car === 'mustang') throw e; console.info(e); })]);
  const cars = { ...shipped, ...own }, stage = createStage(document.querySelector('canvas'), signs), { renderer, marks } = stage, rivals = createRivals(renderer.scene, own);
  const tilt = createTilt(window, isIOS(window)), touch = createTouch(at('touch'), tilt, does), showFps = new URLSearchParams(location.search).has('fps');
  const lent = { car: file.data?.car, track: file.data?.track, wx: file.data?.wx, rally: file.data?.rally, gm: { mode: file.data?.gm?.mode, tandem: file.data?.gm?.tandem } }; // the page address may change these, but not in the save
  let sim, run, shown, camera, sharp, drawn = '', free = direct, picking = 0; // run: the choice that is being driven. shown: { id, model } of the car on the screen
  let before, after, unsaved = false, paused = true, ended, noTilt = false, tiltCheck, gone = false;
  const ghosts = openGhosts(browserStorage(), () => !sim?.save.ownGhosts);
  const events = {
    toast: hud.toast, note: hud.note, mark: marks.add,
    save() { unsaved = true; },
    ghost: d => ghosts.store(d.key, d.ghost),
    finish: d => { ended = d; }, // shown after this step, in frame()
    error: d => console.error(d.error),
  };
  const opts = () => (noTilt ? { ...sim.save.opts, steerMode: 'stick' } : sim.save.opts);
  const thumbs = () => wantsTouch(sim.save.opts, window), tilting = () => touch.on && opts().steerMode === 'tilt';
  const newSim = (save, data) => createSim({ save, ...data, cars, ghost: ghosts.load, onEvent: (type, d) => events[type]?.(d) });
  const trackLook = o => `${o.zones !== false} ${o.props !== false}`; // settings that change what is built
  const light = env => rivals.setEnv(env);

  async function showCar(id, loaded) {
    if (shown?.id === id) return;
    const { model } = loaded || await loadCar(id, Object.hasOwn(own, id));
    stage.setCar(model);
    shown = { id, model };
  }
  /** Loads a car and a track and starts a run. If anything fails, everything is still as it was. */
  async function open(want, files) {
    paused = true;
    panel.show({ title: 'Loading' });
    const [data, model] = await Promise.all([files || loadTrack(want.track), shown?.id === want.car ? shown : loadCar(want.car, Object.hasOwn(own, want.car)).then(c => ({ id: want.car, model: c.model }))]);
    await nextFrame(); // "Loading" shows before the busy part
    const save = { ...sim.save, wx: { ...want.weather }, gm: { ...sim.save.gm, tandem: want.mode === 'tandem' } };
    if (free && want.track === 'offroad') save.rally = { ...save.rally, [want.car]: 1 }; // an address always works; from the menu the kit has to be bought
    const next = newSim(save, data);
    next.start({ car: want.car, track: want.track, mode: want.mode === 'tandem' ? 'drift' : want.mode });
    await rivals.prepare(next, model);
    await showCar(want.car, model);
    [sim, run] = [next, { ...want, weather: { ...want.weather } }];
    Object.assign(choice, want);
    drawn = trackLook(save.opts);
    light(stage.setTrack(sim, want.track, want.weather, sim.state.gm === 'drift' && save.opts.zones !== false));
    begin();
  }
  function begin() {
    sim.cam.pull = 1;
    stage.dress(sim);
    marks.clear();
    rivals.begin(sim, shown);
    rivals.prepare(sim, shown).catch(e => console.error(e)); // after RETRY: other bots than last time
    before = readPose(sim.state);
    after = readPose(sim.state);
    tilt.centre();
    ended = undefined;
    drive();
  }
  /** Out of the menu or a panel and onto the road. */
  function drive() {
    menu.hide();
    document.body.classList.remove('inmenu');
    rivals.visible = true;
    camera = savedCamera(sim.save.opts, sim.state.gm);
    controls();
    pause(false);
  }
  /** The phone controls and the readouts around them, after a start or a change of settings. */
  function controls() {
    touch.build({ show: thumbs(), opts: opts(), mode: sim.state.gm, clutch: !sim.state.v48off, manual: sim.manual });
    hud.start({ red: sim.redline, opts: sim.save.opts, touch: touch.on, track: sim.track });
  }
  function pause(on) {
    paused = on;
    live.toggle(false);
    touch.release();
    if (!on) { panel.hide(); checkTilt(); return; }
    panel.show({ title: 'Paused', names: ['resume', 'restart', 'reset', 'camera', ...(tilting() ? ['centre'] : []), 'tune', 'settings', 'finish', 'menu'], labels: { camera: `CAMERA: ${camera.name}` } });
  }
  function results({ done }) {
    paused = true;
    live.toggle(false);
    touch.release();
    const { title, rows, ghost } = endRun(sim.state, sim.track, sim.save, done);
    if (ghost) ghosts.store(ghost.key, ghost.ghost);
    panel.show({ title, facts: rows, names: ['retry', ...(afterThis() ? ['next'] : []), 'garage', 'menu'] });
    unsaved = true;
    flush();
  }
  /** The next track with this race type that the car may drive. */
  function afterThis() {
    let t = run.track;
    do t = trackAfter(t, run.mode); while (t && t !== run.track && sim.garage.allowed(t) !== 'yes');
    return t === run.track ? undefined : t;
  }
  /** The menu, over the car where it stands. A run that is not over waits there. */
  function toMenu(page) {
    paused = true;
    ended = undefined;
    touch.release();
    live.toggle(false);
    if ('rally' in lent) { sim.save.rally = { ...lent.rally }; delete lent.rally; }
    free = false;
    sim.leave();
    if (sim.state.over) park();
    rivals.visible = false;
    document.body.classList.add('inmenu');
    panel.hide();
    menu.show(page);
    menu.focusStart();
  }
  function park() { sim.park({ car: choice.car, track: sim.state.track }); marks.clear(); }

  const menu = createMenu(at('menu'), {
    get sim() { return sim; }, choice, own: Object.keys(own), broken, show: page => menu.show(page),
    get canResume() { return !!run && !sim.state.over && ['car', 'track', 'mode'].every(k => run[k] === choice[k]) && ['sky', 'tod'].every(k => run.weather[k] === choice.weather[k]) && sim.garage.allowed(run.track) === 'yes'; },
    pick(change) {
      Object.assign(choice, change);
      sim.choose(change);
      if (change.track) { delete lent.track; loadTrack(change.track).catch(() => {}); } // START is quicker this way
      if (change.mode) delete lent.gm;
      if (change.weather) { delete lent.wx; light(stage.setLight(sim, change.weather)); }
      unsaved = true;
    },
    async pickCar(id) {
      const mine = ++picking;
      menu.busy = true;
      try {
        const loaded = shown.id === id ? shown : await loadCar(id, Object.hasOwn(own, id));
        if (mine !== picking) return;
        await showCar(id, loaded);
        choice.car = id;
        sim.choose({ car: id });
        delete lent.car;
        if (sim.state.over) park();
        stage.dress(sim);
        unsaved = true;
      } catch (e) {
        console.info(e);
        if (mine === picking) ask({ title: 'That car could not be loaded', detail: Object.hasOwn(own, id) ? e.message : 'Check the connection and try again.', cancel: '' });
      }
      if (mine === picking) { menu.busy = false; menu.redraw(); }
    },
    changed() { unsaved = true; },
    dressed() { stage.dress(sim); },
    set(key, value, now) {
      sim.save.opts[key] = value;
      unsaved = true;
      if (now === 'numbers') sim.choose({});
      if (now === 'sharpness') setSharpness();
      if (key === 'steerMode') { noTilt = false; tilt.centre(); }
    },
    async start() {
      const allowed = sim.garage.allowed(choice.track);
      if (allowed !== 'yes') { menu.show('garage'); menu.reveal(allowed === 'kit' ? 'kit' : 'car-q'); return; }
      menu.busy = true; // one press is one start
      await tapped(); // the run waits for the player's answer about the motion sensor
      for (const k of Object.keys(lent)) delete lent[k];
      const q = new URLSearchParams(location.search);
      for (const k of ['car', 'track', 'mode', 'sky', 'tod']) q.delete(k); // the address stops deciding
      history.replaceState(null, '', `${location.pathname}${q.size ? `?${q}` : ''}${location.hash}`);
      await open({ ...choice }).catch(failed);
      menu.busy = false;
    },
    resume() { tapped(); sim.back(); drive(); },
    clearGhosts() { Object.assign(sim.save, { laps: {}, ownGhosts: 1 }); ghosts.clear(); unsaved = true; ask({ title: 'Ghosts and lap records deleted', cancel: '' }); },
    resetAll() { gone = true; browserStorage()?.setItem(SAVE_KEY, JSON.stringify({ seenVer: VERSION })); history.replaceState(null, '', location.pathname + location.hash); location.reload(); },
  });
  const live = createLiveTuning(at('live'), { get sim() { return sim; }, dressed: () => stage.dress(sim) }, () => { if (paused && !panel.open && !menu.open) pause(false); });

  function failed(e) {
    if (!e.refused) console.error(e);
    const words = { title: e.refused ? 'This car cannot go off-road' : 'That could not be loaded', detail: e.refused ? 'Pick another car or track.' : Object.hasOwn(own, choice.car) ? e.message : 'Check the connection and try again.' };
    if (menu.open) { panel.hide(); ask({ ...words, cancel: '' }); } else panel.show({ ...words, names: ['menu'] });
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
    if (!thumbs()) return;
    const answer = sim.save.opts.steerMode === 'tilt' && tilt.allow(); // before full screen, which can use up the tap
    goFull(window, sim.save.opts);
    await answer;
    if (noTilt && tilt.works) { noTilt = false; tilt.centre(); if (!menu.open) controls(); }
  }
  function flush() {
    if (!unsaved || gone) return;
    unsaved = false;
    file.write({ ...sim.save, ...lent, gm: { ...sim.save.gm, ...lent.gm } });
  }
  function restart() {
    if (drawn !== trackLook(sim.save.opts)) { open(run).catch(failed); return; }
    sim.start({ car: run.car, track: run.track, mode: run.mode === 'tandem' ? 'drift' : run.mode });
    begin();
  }
  function setSharpness() { sharp = createSharpness(mostSharp(window.devicePixelRatio, sim.save.opts.res)); renderer.setRatio(sharp.ratio); }

  press = {
    pause() { if (live.open) live.toggle(false); else if (sim.mode === 'play') pause(!paused); else if (panel.main === 'resume') does('resume'); },
    start() { tapped().then(restart); },
    resume() { tapped(); pause(false); },
    retry() { tapped(); restart(); },
    next() { tapped(); open({ ...run, track: afterThis() }).catch(failed); },
    restart() { if (panel.open && !panel.main) return; restart(); }, // not while loading
    reset() { sim.reset(); if (paused && panel.main === 'resume') pause(false); },
    finish() { sim.finish(); if (ended) { const d = ended; ended = undefined; results(d); } },
    centre() { tilt.centre(); hud.toast({ text: 'TILT CENTRED' }); if (paused) pause(false); },
    camera() {
      camera = nextCamera(camera);
      sim.save.opts[cameraKey(sim.state.gm)] = camera.id;
      unsaved = true;
      if (paused) { panel.label('camera', `CAMERA: ${camera.name}`); draw(1, 0, performance.now() / 1000); } else hud.toast({ text: `CAMERA: ${camera.name}` });
    },
    tune() { // on a phone the sliders lie over the pedals, so the run waits
      if (sim.mode !== 'play') return;
      const on = !live.open;
      if (paused && on) pause(false);
      paused = on && touch.on;
      live.toggle(on);
    },
    settings: () => toMenu('settings'), garage: () => toMenu('garage'), menu: () => toMenu('drive'),
    up: () => sim.shift(1),
    down: () => sim.shift(-1),
  };

  sim = newSim({ ...file.data, opts: firstDefaults(file.data?.opts, isPhone(window)) }, files);
  setSharpness();
  if (!firstCar) choice.car = 'mustang';
  await showCar(choice.car, firstCar).catch(e => { console.info(e); choice.car = 'mustang'; return showCar('mustang'); }); // a broken car of the player's own
  if (direct) {
    await open(choice, files).catch(e => { // an F1 car off-road: start with the Mustang
      if (choice.car === 'mustang') throw e;
      console.warn(e);
      return open(Object.assign(choice, { car: 'mustang' }), files);
    });
  } else {
    sim.choose(choice);
    sim.park({ car: choice.car, track: PARKED });
    light(stage.setTrack(sim, PARKED, choice.weather, false));
    stage.dress(sim);
    toMenu('drive');
  }

  const focus = createFocus(window, () => (menu.open ? at('menu') : panel.open ? at('shade') : null)), asking = () => !!document.querySelector('dialog[open]');
  const ANYTIME = ['pause', 'restart', 'camera'];
  const fromKeys = name => {
    if (asking()) return;
    if (menu.open) { if (name === 'pause' && !panel.open) menu.leave(); } else if (!panel.open || (ANYTIME.includes(name) && panel.main)) does(name);
  };
  const onPad = { // in the menu, a panel or a question
    ok() { if (!focus.press()) focus.move('down'); },
    back() { if (!focus.cancel()) fromKeys('pause'); },
    before() { if (menu.open && !asking()) menu.turn(-1); }, after() { if (menu.open && !asking()) menu.turn(1); },
  };
  const keys = createKeyboard(window, fromKeys), pad = createGamepad(navigator, fromKeys, () => menu.open || panel.open || asking(), name => {
    document.body.classList.add('padded'); // shows where the focus is
    if (onPad[name]) onPad[name](); else focus.move(name);
  });
  function advance(dt, input) {
    [before, after] = [after, before];
    sim.step(dt, input);
    readPose(sim.state, after);
    rivals.read();
  }
  const loop = createLoop(dt => {
    const now = touch.read(), staging = sim.state.dg && sim.state.dg.left == null && touch.oneBar;
    advance(dt, mergeInput(keys.read(), pad.read(), staging ? stagingInput(now) : now));
  });
  blockZoom(window, () => touch.on && !paused);
  let upright = window.innerHeight > window.innerWidth;
  window.addEventListener('resize', () => { // not on every change: a phone's address bar must not take the thumbs off the pedals
    if (upright !== (upright = window.innerHeight > window.innerWidth) && touch.on && !menu.open) controls();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (!paused && sim.mode === 'play') pause(true); flush(); } }); // phones may close the page without another word
  fpsBox.hidden = !showFps;

  const pose = {}, showroom = createShowroom(menu.area, window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function draw(blend, dt, time) {
    const { state, params, save } = sim;
    blendPose(before, after, blend, pose);
    rivals.update(blend, pose);
    hud.update(state, { track: sim.track, save, maxSpeed: params.maxSpeed, others: rivals, view: sim.cam.yaw }, dt);
    const seen = Object.assign({ len: state.car.len, h: state.car.h, maxSpeed: params.maxSpeed, boosting: state.boosting }, pose);
    const view = moveCamera(sim.cam, seen, { camera, zoom: save.opts.zoom, time, hills: stage.hills }, dt);
    view.roll = tilt.horizon(tilting() && !camera.top, opts(), dt);
    stage.draw(sim, pose, view, dt);
  }
  function drawMenu(dt) {
    const standing = readPose(sim.state), view = showroom.view(standing, sim.garage.car, { width: window.innerWidth, height: window.innerHeight }, dt);
    if (stage.hills) view.eye[1] = Math.max(view.eye[1], stage.hills.height(view.eye[0], view.eye[2]) + 12);
    stage.draw(sim, standing, view, dt, true);
  }
  let last, waited = 0;
  function frame(now) {
    requestAnimationFrame(frame); // first, so one bad frame never stops the game
    const seconds = Math.max(0, (now - (last ?? now)) / 1000);
    last = now;
    pad.poll(); // also while paused, for the START button
    if (menu.open) {
      waited += seconds;
      if (waited > 1 / 35) { drawMenu(Math.min(waited, 0.1)); waited = 0; } // half as often as a run: a phone stays cool
      flush();
      return;
    }
    if (paused) return;
    draw(loop.advance(seconds), Math.min(seconds, 0.05), now / 1000);
    if (!(sim.state.cd > 2)) renderer.setRatio(sharp.frame(seconds)); // the first second is always slow
    if (showFps) { const { draws, triangles } = renderer.info; fpsBox.textContent = `${Math.round(sharp.fps)} fps, sharpness ${sharp.ratio.toFixed(2)}, ${draws} draws, ${Math.round(triangles / 1000)}k triangles`; }
    if (ended) { const d = ended; ended = undefined; results(d); return; }
    flush();
  }
  window.addEventListener('pagehide', flush);
  if (location.hash === '#test') { // for tools/drive-next.mjs
    const { createTestHooks } = await import('./test-hooks.js');
    window.game = createTestHooks({
      get sim() { return sim; }, get paused() { return paused; }, get choice() { return choice; }, get camera() { return camera; }, set camera(c) { camera = c; }, get sharp() { return sharp; }, get shown() { return shown; },
      renderer, touch, hud, rivals, stage, menu, pause, advance, draw, drawMenu, toMenu,
      open(want) { free = true; return open(want); },
      stand() { before = readPose(sim.state); after = readPose(sim.state); return after; },
    });
  }
  const tip = wantsHomeScreenTip(window, sim.save.opts);
  if (tip) { sim.save.opts.a2hs = 1; unsaved = true; }
  if (direct && touch.on) { // phones only allow full screen and the motion sensor after a tap
    pause(true);
    draw(1, 0, 0);
    panel.show({ title: 'Ready to drive', names: ['start', 'menu'], detail: tip ? TIP : '' });
  }
  requestAnimationFrame(frame);
  if (direct) return;
  const news = file.data && sim.save.seenVer !== VERSION; // not for new players: everything is new to them
  sim.save.seenVer = VERSION;
  unsaved = true;
  if (news) await whatsNew();
  if (tip) await ask({ title: 'Play in full screen', detail: TIP, cancel: '' });
  menu.focusStart();
}

start().catch(e => {
  console.error(e);
  panel.show({ title: 'The game could not start', detail: 'This browser may be too old, or the download was cut off. Reload to try again.' });
});
