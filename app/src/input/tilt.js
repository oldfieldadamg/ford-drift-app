// Steering by turning the phone like a wheel, and the camera roll that keeps the horizon level while you do.
import { clamp } from '../physics/util.js';

const G = 9.81, FULL = 0.40; // radians of turn for full lock
const FLAT = 0.35; // share of gravity along the screen: below it (leaned back more than 70 degrees) the angle is mostly noise, so the steering gets weaker
const short = a => Math.atan2(Math.sin(a), Math.cos(a));

/** What a motion event says about gravity alone. The sensor feels the hand's own pushes too; phones work those out from their gyroscope and report them as acceleration. */
export function gravityOf({ accelerationIncludingGravity: all, acceleration: hand }) {
  if (all?.x == null) return null;
  return hand?.x == null || hand.y == null ? all : { x: all.x - hand.x, y: all.y - hand.y };
}

/** gravity: { x, y } from the motion sensor. angle: how far the screen is rotated, in radians. flip: iPhones count the other way. across: sideways pull along the screen, the same however far the phone leans back. */
export function readGravity(gravity, angle, flip) {
  const across = (gravity.x * Math.cos(angle) - gravity.y * Math.sin(angle)) * (flip ? -1 : 1);
  const down = Math.abs(gravity.x * Math.sin(angle) + gravity.y * Math.cos(angle));
  const upright = Math.hypot(across, down) / G;
  return { across: across / Math.max(upright, FLAT), roll: Math.atan2(-across, down), upright };
}

export function tiltSteer(across, zero, opts) {
  const s = clamp(-(across - zero) / (G * Math.sin(FULL)) * (opts.tiltSens || 1) * (opts.tiltInv ? -1 : 1), -1, 1);
  return Math.abs(s) < 0.05 ? 0 : s;
}

/** page: window. flip: true on iPhone and iPad. */
export function createTilt(page, flip) {
  let across = null, zero = null, roll = null, level = 0, upright = 0, shown = 0, last = 0;
  page.addEventListener('devicemotion', e => {
    const g = gravityOf(e);
    if (!g) return;
    const turned = (page.screen?.orientation?.angle ?? (+page.orientation || 0)) * Math.PI / 180, now = e.timeStamp / 1000, dt = clamp(now - last || 0.016, 0.004, 0.1);
    const r = readGravity(g, turned, flip);
    last = now;
    ({ across, upright } = r);
    if (roll == null) roll = r.roll;
    else { // smooths a shaky hand, but opens up while the phone is really turning
      const d = short(r.roll - roll);
      roll += d * (1 - Math.exp(-dt / clamp(0.06 / (1 + Math.abs(d) / dt * 1.2), 0.012, 0.06)));
    }
  });
  return {
    get works() { return across != null; },
    /** Asks for the motion sensor and waits for the answer. iPhones only allow this straight from a tap. */
    async allow() { try { await page.DeviceMotionEvent?.requestPermission?.(); } catch { /* refused, or no sensor */ } },
    /** However the phone is held now is straight ahead. */
    centre() { zero = null; },
    steer(opts) {
      if (across == null) return 0;
      if (zero == null) { zero = across; level = roll; }
      return tiltSteer(across, zero, opts);
    },
    /** Camera roll for this frame, in radians. on: tilt steering is in use. */
    horizon(on, opts, dt) {
      let want = 0;
      if (on && zero != null && opts.tiltLevel !== false) want = clamp(short(roll - level), -1.2, 1.2) * clamp((upright - 0.3) / 0.3, 0, 1) * (opts.tiltInv ? -1 : 1); // a phone lying flat has no horizon
      shown += (want - shown) * (1 - Math.exp(-dt / 0.045));
      return Math.abs(shown) < 1e-4 ? 0 : shown;
    },
  };
}
