// Traffic lights of a town (T.circuit.signals, from tools/circuits/lights.py): which lamp burns when. There is no picture here, render/signals.js draws them.
// Woodward's lights stand about a mile apart. At its speed limit of 45 mph that takes 96 s, so with a cycle of 96 s who drives 45 finds green again at the next one, in both directions, and Webster and Normandy Road in the middle are half a cycle later.
const MPH45 = 20.12; // m/s
/** Seconds. Yellow: 1 s to react and braking with 10 ft/s2 from 45 mph (and 30 mph on the side streets), then red for everybody until the crossing is empty: the rule of the Institute of Transportation Engineers. */
export const CYCLE = 96, YELLOW = 4.3, SIDE_YELLOW = 3.2, ALL_RED = 2, GREEN = 56, SIDE_GREEN = CYCLE - GREEN - YELLOW - SIDE_YELLOW - 2 * ALL_RED;
const wrap = t => ((t % CYCLE) + CYCLE) % CYCLE;

/** 'green', 'yellow' or 'red' for one direction. t: seconds since the main road got green. side: for those who cross it. */
export function lampAt(t, side) {
  const s = wrap(side ? t - GREEN - YELLOW - ALL_RED : t), green = side ? SIDE_GREEN : GREEN;
  return s < green ? 'green' : s < green + (side ? SIDE_YELLOW : YELLOW) ? 'yellow' : 'red';
}

/** When each crossing begins its cycle, in seconds: one after the other for a car at the speed limit. list: T.circuit.signals; mile 0 and 1 are the crossings where the way up and the way down begin. length: of the loop in m. */
export function offsets(list, length) {
  const [first, last] = [0, 1].map(k => list.find(j => j.mile === k)), north = Math.min(...list.flatMap(j => j.cross.map(c => c.at)).filter(at => at >= 0));
  const wave = at => (at - (at < north ? first.main[0].at : last.main[1].at)) / MPH45, out = list.map(j => {
    if (!j.main.length) return null;
    let x = 0, y = 0; // both directions share one clock: the middle of what suits each
    for (const m of j.main) { const a = wave(m.at) / CYCLE * 2 * Math.PI; x += Math.cos(a); y += Math.sin(a); }
    return wrap(Math.atan2(y, x) / 2 / Math.PI * CYCLE);
  });
  // where the loop turns round it waits for the others; it gets green early enough to reach the next light as that one turns green
  return list.map((j, i) => {
    if (out[i] !== null) return out[i];
    const from = j.cross[0].at, ahead = list.flatMap((k, q) => k.main.map(m => ({ d: (m.at - from + length) % length, q }))).sort((a, b) => a.d - b.d)[0];
    return wrap(out[ahead.q] - ahead.d / MPH45 - 5 - GREEN - YELLOW - ALL_RED);
  });
}
