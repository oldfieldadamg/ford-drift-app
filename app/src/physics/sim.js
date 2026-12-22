// The driving model without a screen, sound or browser. Everything it has to say goes to onEvent.
import { createLegacy } from './legacy.js';

const clone = v => (v == null ? v : JSON.parse(JSON.stringify(v)));
const NO_INPUT = { steer: 0, throttle: 0, brake: 0, hand: false, boost: false, clutch: false };

/**
 * save       the player's save; copied, never changed. The working copy is sim.save
 * colliders  { trackId: contents of app/data/colliders/<trackId>.json }. A track without one has nothing to hit
 * tracks     { real, touge } from app/data/tracks/. Without them only the built-in tracks exist
 * cars       { carId: contents of app/data/cars/<carId>.json }. The Mustang is always there
 * random     random numbers, 0 to 1. Pass a seeded function for repeatable runs
 * onEvent    (type, data): toast, note, mark, hit, sound, finish, save, refused, error
 */
export function createSim({ save, colliders = {}, tracks = {}, cars = {}, random = Math.random, onEvent = () => {} } = {}) {
  let input = NO_INPUT, ready = false, time = 0;
  const game = createLegacy({
    save: clone(save), colliders, random,
    // The game writes its working data into the track entries, so each sim gets its own.
    real: Object.fromEntries(Object.entries(tracks.real || {}).map(([k, t]) => [k, { ...t }])),
    touge: { areas: tracks.touge?.areas || {}, tracks: Object.fromEntries(Object.entries(tracks.touge?.tracks || {}).map(([k, t]) => [k, { ...t }])) },
    input: () => ({ ...NO_INPUT, ...input }),
    now: () => time * 1000,
    emit: (type, data) => { if (ready || type === 'error') onEvent(type, data); },
  });
  for (const p of Object.values(cars)) game.addCar(clone(p));
  ready = true;

  return {
    start({ car, track, mode }) {
      if (!game.hasCar(car)) throw new Error(`Unknown car: ${car}`);
      if (!game.hasTrack(track)) throw new Error(`Unknown track: ${track}`);
      input = NO_INPUT;
      if (!game.start(car, track, mode)) throw new Error(`${car} is not allowed on ${track}`);
    },
    step(dt, next) {
      input = next || NO_INPUT;
      time += dt;
      game.step(dt);
    },
    shift: dir => game.shift(dir), // manual gears: 1 up, -1 down
    reset: () => game.reset(), // back onto the track
    get state() { return game.state(); },
    get params() { return game.params(); },
    get mode() { return game.mode(); }, // menu, play or over
    get save() { return game.save(); },
    get track() { return game.track(); },
  };
}
