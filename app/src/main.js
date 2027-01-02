// Puts the game together: physics, picture, controls, menu and save.
import { CARS, GONE_CARS, HOME, namesRun, weatherFor, withoutRun } from './core/choose.js';
import songFiles from 'virtual:songs';
import { soundDefaults } from './audio/music.js';
import { firstDefaults, isIOS, isPhone, wantsTouch } from './core/device.js';
import { pictureOf } from './core/quality.js';
import { blockZoom, goFull, wantsHomeScreenTip } from './core/fullscreen.js';
import { openGhosts } from './core/ghosts.js';
import { FRESH, dirtKey } from './core/new-grip.js';
import { loadCar, onBytes, loadFor, loadSettings, loadTrack } from './core/load.js';
import { createLoop } from './core/loop.js';
import { endRun } from './core/results.js';
import { openSave } from './core/save.js'; import { OLD_GAME, siteFolder } from './core/site.js';
import { listSavedCars } from './core/saved-cars.js';
import { VERSION } from './core/version.js';
import { mergeInput } from './input/input.js';
import { createTilt } from './input/tilt.js';
import { grabRows } from './input/grab.js';
import { secondFinger } from './input/second-finger.js';
import { createTouch } from './input/touch.js';
import { fillShelves } from './physics/parts.js';
import { createSim } from './physics/sim.js';
import { pace } from './core/pieces.js';
import { grain } from './world/grain.js';
import { newHome, newPlaces, newTypes, opening, pickOf, placeFor, remember, sideOf, suited, trackAfter, typeName, withTrack } from './core/sides.js';
import { CAMERAS, cameraKey, nextCamera, savedCamera } from './render/camera.js';
import { blendPose, readPose } from './render/pose.js';
import { createSharpness, mostSharp } from './render/sharpness.js';
import { createShowroom } from './render/showroom.js';
import { createReplay } from './replaying.js';
import { createKeeping } from './keeping.js';
import { createLostPicture } from './lost-picture.js';
import { createReporting } from './reporting.js';
import { createRivals } from './rivals.js';
import { createBuilding } from './building.js';
import { createConnecting } from './connecting.js';
import { createController } from './controller.js';
import { createCrafting } from './crafting.js';
import { createFriends } from './friends/door.js';
import { createCrawling } from './crawling.js';
import { createShopping } from './shopping.js';
import { liftButton } from './ui/lift-button.js';
import { createSeating } from './seating.js';
import { createCars } from './players-cars.js';
import { createSounds } from './sounds.js';
import { createStage } from './stage.js';
import { createBookends } from './bookends.js';
import { createStarting } from './starting.js';
import { ask } from './ui/ask.js';
import { trackName } from './ui/drive.js';
import { createHud } from './ui/hud.js';
import { createLiveTuning } from './ui/live.js';
import { createLoading } from './ui/loading.js';
import { createMenu } from './ui/menu.js';
import { createFrameRate } from './ui/frame-rate.js';
import { createDenting } from './denting.js';
import { clockOf } from './physics/scrape.js';
import { createNavigation } from './ui/navigate.js';
import { createPanel } from './ui/panel.js';
import { createScale } from './ui/scale.js';
import { whatsNew } from './ui/whats-new.js';
import { loadScenery } from './world/scenery.js';
const at = id => document.getElementById(id);
const hud = createHud(document.body);
const reporting = createReporting({ storage: browserStorage() }); // first of all, to see every error
let press = { report: reporting.open }; // what the buttons and keys do; filled in once the game has loaded
const does = name => press[name]?.();
const panel = createPanel(at('shade'), does), loading = createLoading(at('boot'));
const NOT_HERE = 'Check the connection and try again. If the game was updated while it was open, reload the page: your progress is saved.';
const PARKED = 'skid', TIP = 'For full screen without the browser\u2019s bars: tap Share, then Add to Home Screen, and open the game from its new icon.';

function browserStorage() { try { return window.localStorage; } catch { return undefined; } } // some browsers block it

async function start() {
  loading.take();
  const ghosts = openGhosts(browserStorage(), key => dirtKey(key, file.data?.custom)), file = openSave(browserStorage(), ghosts.clear), saved = await listSavedCars([...Object.keys(CARS), ...GONE_CARS]), own = saved.cars;
  newTypes(file.data); newHome(file.data); newPlaces(location.search, file.data);
  const choice = opening(location.search, file.data, own), direct = namesRun(location.search); // direct: straight into the run that the page address names
  onBytes(share => loading.step(0.5 + share * 0.35, 'Loading the car'));
  setTimeout(grain, 50); // it is needed next, and the page only waits for its files meanwhile
  const [scenery, files, shipped, firstCar] = await Promise.all([loadScenery(), direct ? loadFor(choice, file.data).catch(e => { console.info(e); choice.track = 'skid'; choice.mode = 'drift'; choice.practice = true; return loadTrack('skid'); }) : loadTrack(PARKED), loadSettings(), loadCar(choice.car, Object.hasOwn(own, choice.car), file.data?.lookBy?.[choice.car]?.livery).catch(e => { if (choice.car === 'mustang') throw e; console.info(e); }), fillShelves(file.data)]);
  await loading.step(0.88, 'Building the garage');
  const stage = createStage(document.querySelector('canvas'), scenery), cars = createCars(stage, shipped, saved, id => sim.save.lookBy?.[id]?.livery), { renderer, ground } = stage, rivals = createRivals(renderer.scene, own, renderer.warm, stage.insideOf);
  const tilt = createTilt(window, isIOS(window)), touch = createTouch(at('touch'), tilt, does), rate = createFrameRate(at('fps'), () => sim.save.opts.fps || friends.on, new URLSearchParams(location.search).has('fps'));
  const lent = { car: file.data?.car, track: file.data?.track, wx: file.data?.wx, gm: { mode: file.data?.gm?.mode, tandem: file.data?.gm?.tandem, practice: file.data?.gm?.practice } }; // the page address may change these, but not in the save
  let sim, run, camera, sharp, drawn = '', free = direct, picking = 0, coming, warmed = false, covered = 0; // coming: a run that is being loaded. warmed: the shaders of the menu's pictures are there. covered: pictures drawn behind the start screen, for what else the first ones need. run: the choice that is being driven.
  let before, after, unsaved = false, warned = false, behind = false, paused = true, ended, noTilt = false, tiltCheck, gone = false;
  const sounds = createSounds({ sim: () => sim, friends: () => friends.on, records: () => friends.records, place: () => (menu.open ? 'menu' : replay.open || bookends.now === 'before' ? 'play' : sim.mode === 'over' ? 'over' : paused ? 'pause' : 'play'), shipped: songFiles, hud, changed: () => { unsaved = true; }, redraw: () => { if (menu.open) menu.redraw(); } });
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches; // the player's device asks for less motion
  const keeping = createKeeping({ get sim() { return sim; }, get run() { return run; }, storage: browserStorage(), chase() { game.pick({ car: run.car, track: run.track, weather: run.weather, mode: 'tandem', practice: false }); Object.assign(sim.save.gm, { taped: true, chased: false }); tapped(); open({ ...choice }).catch(failed); } });
  const replay = createReplay({ stage, rivals, sound: sounds.sound, panel, calm });
  const bookends = createBookends({
    get sim() { return sim; }, get run() { return run; }, stage, rivals, get sounds() { return sounds; }, replay, panel, screen: document.querySelector('canvas'), does,
    pose() { blendPose(before, after, 1, pose); rivals.update(1, pose); return pose; }, wait() { paused = true; controller.driving(false); },
    go(way) { pause(false); if (way === 'tune') press.tune(); },
  }, calm);
  const events = {
    toast: hud.toast, note: hud.note, sound: sounds.burst, hit(d) { sounds.hit(d); controller.hit(pad, d); },
    save() { unsaved = true; },
    ghost: d => ghosts.store(d.key, d.ghost),
    struck: d => denting.struck(d),
    finish: d => { ended = d; }, // shown after this step, in frame()
    error: d => console.error(d.error),
  };
  for (const kind of ['mark', 'rut', 'clod']) events[kind] = d => { ground[kind](d); replay.mark(kind, d); };
  const controller = createController({ phone: isPhone(window), running: () => !paused && sim?.mode === 'play', pause: () => pause(true), relay: () => controls(), opts: () => sim.save.opts, hud, wake: sounds.wake });
  const crawling = createCrawling(document.querySelector('canvas'), { get sim() { return sim; }, get camera() { return camera; }, get pad() { return controller.on; }, get look() { return pad.look(); }, stage, touch, hud }, () => !paused);
  const seating = createSeating(document.querySelector('canvas'), { get sim() { return sim; }, get camera() { return camera; }, get waits() { return live?.open; }, touch, hud, cockpit() { take(CAMERAS.find(c => c.cockpit)); }, changed() { unsaved = true; if (paused) draw(1, 0, performance.now() / 1000); }, redraw: () => live.redraw() }, () => !paused || live.open);
  const denting = createDenting({ get sim() { return sim; }, stage, clock: () => clockOf(sim.state) });
  const opts = () => (noTilt ? { ...sim.save.opts, steerMode: 'stick' } : sim.save.opts);
  const thumbs = () => wantsTouch(sim.save.opts, window) && !controller.desk, tilting = () => touch.on && opts().steerMode === 'tilt';
  const newSim = (save, data) => createSim({ save, ...data, cars: cars.all, ghost: ghosts.load, lap: keeping.laps.load, onEvent: (type, d) => events[type]?.(d) });
  const trackLook = o => `${pictureOf(o).lush}`; // what is built differently
  const light = env => rivals.setEnv(env, stage.lamps);
  stage.onMirror = light;

  /** Loads a car and a track and starts a run. If anything fails, everything is still as it was. */
  const open = (...a) => { const mine = coming = {}; pace.hurry = true; return build(...a).finally(() => { if (coming === mine) { coming = undefined; pace.hurry = false; } }); };
  async function build(want, files) {
    paused = true;
    bookends.close();
    panel.show({ title: 'Loading' }); // under the loading screen; it holds back the keys
    await loading.show(want.draft ? 'Test drive' : trackName(want.track, sim), `${CARS[want.car] || own[want.car]?.name || 'Your car'} · ${typeName(want, sim.tracks.good)}`);
    onBytes(share => loading.step(0.1 + share * 0.5));
    const [data, model] = await Promise.all([files || loadFor(want, sim.save), cars.shown?.id === want.car ? cars.shown : cars.load(want.car).then(c => ({ id: want.car, model: c.model })), !want.draft && !free && !want.friends && bookends.load()]);
    await loading.step(0.65, 'Building the track');
    if (want.draft) building.borrow();
    const save = { ...sim.save, wx: { ...want.weather }, gm: { ...sim.save.gm, tandem: want.mode === 'tandem', practice: !!want.practice, ...(want.friends && { plain: true }) } };
    const next = newSim(save, { ...data, drafts: want.draft && { [want.track]: want.draft } });
    next.start({ car: want.car, track: want.track, mode: want.mode === 'tandem' ? 'drift' : want.mode, practice: want.practice });
    if (want.friends) friends.join(next);
    await rivals.prepare(next, model);
    await cars.show(want.car, model);
    [sim, run] = [next, { ...want, weather: { ...want.weather }, counts: !free }]; // counts: a run of an address does not go online
    if (!want.draft && !want.friends) Object.assign(choice, want);
    drawn = trackLook(save.opts);
    light(stage.setTrack(sim, want.track, want.weather, data.world));
    await renderer.warm(share => loading.step(0.85 + share * 0.14)); // one shader after the other, behind the loading screen
    if (savedCamera(save.opts, sim.state.gm).cockpit) await stage.sit(sim);
    warmed = true;
    begin();
    if (!want.draft && !free && !want.friends) bookends.before();
  }
  function begin() {
    bookends.close(); // RETRY from the result
    if (!run.friends) setTimeout(bookends.load, 4000); // for its end; not part of the start download
    sim.cam.pull = 1;
    crawling.begin();
    stage.dress(sim);
    denting.begin();
    ground.clear();
    replay.begin();
    friends.join(sim);
    rivals.begin(sim, cars.shown);
    rivals.prepare(sim, cars.shown).catch(e => console.error(e)); // after RETRY: other bots than last time
    before = stage.settle(sim, readPose(sim.state));
    after = stage.settle(sim, readPose(sim.state));
    tilt.centre();
    ended = undefined;
    drive();
    sounds.begin(stage.crowd);
  }
  /** Out of the menu or a panel and onto the road. */
  function drive() {
    menu.hide();
    at('builder').hidden = true;
    document.body.classList.remove('inmenu');
    rivals.visible = true;
    denting.show(true);
    camera = savedCamera(sim.save.opts, sim.state.gm);
    controls();
    pause(false);
  }
  /** The phone controls and the readouts around them, after a start or a change of settings. */
  function controls() {
    touch.build({ show: thumbs() && !controller.aside, opts: opts(), mode: sim.state.gm, clutch: !sim.state.v48off, manual: sim.manual, low: sim.hasLow, winch: sim.hasWinch, camp: sim.hasCamp });
    hud.start({ red: sim.redline, opts: sim.save.opts, touch: thumbs(), track: sim.track });
  }
  const ghostSays = () => `GHOST: ${!sim.ghost.on ? 'OFF' : sim.state.ghost ? 'ON' : `ON, NO BEST ${sim.track.open ? 'RUN' : 'LAP'} YET`}`;
  function pause(on) {
    paused = on;
    live.toggle(false);
    touch.release();
    controller.driving(!on);
    if (!on) { panel.hide(); checkTilt(); return; }
    loading.done();
    const room = friends.on && friends.panel;
    panel.show({ title: 'Paused', facts: room ? room.facts : [], names: ['resume', ...(room ? room.names : ['restart']), ...(sim.track.park ? ['elsewhere'] : []), 'reset', ...(sim.hasCamp ? ['camp'] : []), 'camera', ...(sim.ghost.can && !room ? ['ghost'] : []), 'radio', ...(tilting() ? ['centre'] : []), ...(keeping.can && !room ? ['keep'] : []), 'tune', ...(camera.cockpit ? ['seat'] : []), 'report', ...(run.draft ? ['builder'] : [])], leave: run.draft ? [] : room ? room.leave : ['finish', 'settings', 'menu'], labels: { ...room?.labels, camera: `CAMERA: ${camera.name}`, ghost: ghostSays(), ...(crawling.camping.on && { camp: 'PACK UP' }) } });
  }
  function results({ done }) {
    paused = true;
    controller.driving(false);
    live.toggle(false);
    touch.release();
    if (run.draft) { building.over({ done }); return; }
    const { title, rows, ghost, short } = endRun(sim.state, sim.track, sim.save, done);
    if (ghost) ghosts.store(ghost.key, ghost.ghost);
    panel.show({ title, facts: rows, names: ['retry', ...(replay.ready ? ['replay'] : []), ...(keeping.can ? ['keep'] : []), ...(afterThis() ? ['next'] : []), 'garage', ...(online.hasBoards(run.track) ? ['boards'] : []), 'report', 'menu'] });
    unsaved = true;
    flush(); // first of all, whatever comes next
    online.finished({ done, counts: run.counts });
    bookends.after(short, [...(afterThis() ? ['next'] : []), 'retry', 'more']);
    unsaved = true;
    flush();
  }
  const afterThis = () => trackAfter(run, sim.tracks.good, t => sim.garage.allowed(t) === 'yes');
  /** The menu, over the car where it stands. A run that is not over waits there. */
  function toMenu(page) {
    robot?.stop();
    replay.close(); // a shared link can come in the middle of one
    bookends.close();
    paused = true;
    ended = undefined;
    touch.release();
    live.toggle(false);
    free = false;
    sim.leave();
    if (sim.state.over) park();
    rivals.visible = false;
    denting.show(false);
    document.body.classList.add('inmenu');
    panel.hide();
    menu.show(page);
    menu.focusStart();
  }
  function park() { sim.park({ car: choice.car, track: sim.state.track }); ground.clear(); }

  /** The car on the empty skid pad, behind the menu. No run waits any more. */
  function onPad() {
    run = undefined;
    sim.choose(choice);
    sim.park({ car: choice.car, track: PARKED });
    light(stage.setTrack(sim, PARKED, choice.weather));
    stage.dress(sim);
  }

  const game = {
    get sim() { return sim; }, choice, build: () => building.builder.show(), edit: id => building.builder.show({ id }), sounds, report: reporting.open, friends: () => friends.show(), get own() { return Object.keys(own); }, broken: cars.broken, get workshop() { return crafting; }, get online() { return online; }, laps: keeping.laps, show: page => menu.show(page), shop: part => menu.shop(part), setup: part => menu.setup(part),
    get canResume() { return !!run && !run.friends && !friends.bar && !sim.state.over && (!sim.state.from || sim.state.from === (sim.save.parkStart || 'camp')) && ['car', 'track', 'mode', 'practice'].every(k => (run[k] || '') === (choice[k] || '')) && ['sky', 'tod'].every(k => run.weather[k] === choice.weather[k]) && (choice.mode !== 'drift' || !choice.practice || !!sim.state.plain === !!sim.save.gm.plain) && sim.garage.allowed(run.track) === 'yes'; },
    pick(change) {
      const sun = (change.mode || change.track) && (change.weather || choice.weather) === choice.weather && weatherFor(choice, change.mode || choice.mode, change.track);
      if (sun && sun !== choice.weather) change = { ...change, weather: sun };
      Object.assign(choice, change);
      sim.choose(change);
      remember(sim, choice);
      if (change.track) { delete lent.track; if (!sim.save.custom?.[change.track]) loadTrack(change.track).catch(() => {}); } // START is quicker this way
      if (change.mode || change.practice !== undefined) delete lent.gm;
      if (change.weather) { delete lent.wx; light(stage.setLight(sim, change.weather)); }
      unsaved = true;
    },
    async pickCar(id) {
      const mine = ++picking;
      menu.busy = id;
      try {
        const loaded = cars.shown.id === id ? cars.shown : await cars.pick(id);
        if (mine !== picking) return;
        await cars.show(id, loaded);
        choice.car = id;
        sim.choose({ car: id });
        delete lent.car;
        if (sim.garage.allowed(choice.track) !== 'yes') game.pick(placeFor(sim, choice, id)); else remember(sim, choice);
        if (sim.state.over) park();
        stage.dress(sim);
        unsaved = true;
      } catch (e) {
        if (mine !== picking) return; // another car was tapped, which stopped this one
        console.info(e);
        ask({ title: 'That car could not be loaded', detail: Object.hasOwn(own, id) ? e.message : NOT_HERE, cancel: '' });
      }
      if (mine !== picking) return;
      const fits = suited(sim.garage, choice, sim.tracks.good);
      if (fits !== choice) game.pick(fits); // the F1 car does not drift
      menu.busy = '';
      menu.redraw();
    },
    /** What was picked last on this side, 'on' or 'off' the road. now: drive it at once. */
    async take(side, now) {
      const { car, ...where } = pickOf(sim, choice, side), before = choice.car;
      remember(sim, choice);
      if (now) { Object.assign(choice, { car }); sim.choose({ car }); } // it is loaded with the track
      game.pick(where);
      if (now) { await game.start(); if (menu.open && cars.shown.id !== car && before !== car) await game.pickCar(before); return; }
      if (car !== choice.car) await game.pickCar(car); else menu.redraw();
    },
    ahead: ids => cars.ahead(ids),
    changed() { unsaved = true; },
    dressed(extras) { stage.dress(sim, extras && { ...sim.car, extras }); }, // extras: accessories that are only being looked at
    steered(gap) { shopping.steers(gap); }, // Ackermann: the car in the shop turns its front wheels
    set(key, value, now) {
      sim.save.opts[key] = value;
      unsaved = true;
      if (now === 'numbers') sim.choose({});
      if (now === 'menus') fitMenus();
      if (now === 'sharpness') setSharpness();
      if (now === 'sound') sounds.set(key, value);
      if (key === 'ghost' || key === 'ghostDr') sim.ghost.show();
      if (key === 'steerMode') { noTilt = false; tilt.centre(); }
    },
    get room() { return friends.bar; }, // while a room with friends is open, START leads back to it
    async start() {
      if (friends.bar) { friends.enter(); return; }
      const allowed = sim.garage.allowed(choice.track);
      if (allowed !== 'yes') { menu.pick('car'); return; }
      menu.busy = true; // one press is one start
      await tapped(); // the run waits for the player's answer about the motion sensor
      for (const k of Object.keys(lent)) delete lent[k];
      history.replaceState(null, '', location.pathname + withoutRun(location.search) + location.hash); // the address stops deciding
      await open({ ...choice }).catch(failed);
      menu.busy = false;
    },
    resume() { tapped(); sim.back(); drive(); },
    phoneTest: parts => testPhone(parts === true).catch(e => { console.error(e); ask({ title: 'The phone test could not start', detail: NOT_HERE, cancel: '' }); }),
    clearGhosts() { Object.assign(sim.save, { laps: {}, ownGhosts: 1 }); ghosts.clear(); unsaved = true; ask({ title: 'Ghosts and lap records deleted', cancel: '' }); },
    resetAll() { gone = true; file.reset({ seenVer: VERSION, from48: 1, custom: sim.save.custom }); history.replaceState(null, '', location.pathname + location.hash); location.reload(); },
  };
  const still = () => sim.save.opts.orbit === false; // the player has switched moving cameras off in the menus
  const menu = createMenu(at('menu'), game, still);
  const parts = {
    get sim() { return sim; }, get online() { return online; }, choice, lent, cars, keepTrack: (id, spec) => building.keep(id, spec), driveTrack: id => building.drive(id), stage, rivals, sounds, openCar: code => crafting.importText(code), openTrack: code => building.builder.show({ code }), storage: browserStorage(), makeRoom: ghosts.clear, panel, menu, open, tapped, start: () => game.start(), pick: game.pick, pickCar: game.pickCar, toMenu, failed, changed: game.changed,
    async toPad() { const data = await loadTrack(PARKED); sim = newSim(sim.save, data); onPad(); sim.leave(); },
  };
  const building = createBuilding(at('builder'), parts), crafting = createCrafting(parts), online = createConnecting(parts);
  const friends = createFriends({
    get sim() { return sim; }, get paused() { return paused; }, get shown() { return cars.shown; }, lent, choice, storage: browserStorage(), panel, menu, hud, rivals, renderer, tapped, open, toMenu, pause, pickCar: game.pickCar, changed: game.changed, failed, report: reporting.send,
  });
  const live = createLiveTuning(at('live'), { get sim() { return sim; }, dressed() { stage.dress(sim); draw(1, 0, performance.now() / 1000); }, set: (...what) => game.set(...what) },
    { hud, seat: seating, waits: () => paused && !panel.open && !menu.open, go: () => pause(false), says: () => friends.on && 'Your car stands still, the others drive on',
      changed() { if (friends.on) { camera = savedCamera(sim.save.opts, sim.state.gm); controls(); denting.show(true); friends.changed(); } }, thumbs: () => touch.on && at('touch') });

  function failed(e) {
    loading.done();
    if (!e.refused) console.error(e);
    const words = { title: e.refused ? ({ trucks: 'This track is for trucks and SUVs only', low: 'The trail needs a Bronco or a Raptor R' }[sim.garage.allowed(choice.track)] || 'This car cannot go off-road') : 'That could not be loaded', detail: e.refused ? 'Pick another car or track.' : Object.hasOwn(own, choice.car) ? e.message : NOT_HERE };
    if (menu.open) { panel.hide(); ask({ ...words, cancel: '' }); } else panel.show({ ...words, names: ['menu', 'report'] });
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
    goFull(window);
    await answer;
    if (noTilt && tilt.works) { noTilt = false; tilt.centre(); if (!menu.open) controls(); }
  }
  function flush() {
    if (!unsaved || gone) return;
    unsaved = false;
    behind = !file.write({ ...sim.save, ...lent, gm: { ...sim.save.gm, ...lent.gm } });
    if (behind && paused && !warned) { warned = true; ask({ title: 'Your progress is not being saved', detail: 'This browser gives the game no room to save. It may be full, in private mode, or set to block website data. You can play on, but what you win now may be gone when you close the page.', cancel: '' }); }
  }
  function restart() {
    if (drawn !== trackLook(sim.save.opts)) { open(run).catch(failed); return; }
    sim.start({ car: run.car, track: run.track, mode: run.mode === 'tandem' ? 'drift' : run.mode, practice: run.practice });
    begin();
  }
  let robot; // drives in place of the player: phone-test/
  /** Its runs change nothing that is saved, and the page starts afresh afterwards. */
  async function testPhone(parts) {
    const { phoneTest } = await import('./phone-test/index.js');
    await phoneTest({
      get sim() { return sim; }, get sharp() { return sharp; }, get info() { return renderer.info; }, canvas: screen, renderer, set camera(c) { camera = c; }, get robot() { return robot; }, set robot(r) { robot = r; },
      quick: location.hash === '#test',
      async open(want) { flush(); gone = free = true; if (thumbs()) goFull(window); await open({ practice: false, ...want }); }, redraw(dt = 0) { draw(1, dt, performance.now() / 1000); }, send: reporting.send,
      leave() { location.replace(location.pathname + (location.hash === '#test' ? '#test' : '')); if (location.search === '') location.reload(); },
    }, parts);
  }
  function setSharpness() { sharp = createSharpness(mostSharp(window.devicePixelRatio, pictureOf(sim.save.opts, isPhone(window)).res)); renderer.setRatio(sharp.ratio, sharp.most); }

  let sitting; // the driver's seat is being made ready
  function take(next) {
    camera = next;
    if (!camera.around) sim.save.opts[cameraKey(sim.state.gm)] = camera.id;
    unsaved = true;
    if (paused) { panel.label('camera', `CAMERA: ${camera.name}`); draw(1, 0, performance.now() / 1000); } else { hud.toast({ text: `CAMERA: ${camera.name}` }); crawling.explain(); seating.explain(); }
  }

  press = {
    ghost() { sim.ghost.on = !sim.ghost.on; unsaved = true; panel.label('ghost', ghostSays()); },
    ...press, ...friends.press, ...createStarting(panel, { get sim() { return sim; } }, () => { if (friends.on) friends.elsewhere(); else restart(); }, () => { unsaved = true; }),
    pause() { if (live.open) live.toggle(false); else if (sim.mode === 'play') pause(!paused); else if (panel.main === 'resume') does('resume'); },
    start() { tapped().then(restart); },
    resume() { tapped(); pause(false); },
    retry() { tapped(); restart(); },
    replay() { replay.show(sim); }, keep() { keeping.show().catch(e => { console.info(e); ask({ title: 'That could not be loaded', detail: NOT_HERE, cancel: '' }); }); },
    next() { tapped(); open(withTrack({ ...run }, afterThis(), sim.tracks.good)).catch(failed); },
    restart() { if (panel.open && !panel.main || friends.on) return; restart(); }, // not while loading
    restarthint() { if (!panel.open) hud.toast({ text: 'HOLD R TO RESTART' }); },
    reset() { const at = sim.state.resetT; sim.reset(); if (sim.state.resetT !== at) friends.recovered(); denting.repair(); if (paused && panel.main === 'resume') pause(false); },
    finish() { sim.finish(); if (ended) { const d = ended; ended = undefined; results(d); } },
    centre() { tilt.centre(); hud.toast({ text: 'TILT CENTERED' }); if (paused) pause(false); },
    camera() {
      const next = nextCamera(camera, sim.hasLow), from = run;
      if (sitting) return;
      if (!next.cockpit) { take(next); return; }
      if (!paused) hud.toast({ text: `CAMERA: ${next.name}` });
      sitting = stage.sit(sim).catch(e => console.info(e)).then(() => { sitting = undefined; if (from === run && sim.mode === 'play' && !menu.open) take(next); }); // the seat is made ready while the pictures go on
    },
    seat: () => press.tune('view'), reload() { location.reload(); },
    tune(group) { // nobody can drive and move sliders at once, so the run waits
      if (sim.mode !== 'play') return;
      if (!live.open) { if (paused) pause(false); touch.release(); paused = true; }
      live.toggle(undefined, group);
    },
    sets: () => press.tune('set-drive'), settings: () => toMenu('settings'), garage: () => toMenu('garage'), menu: () => toMenu('drive'), boards: () => toMenu('boards'), builder: () => building.back(),
    radio: sounds.keys.radio,
    up: () => sim.shift(1),
    down: () => sim.shift(-1),
    range: () => sim.range(), locker: () => sim.locker(), pressure: () => sim.hasLow && sim.pressure(), winch: () => (sim.hasWinch ? sim.winch() : press.camp()), camp() { if (paused) pause(false); crawling.camping.toggle(); },
  };

  sim = newSim({ ...(file.data || { ...FRESH, home: HOME }), opts: soundDefaults(firstDefaults(file.data?.opts, isPhone(window))) }, files);
  setSharpness();
  const fitMenus = createScale(() => sim.save.opts.menuSize || 1);
  if (!firstCar) choice.car = 'mustang';
  await cars.show(choice.car, firstCar).catch(e => { console.info(e); choice.car = 'mustang'; return cars.show('mustang'); }); // a broken car of the player's own
  if (direct) {
    const other = e => { console.warn(e); return open(Object.assign(choice, { car: e.refused && choice.car === 'mustang' ? 'f150_raptor_r' : 'mustang' }), files); };
    await open(choice, files).catch(other).catch(e => { if (!e.refused) throw e; return other(e); }); // an F1 car off-road: start with the Mustang. A track for trucks: with the Raptor R
  } else {
    onPad();
    toMenu('home');
    renderer.warm().catch(e => console.info(e)).then(() => { warmed = true; }); // behind the start screen, one shader after the other
  }

  const { keys, pad } = createNavigation({ replay, bookends, menu, menuBox: at('menu'), builder: building.builder, builderBox: at('builder'), panel, panelBox: at('shade'), live, liveBox: at('live'), does, truck: () => sim.hasLow, curve: () => sim.save.opts.padCurve ?? 1.3, onUse: controller.used, onLost: controller.lost, always: { mute: sounds.keys.mute, music: sounds.keys.music, song: sounds.keys.song } });
  function advance(dt, input) {
    [before, after] = [after, before];
    sim.step(dt, input);
    if (sim.mode === 'play') { sounds.sound.step(dt, sim); reporting.trail.step(dt, sim, input); }
    stage.settle(sim, readPose(sim.state, after), dt);
    stage.step(dt, sim);
    friends.step(dt);
    rivals.read();
    if (sim.mode === 'play') replay.step(sim, after);
  }
  const loop = createLoop(dt => {
    if (robot) { advance(dt, robot.hands(sim)); return; }
    advance(dt, mergeInput(keys.read(), pad.read(), touch.read()));
  });
  blockZoom(window, () => touch.on && !paused);
  secondFinger(window);
  grabRows(window);
  const screen = document.querySelector('canvas'), isUpright = () => screen.clientHeight > screen.clientWidth; let upright = isUpright();
  new ResizeObserver(() => { // not on every change: a phone's address bar must not take the thumbs off the pedals
    if (upright === (upright = isUpright()) || !touch.on || menu.open) return;
    const driving = !paused && sim.mode === 'play';
    if (driving) { paused = true; controller.driving(false); } // the thumbs are off the controls while a phone is turned
    controls();
    if (driving) live.hold();
    if (paused && !loading.open && !bookends.now) draw(1, 0, performance.now() / 1000);
  }).observe(screen);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (!paused && sim.mode === 'play') pause(true); replay.pause(); unsaved ||= behind; flush(); } }); // phones may close the page without another word

  const pose = {}, showroom = createShowroom(menu.area, still);
  const shopping = createShopping({ get sim() { return sim; }, stage, showroom, get page() { return menu.page; }, get inside() { return menu.inside; }, get part() { return menu.part; }, get item() { return menu.item; }, get wears() { return menu.wears; }, button: liftButton(menu.area), screen }, calm);
  function draw(blend, dt, time) {
    shopping.leave();
    const { state, params, save } = sim;
    blendPose(before, after, blend, pose);
    rivals.update(blend, pose);
    hud.update(state, { track: sim.track, save, maxSpeed: params.maxSpeed, others: rivals, view: sim.cam.yaw, engine: sounds.sound.revs.share, dials: camera.cockpit && !stage.cockpit?.own, aids: sim.aids }, dt);
    const seen = Object.assign({ len: state.car.len, h: state.car.h, maxSpeed: params.maxSpeed }, pose);
    const view = bookends.view(stage.look(sim, seen, { camera, zoom: save.opts.zoom, time, around: crawling.frame(dt), driver: seating.now }, dt), pose, dt);
    view.roll = tilt.horizon(tilting(), opts(), dt);
    view.ride = !calm;
    denting.update(dt);
    stage.draw(sim, pose, view, dt, sounds.sound);
    hud.follow(stage.spot(), dt);
    friends.draw(pose);
    loading.done();
  }
  function drawMenu(dt) {
    if (!warmed) { loading.done(); return; }
    if (menu.home) { if (covered > 1) { menu.ready(); return; } covered += 1; }
    if (shopping.draw(crafting.size || sim.garage.car, dt)) { loading.done(); return; }
    const standing = stage.settle(sim, readPose(sim.state)), size = { width: screen.clientWidth, height: screen.clientHeight }, view = showroom.view(standing, crafting.size || sim.garage.car, size, dt);
    if (stage.hills) view.eye[1] = Math.max(view.eye[1], stage.hills.height(view.eye[0], view.eye[2]) + 12);
    stage.draw(sim, standing, view, dt);
    loading.done();
  }
  let last, waited = 0;
  function frame(now) {
    requestAnimationFrame(frame); // first, so one bad frame never stops the game
    const seconds = Math.max(0, (now - (last ?? now)) / 1000);
    last = now;
    reporting.frame(seconds);
    friends.frame(seconds);
    if (coming) return; // nobody sees it, and a picture would make all its shaders at once
    rate.show(!menu.open && !replay.open && !building.builder.open);
    pad.poll(); // also while paused, for the START button
    if (replay.open) { replay.frame(Math.min(seconds, 0.05)); flush(); return; }
    if (menu.open || (paused && bookends.now !== 'before')) sounds.sound.rest(seconds); else sounds.sound.frame(sim.state, camera.cockpit);
    if (building.builder.open) { building.builder.frame(); loading.done(); flush(); return; }
    if (menu.open) {
      waited += seconds;
      if (waited > 1 / 35) { drawMenu(Math.min(waited, 0.1)); waited = 0; } // half as often as a run: a phone stays cool
      flush();
      return;
    }
    if (bookends.now) { bookends.frame(Math.min(seconds, 0.1)); loading.done(); flush(); return; }
    if (paused) return;
    draw(loop.advance(seconds), Math.min(seconds, 0.05), now / 1000);
    if (!(sim.state.cd > 2)) renderer.setRatio(sharp.frame(seconds), sharp.most); // the first second is always slow
    rate.frame(seconds, sharp, renderer.info, !(sim.state.cd > 2));
    robot?.frame(seconds);
    if (ended) { const d = ended; ended = undefined; results(d); return; }
    flush();
  }
  window.addEventListener('pagehide', () => { unsaved ||= behind; flush(); building.builder.flush(); });
  window.addEventListener('hashchange', () => building.shared() || friends.shared());
  if (location.hash === '#test') { // for tools/drive-next.mjs
    const { createTestHooks } = await import('./test-hooks.js');
    window.game = createTestHooks({
      get sim() { return sim; }, get paused() { return paused; }, get choice() { return choice; }, get camera() { return camera; }, set camera(c) { camera = c; }, get sharp() { return sharp; }, get shown() { return cars.shown; },
      friends, renderer, touch, hud, rivals, stage, denting, bookends, crawling, seating, shopping, replay, sounds, menu, builder: building.builder, workshop: crafting, online, pause, finish: press.finish, advance, draw, drawMenu, toMenu,
      open(want) { free = true; return open(want); },
      stand() { before = stage.settle(sim, readPose(sim.state)); after = { ...before }; return after; },
    });
  }
  const picture = createLostPicture(screen, { stage, panel, menu, replay, pause, light, get sim() { return sim; }, get coming() { return coming; }, get driving() { return !!run && !menu.open && !replay.open && !bookends.now && !coming && sim.mode === 'play'; }, redraw() { draw(1, 0, performance.now() / 1000); } });
  reporting.ready({
    stage, picture, get where() { return coming ? 'loading' : menu.open ? 'menu' : replay.open ? 'replay' : building.builder.open ? 'builder' : paused ? 'paused' : 'driving'; },
    get sim() { return sim; }, get run() { return run; }, get camera() { return camera; }, get sharp() { return sharp; }, canvas: screen,
    redraw() { if (menu.open) drawMenu(0); else draw(1, 0, performance.now() / 1000); },
  });
  const tip = wantsHomeScreenTip(window, sim.save.opts);
  if (tip) { sim.save.opts.a2hs = 1; unsaved = true; }
  if (direct && touch.on) { // phones only allow full screen and the motion sensor after a tap
    pause(true);
    draw(1, 0, 0);
    panel.show({ title: 'Ready to drive', names: ['start', 'menu'], detail: tip ? TIP : '' });
  }
  requestAnimationFrame(frame);
  if (direct) return;
  const testing = new URLSearchParams(location.search).get('phonetest');
  if (testing !== null) { game.phoneTest(testing === 'parts'); return; } // ?phonetest=parts: only what takes the time
  const news = file.data && sim.save.seenVer !== VERSION; // not for new players: everything is new to them
  sim.save.seenVer = VERSION;
  unsaved = true;
  if (news) await whatsNew();
  if (tip) await ask({ title: 'Play in full screen', detail: TIP, cancel: '' });
  if (!building.shared() && !friends.shared()) menu.focusStart();
}

start().catch(e => { console.error(e); loading.done();
  panel.show({ title: 'The game could not start', detail: 'This browser may be too old, or the download was cut off. Reload to try again, or play the version before this one:', names: ['report'] });
  panel.add(Object.assign(document.createElement('a'), { href: siteFolder(location.pathname) + OLD_GAME, textContent: 'Version 4.8' }), '');
});
