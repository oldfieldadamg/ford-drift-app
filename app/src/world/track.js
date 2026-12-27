// A track on screen: scenery in blocks, the banner over the start, and the objects that can be knocked over.
import { Group, Mesh } from 'three';
import { elevAt } from '../physics/terrain.js';
import { parkGrass } from './build/park.js';
import { buildWorld } from './build/scene.js';
import { createLampLight } from './lamp-light.js';
import { createLand } from './land.js';
import { createObjects, toGeometry } from './objects.js';
import { growth } from '../core/growth.js';
import { createParked } from '../render/parked.js';
import { createSpectators } from '../render/spectators.js';
import { createCampLife } from '../render/camp-life.js';
import { createGrass } from '../render/grass.js';
import { createTrees } from '../render/trees.js';
import { venueOf } from '../core/venue-files.js';
import { drawBoards } from './signs.js';

/** What every track shares; made once per page. scenery: from loadScenery(), surfaces: from createSurfaces(). */
export function trackMaterials(surfaces, { signs, people }) {
  return { picture: surfaces.picture, shape: surfaces.shape, land: surfaces.land, holes: surfaces.holes, softLand: surfaces.softLand, softHoles: surfaces.softHoles, beam: surfaces.beam, people: createSpectators(surfaces, people), trees: createTrees(surfaces, growth), grass: createGrass(surfaces, growth), ...Object.fromEntries(Object.entries(signs).map(([k, t]) => [k, surfaces.picture(t)])) };
}

/** key: track id, track: sim.track, pad: sim.pad, zones: draw the drift zones. world: from buildWorld, if it is there already. */
export function createTrack({ key, track, pad, zones, world = buildWorld({ key, track, pad, zones, dressed: venueOf(key)?.venue, countryside: venueOf(key)?.kit.countryside }) }, materials) {
  const group = new Group();
  const add = (geometry, material) => {
    const m = new Mesh(geometry, material);
    m.receiveShadow = true;
    m.matrixAutoUpdate = false;
    group.add(m);
    return m;
  };
  const hills = track.theme === 'touge' || !!track.survey, { chunks, ...rest } = world, land = createLand(chunks, materials, hills && !track.park);
  if (world.arch.length) add(toGeometry(world.arch, true), materials.arch);
  const height = track.elev ? (x, y) => elevAt(track, x, y) : () => 0;
  if (track.elev) for (const m of group.children) if (m.material === materials.arch) lift(m.geometry, height);
  const boards = world.boards && drawBoards(world.boards), painted = boards && materials.picture(boards.texture);
  if (boards) add(toGeometry(boards.vertices, true), painted);
  const files = venueOf(key), cloth = files && materials.picture(files.texture), dressing = files?.kit.createDressing(files, { shape: materials.shape, cloth });
  const objects = createObjects(files ? files.kit.regional(rest, files) : rest, { ...materials, cloth }, height), people = materials.people.place(world.people, hills), trees = materials.trees.place(world.trees), grass = materials.grass.place(track.park && parkGrass(track.park), height), camp = createCampLife(world.camp), parked = createParked(world.parked);
  const lamps = createLampLight(world.objects, track.pts, track.elev && height, materials.beam);
  group.add(...land.meshes, ...objects.meshes, ...people.meshes, ...trees.meshes, ...grass.meshes, ...camp.meshes, ...parked.meshes, ...dressing?.meshes || [], lamps.mesh);
  return {
    group, land, crowd: world.crowd,
    /** night: 0 to 1, for the light towers. sky: from skyFor(). env: the reflections. */
    light(night, sky, env) { lamps.set(night); camp.light(sky); parked.setEnv(env); },
    /** state: sim.state. dt: seconds since the last picture. */
    update(state, dt = 0) {
      land.update(state);
      objects.update(state);
      people.update(state);
      trees.update(state);
      grass.update(state);
      camp.update(state, dt);
      parked.update(state);
      dressing?.update(state, dt);
    },
    /** The setting for slow phones: without it no grass. */
    detail(on) { for (const m of grass.meshes) m.visible = on; },
    thin: land.thin,
    dispose() { land.dispose(); objects.dispose(); people.dispose(); trees.dispose(); grass.dispose(); camp.dispose(); parked.dispose(); dressing?.dispose(); cloth?.dispose(); lamps.dispose(); painted?.dispose(); boards?.texture.dispose(); for (const m of group.children) if (m.geometry && !m.isBatchedMesh) m.geometry.dispose(); },
  };
}

function lift(geometry, height) {
  const p = geometry.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + height(p.getX(i), p.getZ(i)));
}
