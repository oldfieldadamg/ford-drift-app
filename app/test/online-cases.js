// Runs for the online boards. tools/golden.mjs lets v4.8 say where they belong, online.test.js compares.
const car = { id: 'mustang', name: 'Mustang Dark Horse SC' }, bots = [{ name: 'A', dist: 900, fin: null, car }, { name: 'B', dist: 5000, fin: 80.2, car }];
const base = { track: 'fair', car, bots: [], score: 0, bestChain: 0, t: 0, laps: 3 };
const drift = { ...base, gm: 'drift', score: 12345.67, bestChain: 4321.9 }, ta = { ...base, gm: 'ta', lap: { n: 3, laps: [61.23456, 60.1, 62], sbest: 60.1 } }, race = { ...base, gm: 'race', fin: 90.12345, rp: { dist: 4000 }, bots };
const drag = { ...base, track: 'drag', gm: 'drag', dg: { ft: 1320, rt: 0.1234, et: 10.98765, trap: 131.26, fin: 11.1, red: false } };

/** { name: { c: the run, done, secs: the length of a drift run, gm: more of save.gm } } */
export const RUNS = {
  'drift, time over': { c: drift, secs: 90 }, 'drift, 3 minutes': { c: drift, secs: 180 }, 'drift, stopped early': { c: { ...drift, t: 12 }, done: false, secs: 90 }, 'drift, practice': { c: { ...drift, unl: true }, secs: 0 }, 'drift, no points': { c: { ...drift, score: 0.4 }, secs: 90 },
  'drift, dirt': { c: { ...drift, track: 'offroad' }, secs: 90 }, 'drift, pad': { c: { ...drift, track: 'skid', unl: true }, secs: 90 }, 'drift, test drive': { c: { ...drift, test: true }, secs: 90 },
  'drift, stage': { c: { ...drift, track: 'haruna', stage: true, t: 312.44 }, done: true, secs: 90 }, 'drift, quick stage': { c: { ...drift, track: 'irohaup', stage: true, t: 60 }, done: true, secs: 90 }, 'drift, stage given up': { c: { ...drift, track: 'haruna', stage: true, t: 312.44 }, done: false, secs: 90 },
  'laps': { c: ta, done: true }, 'one lap': { c: { ...ta, laps: 1, lap: { n: 1, laps: [61.23456], sbest: 61.23456 } }, done: true }, 'laps, stopped': { c: { ...ta, lap: { n: 1, laps: [61.23456], sbest: 61.23456 } }, done: false }, 'laps, free': { c: { ...ta, laps: 0 }, done: false }, 'laps, none': { c: { ...ta, lap: { n: 0, laps: [], sbest: null } }, done: false },
  'stage': { c: { ...ta, track: 'haruna', lap: undefined, t: 288.12345 }, done: true }, 'stage, given up': { c: { ...ta, track: 'haruna', lap: undefined, t: 288 }, done: false },
  'race': { c: race, done: true, gm: { diff: 'pro' } }, 'race, one lap': { c: { ...race, laps: 1 }, done: true, gm: { diff: 'easy' } }, 'race, given up': { c: { ...race, fin: null }, done: false }, 'race, stage': { c: { ...race, track: 'irohadown', laps: 1 }, done: true, gm: { diff: 'med' } },
  'drag': { c: drag, done: true }, 'drag, short': { c: { ...drag, dg: { ...drag.dg, ft: 660, trap: 0 } }, done: true }, 'drag, red light': { c: { ...drag, dg: { ...drag.dg, red: true } }, done: true }, 'drag, stopped': { c: { ...drag, dg: { ...drag.dg, fin: null, et: null } }, done: false },
};
/** What the next run would be: [track, save.gm, seconds]. */
export const NEXT = [['fair', { mode: 'drift' }, 180], ['haruna', { mode: 'drift' }, 90], ['fair', { mode: 'ta', taLaps: 5 }, 90], ['fair', { mode: 'ta', taLaps: 0 }, 90], ['haruna', { mode: 'ta' }, 90], ['fair', { mode: 'race', rLaps: 8 }, 90], ['haruna', { mode: 'race' }, 90], ['drag', { mode: 'drag', dDist: 'eighth' }, 90], ['drag', { mode: 'drag' }, 90]];
export const VALUES = [['drift~fair~90', 1234567.8], ['drag~660', 7.1], ['lap~fair', 61.2345], ['race~fair~3', 3725.5]];
