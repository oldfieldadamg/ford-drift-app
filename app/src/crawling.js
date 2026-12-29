// Low range during a run: the camera that turns around the truck, and what the phone's LOW, LOCK and PSI buttons show. physics/low-range.js drives.
import { createCamping } from './camping.js';
import { createAround } from './render/around.js';

/** area: the picture. get: { sim, stage, camera, touch, look: the gamepad's right stick, hud }, as they are now. running(): the truck is being driven. */
export function createCrawling(area, get, running) {
  const around = createAround(area, () => running() && get.camera?.around, fits => get.touch.give(fits));
  get.touch.share(around.takes);
  const camping = createCamping(get);
  return {
    begin() { around.begin(); camping.begin(); }, at: around.at, camping,
    /** Says how, when the camera was picked. */
    explain() { if (get.camera.around) get.hud.note({ text: get.pad ? 'Right stick: look around the truck' : get.touch.on ? 'Drag to look around, pinch to zoom' : 'Drag with the mouse to look around, scroll to zoom', secs: 4 }); },
    /** Once per picture. Returns where the camera looks from. */
    frame(dt) {
      const { sim, touch } = get, { low, crawl, rope } = sim.state;
      camping.frame(dt);
      touch.look(!!get.camera.around);
      if (get.camera.around) around.stick(get.look, dt);
      if (low) touch.light({ range: [low.range === 'low', low.range === 'low' ? 'LOW \u2713' : 'LOW'], locker: [!!crawl && low.lockers > 0, crawl && ['LOCK', 'REAR', 'BOTH'][low.lockers] || 'LOCK'], pressure: [low.air > 0, `${Math.round(low.psi)} PSI`], winch: [!!rope, rope ? 'STOP' : 'WINCH'], camp: [camping.on, camping.on ? 'PACK' : 'CAMP'] });
      return around.at;
    },
  };
}
