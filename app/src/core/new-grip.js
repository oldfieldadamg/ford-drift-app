import { isDirt } from './choose.js';

// Twice the grip changed so much that lap and stage times from before cannot be beaten, so they start again, once: with 5.3 outside Drift, and with 6.2 on dirt, which has its real grip since.
const TIMES = ['laps', 'bestT', 'ta', 'lb']; // laps, stages, time attacks, and the boards of this device. Drift scores, drag times and wins stay

/** What the save of a new player says from the start: nothing in it is from before. Without this the lap times of the first visit were put aside at the second. */
export const FRESH = { grip53: 1, dirt62: 1 };

/** Returns the save with these times put aside in save.before53 and save.before62, where nothing reads them but nothing is lost. */
export function restartTimes(save) {
  if (!save) return save;
  const out = { ...save };
  if (!out.grip53) { out.grip53 = 1; aside(out, 'before53', () => true); }
  if (!out.dirt62) { out.dirt62 = 1; aside(out, 'before62', key => dirtKey(key, out.custom)); }
  return out;
}

/** key: 'car|track', 'car|track|laps', or 'lap|track|' on the boards of this device. own: the player's tracks. */
export const dirtKey = (key, own) => isDirt(key.split('|')[1] || '', own || {});

function aside(save, name, old) {
  const before = {};
  for (const k of TIMES) {
    const all = Object.entries(save[k] || {}), gone = all.filter(([key]) => old(key)), left = all.filter(([key]) => !old(key));
    if (!gone.length) continue;
    before[k] = Object.fromEntries(gone);
    if (left.length) save[k] = Object.fromEntries(left); else delete save[k];
  }
  if (Object.keys(before).length) save[name] = before;
}
