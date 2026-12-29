// What stage.js knows of a trailer behind the truck: it is loaded with the first one, stands in the scene while it is towed, and in the shop behind the truck. No three.js here; the trailer itself is trailer.js.

export function createTowing(load = () => import('./trailer.js')) {
  const light = {};
  let made, asked = false, last;
  const show = (scene, on) => { const { group } = made || {}; if (group && (group.parent === scene) !== on) { if (on) scene.add(group); else group.removeFromParent(); } };
  return {
    get now() { return made?.group?.parent ? made : null; }, // for the checks
    /** What falls on the truck falls on the trailer: { env, glare, sky, lamps, indoors }, or some of it. */
    shine(by) { Object.assign(light, by); made?.shine(); },
    /** Whenever the truck changes. model: its model, looks: what its dress() got. */
    dress(model, sim, looks) {
      last = looks.extras?.includes('trailer') && [model, sim, looks];
      if (!last) { made?.group?.removeFromParent(); return; }
      if (made) { made.dress(...last); return; }
      if (asked) return;
      asked = true;
      load().then(m => { made = m.createTrailer(light); made.shine(); if (last) made.dress(...last); }).catch(e => { asked = false; console.info('No trailer', e); });
    },
    /** After each step. */
    settle(pose, state, track, contact, land, dt) { if (made) made.settle(pose, state.tow, state, track, contact, land, dt); else pose.tow = null; },
    /** In a run. pose: the truck's, with tow, once per picture. state: of the run. dirt: is it to be seen? */
    draw(pose, scene, state, braking, dirt, dt) {
      if (!made) return;
      show(scene, !!pose.tow);
      if (pose.tow) made.update(pose.tow, braking, state.tow, dirt, dt);
    },
    /** Its place for the ground around it, see lamps() in world/surface.js, or nothing. */
    behind(pose) { return made && pose.tow && made.behind(pose.tow); },
    /** x of its back in the truck's model, 0 without one. */
    get tail() { return made && last ? made.tail : 0; },
    /** On the floor of the shop. pose: the truck's, or nothing: the truck stands alone. */
    park(pose, scene) {
      if (!made) return;
      const here = !!last && !!pose;
      show(scene, here);
      if (here) made.update(made.park(pose), false);
    },
    unfold(amount) { made?.unfold(amount); },
    leave() { made?.group?.removeFromParent(); },
  };
}
