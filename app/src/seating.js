// The cockpit camera as the player likes it, during a run: by finger or mouse on the picture, or with the sliders in the tray (ui/seat-page.js).
import { createFingers } from './input/fingers.js';
import { createDriverView, driverDrag } from './render/driver-view.js';

/** area: the picture. get: { sim, camera, waits: the run waits for the tray, touch, hud, cockpit(): changes to that camera, changed(), redraw(): the tray }. running(): somebody looks at the road. */
export function createSeating(area, get, running) {
  const view = createDriverView(() => get.sim.save, () => get.sim.state.car.id), on = () => running() && !!get.camera?.cockpit;
  get.touch.share(createFingers(area, on, fits => get.touch.give(fits), driverDrag(view, () => get.waits, () => { get.changed(); get.redraw(); })));
  let told = false;
  return {
    get now() { return view.now; }, get changed() { return view.changed; },
    get cockpit() { return !!get.camera?.cockpit; }, get car() { return get.sim.garage.car.name; }, get fingers() { return get.touch.on; },
    show: () => get.cockpit(),
    set(change) { view.set(change); get.changed(); },
    reset() { view.reset(); get.changed(); },
    /** Says how, the first time that this camera was picked. */
    explain() { if (!get.camera.cockpit || told) return; told = true; get.hud.note({ text: get.touch.on ? 'To zoom or raise the view: pause, ADJUST COCKPIT VIEW' : 'Scroll to zoom, drag up or down to raise or lower the view', secs: 5 }); },
  };
}
