// Runs the engine for the page. The sound is the game's own (app/src/audio/sound.js), and it is driven as in the game: on the road by the driving model, standing by revs.js. No browser here.
import { createSim } from '../../../app/src/physics/sim.js';

const DT = 1 / 120, MPH = 0.22, BACK = 250; // the skid pad has an end, so the car is set back by so much whenever it has gone as far
/** A run that is the same every time, for comparing: seconds from the start, gas, brake. */
export const RUN = [[0, 0, 0], [1, 1, 0], [9.5, 0, 0], [11.5, 0.45, 0], [13, 1, 0], [15.5, 0, 0.6], [19, 0, 1], [21, 0, 0]], LAST = 22;
export const BLIPS = [[0, 0, 0], [0.8, 1, 0], [1.15, 0, 0], [2.2, 1, 0], [2.7, 0, 0], [4.2, 1, 0], [6.4, 0, 0]], OVER = 9;
const at = (list, t) => list.findLast(([from]) => from <= t);

/** sound: from createSound(). opts: its settings. */
export function createRide(sound, opts) {
  let sim, car, mode = 'rev', seat = false, gas = 0, brake = 0, share = 0.5, load = 1, auto, left = 0, x0 = 0, limits;
  const still = { revs: null, crawl: undefined, vx: 0, vy: 0, a: 0, sp: 0, gear: 1, cd: 0, on: true, x: 0, y: 0, slip: 0 }; // a car that stands, for everything that is not on the road
  const begin = () => { sim.start({ car: car.id, track: 'skid', mode: 'ta', practice: true }); x0 = sim.state.x; still.car = sim.state.car; };
  const ride = {
    /** id, pkg: a car of the game. red, idle: of its engine. */
    use(id, pkg, engine) {
      car = { id }; limits = engine; auto = undefined; gas = brake = 0;
      sim = createSim({ cars: pkg ? { [id]: pkg } : {}, save: { opts: {} }, anyCar: true });
      begin();
      sound.use(sim.state.car);
    },
    get mode() { return mode; },
    set mode(m) { mode = m; auto = undefined; gas = brake = 0; begin(); sound.revs.start(); },
    get seat() { return seat; }, set seat(v) { seat = v; },
    set gas(v) { gas = v; auto = undefined; }, set brake(v) { brake = v; auto = undefined; },
    set share(v) { share = v; }, set load(v) { load = v; },
    /** The run that is always the same, over and over until it is stopped. */
    get playing() { return auto !== undefined; },
    play(on) { gas = brake = 0; auto = on ? 0 : undefined; if (on && mode === 'drive') begin(); },
    /** What is going on, for the dial. */
    get now() { return { rpm: sound.revs.rpm, share: sound.revs.share, mph: mode === 'drive' ? sim.state.sp * MPH : 0, gear: mode === 'drive' ? Math.max(0, sim.state.v4pS?.g ?? 0) + 1 : 0, gas, brake }; },
    get state() { return mode === 'drive' ? sim.state : still; },
    step(secs) {
      for (left = Math.min(left + secs, 0.1); left >= DT; left -= DT) {
        if (auto !== undefined) {
          const drive = mode === 'drive';
          auto += DT;
          if (auto > (drive ? LAST : OVER)) { auto = 0; if (drive) begin(); }
          [, gas, brake] = at(drive ? RUN : BLIPS, auto);
        }
        if (mode === 'drive') {
          sim.step(DT, { throttle: gas, brake });
          const c = sim.state;
          if (c.x - x0 > BACK) c.x -= BACK;
          if (brake && c.vx < 0) c.vx = 0; // no reversing
          sound.step(DT, sim);
        } else {
          const held = mode === 'hold';
          Object.assign(still, { revs: held ? Math.max(limits.idle / limits.red, share) : null, gas: held ? load : gas });
          sound.step(DT, { state: still, params: { maxSpeed: 1000 }, clutch: held ? undefined : gas });
        }
      }
      sound.frame(ride.state, seat);
      sound.tick();
    },
    opts,
  };
  return ride;
}
