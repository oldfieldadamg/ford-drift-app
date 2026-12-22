// Since 5.3 the tyres have a limit outside Drift, so lap and stage times from before cannot be beaten. They start again, once.
const TIMES = ['laps', 'bestT', 'ta', 'lb']; // laps, stages, time attacks, and the boards of this device. Drift scores, drag times and wins stay

/** Returns the save with its times put aside in save.before53, where nothing reads them but nothing is lost. */
export function restartTimes(save) {
  if (!save || save.grip53) return save;
  const out = { ...save, grip53: 1 }, before = {};
  for (const k of TIMES) if (out[k] && Object.keys(out[k]).length) { before[k] = out[k]; delete out[k]; }
  if (Object.keys(before).length) out.before53 = before;
  return out;
}
