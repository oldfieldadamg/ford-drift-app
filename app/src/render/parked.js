// Cars that stand around: trucks in the off-road park, the pits of Michigan Central, cars along the streets of a town. The small copies of the models that race opponents have, too. They come a moment after the track; until then their places are empty, but solid.
// A full parking lot has cars of its own, see lot.js.
import { loadForLot, loadSmall } from '../core/load.js';
import { standing } from './contact.js';
import { Group } from 'three';
import { createOthers } from './others.js';
import { createCarShade } from './car-shade.js';

const MOST = 34, SEEN = 2600; // in a town so many are drawn at once, up to 260 m away
const CROWD = 40, NEXT = 12, LEFT = 560; // with more than CROWD of them only the NEXT nearest have the usual shape, the others one of so many triangles
/** Simpler shapes for a full lot: fewer triangles that still follow the car. Points in cubes, as for traffic (farther() in car-mesh.js), look like wrecks from 15 m. */
const forCrowd = () => import('three/addons/libs/meshopt_simplifier.module.js').then(async ({ MeshoptSimplifier: s }) => { await s.ready; return far => {
  const place = far.getAttribute('position').array, kind = far.getAttribute('kind').array, index = far.getIndex().array;
  return far.clone().setIndex(Array.from(s.simplifyWithAttributes(Uint32Array.from(index), place, 3, Float32Array.from(kind), 1, [0.1], null, LEFT * 3, 0.05, ['Permissive', 'Prune'])[0]));
}; });
/** list: from buildWorld().parked: [{ id, x, y, z, a, steer: -1 to 1, gp, gr: how the ground slopes, colour: [r, g, b], and in a full parking lot lot: true and what lot.js wants to know: hood, drop, rim, camber }], in game units. */
export function createParked(list, town, phone, ready) {
  if (!list?.length) return { meshes: [], update() {}, move() {}, setEnv() {}, dispose() {}, moved: 0 };
  if (list[0].lot) return createCrowd(list, phone, ready);
  const crowd = !town && list.length > CROWD, most = town ? Math.min(list.length, MOST) : list.length, others = createOthers(), shade = createCarShade(most), ids = [...new Set(list.map(p => p.id))];
  let cars, here, from, gone = false;
  Promise.all([crowd ? forCrowd().catch(() => true) : true, ...ids.map(id => loadSmall(id))]).then(([simpler, ...models]) => {
    if (gone) return;
    others.build(Object.fromEntries(ids.map((id, i) => [id, models[i]])), most, simpler);
    cars = list.map(p => ({ id: p.id, colour: p.colour, braking: false, cgHeight: 5, dims: models[ids.indexOf(p.id)].meta.dims, pose: standing(p) }));
  }).catch(e => console.info('Nobody has parked', e));
  return {
    meshes: [others.group, shade.mesh], moved: 0,
    /** at: { x, y } of the player. */
    update(at) {
      if (!cars) return;
      if (cars.length > most) { // the nearest ones, chosen again every few metres
        if (!here || Math.hypot(at.x - from.x, at.y - from.y) > 60) { from = { x: at.x, y: at.y }; here = cars.map(c => [Math.hypot(c.pose.x - at.x, c.pose.y - at.y), c]).filter(([d]) => d < SEEN).sort((a, b) => a[0] - b[0]).slice(0, most).map(([, c]) => c); }
      } else here = cars;
      others.update(here, at, 0.5, 2, ...(town ? [14] : crowd ? [NEXT, 0] : [undefined, 600])); shade.update(here, at);
    },
    /** One of them was shoved: number in the list, place and turn away from how it stood. */
    move(n, x, y, z, turned) { if (cars) cars[n].pose = standing({ ...list[n], x, y, z, a: list[n].a - turned }); },
    setEnv(map) { others.setEnv(map); },
    dispose() { gone = true; others.build({}, 0); shade.dispose(); },
  };
}

/** The same for a full parking lot. Its draws come once its files are there. */
function createCrowd(list, phone, ready) {
  const group = Object.assign(new Group(), { userData: { still: true } }), shade = createCarShade(list.length), poses = list.map(standing); let lot, env, gone = false;
  group.add(shade.mesh);
  loadForLot([...new Set(list.map(p => p.id))]).then(async ({ createLot, models, rims }) => {
    if (gone) return;
    const first = [...poses], made = createLot(models, rims, list.map((p, n) => ({ ...p, pose: poses[n], dims: models[p.id].meta.dims })), phone);
    made.setEnv(env); await ready?.(new Group().add(...made.meshes)); // its shaders, while the run goes on
    if (gone) { made.dispose(); return; }
    poses.forEach((p, n) => p !== first[n] && made.move(n, p)); // shoved meanwhile
    lot = made; lot.setEnv(env); group.add(...lot.meshes);
  }).catch(e => console.info('Nobody has parked', e));
  return {
    meshes: [group], get moved() { return lot ? 1 + lot.moved : 0; },
    update(at, view) { if (lot) { lot.update(view, !!at.v39); shade.update(lot.cars, at); } },
    move(n, x, y, z, turned) { poses[n] = standing({ ...list[n], x, y, z, a: list[n].a - turned }); lot?.move(n, poses[n]); },
    setEnv(map) { env = map; lot?.setEnv(map); },
    dispose() { gone = true; lot?.dispose(); shade.dispose(); },
  };
}
