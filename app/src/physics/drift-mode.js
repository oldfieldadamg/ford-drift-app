// Whether a car drives as a drift car. One answer for everything that belongs together: how tires and steering work (tyres-sim.js instead of road.js), 65 degrees at the front wheels, a welded differential, the launch on spinning tires. Up to 7.0 the game type chose most of it and the drive mode the 65 degrees, so the two could disagree. docs/drift-mode.md
import { curCar, tuneOf, v48NoKit } from './cars.js';

/** What a tune says about the switch, if it says anything: { angle: 1 or 0 }. */
export const angleIn = tune => (tune?.angle === 0 || tune?.angle === 1 ? { angle: tune.angle } : {});
/** The car's run, or null in the menu, where the next run counts. */
const running = sim => (sim.mode === 'play' && sim.G) || null;
const gameType = (sim, c) => (c ? c.gm : sim.save.gm?.mode || 'drift');

/** Is the tune in use the Drift drive mode, or was it made from it? */
function fromDrift(sim, car) {
  const key = sim.save.tuneTag?.[car.id] || 'mine', list = sim.save.presets?.[car.id];
  return (key[0] === 'u' && Array.isArray(list) ? list.find(p => `u:${p.n}` === key)?.from : key) === 's:Drift';
}
/** Does the car have the drift angle kit? The switch under GARAGE, Tuning, Tune says so (angle in the tune, 1 or 0). Until the player touches it: always in the Drift game type, but for formula cars, which have no Drift drive mode, and with that drive mode or a tune made from it. The other car of a tandem run keeps its own. */
export function angleOn(sim, c = running(sim)) {
  const drift = gameType(sim, c) === 'drift';
  if (c?.second) return drift;
  const car = c?.car || curCar(sim), { angle } = angleIn(tuneOf(sim, car.id));
  if (v48NoKit(car)) return false; // they do not drift at all: garage.drifts()
  return angle === undefined ? drift || fromDrift(sim, car) : !!angle;
}
/** Can the angle kit make a drift car of it here? Not on the Drag Strip, not where trucks crawl or tow, and not on v4.8's older tires. */
export function angleCounts(sim, c = running(sim)) {
  const mode = gameType(sim, c), T = sim.TRACK_DEFS[c ? c.track : sim.save.track], model = sim.save.opts.tyreModel;
  if (mode === 'drift') return true;
  return (mode === 'ta' || mode === 'race') && !c?.bot && !T?.crawl && !(T?.surf === 'dirt' && sim.P?.kit?.on.includes('trailer')) && model !== 'new' && model !== 'classic';
}
/** Does the car drive as in Drift? Always in that game type, elsewhere with the angle kit. */
export function driftOn(sim, c = running(sim)) {
  if (gameType(sim, c) === 'drift') return true;
  return angleOn(sim, c) && angleCounts(sim, c);
}
