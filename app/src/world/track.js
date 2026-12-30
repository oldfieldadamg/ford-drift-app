// A track on screen: scenery in blocks, the banner over the start, and the objects that can be knocked over.
import { Group, Mesh } from 'three';
import { elevAt } from '../physics/terrain.js';
import { parkGrass } from './build/door.js';
import { buildWorld } from './build/scene.js';
import { underwood } from './build/woods.js';
import { meadow } from './build/groves.js';
import { grownIn, growth } from './grown.js';
import { createCanopy } from './canopy.js';
import { createLampLight } from './lamp-light.js';
import { createLand } from './land.js';
import { createObjects, toGeometry } from './objects.js';
import { createParked } from '../render/parked.js';
import { createBreaking } from '../render/breaking.js';
import { createCampLife } from '../render/camp-life.js';
import { createStreams } from './build/door.js';
import { createGrass } from '../render/grass.js';
import { createTrees } from '../render/trees.js';
import { themeOf, venueOf } from '../core/venue-files.js';
import { drawBoards } from './signs.js';

/** What every track shares; made once per page. scenery: from loadScenery(), surfaces: from createSurfaces(), people: from people/door.js. */
export function trackMaterials(surfaces, { signs }, people, ready) { // ready(group): prepare() of the renderer
  return { ready, picture: surfaces.picture, shape: surfaces.shape, land: surfaces.land, holes: surfaces.holes, rise: surfaces.rise, softLand: surfaces.softLand, softHoles: surfaces.softHoles, get caves() { return surfaces.caves; }, beam: surfaces.beam, people, trees: createTrees(surfaces, growth), grass: createGrass(surfaces, growth), ...Object.fromEntries(Object.entries(signs).map(([k, t]) => [k, surfaces.picture(t)])) };
}

/** phone: fewer trees with every leaf. key: track id, track: sim.track, pad: sim.pad, zones: v4.8's drift zones, only for its recordings (those of the game: render/zones.js). world: from buildWorld, if it is there already. */
export function createTrack({ key, track, pad, zones = false, world, lush = true, phone = false }, materials) {
  let shaded = true, grassy = true;
  world ||= buildWorld({ key, track, pad, zones, ...grownIn(track.theme, lush, key), dressed: venueOf(key)?.venue, guests: venueOf(key)?.kit.guestsOf(venueOf(key)), countryside: venueOf(key)?.kit.countryside });
  const { grown } = world, woods = grown === 'woods', set = grown || 'trees';
  const group = new Group();
  const add = (geometry, material) => {
    const m = new Mesh(geometry, material);
    m.receiveShadow = true;
    m.matrixAutoUpdate = false;
    group.add(m);
    return m;
  };
  const hills = track.theme === 'touge' || !!track.survey, { chunks, ...rest } = world, land = createLand(chunks, materials, hills && !track.park, track.park && 1000);
  if (world.arch.length) add(toGeometry(world.arch, true), materials.arch);
  const height = track.elev ? (x, y) => elevAt(track, x, y) : () => 0;
  if (track.elev) for (const m of group.children) if (m.material === materials.arch) lift(m.geometry, height);
  const files = venueOf(key), boards = world.boards && drawBoards(world.boards, files?.kit.PAINTERS), painted = boards && materials.picture(boards.texture);
  const texts = boards && add(toGeometry(boards.vertices, true), painted);
  const cloth = files && materials.picture(files.texture), dressing = files?.venue.things.length ? files.kit.createDressing(files, { shape: materials.shape, cloth }) : null;
  const things = files ? files.kit.regional(rest, files) : rest, objects = createObjects(things, { ...materials, cloth }, height), people = materials.people.place(world.people, track.theme === 'touge'), own = track.park ? [...new Set(world.trees.map(t => t.set))] : [undefined], forests = own.map(id => materials.trees.place(track.park ? world.trees.filter(t => t.set === id) : world.trees, id || set, phone && !(track.park && !id))), streams = createStreams(world.streams), // the park has a set of trees for each of its parts
     grass = materials.grass.place(growing(track, pad, world, key), height, set), canopy = createCanopy(track, world.trees, height, woods), camp = createCampLife(world.camp), parked = createParked(world.parked, track.cruise, phone, materials.ready);
  const debris = createBreaking({ group, land, objects, dressing, parked, forests, texts, trees: world.trees, list: world.parked, simple: !grown, material: materials.shape, height });
  const lamps = createLampLight([...world.objects, ...world.lit?.pools || []], track.pts, track.elev && height, materials.beam);
  const lights = world.signals && files.kit.createSignals(world.signals, track.circuit.signals, track.len / 10.17);
  const yard = world.art && files.kit.createArt(world.art, materials, phone);
  const flood = world.lit && files.kit.createFloodlit(world.lit, materials.shape);
  const glare = files?.kit.createGlare(things.objects, height); // street lamps that dazzle a little
  if (glare) group.add(glare.mesh);
  if (flood) group.add(flood.mesh);
  if (lights) group.add(lights.mesh);
  if (yard) group.add(...yard.meshes);
  group.add(...land.meshes, ...objects.meshes, ...people.meshes, ...forests.flatMap(w => w.meshes), ...streams.meshes, ...grass.meshes, ...camp.meshes, ...parked.meshes, ...dressing?.meshes || [], lamps.mesh);
  return {
    woods, height, group, land, flood, people, still: world.art?.still || !track.park && track.theme !== 'touge', // on the mountain roads the hillsides would swallow the light between the trees, which canopy.js works out
    get moved() { return objects.moved + land.cuts + parked.moved; }, objects: world.objects, lit: world.lit, crowd: world.crowd, trees: world.trees,
    /** night: 0 to 1, for the light towers. sky: from skyFor(). env: the reflections. */
    light(night, sky, env) { lamps.set(night); yard?.night?.(night); lights?.night(night); glare?.set(night); canopy.sun(sky); camp.light(sky); streams.light(sky); parked.setEnv(env); },
    /** state: sim.state. dt: seconds since the last picture. view: { eye, target } of the camera. */
    update(state, dt = 0, view) {
      land.update(state);
      objects.update(state);
      glare?.update(state);
      debris.update(state);
      people.update(state, view, dt);
      for (const w of forests) w.update(state, view, dt);
      streams.update(state, dt);
      grass.update(state, view, dt);
      canopy.update(state, shaded);
      camp.update(state, dt);
      parked.update(state, view);
      dressing?.update(state, dt);
      lights?.update(state.signalT || 0);
      flood?.update(dt);
    },
    /** The settings for slow phones: without the first no grass, without the second no shade of the trees. */
    detail(on, shade) { shaded = on && shade; grassy = on; for (const m of grass.meshes) m.visible = on; },
    /** For the mirrors: simple trees, and no grass. */
    thin(on) { land.thin(on); for (const m of grass.meshes) m.visible = grassy && !on; },
    dispose() { land.dispose(); objects.dispose(); people.dispose(); for (const w of forests) w.dispose(); streams.dispose(); grass.dispose(); canopy.dispose(); camp.dispose(); parked.dispose(); dressing?.dispose(); lights?.dispose(); yard?.dispose(); glare?.dispose(); flood?.dispose(); cloth?.dispose(); lamps.dispose(); debris.dispose(); painted?.dispose(); boards?.texture.dispose(); for (const m of group.children) if (m.geometry && !m.isBatchedMesh) m.geometry.dispose(); },
  };
}

/** What covers the ground around the car. */
function growing(track, pad, { grown, free, floor, grove, grass }, key) {
  if (track.park) return parkGrass(track.park);
  if (grass) return grown && grass;
  if (grown === 'woods') return underwood(track, pad, floor);
  return grown && !track.course && !track.pad && meadow(track, pad, free, themeOf(key, track.theme).ground, grove);
}

function lift(geometry, height) {
  const p = geometry.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + height(p.getX(i), p.getZ(i)));
}
