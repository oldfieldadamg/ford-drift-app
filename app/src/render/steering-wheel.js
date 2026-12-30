// How far the steering wheel is turned that one sees, in the cockpit and through the windows: as far as the front wheels need it, and only as suddenly as arms turn one. The physics works its front wheels out anew in every step, so their speed jumps by up to 150 degrees of the rim a second from one picture to the next; on a real wheel in a drift that is about 14 ("The steering wheel", docs/driver.md). The front wheels themselves are drawn as the physics has them.

/** The angle of the front wheels, in radians, at which a cockpit's wheel is turned by its `lock` (4.2, 240 degrees): 6.9 to 1 in every mode. With the 65 degrees of a drift car it goes on to 446. */
export const GEAR = 35 * Math.PI / 180;
const FIRM = 16; // how firmly the driver's arms move it, 1/s: a mass on a damped spring that never swings over, a tenth of a second behind

/** For the player's car. */
export function createSteeringWheel() {
  let at, speed = 0;
  return {
    /** One picture on, dt in seconds; without dt it is there at once. share: c.vsteer, lock: the angle of the front wheels at 1, in radians. open: the car of a formula, whose driver never lets go of the wheel, so it only goes as far as `lock` in seat.js. Returns the turn in the cockpit's own measure: 1 is `lock` there. */
    turn(share, lock, dt, open) {
      const to = open ? share : share * lock / GEAR;
      if (dt === undefined || at === undefined) { at = to; speed = 0; return at; }
      const left = Math.exp(-FIRM * dt), off = at - to, push = (speed + FIRM * off) * dt;
      at = to + (off + push) * left; speed = (speed - FIRM * push) * left;
      return at;
    },
    get now() { return at; },
  };
}
