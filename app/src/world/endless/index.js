// The Endless Dunes and the Endless Trail on screen: ground, trees, grass and shade that go along with the truck. The same functions as createTrack() in world/track.js, for stage.js. Loaded with one of the two (core/load.js).
import { Group } from 'three';
import { createCanopy } from '../canopy.js';
import { createGround } from './ground.js';
import { grassOf, lookOf, propsOf } from './look.js';

const METRE = 10.17, NEAR = 240, FAR = 430, ROOM = { trees: 5000, cascades: 9000 }; // metres: up to NEAR every tree and bush stands, up to FAR a third of the trees; and how many there can be of each set
const WINDOW = 9000; // units: the square of trees that throw shade

/** track: sim.track, materials: from trackMaterials(). phone: fewer trees with every leaf. */
export function createEndless({ track, phone = false }, materials) {
  const [x0, y0] = track.endless.startAt(), at = { x: x0, y: y0 };
  const land = track.endless, C = land.cellWide, group = new Group(), formula = track.elev.f;
  const ground = createGround({ height: land.drawn || land.height, look: lookOf(land), fine: (x, z, reach) => { if (!land.near) return false; return land.near(x, z).d < reach + 4; }, props: { cell: C, fill: propsOf(land) } }, materials, [at.x / METRE, at.y / METRE]);
  const height = (x, z) => ground.high(x, z) ?? formula(x, z);
  /** The trees around a place, { trees, cascades, all }. */
  function around(x, z) {
    const lists = { trees: [], cascades: [], all: [] };
    for (let i = Math.max(0, Math.floor((x - FAR) / C)); i <= Math.floor((x + FAR) / C); i++) for (let j = Math.max(0, Math.floor((z - FAR) / C)); j <= Math.floor((z + FAR) / C); j++) {
      const d = Math.hypot((i + 0.5) * C - x, (j + 0.5) * C - z); if (d > FAR) continue;
      for (const t of land.cell(i, j).trees) if (d < NEAR || !t.bush && t.rank < 0.36) { lists[t.set || 'trees'].push(t); lists.all.push(t); }
    }
    return lists;
  }
  let here = [Math.floor(at.x / METRE / C), Math.floor(at.y / METRE / C)], shaded = true, grassy = true, next = 0;
  const first = around(at.x / METRE, at.y / METRE), sets = Object.keys(ROOM).map(set => [set, materials.trees.place(first[set], set, phone, ROOM[set])]), grass = materials.grass.place(grassOf(land), formula);
  const canopy = createCanopy(track, [], height, false, WINDOW); canopy.replant(first.all, at.x, at.y);
  group.add(...ground.meshes, ...sets.flatMap(([, s]) => s.meshes), ...grass.meshes);
  /** Works out one cell that will be needed soon, so that the change to the next square has little left to do. */
  function ahead(x, z) { const a = next++ * 0.61803 * 6.28319, i = Math.floor((x + Math.cos(a) * (FAR + C * 0.8)) / C), j = Math.floor((z + Math.sin(a) * (FAR + C * 0.8)) / C); if (i >= 0 && j >= 0) land.cell(i, j); }
  return {
    woods: false, height: formula, group, land: ground, crowd: [],
    light(night, sky) { canopy.sun(sky); },
    /** state: sim.state. */
    update(state, dt, view) {
      const x = state.x / METRE, z = state.y / METRE, i = Math.floor(x / C), j = Math.floor(z / C);
      if (Math.hypot((here[0] + 0.5) * C - x, (here[1] + 0.5) * C - z) > C * 0.95) { here = [i, j]; const lists = around(x, z); for (const [set, s] of sets) s.replant(lists[set]); canopy.replant(lists.all, state.x, state.y); }
      else if (state.sp > 5) ahead(x, z);
      ground.update(state); for (const [, s] of sets) s.update(state, view);
      grass.update(state); canopy.update(state, shaded);
    },
    detail(on, shade) { shaded = on && shade; grassy = on; for (const m of grass.meshes) m.visible = on; },
    thin(on) { ground.thin(on); for (const m of grass.meshes) m.visible = grassy && !on; },
    dispose() { ground.dispose(); for (const [, s] of sets) s.dispose(); grass.dispose(); canopy.dispose(); },
  };
}
