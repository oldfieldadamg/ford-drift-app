// The Endless Dunes and the Endless Trail on screen: ground, trees, grass and shade that go along with the truck. The same functions as createTrack() in world/track.js, for stage.js. Loaded with one of the two (core/load.js).
import { Group } from 'three';
import { createCanopy } from '../canopy.js';
import { createCaves } from './caves.js';
import { createCrew } from './crew.js';
import { createGround } from './ground.js';
import { grassOf, propPoints, propsOf } from './look.js';
import { createBreaking } from '../../render/breaking.js';
import { createMines } from './mines.js';
import { boxesOf, NEXT, viewOf } from './view.js';

const METRE = 10.17, ROOM = { endlessrockies: { rockies: 9000 }, others: { trees: 5000, cascades: 9000 } }; // how many pictures of trees of each set there can be at once
const NEAR = 240, THINNER = 1.75, FAR = { endlessdunes: 900, endlesstrail: 800, endlessrockies: 620 }, LOW = [150, 330], AROUND = 330, SECTOR = Math.cos(80 / 57.3); // metres: up to NEAR every tree is seen, beyond that ever fewer (with this power of the distance) up to FAR; bushes up to a distance of their own between those of LOW; cells up to AROUND are there on all sides, further away only ahead of the camera, up to this angle to either side
const CELLS = 1.5, JUMP = 40; // ms in each picture for new cells; metres further than a truck drives between two pictures
const FIRST = 1000, BUILT = 1400, WORK = 2; // the Rockies: metres up to which their trails are there from the start, and up to which the game knows them too if the helper lays them further on (crew.js); ms for trails in each picture
const WINDOW = 9000; // units: the square of trees that throw shade

/** track: sim.track, materials: from trackMaterials(). scenery: of the Rockies, from core/venue-files.js. phone: fewer trees with every leaf. */
export const caveFloor = land => (x, z) => { const h = land.under && land.floor(land.under, x, z, false); return h && h * METRE + 0.3; }; // where the floor of the cave around the truck is drawn (UP in caves.js)
export function createEndless({ track, phone = false, scenery }, materials) {
  const [x0, y0] = track.endless.startAt(), at = { x: x0, y: y0 };
  const land = track.endless, C = land.cellWide, sight = FAR[land.id], group = new Group(), formula = land.outside, inside = land.roam && caveFloor(land); // outside: without the caves
  if (land.roam) while (land.ahead(at.x / METRE, at.y / METRE, FIRST, 1000));
  const crew = createCrew({ id: land.id, seed: land.seed }, [at.x / METRE, at.y / METRE], land.roam && land.net.ways);
  const ground = createGround({ ...viewOf(land), crew, hill: land.roam && materials.caves.hill, ...(land.roam && { cave: inside, ahead: 290 }), fine: (x, z, reach) => { if (!land.near) return false; return (land.nearest || land.near)(x, z).d < reach + 4; }, props: { cell: C, fill: propsOf(land) } }, materials, [at.x / METRE, at.y / METRE]);
  const height = (x, z) => ground.high(x, z) ?? formula(x, z);
  const room = ROOM[land.id] || ROOM.others, usual = Object.keys(room)[0], mines = land.roam && createMines(land, scenery, materials.shape), caves = land.roam && createCaves(land, materials); let laid = land.roam && land.net.changed.count;
  /** Units up to which a tree is seen. rank: its own chance, 0 to 1. */
  const seenTo = t => METRE * (t.bush ? LOW[0] + (LOW[1] - LOW[0]) * (1 - t.rank) : land.id === 'endlessdunes' ? sight * (0.8 + 0.2 * t.rank) : Math.min(sight * (0.85 + 0.15 * t.rank / 0.12), NEAR * t.rank ** (-1 / THINNER)));
  const known = new Set(); let missing = [], looked;
  const from = (i, j, x, z) => Math.hypot((i + 0.5) * C - x, (j + 0.5) * C - z);
  /** Which cells are needed from here: x, z of the truck, eye and way: of the camera on the map. */
  function survey(x, z, [ex, ez], [wx, wz]) {
    missing = [];
    const go = []; for (const k of known) { const i = Math.floor(k / 65536), j = k % 65536; if (from(i, j, x, z) > sight + C * 3) { known.delete(k); go.push([i, j]); } }
    for (let i = Math.max(0, Math.floor((x - sight) / C)); i <= Math.floor((x + sight) / C); i++) for (let j = Math.max(0, Math.floor((z - sight) / C)); j <= Math.floor((z + sight) / C); j++) {
      const d = from(i, j, x, z); if (d > sight + C || known.has(i * 65536 + j)) continue;
      if (d > AROUND && (wx || wz)) { const dx = (i + 0.5) * C - ex + wx * C, dz = (j + 0.5) * C - ez + wz * C; if (dx * wx + dz * wz < SECTOR * Math.hypot(dx, dz)) continue; }
      missing.push([d, i, j]);
    }
    missing.sort((a, b) => b[0] - a[0]); // the nearest last, for pop()
    for (const [, s] of sets) s.stock([], go);
  }
  /** Works out cells that are missing, the nearest first. */
  function fill(ms) {
    if (!missing.length) return;
    const until = performance.now() + ms, come = Object.fromEntries(sets.map(([set]) => [set, []]));
    do {
      const [, i, j] = missing.pop(), { trees } = land.cell(i, j); known.add(i * 65536 + j);
      for (const t of trees) t.seen ??= seenTo(t);
      for (const [set] of sets) { const own = trees.filter(t => (t.set || usual) === set); if (own.length) come[set].push([i, j, own]); }
    } while (missing.length && performance.now() < until);
    for (const [set, s] of sets) if (come[set].length) s.stock(come[set]);
  }
  /** The trees that can throw shade near the truck. */
  function shading(x, z) { const list = []; for (let i = Math.max(0, Math.floor((x - NEAR) / C)); i <= Math.floor((x + NEAR) / C); i++) for (let j = Math.max(0, Math.floor((z - NEAR) / C)); j <= Math.floor((z + NEAR) / C); j++) list.push(...land.cell(i, j).trees); return list; }
  const again = new Set(), stands = { // what comes loose is taken out of the cell it stood in, or out of the pieces of the mines
    take(L) { if (L.piece) return mines.take(L.piece); const cell = land.cellOf(L); ground.again(...cell); again.add(cell.join()); return propPoints(land, L); },
    putBack() { for (const cell of again) ground.again(...cell.split(',').map(Number)); again.clear(); if (mines) mines.putBack(); },
  };
  let here = [Math.floor(at.x / METRE / C), Math.floor(at.y / METRE / C)], shaded = true, grassy = true;
  const sets = Object.keys(room).map(set => [set, materials.trees.place([], set, phone, room[set])]), grass = materials.grass.place(grassOf(land), formula);
  const canopy = createCanopy(track, [], height, false, WINDOW); canopy.replant(shading(at.x / METRE, at.y / METRE), at.x, at.y); survey(at.x / METRE, at.y / METRE, [0, 0], [0, 0]); fill(1e5);
  group.add(...ground.meshes, ...sets.flatMap(([, s]) => s.meshes), ...grass.meshes, ...(mines ? mines.meshes : []));
  if (caves) caves.into(group);
  const debris = createBreaking({ group, land: stands, forests: sets.map(([, s]) => s), material: materials.shape, height });
  const outside = group.children.filter(m => !caves || ground.meshes.includes(m) || mines.meshes.includes(m) || sets.some(([, s]) => s.meshes.includes(m)) || grass.meshes.includes(m)); // what is not seen from deep inside a cave
  /** More trails further away. The ground that is there already is made again where they run. */
  function lay(x, z) {
    const boxes = [], { changed, ways } = land.net;
    if (crew?.works) {
      for (const n of crew.news.splice(0)) { for (const [key, way] of n.ways) ways.set(key, way); boxes.push(...n.boxes); }
      land.ahead(x, z, BUILT, WORK / 2, true); laid = changed.count; // the tiles come from the helper, which knows these trails
    } else { land.ahead(x, z, NEXT, WORK); for (; laid < changed.count; laid++) boxes.push(...boxesOf(changed[laid])); }
    if (boxes.length) ground.redo(boxes);
    mines.update(x, z);
  }
  return {
    /** How dark it is around the camera, 0 to 1: in a cave. */
    get dark() { return caves ? caves.dark : 0; }, get tint() { return caves ? caves.tint : undefined; },
    woods: false, height: inside ? (x, z) => inside(x / METRE, z / METRE) ?? formula(x, z) : formula, group, land: ground, crowd: [],
    light(night, sky) { canopy.sun(sky); if (caves) caves.light(sky); },
    /** state: sim.state. */
    update(state, dt, view) {
      const x = state.x / METRE, z = state.y / METRE, i = Math.floor(x / C), j = Math.floor(z / C);
      if (Math.hypot((here[0] + 0.5) * C - x, (here[1] + 0.5) * C - z) > C * 0.95) { here = [i, j]; canopy.replant(shading(x, z), state.x, state.y); }
      const eye = view?.eye ? [view.eye[0] / METRE, view.eye[2] / METRE] : [x, z], dx = view?.eye ? view.target[0] - view.eye[0] : 0, dz = view?.eye ? view.target[2] - view.eye[2] : 0, l = Math.hypot(dx, dz) || 1, far = looked ? Math.hypot(looked[0] - x, looked[1] - z) : Infinity;
      if (far > C / 3 || dx / l * looked[2] + dz / l * looked[3] < 0.98 && l > 1) { looked = [x, z, dx / l, dz / l]; survey(x, z, eye, [dx / l, dz / l]); }
      fill(far > JUMP ? 1e5 : CELLS);
      if (land.roam) lay(x, z);
      if (caves) { caves.update(x, z, view?.eye ? view.eye.map(v => v / METRE) : [x, 0, z]); ground.mouths = caves.mouths; const gone = caves.dark > 0.98; for (const m of outside) if (m.userData.inCave !== gone) { m.userData.inCave = gone; m.visible = !gone && (grassy || !grass.meshes.includes(m)); } }
      ground.update(state, view); if (materials.rise) materials.rise.value = ground.rise; for (const [, s] of sets) s.update(state, view, dt);
      debris.update(state); grass.update(state, view, dt); canopy.update(state, shaded);
    },
    detail(on, shade) { shaded = on && shade; grassy = on; for (const m of grass.meshes) m.visible = on && !m.userData.inCave; },
    thin(on) { ground.thin(on); for (const m of grass.meshes) m.visible = grassy && !on && !m.userData.inCave; },
    dispose() { crew?.dispose(); debris.dispose(); if (materials.rise) materials.rise.value = 0; ground.dispose(); for (const [, s] of sets) s.dispose(); grass.dispose(); canopy.dispose(); if (mines) mines.dispose(); if (caves) caves.dispose(); },
  };
}
