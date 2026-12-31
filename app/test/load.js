// Test helpers: build a copy of the driving model from the data files.
import fs from 'node:fs';
import * as park from '../src/world/build/park.js';
import * as ground from '../src/physics/park.js';
import { openGround } from '../src/physics/park-door.js';
import * as endless from '../src/physics/endless.js';
import { openEndless } from '../src/physics/endless-door.js';
import { openTandem } from '../src/modes/tandem-door.js';
import * as partner from '../src/modes/partner.js';
import * as mountain from '../src/world/build/mountain.js';
import * as surveyed from '../src/world/build/surveyed.js';
import * as judging from '../src/physics/judging.js';
import { openJudging } from '../src/physics/judging-door.js';
import * as wreck from '../src/physics/wreck.js';
import { openWreck } from '../src/physics/smash.js';
import { LAYOUTS, courseOf, tracksIn } from '../src/core/layouts.js';
import { openMountain, openPark, openSurveyed } from '../src/world/build/door.js';

// in the game they are loaded with the ground of the park, of the mountain roads and of measured tracks, and the judges of drift runs with every track that has some
openPark(park);
openGround(ground);
openEndless(endless);
openTandem(partner);
openMountain(mountain);
openSurveyed(surveyed);
openJudging(judging);
openWreck(wreck); // here, when the car first moves

const own = files => Object.assign({}, ...Object.entries(files).map(([k, f]) => tracksIn(k, f)));
const dir = new URL('../', import.meta.url);
const json = f => JSON.parse(fs.readFileSync(new URL(f, dir), 'utf8'));
const folder = f => Object.fromEntries(fs.readdirSync(new URL(f, dir)).filter(n => n.endsWith('.json')).map(n => [n.slice(0, -5), json(f + n)]));

function allTracks() { // each mountain and each measured track is its own file
  const rest = folder('data/tracks/'), measured = k => k.startsWith('survey-'), parts = Object.keys(rest).filter(k => !measured(k)).map(k => rest[k]);
  return { real: { endlessdunes: { seed: 7 }, endlesstrail: { seed: 7 }, endlessrockies: { seed: 7 }, ...own(Object.fromEntries(Object.keys(rest).filter(measured).map(k => [k.slice(7), rest[k]]))) }, touge: { areas: Object.assign({}, ...parts.map(p => p.areas)), tracks: Object.assign({}, ...parts.map(p => p.tracks)) } };
}

export const live = folder('test/live/'); // what v4.8 did, for what the game still shares with it, and tracks and saves that only tests use
const { fairlane } = live; // a flat round of asphalt with an even bend everywhere: no longer in the game, but many tests drive there
// anyPart: these tests are about the physics, so every slider is open. What the SHOP opens is in parts.test.js.
export const data = { anyPart: true, colliders: { ...folder('data/colliders/'), fair: fairlane.colliders }, cars: folder('data/cars/'), tracks: allTracks(), models: folder('data/models/') };
data.tracks.real.fair = fairlane.track;
for (const id of Object.keys(LAYOUTS)) data.colliders[id] = data.colliders[courseOf(id)]; // the same things both ways

export const newSave48 = live['new-save']; // of a player who has just started v4.8, with the AE86 at Dearborn Depot

/** Random numbers that come in the same order each time. */
export function seeded(seed) {
  let s = seed;
  const f = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  f.reset = () => { s = seed; };
  return f;
}
