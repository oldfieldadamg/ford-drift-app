// Which of the solid things of each track give way when a car hits them (physics/smash.js, docs/destructible.md): writes `loose` and `fell` into app/data/colliders/<track>.json, and `loose` into app/data/venues/<track>.json.
//   node tools/loose.mjs [track ...]   after a change to scenery, and after survey/solid.mjs, circuits/solid.mjs, dirt-test-solid.mjs or venues.mjs, which write the files without them. All tracks: about 1 min; --check only compares
// What the pieces of scenery in the venue files are, by name, is in PIECES below; the builders in world/build/ say it for theirs (loose() and looseWall() in capture.js).
import fs from 'node:fs';
import { data } from '../app/test/load.js';
import { createSim } from '../app/src/physics/sim.js';
import { KINDS } from '../app/src/physics/smash.js';
import { keepPeople } from '../app/src/world/build/capture.js';
import * as countryside from '../app/src/world/build/countryside.js';
import { buildWorld } from '../app/src/world/build/scene.js';
import { isReversed, placeOf } from '../app/src/core/layouts.js';
import { packLoose } from '../app/src/core/join-solid.js';
import { fellOf } from '../app/src/world/solid.js';
import { arrived, setFor } from '../app/src/world/grown.js';

for (const f of fs.readdirSync(new URL('../app/data/', import.meta.url)).filter(f => /^(trees|woods).*\.json$/.test(f))) arrived({ set: f.slice(0, -5).replace('trees-', ''), meta: JSON.parse(fs.readFileSync(new URL(`../app/data/${f}`, import.meta.url), 'utf8')) });
const M = 10.17, folder = new URL('../app/data/', import.meta.url), json = f => JSON.parse(fs.readFileSync(new URL(f, folder), 'utf8'));
/** What stays: buildings, stands, rocks, and boards on steel posts. */
const SOLID = /pits|ferris|score|bleacher|billboard|watertower|arch|balanced|butte|cliff|fins|goblins|ledge|mesa|rocks|slabs|rock-|cabin|headframe|mill|orebin|portal|power-house|shaft-house|tram-tower|waste|pump|tank|grass/;
/** Somebody sits, stands or works on these (person() in tools/scenery/circuit.py), and nobody is ever hit. */
const MANNED = /\/(scaffold|post|yatai|burger|icecream|picnic|bus|pagodas|frites|waffles|concrete|bleacher|coach|tailgate|foodtruck|golf)|eu\/wagon/;
const PIECES = [[/canopy/, 'canopy'], [/loos|vending|wagon/, 'stall'], [/lorry|screen/, 'heavy'], [/barrel/, 'bin'], [/crates|trough/, 'crate'], [/cart/, 'cart'], [/cholla|pear|sage|yucca|ocotillo/, 'shrub'],
  [/saguaro/, 'cactus'], [/juniper|snag/, 'juniper'], [/fence/, 'railfence'], [/pickup|boiler/, 'truck'], [/kei/, 'car'], [/pole/, 'pole'], [/ranch|flags/, 'post'], [/skull/, 'sign'], [/flag$/, 'mast'], [/nobori/, 'stake'], [/dome/, 'tent'], [/camper|classc/, 'camper'], [/cairn/, 'cairn'], [/shed/, 'shed']];
const pieceOf = name => { if (SOLID.test(name) || MANNED.test(name)) return undefined; const p = PIECES.find(([r]) => r.test(name)); if (!p) throw new Error(`${name}: what is that? Add it to tools/loose.mjs`); return p[1]; };
const FOOT = 0.75; // of what stops a car nowhere yet, so much of its width counts: boughs and cloth give way

const args = process.argv.slice(2), check = args.includes('--check'), names = args.filter(a => !a.startsWith('--')), sim = createSim(data), all = {};
let wrong = 0;
for (const key of Object.keys(data.colliders)) {
  if (names.length ? !names.includes(key) && !names.includes(placeOf(key)) || isReversed(key) : key === 'fair' || isReversed(key)) continue; // that one is only for the tests
  sim.start({ car: 'f150_raptor_r', track: key, mode: key === 'drag' ? 'drag' : 'drift' });
  const T = sim.track, venue = fs.existsSync(new URL(`venues/${placeOf(key)}.json`, folder)) && json(`venues/${placeOf(key)}.json`), set = setFor(T.theme, key), file = json(`colliders/${key}.json`);
  const world = buildWorld({ key, track: T, pad: sim.pad, woods: set === 'woods', groves: set !== 'woods' && set, dressed: venue || (T.circuit ? {} : undefined), countryside });
  if (world.solid.b.length !== file.b.length || world.solid.c.length !== file.c.length) throw new Error(`${key}: the scenery is not that of its collider file`);
  const { loose, fell } = { loose: world.loose, fell: fellOf(world) };
  save(key, `colliders/${key}.json`, file, { ...packLoose(loose), fell });
  const count = {}; for (const l of loose) count[l[0]] = (count[l[0]] || 0) + (l.length < 8 ? l[2] - (l[6]?.length || 0) : 1);
  if (fell) count.trees = Object.keys(fell.c || {}).length + (fell.t || []).filter(Boolean).length;
  if (venue && key === placeOf(key)) {
    const own = []; let nb = 0, nc = 0;
    venue.things.forEach(([k, x, y, a, size = 1], thing) => {
      const [group, name] = venue.names[k].split('/'), m = (all[group] ||= json(`scenery/${group}.json`)).models[name], k1 = size * M, theirs = (list, from, [px, py]) => list[from] && Math.abs(Math.hypot(list[from][0] - x, list[from][1] - y) - Math.hypot(px, py) * k1) < 0.3; // some small ones stop nobody and have none in the file
      const b = m.boxes.flatMap(p => (theirs(venue.b, nb, p) ? [nb++] : [])), c = m.rounds.flatMap(p => (theirs(venue.c, nc, p) ? [nc++] : []));
      const kind = pieceOf(venue.names[k]); if (!kind) return;
      const box = b.length ? venue.b[b[0]] : undefined, r = c.length && venue.c[c[0]][2], [x0, x1, y0, y1] = m.wide, half = [Math.max(-x0, x1), Math.max(-y0, y1)].map(v => (KINDS[kind].tip && /nobori|pole|skull/.test(name) ? 0.14 : v * FOOT) * size * M);
      if (box && Math.hypot(box[0] - x, box[1] - y) > m.reach * size * M + 1) throw new Error(`${key}: ${venue.names[k]} is not where its box is`);
      own.push([kind, box ? box[0] : x, box ? box[1] : y, a, box ? box[2] : r || half[0], box ? box[3] : r || half[1], m.high * size * M].map(v => (typeof v === 'number' ? Math.round(v * 100) / 100 : v)).concat([b, c, thing]));
    });
    if (nb !== venue.b.length || nc !== venue.c.length) throw new Error(`${key}: ${nb} of ${venue.b.length} boxes and ${nc} of ${venue.c.length} round things belong to pieces`);
    const kept = keepPeople(own, venue.b, [...world.people, ...venue.things.filter(([k]) => MANNED.test(venue.names[k])).map(([, x, z]) => ({ x, z }))]);
    save(key, `venues/${key}.json`, venue, { loose: kept });
    for (const l of kept) count[l[0]] = (count[l[0]] || 0) + 1;
  }
  console.log(`${key}:`, Object.entries(count).map(([k, n]) => `${n} ${k}`).join(', ') || 'nothing');
}
function save(key, name, had, more) {
  const { loose: _, many: ___, fell: __, ...rest } = had, next = { ...rest, ...(more.loose?.length && { loose: more.loose }), ...(more.many?.length && { many: more.many }), ...(more.fell && { fell: more.fell }) }, text = `${JSON.stringify(next)}\n`, url = new URL(name, folder);
  if (JSON.stringify(had) === JSON.stringify(next)) return;
  if (check) { wrong++; console.log(`${name}: other things would come loose now`); } else fs.writeFileSync(url, text);
}
if (wrong) process.exitCode = 1;
