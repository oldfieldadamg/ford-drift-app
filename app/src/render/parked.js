// Cars that stand around: trucks in the off-road park, the pits of Michigan Central, cars along the streets of a town. The small copies of the models that race opponents have, too. They come a moment after the track; until then their places are empty, but solid.
import { loadForLot, loadSmall } from '../core/load.js';
import { standing } from './contact.js';
import { createOthers } from './others.js';
import { createCarShade } from './car-shade.js';

const MOST = 34, SEEN = 2600; // in a town so many are drawn at once, up to 260 m away
const CROWD = 40, LOT = [8, 0, 480]; // with more than CROWD of them on one lot only the 8 nearest have the shape of a race opponent, up to 48 m one of 700 triangles and the rest one of 300, with the car's own picture on it
/** list: from buildWorld().parked: [{ id, x, y, z, a, steer: -1 to 1, gp, gr: how the ground slopes, colour: [r, g, b] }], in game units. */
export function createParked(list, town) {
  if (!list?.length) return { meshes: [], update() {}, move() {}, setEnv() {}, dispose() {} };
  const crowd = !town && list.length > CROWD, most = town ? Math.min(list.length, MOST) : list.length, others = createOthers(), shade = createCarShade(most), ids = [...new Set(list.map(p => p.id))];
  let cars, here, from, gone = false;
  Promise.all(ids.map(crowd ? loadForLot : id => loadSmall(id))).then(models => {
    if (gone) return;
    others.build(Object.fromEntries(ids.map((id, i) => [id, models[i]])), most, true);
    cars = list.map(p => ({ id: p.id, colour: p.colour, braking: false, cgHeight: 5, dims: models[ids.indexOf(p.id)].meta.dims, pose: standing(p) }));
  }).catch(e => console.info('Nobody has parked', e));
  return {
    meshes: [others.group, shade.mesh],
    /** at: { x, y } of the player. */
    update(at) {
      if (!cars) return;
      if (cars.length > most) { // the nearest ones, chosen again every few metres
        if (!here || Math.hypot(at.x - from.x, at.y - from.y) > 60) { from = { x: at.x, y: at.y }; here = cars.map(c => [Math.hypot(c.pose.x - at.x, c.pose.y - at.y), c]).filter(([d]) => d < SEEN).sort((a, b) => a[0] - b[0]).slice(0, most).map(([, c]) => c); }
      } else here = cars;
      others.update(here, at, 0.5, 2, ...(town ? [14] : crowd ? LOT : [undefined, 600])); shade.update(here, at);
    },
    /** One of them was shoved: number in the list, place and turn away from how it stood. */
    move(n, x, y, z, turned) { if (cars) cars[n].pose = standing({ ...list[n], x, y, z, a: list[n].a - turned }); },
    setEnv(map) { others.setEnv(map); },
    dispose() { gone = true; others.build({}, 0); shade.dispose(); },
  };
}
