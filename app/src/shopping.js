// The pages about the car itself stand in a tuner shop (shop/room.js, tools/shop.py); everywhere else in the menu the car stands on its track.
import { AT } from './physics/ackermann.js';
import { clamp } from './physics/util.js';
import { readPose } from './render/pose.js';

const PAGES = ['garage', 'shop', 'tuning', 'workshop'];
/** Where the camera may go in the shop, see view() in showroom.js. */
export const ROOM = { reach: 73, low: 3, top: 37 };

/** m, from main.js: { sim, stage, showroom, page, part, button, screen }; page: the page of the menu that is open, part: the kind of parts that is open in the SHOP, item: the part that is looked at, button: from ui/lift-button.js, screen: the canvas. calm: for players who asked their device for less movement. */
export function createShopping(m, calm, load = () => import('./shop/room.js').then(r => r.loadRoom(m.stage.renderer.gl, m.stage.renderer.maker)).then(r => m.stage.furnish(r))) {
  let room, asked = false, here = false, turned = 0, apart = 0, wanting = 0; // turned: how far the front wheels are turned to the left, 0 to 1
  const pose = readPose({}); // level; the lift says how high
  m.button.press = () => { room.lift.up = !room.lift.up; };
  /** Loads the shop when it is needed for the first time. Until it is there, and where it cannot be loaded, the car stays on its track. */
  function ask() {
    if (asked) return;
    asked = true;
    load().then(r => { room = r; }, e => { console.info(e); setTimeout(() => { asked = false; }, 20000); });
  }
  m.screen.addEventListener('webglcontextrestored', () => { leave(); room = undefined; asked = false; }); // its reflections were only on the graphics card
  /** Back onto the track, before a run is drawn. */
  const leave = () => { if (here) { here = false; m.button.show(); m.stage.stand(); } };
  /** Turns the front wheels of the car while the player sets how far apart they stand. */
  function steer(dt) {
    if (m.page !== 'tuning') wanting = 0;
    if (!wanting && !turned) return;
    turned = clamp(turned + (wanting ? dt : -dt) / 0.6, 0, 1);
    const eased = turned * turned * (3 - 2 * turned) / 57.2958;
    pose.vsteer = -(AT - Math.abs(apart) / 2) * eased / m.sim.lock; pose.ack0 = apart / 2 * eased; pose.ack1 = -pose.ack0;
  }
  return {
    leave,
    /** gap: degrees between the front wheels at full lock (physics/ackermann.js). They stay turned until the page is left. */
    steers(gap) { apart = gap; wanting = 1; },
    get here() { return here; },
    /** Draws the car in the shop, if the page that is open belongs there. size: { len, h } of the car. */
    draw(size, dt) {
      const wanted = PAGES.includes(m.page);
      if (wanted && !room) ask();
      if (here !== (wanted && !!room)) {
        here = !here;
        m.stage.stand(here ? room : undefined);
        if (!here) m.button.show();
        if (!calm) m.screen.animate([{ opacity: 0.1 }, { opacity: 1 }], { duration: 350, easing: 'ease-out' });
      }
      if (here) steer(dt);
      m.stage.standing.enter(here && m.wears ? room.scene : undefined);
      if (here && m.wears) { // beside the front of the car, which is behind the driver
        const at = [size.len * 0.3, -(size.wid || 20) / 2 - 16], { view, turn } = m.showroom.person(at, -1.15, m.wears, { width: m.screen.clientWidth, height: m.screen.clientHeight }, dt);
        room.lift.step(dt, m.stage.car, m.sim, pose, m.part);
        m.button.show();
        m.stage.standing.update(at, turn, m.wears, dt);
        m.stage.drawIn(m.sim, pose, view);
      } else if (here) {
        const up = room.lift.step(dt, m.stage.car, m.sim, pose, m.part);
        m.button.show(room.lift.up);
        const tail = m.item === 'trailer' && !up ? m.stage.tail : 0; // both stand in the middle of the shop, so that the camera goes round them; for the lift the truck is alone
        let at = pose, long = size;
        if (tail) { const nose = m.stage.shownLen / 2; at = { x: 0, y: 0, z: 0, a: 0 }; pose.x = -(nose + tail) / 2; long = { len: nose - tail, h: size.h }; }
        m.stage.drawIn(m.sim, pose, m.showroom.view(at, long, { width: m.screen.clientWidth, height: m.screen.clientHeight }, dt, { ...ROOM, up }), !!tail);
      }
      return here;
    },
  };
}
