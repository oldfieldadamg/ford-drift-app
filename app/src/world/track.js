// A track on screen: scenery in blocks, the banner over the start, and the objects that can be knocked over.
import { BufferAttribute, BufferGeometry, Group, InterleavedBuffer, InterleavedBufferAttribute, Mesh } from 'three';
import { elevAt } from '../physics/terrain.js';
import { buildWorld } from './build/scene.js';
import { FAR, FAR_TREES, SMALL, TREES } from './build/chunks.js';
import { createLampLight } from './lamp-light.js';
import { createObjects, toGeometry } from './objects.js';
import { createSpectators } from '../render/spectators.js';

const FOREST_NEAR = 900; // forest blocks closer than this are drawn in full
const SMALL_SEEN = 3500; // guard rails and posts are drawn up to here
const MIRROR_SEEN = 2600; // a mirror shows this far, with simple trees, and rails only from the block the car is in

/** What every track shares; made once per page. scenery: from loadScenery(), surfaces: from createSurfaces(). */
export function trackMaterials(surfaces, { signs, people }) {
  return { shape: surfaces.shape, people: createSpectators(surfaces, people), ...Object.fromEntries(Object.entries(signs).map(([k, t]) => [k, surfaces.picture(t)])) };
}

/** key: track id, track: sim.track, pad: sim.pad, zones: draw the drift zones. world: from buildWorld, if it is there already. */
export function createTrack({ key, track, pad, zones, world = buildWorld({ key, track, pad, zones }) }, materials) {
  const group = new Group();
  const add = (geometry, material) => {
    const m = new Mesh(geometry, material);
    m.receiveShadow = true;
    m.matrixAutoUpdate = false;
    group.add(m);
    return m;
  };
  const ranged = [], blocks = []; // ranged: drawn only at some distances
  for (const [name, c] of Object.entries(world.chunks)) {
    const g = new BufferGeometry().setAttribute('position', new BufferAttribute(c.position, 3)), four = new InterleavedBuffer(c.normal, 4);
    g.setAttribute('normal', new InterleavedBufferAttribute(four, 3, 0, true)).setAttribute('phase', new InterleavedBufferAttribute(four, 1, 3, true)).setAttribute('tint', new BufferAttribute(c.tint, 4));
    g.computeBoundingSphere();
    const mesh = add(g, materials.shape), { center, radius } = g.boundingSphere;
    mesh.frustumCulled = name !== FAR;
    const range = name.startsWith(TREES) ? [-Infinity, FOREST_NEAR] : name.startsWith(FAR_TREES) ? [FOREST_NEAR, Infinity] : name.startsWith(SMALL) && [-Infinity, SMALL_SEEN];
    if (range) ranged.push({ mesh, center, radius, range });
    if (name !== FAR) blocks.push({ mesh, center, radius, most: name.startsWith(TREES) ? -Infinity : name.startsWith(SMALL) ? 0 : MIRROR_SEEN });
  }
  if (world.arch.length) add(toGeometry(world.arch, true), materials.arch);
  const height = track.elev ? (x, y) => elevAt(track, x, y) : () => 0;
  if (track.elev) for (const m of group.children) if (m.material === materials.arch) lift(m.geometry, height);
  const objects = createObjects(world, materials, height), people = materials.people.place(world.people, track.theme === 'touge');
  const lamps = createLampLight(world.objects, track.pts, track.elev && height);
  group.add(...objects.meshes, ...people.meshes, lamps.mesh);
  return {
    group, crowd: world.crowd,
    /** night: 0 to 1, for the light towers. */
    light(night) { lamps.set(night); },
    /** state: sim.state. */
    update(state) {
      for (const { mesh, center, radius, range } of ranged) {
        const d = Math.hypot(state.x - center.x, state.y - center.z) - radius;
        mesh.visible = d > range[0] && d <= range[1];
      }
      objects.update(state);
      people.update(state);
    },
    /** Before and after a picture in a mirror: less is drawn. */
    thin(on, state) {
      for (const b of blocks) {
        if (on) { b.was = b.mesh.visible; b.mesh.visible = Math.hypot(state.x - b.center.x, state.y - b.center.z) - b.radius < b.most; } else b.mesh.visible = b.was;
      }
    },
    dispose() { objects.dispose(); people.dispose(); lamps.dispose(); for (const m of group.children) if (!m.isBatchedMesh) m.geometry.dispose(); },
  };
}

function lift(geometry, height) {
  const p = geometry.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + height(p.getX(i), p.getZ(i)));
}
