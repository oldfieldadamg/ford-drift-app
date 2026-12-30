// Test helpers: read the recordings and build a copy of the driving model from the data files.
import fs from 'node:fs';
import { replay as replayWith } from './replay.js';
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

const dir = new URL('../', import.meta.url);
const json = f => JSON.parse(fs.readFileSync(new URL(f, dir), 'utf8'));
const folder = f => Object.fromEntries(fs.readdirSync(new URL(f, dir)).filter(n => n.endsWith('.json')).map(n => [n.slice(0, -5), json(f + n)]));

function allTracks() { // each mountain and each measured track is its own file
  const rest = folder('data/tracks/'), measured = k => k.startsWith('survey-'), parts = Object.keys(rest).filter(k => !measured(k)).map(k => rest[k]);
  return { real: { endlessdunes: { seed: 7 }, endlesstrail: { seed: 7 }, endlessrockies: { seed: 7 }, ...Object.fromEntries(Object.keys(rest).filter(measured).map(k => [k.slice(7), rest[k]])) }, touge: { areas: Object.assign({}, ...parts.map(p => p.areas)), tracks: Object.assign({}, ...parts.map(p => p.tracks)) } };
}

export const recordings = folder('test/golden/');
export const live = folder('test/live/');
// anyPart: these tests are about the physics, so every slider is open. What the SHOP opens is in parts.test.js.
export const data = { anyPart: true, colliders: folder('data/colliders/'), cars: folder('data/cars/'), tracks: allTracks(), models: folder('data/models/') };
export const data48 = { ...data, colliders: { ...data.colliders, ...live['circuits-solid'] }, tracks: { ...data.tracks, real: live.circuits } }; // the recordings drove on v4.8's flat circuits

export { seeded } from './replay.js';
export const inputsOf = rec => rec.inputs || recordings[rec.inputsFrom].inputs;
export const replay = (rec, options) => replayWith(rec, data48, { inputs: inputsOf(rec), ...options });

// Largest distance between two runs, in game units (10 units = 1 m).
export const spread = (a, b) => Math.max(...a.map((s, i) => Math.hypot(s.x - b[i].x, s.y - b[i].y)));
