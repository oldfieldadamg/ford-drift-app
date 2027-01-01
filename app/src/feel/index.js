// Joins what is felt (effects.js) to the controllers (hands.js) and to the page where each effect can be tried. Loaded with the first controller, see src/feeling.js.
import { feelPage } from '../ui/feel-page.js';
import { createFeeling, SAMPLES, scaled, STILL } from './effects.js';
import { createDualSense, createShaker } from './hands.js';

/** nav: navigator. clock: s. game: { opts(), pad(): the gamepad in use, on: it is what the player drives with, set(key, value) }. */
export function createFeel({ nav, clock, game }) {
  let sample = null, told = null, page = null;
  const feeling = createFeeling(), dual = createDualSense(nav, clock, () => page?.redraw()), shaker = createShaker(game.pad, clock);
  const give = now => { const o = game.opts(), all = scaled(now, o.rumble === false ? 0 : o.rumbleBy ?? 1, o.trigBy ?? 1); told = all; if (dual.on) dual.feel(all); else shaker.feel(all); };
  const self = {
    dual, hit: feeling.hit,
    /** What was last sent. For the checks. */
    get told() { return told; },
    /** Once a picture. sim: null while nobody drives. */
    frame(sim, dt) {
      if (sample) { const t = clock() - sample.from; if (t < SAMPLES[sample.id].secs) { give(SAMPLES[sample.id].at(t)); return; } sample = null; page?.redraw(); }
      give(sim && game.on ? feeling.frame(sim, dt) : STILL);
    },
    try(id) { sample = id ? { id, from: clock() } : null; }, get trying() { return sample?.id; },
    release() { sample = null; told = STILL; dual.release(); },
    show() { page ||= feelPage(self, game, () => { self.try(null); page = null; }); },
  };
  dual.find();
  return self;
}
