// A track on screen: scenery in blocks, the banner over the start, and the objects that can be knocked over.
import { BufferAttribute, BufferGeometry, Group, Mesh } from 'three';
import { elevAt } from '../physics/terrain.js';
import { buildWorld } from './build/scene.js';
import { FAR, FAR_TREES, SMALL, TREES } from './build/chunks.js';
import { createObjects, toGeometry } from './objects.js';

const FOREST_NEAR = 900; // forest blocks closer than this are drawn in full
const SMALL_SEEN = 3500; // guard rails and posts are drawn up to here

/** What every track shares; made once per page. signs: from loadSigns(), surfaces: from createSurfaces(). */
export function trackMaterials(surfaces, signs) {
  return { shape: surfaces.shape, ...Object.fromEntries(Object.entries(signs).map(([k, t]) => [k, surfaces.picture(t)])) };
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
  const ranged = []; // blocks drawn only at some distances
  for (const [name, c] of Object.entries(world.chunks)) {
    const g = new BufferGeometry().setAttribute('position', new BufferAttribute(c.position, 3));
    g.setAttribute('normal', new BufferAttribute(c.normal, 4, true)).setAttribute('tint', new BufferAttribute(c.tint, 4));
    g.computeBoundingSphere();
    const mesh = add(g, materials.shape), { center, radius } = g.boundingSphere;
    mesh.frustumCulled = name !== FAR;
    const range = name.startsWith(TREES) ? [-Infinity, FOREST_NEAR] : name.startsWith(FAR_TREES) ? [FOREST_NEAR, Infinity] : name.startsWith(SMALL) && [-Infinity, SMALL_SEEN];
    if (range) ranged.push({ mesh, center, radius, range });
  }
  if (world.arch.length) add(toGeometry(world.arch, true), materials.arch);
  const height = track.elev ? (x, y) => elevAt(track, x, y) : () => 0;
  if (track.elev) for (const m of group.children) if (m.material === materials.arch) lift(m.geometry, height);
  const objects = createObjects(world, materials, height);
  group.add(...objects.meshes);
  return {
    group, crowd: world.crowd,
    /** state: sim.state. */
    update(state) {
      for (const { mesh, center, radius, range } of ranged) {
        const d = Math.hypot(state.x - center.x, state.y - center.z) - radius;
        mesh.visible = d > range[0] && d <= range[1];
      }
      objects.update(state);
    },
    dispose() { objects.dispose(); for (const m of group.children) if (!m.isBatchedMesh) m.geometry.dispose(); },
  };
}

function lift(geometry, height) {
  const p = geometry.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + height(p.getX(i), p.getZ(i)));
}
