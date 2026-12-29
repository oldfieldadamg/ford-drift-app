// Writes what the menu says about each built-in track (app/data/track-cards.json) and draws of it (track-drawings.json, only fetched when the tracks are shown), so that the menu does not load the tracks themselves.
//   node tools/track-cards.mjs           after a change to a track
//   node tools/track-cards.mjs --check   says whether the files are up to date
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { TRACKS, filesFor } from '../app/src/core/choose.js';
import { drawing, fit, line } from '../app/src/core/track-card.js';
import { skidCones, padSet } from '../app/src/physics/pad.js';
import * as endless from '../app/src/physics/endless.js';
import { isEndless, openEndless } from '../app/src/physics/endless-door.js';
import * as ground from '../app/src/physics/park.js';
import { openGround } from '../app/src/physics/park-door.js';
import { createState } from '../app/src/physics/state.js';
import { ML_LAYOUTS, ML_ROUTES, PAD_LAYOUTS } from '../app/src/physics/track-data.js';
import { prepTrack, v43Tags } from '../app/src/physics/track.js';

openGround(ground);
openEndless(endless);

const FACTS = 'track-cards.json', DRAWINGS = 'track-drawings.json', DRAWN = ['road', 'more', 'pad', 'cones', 'width', 'start', 'end'];
const fileOf = name => fileURLToPath(new URL(`../app/data/${name}`, import.meta.url)), json = name => JSON.parse(fs.readFileSync(new URL(`../app/data/tracks/${name}.json`, import.meta.url), 'utf8'));
function cards() {
  const mountains = ['touge-haruna', 'touge-iroha'].map(json), touge = { areas: Object.assign({}, ...mountains.map(m => m.areas)), tracks: Object.assign({}, ...mountains.map(m => m.tracks)) };
  const sim = createState({ save: undefined, colliders: {}, real: Object.fromEntries(Object.keys(TRACKS).filter(id => filesFor(id).survey || isEndless(id)).map(id => [id, isEndless(id) ? { seed: 7 } : json(`survey-${id}`)])), touge, random: () => 0.5, now: () => 0, input: () => ({}), ghost: () => null, emit() {} });
  return Object.fromEntries(Object.keys(TRACKS).map(id => {
    const T = prepTrack(sim, id), card = { name: T.name, desc: T.desc, stars: T.stars, tags: v43Tags(sim, id) };
    if (T.real) Object.assign(card, { real: T.real, src: T.src || '' });
    if (T.endless) { const [pts, more] = T.endless.card(), { metres, ...own } = drawing({ pts, more, width: id === 'endlessdunes' ? 5 : 7, open: true, len: 0, unit: 1 }); return [id, { ...card, practice: true, ...own }]; } // a piece of it
    if (T.practice) card.practice = true; // no clock in Drift
    if (T.pad) {
      const own = T.padKey === 'ml' ? ML_LAYOUTS : PAD_LAYOUTS;
      card.layouts = Object.fromEntries(Object.entries(own).map(([k, L]) => {
        padSet(sim, T);
        const P = sim.SKID, edge = P.poly || [[P.x0, P.z0], [P.x1, P.z0], [P.x1, P.z1], [P.x0, P.z1]], { at } = fit(edge, 0), route = ML_ROUTES[k];
        return [k, { name: L.n, desc: L.d, pad: line(edge, at, true), ...(route && T.padKey === 'ml' && { road: line(route, at, true) }), cones: skidCones(sim, k).map(at) }];
      }));
      return [id, card];
    }
    Object.assign(card, drawing({ pts: T.pts, more: (T.br || []).map(b => b.pts), width: T.width, open: T.open, len: T.len, area: T.area, cones: T.padCones, unit: T.circuit ? 10.17 : 10 }));
    return [id, card];
  }));
}

const without = (card, drawn) => Object.fromEntries(Object.entries(card).filter(([k]) => DRAWN.includes(k) === drawn));
/** One half of a card: its drawing, or everything else. */
const half = ({ layouts, ...card }, drawn) => ({ ...without(card, drawn), ...(layouts && { layouts: Object.fromEntries(Object.entries(layouts).map(([k, L]) => [k, without(L, drawn)])) }) });
const all = Object.entries(cards()), text = drawn => `{\n${all.map(([id, c]) => `"${id}":${JSON.stringify(half(c, drawn))}`).join(',\n')}\n}\n`;
for (const [name, drawn] of [[FACTS, false], [DRAWINGS, true]]) {
  const file = fileOf(name), now = text(drawn);
  if (!process.argv.includes('--check')) { fs.writeFileSync(file, now); console.log(`${file}: ${Math.round(now.length / 1024)} KB`); continue; }
  const same = fs.existsSync(file) && fs.readFileSync(file, 'utf8') === now;
  console.log(same ? `app/data/${name} is up to date` : `app/data/${name} is out of date: run node tools/track-cards.mjs`);
  if (!same) process.exitCode = 1;
}
