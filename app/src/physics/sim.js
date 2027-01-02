// The driving model without a screen, sound or browser. Everything it has to say goes to onEvent.
import { createGuide } from './braking-zones.js';
import { carFromPkg, colorOf, curCar, lookOf, refreshParams, rideOf, v47Base } from './cars.js';
import { standsOf } from './chassis.js';
import { realWeight, v4pModelOf } from './drivetrain.js';
import { createGarage, refit } from './garage.js';
import { v4pShift, vtcManual } from './gearbox.js';
import { hurtBy } from './hurt.js';
import { askRange, hasLow, nextLocker, nextPressure, shiftLow } from './low-range.js';
import { joinGrips } from './one-grip.js';
import { shopMigrate, v48OffCtx, v51Drop } from './presets.js';
import { aidsOf } from './road.js';
import { gear, kitOf } from './parts.js';
import { finishSession, parkCar, startSession, v35Reset } from './session.js';
import { createOwnTracks } from './own-tracks.js';
import { createGhostSwitch } from './score.js';
import { v27GM } from './settings.js';
import { createState } from './state.js';
import { step } from './step.js';
import { createTuning } from './tuning.js';
import { driftOn } from './drift-mode.js';
import { v45Lock } from './tyres.js';

const clone = v => (v == null ? v : JSON.parse(JSON.stringify(v)));
const NO_INPUT = { steer: 0, throttle: 0, brake: 0, hand: false, clutch: false };

/**
 * save       the player's save; copied, never changed. The working copy is sim.save
 * colliders  { trackId: contents of app/data/colliders/<trackId>.json }. A track without one has nothing to hit
 * tracks     { real, touge }: real.json and one of the touge files in app/data/tracks/. Without them only the built-in tracks exist
 * cars       { carId: contents of app/data/cars/<carId>.json }. The Mustang is always there
 * drafts     { trackId: spec } of drawn tracks that are not in the save, for a test drive
 * random     random numbers, 0 to 1. Pass a seeded function for repeatable runs
 * ghost      (key) => the best run stored under 'car|track': { t, d: [x, y, heading x 1000, height x 10, ... ten times a second] }, or null
 * lap        (track) => the lap the player kept and picked there, to chase it: see core/laps.js, or null
 * anyPart    every slider is open on every car, as in Free build: for tests of the physics
 * anyCar     road cars may drive on dirt too, as they could before 6.0: for tests of the physics
 * allZones   judged zones on every track, not only where Formula Drift drives: for tests and tools/drift-zones.mjs
 * onEvent    (type, data): toast, note, mark, rut, clod, hit, sound, ghost, finish, save, refused, error
 */
export function createSim({ save, colliders = {}, tracks = {}, cars = {}, drafts = {}, random = Math.random, ghost = () => null, lap = () => null, onEvent = () => {}, anyCar = false, anyPart = false, allZones = false } = {}) {
  let input = NO_INPUT, ready = false, time = 0;
  // The game writes its working data into the track entries, so each sim gets its own.
  const own = list => Object.fromEntries(Object.entries(list || {}).map(([k, t]) => [k, { ...t }]));
  const sim = createState({
    save: clone(save), drafts, colliders, random,
    real: own(tracks.real),
    touge: { areas: tracks.touge?.areas || {}, tracks: own(tracks.touge?.tracks) },
    input: () => ({ ...NO_INPUT, ...input }),
    now: () => time * 1000, ghost, lap,
    emit: (type, data) => { if (ready || type === 'error') onEvent(type, data); },
  });
  for (const p of Object.values(cars)) v47Base(sim.CARS[p.uid] = carFromPkg(clone(p)));
  Object.assign(sim, { anyCar, anyPart, allZones });
  for (const [id, car] of Object.entries(sim.CARS)) car.base = { ...car.base, ...realWeight(id) };
  joinGrips(sim);
  shopMigrate(sim);
  refreshParams(sim);
  ready = true;

  return {
    tracks: createOwnTracks(sim), // the tracks the player drew
    ghost: createGhostSwitch(sim), // the ghost of the best run: { can, on, show() }
    guide: createGuide(sim), // the racing line and where to brake
    garage: createGarage(sim), tuning: createTuning(sim), // for the menu; both work on the car in sim.save
    /** Puts a car on a track without a run, for the menu to stand behind. Nothing in the save changes. */
    park({ car, track }) {
      const { car: c, track: t } = sim.save;
      Object.assign(sim.save, { car, track });
      parkCar(sim);
      Object.assign(sim.save, { car: c, track: t });
    },
    /** Stops the clock while the player is in the menu. sim.save says what will be driven next. */
    leave() { sim.mode = 'menu'; sim.V4P.dragOn = false; refreshParams(sim); },
    /** Back into the run that leave() stopped, with whatever was tuned in the meantime. */
    back() {
      if (!sim.G || sim.G.over) return;
      sim.mode = 'play';
      sim.V4P.dragOn = sim.G.gm === 'drag';
      sim.G.v48off = v48OffCtx(sim, sim.G);
      refit(sim);
    },
    /** The menu's choice. Everything is optional. */
    choose({ car, track, mode, practice, weather }) {
      const { save } = sim;
      if (car && sim.CARS[car]) save.car = car;
      if (track) save.track = track;
      if (mode) Object.assign(v27GM(sim), { mode: mode === 'tandem' ? 'drift' : mode, tandem: mode === 'tandem' });
      if (practice !== undefined) v27GM(sim).practice = !!practice;
      if (weather) save.wx = { ...weather };
      v51Drop(sim);
      refreshParams(sim);
    },
    /** practice: without a clock and without a last lap. */
    start({ car, track, mode, practice = false }) {
      if (!sim.CARS[car]) throw new Error(`Unknown car: ${car}`);
      if (!sim.TRACK_DEFS[track]) throw new Error(`Unknown track: ${track}`);
      const before = sim.G;
      input = NO_INPUT;
      sim.practice = practice;
      sim.mode = 'menu';
      Object.assign(sim.save, { car, track });
      v27GM(sim).mode = mode;
      refreshParams(sim);
      startSession(sim);
      if (sim.G === before || sim.G.track !== sim.save.track) throw Object.assign(new Error(`${car} is not allowed on ${track}`), { refused: true });
    },
    step(dt, next) {
      input = next || NO_INPUT;
      time += dt;
      if (sim.mode === 'play') step(sim, dt);
    },
    shift: dir => (sim.G?.crawl ? shiftLow(sim.G, dir) : v4pShift(sim, dir)), // manual gears: 1 up, -1 down
    range: () => askRange(sim), // low or high, as soon as the truck is slow enough
    locker: () => nextLocker(sim), // the next setting of the differential lockers
    pressure: () => nextPressure(sim), // lets air out of the tyres, or pumps them up again
    winch: () => gear.askWinch(sim), // hooks it on, or lets go
    get hasLow() { return hasLow(sim); }, // a truck with a low range, where it can use it
    get hasCamp() { return !!sim.G?.low && (!!sim.G.tow || ['tent', 'awning'].some(k => sim.P.kit?.on.includes(k))); }, // something to unfold while the truck stands
    get hasWinch() { return !!sim.G?.low && !!sim.P.kit?.on.includes('winch'); },
    reset() { v35Reset(sim); this.hurt(); }, // back onto the track, repaired
    /** What a crash did to the car, from damage/body.js: it drives like that from now on. Without it the car is whole again. */
    hurt(told) { if (!sim.G) return; if (told) hurtBy(sim, sim.G, told); else sim.G.hurt = sim.G.lands = undefined; },
    finish() { if (sim.mode === 'play') finishSession(sim); }, // ends the run early and banks the chain
    get state() { return sim.G; },
    get car() { return this.dressOf(curCar(sim)); },
    /** How a car looks: colour, look from the garage, ride height in millimetres, stands: camber, caster and tire pressure, see standsOf(). c: a car of a bot, for example. own: that bot, if it may have a look of its own. */
    dressOf(c, own) {
      const by = own?.taped ? own.twin : sim;
      return { id: c.id, builtin: !!c.builtin, look: lookOf(by, c, own?.friend !== undefined ? own.look : undefined), paint: colorOf(by, c), ride: rideOf(by, c), tread: kitOf(by, c).tread, extras: kitOf(by, c).on, stands: standsOf(by, c) };
    },
    get inner() { return sim; }, // the state itself, for friends/, which comes later and works beside step.js
    get params() { return sim.P; },
    get lock() { return v45Lock(sim); }, // front wheel angle at full steering
    get drifts() { return driftOn(sim); }, // drives as a drift car, now or in the next run
    get aids() { return aidsOf(sim); }, // which driver aids are on: { abs, tcs, esc }. What they do now is in state.aids
    get redline() { return v4pModelOf(sim, sim.G?.car || curCar(sim))?.rpm || 7000; }, // revs per minute
    get manual() { return vtcManual(sim, sim.G); }, // gears are changed by hand in this run
    get clutch() { return sim.V37.held ? sim.V37.thr : undefined; }, // the gas pedal while the clutch is in
    get mode() { return sim.mode; }, // menu, play or over
    get save() { return sim.save; },
    get track() { return sim.G && sim.TRACK_DEFS[sim.G.track]; },
    get pad() { return sim.SKID; }, // edges and circles of the skid pad in use
    get cam() { return sim.cam; }, // yaw at the last start or reset; shake, 0 to 0.5, set by big hits (the camera lowers it)
  };
}
