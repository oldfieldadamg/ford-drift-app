// The Endless Dunes and the Endless Trail on screen: ground, trees, grass and shade that go along with the truck. The same functions as createTrack() in world/track.js, for stage.js. Loaded with one of the two (core/load.js).
import { Group } from 'three';
import { createCanopy } from '../canopy.js';
import { createCaves } from './caves.js';
import { createGround } from './ground.js';
import { bareOf, grassOf, lookOf, propsOf } from './look.js';
import { createMines } from './mines.js';

const METRE = 10.17, NEAR = 240, ROOM = { endlessrockies: { rockies: 9000 }, others: { trees: 5000, cascades: 9000 } }; // metres: up to NEAR every tree and bush stands, up to FAR (below) a third of the trees; and how many there can be of each set
const VISTA = { top: 7, reach: 3900, slots: 460, hem: level => (level > 4 ? 18 : 0), split: level => [1.5, 1.5, 1.3, 1.1, 1.1, 1.35, 1.1, 1.1][level] }, FIRST = 1000, NEXT = 4600, WORK = 2; // the Rockies: larger tiles, and seen from further; metres up to which their trails are there from the start, and up to which they are laid while one drives, ms in each picture
const WINDOW = 9000; // units: the square of trees that throw shade

/** track: sim.track, materials: from trackMaterials(). scenery: of the Rockies, from core/venue-files.js. phone: fewer trees with every leaf. */
export const caveFloor = land => (x, z) => { const h = land.under && land.floor(land.under, x, z, false); return h && h * METRE + 0.3; }; // where the floor of the cave around the truck is drawn (UP in caves.js)
export function createEndless({ track, phone = false, scenery }, materials) {
  const [x0, y0] = track.endless.startAt(), at = { x: x0, y: y0 };
  const land = track.endless, C = land.cellWide, FAR = land.roam ? 560 : 430, group = new Group(), formula = land.outside, inside = land.roam && caveFloor(land); // outside: without the caves
  if (land.roam) while (land.ahead(at.x / METRE, at.y / METRE, FIRST, 1000));
  const ground = createGround({ ...(land.roam && VISTA), hill: land.roam && materials.caves.hill, ...(land.roam && { cave: inside }), height: bareOf(land), look: lookOf(land), fine: (x, z, reach) => { if (!land.near) return false; return (land.nearest || land.near)(x, z).d < reach + 4; }, props: { cell: C, fill: propsOf(land) } }, materials, [at.x / METRE, at.y / METRE]);
  const height = (x, z) => ground.high(x, z) ?? formula(x, z);
  const room = ROOM[land.id] || ROOM.others, usual = Object.keys(room)[0], mines = land.roam && createMines(land, scenery, materials.shape), caves = land.roam && createCaves(land, materials); let laid = land.roam && land.net.changed.count;
  /** The trees around a place, { [set]: list, all }. */
  function around(x, z) {
    const lists = { ...Object.fromEntries(Object.keys(room).map(k => [k, []])), all: [] };
    for (let i = Math.max(0, Math.floor((x - FAR) / C)); i <= Math.floor((x + FAR) / C); i++) for (let j = Math.max(0, Math.floor((z - FAR) / C)); j <= Math.floor((z + FAR) / C); j++) {
      const d = Math.hypot((i + 0.5) * C - x, (j + 0.5) * C - z); if (d > FAR) continue;
      for (const t of land.cell(i, j).trees) if (d < NEAR || !t.bush && t.rank < 0.36) { lists[t.set || usual].push(t); lists.all.push(t); }
    }
    return lists;
  }
  let here = [Math.floor(at.x / METRE / C), Math.floor(at.y / METRE / C)], shaded = true, grassy = true, next = 0;
  const first = around(at.x / METRE, at.y / METRE), sets = Object.keys(room).map(set => [set, materials.trees.place(first[set], set, phone, room[set])]), grass = materials.grass.place(grassOf(land), formula);
  const canopy = createCanopy(track, [], height, false, WINDOW); canopy.replant(first.all, at.x, at.y);
  group.add(...ground.meshes, ...sets.flatMap(([, s]) => s.meshes), ...grass.meshes, ...(mines ? mines.meshes : []));
  if (caves) caves.into(group);
  const outside = group.children.filter(m => !caves || ground.meshes.includes(m) || mines.meshes.includes(m) || sets.some(([, s]) => s.meshes.includes(m)) || grass.meshes.includes(m)); // what is not seen from deep inside a cave
  /** Works out one cell that will be needed soon, so that the change to the next square has little left to do. */
  function ahead(x, z) { const a = next++ * 0.61803 * 6.28319, i = Math.floor((x + Math.cos(a) * (FAR + C * 0.8)) / C), j = Math.floor((z + Math.sin(a) * (FAR + C * 0.8)) / C); if (i >= 0 && j >= 0) land.cell(i, j); }
  /** More trails further away. The ground that is there already is made again where they run. */
  function lay(x, z) {
    land.ahead(x, z, NEXT, WORK); const { changed } = land.net;
    for (; laid < changed.count; laid++) { const t = changed[laid]; for (let k = 0; k < t.n - 1; k += 24) { const xs = t.x.subarray(k, k + 25), zs = t.z.subarray(k, k + 25); ground.redo([Math.min(...xs) - 20, Math.max(...xs) + 20, Math.min(...zs) - 20, Math.max(...zs) + 20]); } }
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
      if (Math.hypot((here[0] + 0.5) * C - x, (here[1] + 0.5) * C - z) > C * 0.95) { here = [i, j]; const lists = around(x, z); for (const [set, s] of sets) s.replant(lists[set]); canopy.replant(lists.all, state.x, state.y); }
      else if (state.sp > 5) ahead(x, z);
      if (land.roam) lay(x, z);
      if (caves) { caves.update(x, z, view?.eye ? view.eye.map(v => v / METRE) : [x, 0, z]); ground.mouths = caves.mouths; const gone = caves.dark > 0.98; for (const m of outside) if (m.userData.inCave !== gone) { m.userData.inCave = gone; m.visible = !gone && (grassy || !grass.meshes.includes(m)); } }
      ground.update(state); for (const [, s] of sets) s.update(state, view);
      grass.update(state); canopy.update(state, shaded);
    },
    detail(on, shade) { shaded = on && shade; grassy = on; for (const m of grass.meshes) m.visible = on && !m.userData.inCave; },
    thin(on) { ground.thin(on); for (const m of grass.meshes) m.visible = grassy && !on && !m.userData.inCave; },
    dispose() { ground.dispose(); for (const [, s] of sets) s.dispose(); grass.dispose(); canopy.dispose(); if (mines) mines.dispose(); if (caves) caves.dispose(); },
  };
}
