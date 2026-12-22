// Writes app/data/track-cards.json: what the menu says about each built-in track, and its outline, so that the menu does not load the tracks themselves.
//   node tools/track-cards.mjs           after a change to a track
//   node tools/track-cards.mjs --check   says whether the file is up to date
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { TRACKS } from '../app/src/core/choose.js';
import { skidCones, padSet } from '../app/src/physics/pad.js';
import { createState } from '../app/src/physics/state.js';
import { ML_LAYOUTS, ML_ROUTES, PAD_LAYOUTS } from '../app/src/physics/track-data.js';
import { prepTrack, v43Tags } from '../app/src/physics/track.js';

const SIZE = [240, 160], EDGE = 10, POINTS = 150;
const file = fileURLToPath(new URL('../app/data/track-cards.json', import.meta.url)), json = name => JSON.parse(fs.readFileSync(new URL(`../app/data/tracks/${name}.json`, import.meta.url), 'utf8'));
const round = v => Math.round(v * 10) / 10;

/** Fits points into the picture. room: extra on every side, in track units. */
function fit(points, room) {
  const xs = points.map(p => p[0]), ys = points.map(p => p[1]), [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const s = Math.min((SIZE[0] - 2 * EDGE) / (x1 - x0 + room), (SIZE[1] - 2 * EDGE) / (y1 - y0 + room));
  return { s, at: ([x, y]) => [round(SIZE[0] / 2 + (x - (x0 + x1) / 2) * s), round(SIZE[1] / 2 + (y - (y0 + y1) / 2) * s)] };
}
function line(points, at, closed) {
  const step = Math.max(1, Math.floor(points.length / POINTS)), some = points.filter((_, i) => i % step === 0 || i === points.length - 1);
  return `M${some.map(p => at(p).join(' ')).join('L')}${closed ? 'Z' : ''}`;
}

function cards() {
  const mountains = ['touge-haruna', 'touge-iroha'].map(json), touge = { areas: Object.assign({}, ...mountains.map(m => m.areas)), tracks: Object.assign({}, ...mountains.map(m => m.tracks)) };
  const sim = createState({ save: undefined, colliders: {}, real: json('real'), touge, random: () => 0.5, now: () => 0, input: () => ({}), ghost: () => null, emit() {} });
  return Object.fromEntries(Object.keys(TRACKS).map(id => {
    const T = prepTrack(sim, id), card = { name: T.name, desc: T.desc, stars: T.stars, tags: v43Tags(sim, id) };
    if (T.real) Object.assign(card, { real: T.real, src: T.src || '' });
    if (T.pad) {
      const own = T.padKey === 'ml' ? ML_LAYOUTS : PAD_LAYOUTS;
      card.layouts = Object.fromEntries(Object.entries(own).map(([k, L]) => {
        padSet(sim, T);
        const P = sim.SKID, edge = P.poly || [[P.x0, P.z0], [P.x1, P.z0], [P.x1, P.z1], [P.x0, P.z1]], { at } = fit(edge, 0), route = ML_ROUTES[k];
        return [k, { name: L.n, desc: L.d, pad: line(edge, at, true), ...(route && T.padKey === 'ml' && { road: line(route, at, true) }), cones: skidCones(sim, k).map(at) }];
      }));
      return [id, card];
    }
    const roads = [T, ...(T.br || [])], { s, at } = fit(roads.flatMap(r => r.pts), T.width);
    Object.assign(card, { metres: Math.round(T.len / 10), width: Math.max(2.5, round(T.width * s)), road: line(T.pts, at, !T.open), start: at(T.pts[0]) });
    if (T.open) Object.assign(card, { open: true, end: at(T.pts.at(-1)) });
    if (T.br?.length) card.more = T.br.map(b => line(b.pts, at, false));
    return [id, card];
  }));
}

const text = `{\n${Object.entries(cards()).map(([id, c]) => `"${id}":${JSON.stringify(c)}`).join(",\n")}\n}\n`;
if (!process.argv.includes('--check')) { fs.writeFileSync(file, text); console.log(`${file}: ${Math.round(text.length / 1024)} KB`); } else {
  const same = fs.existsSync(file) && fs.readFileSync(file, 'utf8') === text;
  console.log(same ? 'app/data/track-cards.json is up to date' : 'app/data/track-cards.json is out of date: run node tools/track-cards.mjs');
  process.exitCode = same ? 0 : 1;
}
