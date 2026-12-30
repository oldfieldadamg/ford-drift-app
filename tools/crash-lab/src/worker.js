// Works a crash test out beside the page, so that the picture never stops.
import { crash } from '../../../app/src/crash/run.js';

const cars = new Map();
self.onmessage = ({ data }) => {
  if (data.car) { cars.set(data.car.id, data.car); return; }
  try { const film = crash(cars.get(data.model), data.id, { mph: data.mph, seed: data.seed }); self.postMessage({ job: data.job, film }, film.frames.map(f => f.buffer)); } catch (e) { self.postMessage({ job: data.job, error: String(e?.stack || e) }); }
};
