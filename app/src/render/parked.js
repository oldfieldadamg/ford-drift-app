// Trucks that stand around in the off-road park, and cars along the streets of a town: the small copies of the models that race opponents have, too. They come a moment after the track; until then their places are empty, but solid.
import { loadSmall } from '../core/load.js';
import { DRAWN } from './contact.js';
import { createOthers } from './others.js';
import { createCarShade } from './car-shade.js';

const MOST = 34, SEEN = 2600; // so many are drawn at once, up to 260 m away
/** list: from buildWorld().parked: [{ id, x, y, z, a, steer: -1 to 1, gp, gr: how the ground slopes, colour: [r, g, b] }], in game units. */
export function createParked(list) {
  if (!list?.length) return { meshes: [], update() {}, setEnv() {}, dispose() {} };
  const others = createOthers(), shade = createCarShade(MOST), ids = [...new Set(list.map(p => p.id))];
  let cars, here, from, gone = false;
  Promise.all(ids.map(id => loadSmall(id))).then(models => {
    if (gone) return;
    others.build(Object.fromEntries(ids.map((id, i) => [id, models[i]])), Math.min(list.length, MOST));
    cars = list.map(({ id, x, y, z, a, steer = 0, gp = 0, gr = 0, colour }) => ({ id, colour, braking: false, cgHeight: 5, dims: models[ids.indexOf(id)].meta.dims, pose: { x, y, z, a, rise: DRAWN, gr, gp, heave: 0, roll: 0, pitch: 0, vsteer: steer, spin: 0 } }));
  }).catch(e => console.info('Nobody has parked', e));
  return {
    meshes: [others.group, shade.mesh],
    /** at: { x, y } of the player. */
    update(at) {
      if (!cars) return;
      if (cars.length > MOST) { // the nearest ones, chosen again every few metres
        if (!here || Math.hypot(at.x - from.x, at.y - from.y) > 60) { from = { x: at.x, y: at.y }; here = cars.map(c => [Math.hypot(c.pose.x - at.x, c.pose.y - at.y), c]).filter(([d]) => d < SEEN).sort((a, b) => a[0] - b[0]).slice(0, MOST).map(([, c]) => c); }
      } else here = cars;
      others.update(here, at, 0.5, 2, 14); shade.update(here, at);
    },
    setEnv(map) { others.setEnv(map); },
    dispose() { gone = true; others.build({}, 0); shade.dispose(); },
  };
}
