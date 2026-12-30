// Cars that stand around, trucks in the off-road park and the pits of Michigan Central: the small copies of the models that race opponents have, too. They come a moment after the track; until then their places are empty, but solid.
import { loadSmall } from '../core/load.js';
import { standing } from './contact.js';
import { createOthers } from './others.js';
import { createCarShade } from './car-shade.js';

/** list: from buildWorld().parked: [{ id, x, y, z, a, steer: -1 to 1, colour: [r, g, b] }], in game units. */
export function createParked(list) {
  if (!list?.length) return { meshes: [], update() {}, setEnv() {}, dispose() {} };
  const others = createOthers(), shade = createCarShade(), ids = [...new Set(list.map(p => p.id))];
  let cars, gone = false;
  Promise.all(ids.map(id => loadSmall(id))).then(models => {
    if (gone) return;
    others.build(Object.fromEntries(ids.map((id, i) => [id, models[i]])), list.length, true);
    cars = list.map(p => ({ id: p.id, colour: p.colour, braking: false, cgHeight: 5, dims: models[ids.indexOf(p.id)].meta.dims, pose: standing(p) }));
  }).catch(e => console.info('Nobody has parked', e));
  return {
    meshes: [others.group, shade.mesh],
    /** at: { x, y } of the player. */
    update(at) { if (cars) { others.update(cars, at, 0.5, 2, 600); shade.update(cars, at); } },
    setEnv(map) { others.setEnv(map); },
    dispose() { gone = true; others.build({}, 0); shade.dispose(); },
  };
}
