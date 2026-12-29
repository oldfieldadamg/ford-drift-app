// Works a crash test out beside the page, so that the picture never stops.
import { crash } from '../../../app/src/crash/run.js';

let car = null;
self.onmessage = ({ data }) => {
  if (data.car) { car = data.car; return; }
  try { const film = crash(car, data.id, { mph: data.mph, seed: data.seed }); self.postMessage({ job: data.job, film }, film.frames.map(f => f.buffer)); } catch (e) { self.postMessage({ job: data.job, error: String(e?.stack || e) }); }
};
