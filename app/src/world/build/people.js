// Who stands, sits and works beside the track, and how they behave. The live game's random numbers belong to its scenery, so the people have their own.
import { elevAt } from '../../physics/terrain.js';
import { mulberry } from '../../physics/util.js';

export const METRE = 10.5; // game units in a metre, as people are built
/** Whoever one recognizes again comes less often. */
export const STRIKING = new Set(['m04', 'm05', 'm18', 'suit', 'plaid']);

// The people of tools/people/cast.py, and how often each comes.
const MEN = { m01: 1, m02: 1, m04: 1, m05: 1, m06: 1, m08: 1, m09: 0.8, m10: 0.6, m11: 1, m12: 0.8, m13: 1, m14: 1, m16: 1, m18: 0.8, m20: 1, plaid: 1, denim: 0.6, suit: 0.15 }, WOMEN = { f01: 1, f03: 0.6, f04: 1, f05: 1, f07: 1, f08: 1, f09: 1, f12: 0.6, f13: 1, f14: 0.8, f15: 1, f17: 1, tank: 0.6 }, CHILDREN = { girl: 1, boy1: 1, boy2: 1 };
const ASIAN = ['m10', 'suit', 'f03', 'f12', 'tank'], TODDLE = 0.68; // how tall children are beside grown-ups
// On photos of real stands two out of three wear black, grey, navy or white; the rest is colourful.
const TOPS = [[.07, .07, .08], [.07, .07, .08], [.1, .1, .11], [.17, .18, .2], [.17, .18, .2], [.3, .31, .33], [.48, .5, .53], [.05, .08, .17], [.05, .08, .17], [.1, .16, .3], [.9, .9, .88], [.9, .9, .88], [.8, .8, .78], [.25, .27, .2], [.55, .5, .4],
  [.68, .1, .12], [.08, .22, .56], [.85, .64, .14], [.1, .34, .22], [.8, .38, .12], [.38, .55, .72], [.36, .11, .18], [.2, .24, .32]];
const CAPS = [[.02, .12, .5], [.78, .08, .1], [.92, .92, .9], [.1, .1, .12], [.9, .7, .1], [.14, .3, .2]], BROLLIES = [[.1, .1, .12], [.1, .1, .12], [.05, .14, .42], [.72, .1, .12], [.08, .34, .24], [.88, .62, .1], [.3, .5, .72]], TEAMS = [[.05, .2, .62], [.78, .1, .1], [.1, .1, .12], [.9, .9, .88], [.06, .42, .38]], ORANGE = [.96, .42, .05];

// By country: the flags people wave, and what marshals wear under their vests.
const PLACES = {
  jp: { flags: ['japan', 'japan', 'team1', 'team2', 'team3', 'team4'], overall: [.12, .2, .42] }, gb: { flags: ['britain', 'britain', 'team1', 'team2', 'team5'], overall: ORANGE },
  eu: { flags: ['germany', 'france', 'italy', 'spain', 'team2', 'team3', 'team4'], overall: ORANGE }, us: { flags: ['usa', 'usa', 'team1', 'team2', 'team3', 'team5'], overall: [.93, .93, .9] },
};
const OWN = { eifel: 'germany', styria: 'austria', ardennes: 'belgium', dunes: 'netherlands', dearborn: 'michigan' };

// What people do, with its weight, and what they do when the car comes past or slides.
const QUIET = { sit: { sit: 5, sittalk: 2.2, sitfilm: 1.4, sittext: 0.6 }, stand: { stand: 3, folded: 1.8, talk: 2, film: 2, text: 0.5, drink: 0.9, flag: 0.5 } };
const EXCITED = { sit: { sitcheer: 5, cheer: 3 }, sittalk: { sitcheer: 5, cheer: 3 }, sitfilm: { sitfilming: 3, cheer: 1 }, sittext: { sitcheer: 3, cheer: 1 }, film: { filming: 3, cheer: 1 }, flag: { waving: 1 } };

const pick = (rnd, weights) => {
  const all = Object.entries(weights);
  let r = rnd() * all.reduce((n, [, w]) => n + w, 0);
  return all.find(([, w]) => (r -= w) < 0)?.[0] ?? all[0][0];
};

/** Keeps people who look the same apart. twin(x, z, who): is one of them beside, before or behind this place? add({ x, z, who }): someone is there now. */
export function company() {
  const NEAR = 1.6 * METRE, places = new Map(), cell = (x, z) => Math.round(x / NEAR) * 100003 + Math.round(z / NEAR);
  return {
    twin(x, z, who) { for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) if (places.get(cell(x + i * NEAR, z + j * NEAR))?.some(p => p.who === who && (p.x - x) ** 2 + (p.z - z) ** 2 < NEAR ** 2)) return true; return false; },
    add(p) { const at = cell(p.x, p.z); places.has(at) ? places.get(at).push(p) : places.set(at, [p]); },
  };
}

/** X: from scene.js. Returns { person, visit }. person(x, z, floor, yaw, seated, job) puts someone there; yaw is the way they look, floor is above the ground. job: 'marshal' with a flag, 'post' beside one, 'photo', 'crew', 'medic', 'fire', 'guard', 'operator' of a television camera or 'vendor' at a stall; without one a fan. visit(guests): the people on the pieces of our own scenery, [x, z, height above the sea, yaw, seated, job]. */
export function createPeople(X) {
  const rnd = mulberry(X.n * 7919 + 17), one = list => list[Math.floor(rnd() * list.length)], chance = p => rnd() < p;
  const { region, country } = X.dressed || {}, where = PLACES[region] ? region : X.TG ? 'jp' : 'us', { flags, overall } = PLACES[where], home = OWN[country], orange = home === 'netherlands';
  const some = (from, n) => { const left = { ...from }, out = []; if (where === 'jp') for (const k of ASIAN) if (left[k]) left[k] *= 9; while (out.length < n) { const k = pick(rnd, left); delete left[k]; out.push(k); } return out; };
  const men = some(MEN, 8), women = some(WOMEN, 6), children = some(CHILDREN, 2), team = one(TEAMS), marshals = ['marshal1', 'marshal2', 'marshal3', 'marshal4'], turns = {};
  const STAFF = { marshal: marshals, post: marshals, crew: ['shirt', men[0], 'tie', men[1], men[2]], medic: ['medic1', 'medic2'], fire: ['fire'], guard: ['guard'], operator: men.slice(3, 5), vendor: [women.find(w => w !== 'f15'), men[5]] };
  const next = job => { const all = STAFF[job], key = job === 'post' ? 'marshal' : job; turns[key] = (turns[key] ?? Math.floor(rnd() * all.length)) + 1; return all[turns[key] % all.length]; }; // in turns, so that no twins stand side by side
  const around = company();
  const person = (x, z, floor, yaw, seated, job) => {
    const p = { x, z, yaw, phase: rnd(), size: 0.95 + 0.09 * rnd(), keen: 0.1 + 0.8 * rnd() }; // keen: how much has to happen before they join in, 0 to 1
    let tall = 1;
    if (job && job !== 'photo') {
      const crew = job === 'crew', does = job === 'marshal' ? 'flag' : job === 'vendor' || job === 'operator' ? 'serve' : crew ? one(['radio', 'post', 'talk']) : one(['post', 'post', 'radio', 'stand']);
      Object.assign(p, { who: next(job), job, does, excited: job === 'marshal' ? 'waving' : does, flag: 'yellow', ...(job !== 'marshal' && { keen: 2 }), ...(job === 'marshal' && { keen: 0.3 }) });
      if (crew) Object.assign(p, { top: team, cap: chance(0.6) && team, ears: chance(0.6) }); else if (job === 'marshal' || job === 'post') Object.assign(p, { top: overall, legs: overall }); else if (job === 'medic') Object.assign(p, { top: [.75, .1, .1], legs: [.75, .1, .1] }); else if (job === 'vendor') Object.assign(p, { top: one([[.92, .92, .9], [.12, .12, .14], team]), cap: chance(0.6) && one(CAPS) }); else if (job === 'operator') Object.assign(p, { top: [.14, .15, .18], cap: [.1, .1, .12], ears: true });
    } else {
      const child = !job && !chance(0.93), kin = child ? children : chance(0.62) ? men : women, first = one(kin), does = pick(rnd, QUIET[seated ? 'sit' : 'stand']);
      let who = STRIKING.has(first) && chance(0.7) ? one([...men, ...women].filter(w => !STRIKING.has(w))) : first;
      for (let k = 0; k < 5 && around.twin(x, z, who); k++) who = one(kin);
      if (child) tall = TODDLE;
      Object.assign(p, { who, does, excited: pick(rnd, EXCITED[does] || { cheer: 3, clap: 1 }), top: orange && chance(0.7) ? ORANGE : one(TOPS), cap: chance(child ? 0.6 : 0.4) && (orange && chance(0.7) ? ORANGE : one(CAPS)), shades: !child && chance(0.2), ears: chance(child ? 0.35 : 0.04), brolly: !child && does !== 'flag' && chance(0.3) && one(BROLLIES), flag: home && chance(0.6) ? home : one(flags) });
      if (job) Object.assign(p, { who: one(men), job, camera: true, does: chance(0.4) ? 'photo' : 'photo2', excited: 'filming', keen: 2, top: one([[.2, .21, .23], [.5, .46, .36], [.24, .27, .2]]), cap: chance(0.5) && [.1, .1, .12], ears: false, shades: false, brolly: false });
    }
    p.rise = seated ? (1 - tall) * 0.45 * METRE : 0; // the feet of a child on a bench are in the air
    p.y = floor + (X.T.elev ? elevAt(X.T, x, z) : 0) + p.rise;
    p.slope = X.T.elev && !floor ? [elevAt(X.T, x + 6, z) - elevAt(X.T, x - 6, z), elevAt(X.T, x, z + 6) - elevAt(X.T, x, z - 6)].map(v => v / 12) : [0, 0]; // for their shade
    p.seated = !!seated;
    around.add(p);
    X.people.push(p);
    return p;
  };
  return { person, visit(guests) { for (const [x, z, high, ...rest] of guests) person(x, z, 0, ...rest).y += high - (X.T.elev ? elevAt(X.T, x, z) : 0); } };
}

/** Marshals with a flag and a colleague behind the barriers outside of corners, here and there a photographer, and the people who work at the start. Not on the player's own tracks' mountain roads. */
export function placeWorkers(X) {
  const { T, person, at, facing, onRoad, hw, n } = X, luck = mulberry(n * 53 + 11), free = (p, room) => !onRoad(p[0], p[1], 30) && !(X.cap || []).some(q => (q.x - p[0]) ** 2 + (q.y - p[1]) ** 2 < room * room);
  let last = -1e9, posts = 0, along = 0;
  for (let i = 1; i < (T.open ? n - 14 : n); i++) {
    along += Math.hypot(T.pts[i][0] - T.pts[i - 1][0], T.pts[i][1] - T.pts[i - 1][1]);
    const k = Math.abs(T.kap[i]);
    if (k < 1 / 700 || k < Math.abs(T.kap[i - 1]) || k < Math.abs(T.kap[(i + 1) % n]) || along - last < 2600 || i < 12) continue;
    const s = T.kap[i] > 0 ? -1 : 1, d = hw + 98, yaw = facing(i, s), spot = (a, more = 0) => at(i, a, s * (d + more));
    if (!free(spot(0), 14) || !free(spot(12), 14)) continue;
    last = along; posts++;
    person(...spot(0), 0, yaw + (luck() - 0.5) * 0.4, false, 'marshal');
    person(...spot(13, 5), 0, yaw + (luck() - 0.5) * 0.6, false, 'post');
    if (posts % 2) for (const a of [-26, -36].slice(0, 1 + (luck() < 0.5))) if (free(spot(a), 14)) person(...spot(a), 0, yaw + 0.3 * (luck() - 0.5), false, 'photo');
  }
  startLine(X, (a, c) => at(0, a, c), c => facing(0, c));
}

/** Beside the start: the crew with their radios, medics, a fire marshal and a guard. spot(along, across), yaw(side): of someone there who looks at the road. */
export function startLine({ person, hw, onRoad }, spot, yaw, far = 62) {
  const luck = mulberry(77), side = [1, -1].find(s => [-60, 0, 60].every(a => !onRoad(...spot(a, s * (hw + far)), 20)));
  if (!side) return;
  const put = (a, back, turn, job) => person(...spot(a, side * (hw + far + back)), 0, yaw(side) + turn, false, job);
  for (const [a, back, turn] of [[-22, 0, 0.3], [-13, 3, -0.2], [-6, -1, 0.1], [6, 2, -0.5], [14, 0, 0.4]]) put(a + luck() * 3, back, turn, 'crew');
  put(42, 1, 0.2, 'medic'); put(50, 3, -0.3, 'medic'); put(62, 0, 0, 'fire'); put(-48, 2, 0.1, 'guard'); put(-36, -2, 0.2, 'photo'); put(26, -2, -0.2, 'photo');
}
