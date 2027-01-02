// KEEP A LAP, in the pause menu and after a run in Drift: the player picks one of the laps they have just driven, and chases it later as the lead car of a tandem run.
import { openLaps } from './core/laps.js';

/** m: { sim, run, storage }, as they are now; chase(): starts the tandem run behind the kept lap. */
export function createKeeping(m) {
  const laps = openLaps(m.storage);
  return {
    laps,
    /** Can laps of this run be kept? */
    get can() { return !!m.sim.state.tape && !m.run?.draft; },
    async show() {
      const [cut, { keepPage }] = await Promise.all([import('./modes/tape-lap.js'), import('./ui/keep-page.js')]), { sim } = m, { state, track } = sim, { car } = state;
      await keepPage({
        found: cut.lapsOf(state.tape, track), best: cut.bestOf, laps, track: state.track,
        keep: lap => laps.keep({ track: state.track, car: car.id, name: car.name, at: Date.now(), t: lap.t, slide: lap.slide, angle: lap.angle, top: lap.top, set: cut.setOf(sim.save, car.id), tape: cut.pack(cut.closed(state.tape, track, lap)) }),
        chase: m.chase,
      });
    },
  };
}
