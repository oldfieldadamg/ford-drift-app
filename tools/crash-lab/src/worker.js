// Works a crash test out beside the page, so that the picture never stops: first the car, then what happens to the dummy in it.
import { filtered, measure } from '../../../app/src/crash/dummy/injury.js';
import { ride } from '../../../app/src/crash/dummy/ride.js';
import { crash } from '../../../app/src/crash/run.js';
import { scoreOf } from '../../../app/src/crash/sound/score.js';

const cars = new Map(), films = new Map(); let sounds = null; // where the scores for the sound go
/** A film that was made here; the three used last are kept, as on the page. */
const filmOf = key => { const f = films.get(key); if (f) { films.delete(key); films.set(key, f); } return f; };
/** What the page draws of the readings: once a millisecond, filtered as the American rule asks. */
const lines = c => { const dt = c.t[1] - c.t[0], thin = (l, cfc) => { const f = filtered(l, dt, cfc); return Float32Array.from({ length: Math.ceil(f.length / 10) }, (_, i) => f[i * 10]); }; return { t: Float32Array.from({ length: Math.ceil(c.t.length / 10) }, (_, i) => c.t[i * 10]), head: thin(c.head, 1000), chest: thin(c.chest, 180) }; };
self.onmessage = ({ data }) => {
  if (data.car) { cars.set(data.car.id, data.car); return; } if (data.scores) { sounds = data.scores; return; }
  if (data.score) { let score = null; try { score = scoreOf(filmOf(data.key), data.pieces, data.ride); } catch (e) { console.error(e); } sounds?.postMessage({ key: data.score, score }); return; }
  try {
    if (data.ride) { const { cells, ...seen } = ride(filmOf(data.key), { belt: data.belt, bag: data.bag, open: data.open, openR: data.openR, share: share => self.postMessage({ job: data.job, share }) }); self.postMessage({ job: data.job, ride: { ...seen, hurt: measure({ cells }), lines: lines(cells) } }, [...seen.poses, ...seen.web].map(p => p.buffer)); return; }
    const film = crash(cars.get(data.model), data.id, { mph: data.mph, seed: data.seed }); films.delete(data.key); films.set(data.key, { ...film, frames: film.frames.map(f => f.slice()) }); if (films.size > 3) films.delete(films.keys().next().value);
    self.postMessage({ job: data.job, film }, film.frames.map(f => f.buffer));
  } catch (e) { self.postMessage({ job: data.job, about: data.ride ? 'ride' : 'film', error: String(e?.stack || e) }); }
};
