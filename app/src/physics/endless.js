// Ground without an end for the crawling trucks: the Endless Dunes, the Endless Trail and the Endless Rockies. Every height, soil, tree and rock is a formula of the place and of one number, the seed, so nothing has to be stored and new ground comes ahead of the truck for as long as it drives.
// Loaded with one of them (core/load.js, park-door.js). The picture: world/endless/. The run: trip.js. Sizes and sources: docs/endless.md.
// Lengths are metres: x to the right, z down the map, the runs begin towards +x. The functions for the game (height, ground, edge, back) take its units.
import { createDunes } from './endless-dunes.js';
import { createRockies } from './endless-rockies.js';
import { createTrail } from './endless-trail.js';
import { CELL, METRE } from './endless-kit.js';
import { createLoose } from './endless-loose.js';
import { roamStep } from './roam.js';
import { tripStep } from './trip.js';

export { CELL, METRE };
export const WIDE = 40000; // metres from edge to edge
const HIT = 150, KEEP = 700; // units: squares of the map in which collide.js looks for things to hit; how many of them, and of the cells with trees and rocks, are kept

/** A store that forgets the oldest. */
function kept(most, make) {
  const all = new Map();
  return (key, ...how) => {
    let v = all.get(key);
    if (v === undefined) { if (all.size >= most) all.delete(all.keys().next().value); all.set(key, v = make(...how)); }
    return v;
  };
}

/** What stands in each cell of the map, and what of it a truck can hit, as collide.js wants it. */
function things(land, loose) {
  const at = kept(KEEP, (i, j) => { const c = land.fill(i, j); c.hits = loose.solidOf(c); return c; }), cell = (i, j) => at(i * 65536 + j, i, j), SIDE = CELL * METRE;
  const hits = kept(KEEP, (a, b) => {
    const x0 = a * HIT, z0 = b * HIT, list = [], over = 40; // over: nothing that can be hit is thicker
    for (let i = Math.floor((x0 - over) / SIDE); i <= Math.floor((x0 + HIT + over) / SIDE); i++) for (let j = Math.floor((z0 - over) / SIDE); j <= Math.floor((z0 + HIT + over) / SIDE); j++) {
      for (const o of cell(i, j).hits) if (o.x + o.r > x0 && o.x - o.r < x0 + HIT && o.z + o.r > z0 && o.z - o.r < z0 + HIT) list.push(o);
    }
    return list;
  });
  return { cell, grid: { get: key => { const k = key.indexOf(','); return hits(key, +key.slice(0, k), +key.slice(k + 1)); } } };
}

/** What stops a truck in the Rockies: in a cave its walls, and nothing of what stands on the mountain above it. */
function wallsOf(land, grid) {
  const of = new WeakMap(), none = [];
  return {
    get(key) {
      const { under } = land; if (!under) return grid.get(key);
      let own = of.get(under);
      if (!own) { of.set(under, own = new Map()); for (const o of under.solid.map(({ x, z, r }) => ({ t: 0, x: x * METRE, z: z * METRE, r: r * METRE }))) for (let i = Math.floor((o.x - o.r) / HIT); i <= Math.floor((o.x + o.r) / HIT); i++) for (let j = Math.floor((o.z - o.r) / HIT); j <= Math.floor((o.z + o.r) / HIT); j++) { const k = `${i},${j}`; if (!own.has(k)) own.set(k, []); own.get(k).push(o); } }
      const inside = own.get(key), beside = (grid.get(key) || none).filter(o => { const p = under.at(o.x / METRE, o.z / METRE); return under.depth(p.s) < -1 || Math.abs(p.y) > 16; });
      return inside ? inside.concat(beside) : beside;
    },
  };
}

const ABOUT = {
  endlessdunes: { name: 'Endless Dunes', air: 2, stars: 2, theme: 'endlessdunes', desc: 'Sugar sand as far as you drive, new each time you start from the menu. Climb the long side of a dune, fly off its crest, or thread the gaps between them. Whoops wait on the flats, and the dunes grow the further out you go. Counts distance, average speed, flips and airtime.' },
  endlesstrail: { name: 'Endless Trail', stars: 2, theme: 'endlesstrail', desc: 'One trail that never ends, new each time you start from the menu: through deep woods, over red rock, across high desert and into the snow. Ledges, logs, mud, rock gardens and side slopes come closer together the further you get. Counts distance, average speed and flips.' },
  endlessrockies: { name: 'Endless Rockies', stars: 3, theme: 'endlessrockies', desc: 'High mountains to roam as you like. Trails branch off at every junction: shelf roads, passes above the trees, old mine roads, lookouts, tunnels and caves with crystal halls. A sign gives the name, the rating and the miles of each. Drive one to put it on your map, and drive all of it to finish it. The mountains and what you have found stay until you ask for new ones.' },
};

const MAKE = { endlessdunes: createDunes, endlesstrail: createTrail, endlessrockies: createRockies };
/** A track for the game. id: of ABOUT. seed: a whole number; the same one makes the same ground. at: the junction where a run in the Rockies goes on. */
export function endlessTrack(id, seed, at) {
  const land = MAKE[id](seed, WIDE, at), loose = createLoose(id === 'endlessrockies' ? 'rockies' : 'trees'), { cell, grid } = things(land, loose), none = [], units = f => (x, y) => f(x / METRE, y / METRE) * METRE;
  const height = units(land.height), open = land.open ? units(land.open) : height, walls = land.roam && wallsOf(land, grid), [x, z] = land.start.map(v => v * METRE), size = WIDE * METRE;
  return {
    ...ABOUT[id], width: 2 * land.half * METRE, surf: 'dirt', ww: size, wh: size, practice: true, crawl: true, tags: ['off'], course: true,
    ctrl: [0, 1, 2, 3, 4, 5].map(k => [x + k * 60, z]), branches: none, feat: none, // a line for whatever asks for one
    elev: { f: height, raw: height, x0: 0, z0: 0, G: 16, nx: 0, nz: 0 },
    ground: (px, py) => land.ground(px / METRE, py / METRE),
    survey: { exact: units(land.edge), drawn: units(land.drawn || land.height), edge: { x0: 0, z0: 0, G: METRE / 4, nx: WIDE * 4, nz: WIDE * 4 } },
    get breaks() { return loose.list; }, woken: [],
    colG: walls || grid, colL: none, colC: HIT,
    endless: {
      ...land, get under() { return land.under || null; }, outside: open, id, seed, cell, cellWide: CELL, METRE, cellOf: loose.cellOf, step: land.roam ? roamStep : tripStep,
      /** at: a junction of the Rockies to go on from. */
      startAt(at) { if (!at || !land.startFrom) return [x, z, land.start[2]]; const [u, v, way] = land.startFrom(at); return [u * METRE, v * METRE, way]; },
      /** Where RECOVER puts a truck: [x, y, heading]. */
      back(px, py, a) { const [bx, bz, way] = land.back(px / METRE, py / METRE, a); return [bx * METRE, bz * METRE, way]; },
    },
  };
}
