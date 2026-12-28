// What stage.js knows of a trailer behind the truck: it is loaded with the first one, stands in the scene while it is towed, and in the shop behind the truck. No three.js here; the trailer itself is trailer.js.

/** kinds: the car's materials. */
export function createTowing(kinds, load = () => import('./trailer.js')) {
  let made, asked = false, last;
  const show = (scene, on) => { const { group } = made || {}; if (group && (group.parent === scene) !== on) { if (on) scene.add(group); else group.removeFromParent(); } };
  return {
    get now() { return made?.group?.parent ? made : null; }, // for the checks
    /** Whenever the truck changes. model: its model, looks: what its dress() got. */
    dress(model, sim, looks) {
      last = looks.extras?.includes('trailer') && [model, sim, looks];
      if (!last) { made?.group?.removeFromParent(); return; }
      if (made) { made.dress(...last); return; }
      if (asked) return;
      asked = true;
      load().then(m => { made = m.createTrailer(kinds); if (last) made.dress(...last); }).catch(e => { asked = false; console.info('No trailer', e); });
    },
    /** After each step. */
    settle(pose, state, track, contact, land, dt) { if (made) made.settle(pose, state.tow, state, track, contact, land, dt); else pose.tow = null; },
    /** In a run. pose: the truck's, with tow, once per picture. */
    draw(pose, scene) {
      if (!made) return;
      show(scene, !!pose.tow);
      if (pose.tow) made.update(pose.tow);
    },
    /** x of its back in the truck's model, 0 without one. */
    get tail() { return made && last ? made.tail : 0; },
    /** On the floor of the shop. pose: the truck's, or nothing: the truck stands alone. */
    park(pose, scene) {
      if (!made) return;
      const here = !!last && !!pose;
      show(scene, here);
      if (here) made.update(made.park(pose));
    },
    leave() { made?.group?.removeFromParent(); },
  };
}
