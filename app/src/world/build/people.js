// Who stands and sits beside the track, and how they behave. The live game's random numbers belong to its scenery, so the people have their own.
import { elevAt } from '../../physics/terrain.js';
import { mulberry } from '../../physics/util.js';

export const METRE = 10.5; // game units in a metre, as people are built
const KINDS = { tee: 1, cap: 0.95, jacket: 1.1, ponytail: 1, big: 0.7, kid: 0.6 }; // how often, and all there are; made by tools/spectators.py
const TALL = { kid: 0.72 };
const SKIN = [[.95, .78, .66], [.93, .76, .62], [.78, .57, .42], [.66, .46, .33], [.5, .34, .24], [.36, .24, .17]];
const HAIR = [[.08, .06, .05], [.16, .1, .06], [.3, .18, .1], [.5, .3, .14], [.78, .62, .36], [.6, .6, .6]];
const TOPS = [[.8, .1, .12], [.08, .26, .72], [.92, .92, .92], [.93, .72, .12], [.13, .13, .16], [.12, .48, .26], [.9, .42, .1], [.45, .48, .52], [.35, .6, .82], [.5, .14, .2]];
const LEGS = [[.14, .18, .3], [.22, .28, .42], [.12, .12, .14], [.55, .48, .36], [.35, .36, .38], [.3, .32, .22]];
const TEAM = [[.02, .2, .72], [.02, .2, .72], [.85, .08, .1], [.95, .95, .95], [.1, .1, .12], [.95, .75, .1]]; // caps, flags and the shirt under a jacket

// What people do, with its weight: while it is quiet, and when the car comes past or slides.
const QUIET = {
  sit: { sit: 5, sittalk: 1.6, sitfilm: 1.2, sitclap: 0.3 },
  stand: { stand: 3.5, folded: 2.4, film: 1.8, wave: 0.5, clap: 0.3, flag: 0.7 },
};
const EXCITED = { cheer: 4, clap: 3, wave: 1.2, flag: 1.4 };

const pick = (rnd, weights) => {
  const all = Object.entries(weights);
  let r = rnd() * all.reduce((n, [, w]) => n + w, 0);
  return all.find(([, w]) => (r -= w) < 0)?.[0] ?? all[0][0];
};

/** X: from scene.js. Returns person(x, z, floor, yaw, seated): puts someone there; yaw is the way they look, floor is above the ground. */
export function createPeople(X) {
  const rnd = mulberry(X.n * 7919 + 17), one = list => list[Math.floor(rnd() * list.length)];
  return (x, z, floor, yaw, seated) => {
    const who = pick(rnd, KINDS), tall = (TALL[who] || 1) * (0.95 + 0.1 * rnd()), calm = pick(rnd, QUIET[seated ? 'sit' : 'stand']), films = calm.endsWith('film');
    X.people.push({
      who, x, z, yaw, size: 0.95 + 0.1 * rnd(),
      y: floor + (X.T.elev ? elevAt(X.T, x, z) : 0) + (seated ? (1 - tall) * 0.45 * METRE : 0), // the feet of a child on a bench are in the air
      calm, excited: films && rnd() < 0.7 ? 'film' : calm === 'flag' ? 'flag' : pick(rnd, EXCITED), // most who film go on filming, but they stand up for it
      keen: 0.1 + 0.8 * rnd(), phase: rnd(), // keen: how much has to happen before they join in, 0 to 1
      skin: one(SKIN), hair: one(HAIR), top: one(TOPS), legs: one(LEGS), extra: one(TEAM),
    });
  };
}
