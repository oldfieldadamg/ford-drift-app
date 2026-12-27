// The pages about the car itself stand in a tuner shop (shop/room.js, tools/shop.py); everywhere else in the menu the car stands on its track.
import { onRoad } from './render/contact.js';
import { restFlex } from './render/flex.js';
import { readPose } from './render/pose.js';

const PAGES = ['garage', 'shop', 'tuning', 'workshop'];
/** Where the camera may go in the shop, see view() in showroom.js. */
export const ROOM = { reach: 73, low: 3, top: 37 };

/** m, from main.js: { sim, stage, showroom, page, screen }; page: the page of the menu that is open, screen: the canvas. calm: for players who asked their device for less movement. */
export function createShopping(m, calm, load = () => import('./shop/room.js').then(r => r.loadRoom(m.stage.renderer.gl))) {
  let room, asked = false, here = false;
  const pose = restFlex(onRoad(readPose({}))); // level, on the floor
  /** Loads the shop when it is needed for the first time. Until it is there, and where it cannot be loaded, the car stays on its track. */
  function ask() {
    if (asked) return;
    asked = true;
    load().then(r => { room = r; }, e => { console.info(e); setTimeout(() => { asked = false; }, 20000); });
  }
  m.screen.addEventListener('webglcontextrestored', () => { leave(); room = undefined; asked = false; }); // its reflections were only on the graphics card
  /** Back onto the track, before a run is drawn. */
  const leave = () => { if (here) { here = false; m.stage.stand(); } };
  return {
    leave,
    get here() { return here; },
    /** Draws the car in the shop, if the page that is open belongs there. size: { len, h } of the car. */
    draw(size, dt) {
      const wanted = PAGES.includes(m.page);
      if (wanted && !room) ask();
      if (here !== (wanted && !!room)) {
        here = !here;
        m.stage.stand(here ? room : undefined);
        if (!calm) m.screen.animate([{ opacity: 0.1 }, { opacity: 1 }], { duration: 350, easing: 'ease-out' });
      }
      if (here) m.stage.drawIn(m.sim, pose, m.showroom.view(pose, size, { width: m.screen.clientWidth, height: m.screen.clientHeight }, dt, ROOM));
      return here;
    },
  };
}
