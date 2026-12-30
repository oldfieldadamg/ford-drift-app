// Stands in for the people beside the tracks (crowd.js): they are fetched with the first track that has some, after the first picture.
import { Group } from 'three';

/** surfaces: from createSurfaces(). renderer: from createRenderer(). after: resolves when the first picture is there. phone: fewer and smaller pictures. */
export function createPeopleDoor(surfaces, renderer, after, phone) {
  let coming;
  const load = () => (coming ||= after.then(() => import('./crowd.js')).then(m => m.createCrowds(surfaces, renderer, phone)).catch(e => { coming = undefined; throw e; }));
  return {
    /** A track will be opened: what all people share can come with it. */
    soon() { load().catch(() => {}); },
    /** list: from buildWorld().people. mountain: a mountain road, where trees and slopes hide people soon and every draw counts. */
    place(list, mountain) {
      const group = new Group();
      let crowd, over;
      if (list?.length) {
        load().then(crowds => (over ? undefined : crowds.place(list, mountain, () => over))).then(c => { if (over || !c) c?.dispose(); else { crowd = c; group.add(...c.meshes); } }).catch(e => console.info('No people', e));
      }
      return {
        meshes: list?.length ? [group] : [],
        get crowd() { return crowd; }, // for the checks
        update(state, view, dt) { crowd?.update(state, view, dt); },
        dispose() { over = true; crowd?.dispose(); },
      };
    },
  };
}
