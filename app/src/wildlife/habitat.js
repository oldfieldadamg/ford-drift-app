// What an animal knows about a track, in metres: the ground, trees and rocks, water, the trail, and which animal lives where.
// Which animal belongs where, with sources: docs/wildlife.md.
import { v27Contact } from '../physics/collide.js';
import { terrainAt, elevAt } from '../physics/terrain.js';
import { clamp } from '../physics/util.js';

export const METRE = 10.17; // game units
const CELL = 24; // metres, squares in which trees are looked up
/** How thick the trunk of a tree is at its foot, as a share of its height, measured in the files of tools/trees.mjs. Only trees with one straight trunk can be climbed. */
export const TRUNK = { pine: 0.0165, spruce: 0.017, aspen: 0.0087, douglasfir: 0.0134, hemlock: 0.0139, oldfir: 0.0177, snag: 0.034 };
/** The highest twig of the dead tree in data/trees, as shares of its height: a perch. */
const TIP = [-0.144, 1, -0.249];
const step = (v, a, b) => clamp((v - a) / (b - a), 0, 1);

/** The Rocky Mountains of the San Juans, each 0 to 1. Mule deer up to the last trees and in the meadows, few on the tundra, none on loose rock. No squirrels: the gray one does not live that high, the pine squirrel there would need a model of its own. */
const rockies = (wood, meadow, talus, snow) => ({ deer: (1 - step(talus, 0.2, 0.6)) * (1 - 0.7 * snow) * Math.max(0.6 * wood, meadow, 0.2), coat: 'mule', squirrel: 0, hawk: 1, thick: wood });
/** Which part of the park a place is in, and who lives there. */
function inPark(park) {
  return (x, z) => {
    const woods = park.grows('trees', x, z), red = park.grows('red', x, z), sand = park.grows('sand', x, z), stone = park.grows('stone', x, z), open = 1 - step(Math.max(sand, stone), 0.3, 0.6);
    const lab = park.strip?.(x * METRE, z * METRE) ? 0 : 1;
    if (park.rockies(x, z) > 0.5) return rockies(woods, open * (1 - step(woods, 0.1, 0.4)), Math.max(stone, park.grows('talus', x, z)), park.grows('snow', x, z));
    return { deer: lab * open * (red > 0.4 ? 0.25 : 0.25 + 0.75 * step(woods, 0.1, 0.5)), coat: red > 0.3 || x > 1500 ? 'mule' : 'white', squirrel: lab * open * step(woods, 0.35, 0.6) * (1 - step(red, 0.2, 0.5)), hawk: 1, thick: woods };
  };
}
function onTrail(land) {
  if (land.zone) return (x, z) => { const q = land.zone(x, z, land.drawn(x, z), land.slopeAt(x, z)); return rockies(q.wood, q.meadow, q.talus, q.snow); };
  return (x, z) => { const c = land.country(x, z); return { deer: c.forest + 0.35 * c.desert + 0.2 * c.rock + 0.5 * c.snow, coat: c.forest > 0.5 ? 'white' : 'mule', squirrel: c.forest + 0.3 * c.snow, hawk: 1, thick: c.forest }; };
}
const PLACES = { // tracks without a map of what grows: the same everywhere, only squirrels need trees close by. None where a few pines stand far from the track in dry, open country
  offroad: { deer: 0.5, coat: 'mule', squirrel: 0 }, dirttest: { deer: 0.3, coat: 'white', squirrel: 0 }, proving: { deer: 0.3, coat: 'mule', squirrel: 0 },
  rocktrail: { deer: 0.2, coat: 'mule', squirrel: 0 }, river: { deer: 0.8, coat: 'white', squirrel: 0.7 }, endlessdunes: { deer: 0, coat: 'white', squirrel: 0 },
}, OWN = { deer: 0.5, coat: 'white', squirrel: 0.6 };

/** T: sim.track. key: its id. trees: what buildWorld() planted, for tracks that end. ground(x, y, z): height of the drawn ground in game units, or nothing. */
export function createHabitat(T, key, trees = [], ground = () => undefined) {
  const land = T.endless, wide = T.ww / METRE, deep = T.wh / METRE, same = { ...OWN, ...PLACES[key], hawk: 1, thick: 0.4 };
  const live = T.park ? inPark(T.park) : land?.country ? onTrail(land) : () => same;
  const formula = land ? land.drawn || land.height : (x, z) => (T.elev ? elevAt(T, x * METRE, z * METRE) : T.feat?.length ? terrainAt(T, x * METRE, z * METRE).h : 0) / METRE;
  const plain = t => ({ x: t.x / METRE, z: t.z / METRE, y: t.y / METRE, tall: t.tall / METRE, kind: t.kind, turn: t.turn, thick: (TRUNK[t.kind] || 0.02) * t.tall / METRE, bush: !!t.bush, climb: !t.bush && !!TRUNK[t.kind] && t.tall > 5 * METRE });
  const cells = new Map(), kept = new Map();
  if (!land) for (const t of trees) { const k = `${Math.floor(t.x / METRE / CELL)},${Math.floor(t.z / METRE / CELL)}`; if (!cells.has(k)) cells.set(k, []); cells.get(k).push(plain(t)); }
  const C = land ? land.cellWide : CELL;
  function cell(i, j) {
    if (!land) return cells.get(`${i},${j}`) || [];
    if (i < 0 || j < 0) return [];
    const k = i * 65536 + j;
    if (!kept.has(k)) { if (kept.size > 120) kept.clear(); kept.set(k, land.cell(i, j).trees.map(plain)); }
    return kept.get(k);
  }
  const hab = {
    wide, deep, live,
    inside: (x, z, by = 6) => x > by && z > by && x < wide - by && z < deep - by,
    high: formula,
    /** Height of the ground as it is seen. */
    ground(x, z) { const h = formula(x, z) * METRE, seen = ground(x * METRE, z * METRE, h); return (seen === undefined ? h : seen) / METRE; },
    slope: (x, z, by = 1.5) => Math.hypot(formula(x + by, z) - formula(x - by, z), formula(x, z + by) - formula(x, z - by)) / (2 * by),
    /** Trees and bushes around a place. */
    trees(x, z, reach) {
      const out = [];
      for (let i = Math.floor((x - reach) / C); i <= Math.floor((x + reach) / C); i++) for (let j = Math.floor((z - reach) / C); j <= Math.floor((z + reach) / C); j++) for (const t of cell(i, j)) if ((t.x - x) ** 2 + (t.z - z) ** 2 < reach * reach) out.push(t);
      return out;
    },
    /** What stands in the way of something this wide, as [away x, away z, how deep it is in it], or null. */
    hit(x, z, r) {
      if (!T.colG) return null;
      let best = null;
      for (const o of T.colG.get(`${Math.floor(x * METRE / T.colC)},${Math.floor(z * METRE / T.colC)}`) || []) { const c = v27Contact(o, x * METRE, z * METRE, r * METRE); if (c && !(best && best[2] > c[2])) best = c; }
      return best && [best[0], best[1], best[2] / METRE];
    },
    wet: (x, z) => (T.water?.over ? T.water.over(x, z) > 0.05 : false),
    /** Metres from the edge of the trail or road, minus on it. */
    road(x, z) {
      if (T.park) { const { trail, d } = T.park.near(x, z); return trail ? d - trail.half : 20; }
      if (land) return land.near ? land.near(x, z).d - land.half : 99;
      if (T.survey?.exact) return T.survey.exact(x * METRE, z * METRE) / METRE;
      let best = Infinity;
      for (const p of T.pts || []) best = Math.min(best, (p[0] - x * METRE) ** 2 + (p[1] - z * METRE) ** 2);
      return (Math.sqrt(best) - (T.width || 0) / 2) / METRE;
    },
    /** Places where a hawk could sit: [x, height, z]. */
    perches(x, z, reach) {
      if (land?.zone) return []; // no dead trees and no posts there, and looking would make cells of the map before their time
      const out = hab.trees(x, z, reach).filter(t => t.kind === 'snag').map(t => { const c = Math.cos(t.turn), s = Math.sin(t.turn); return [t.x + (TIP[0] * c + TIP[2] * s) * t.tall, t.y + TIP[1] * t.tall, t.z + (TIP[2] * c - TIP[0] * s) * t.tall]; });
      if (land) for (let i = Math.floor((x - reach) / C); i <= Math.floor((x + reach) / C); i++) for (let j = Math.floor((z - reach) / C); j <= Math.floor((z + reach) / C); j++) if (i >= 0 && j >= 0) for (const p of land.cell(i, j).posts || []) if (Math.hypot(p.x - x, p.z - z) < reach) out.push([p.x, formula(p.x, p.z) + 12.1 / METRE, p.z]);
      return out;
    },
    /** Can an animal stand and go here? */
    good: (x, z, steep = 0.6) => hab.inside(x, z) && !hab.wet(x, z) && hab.slope(x, z) < steep,
  };
  return hab;
}
