// One input for the car from the keyboard, a gamepad and the phone controls. The rules that depend on the run
// (clutch in, handbrake on the gas, rolled over) are in physics/step.js.
export const STILL = Object.freeze({ steer: 0, throttle: 0, brake: 0, hand: false, boost: false, clutch: false });

/** Each part looks like STILL; pad.steer is null while the stick is centred. Leave out what is not there. */
export function mergeInput(keys = STILL, pad, touch = STILL) {
  const out = {
    steer: keys.steer || touch.steer,
    throttle: keys.throttle || touch.throttle,
    brake: keys.brake || touch.brake,
    hand: keys.hand || touch.hand,
    boost: keys.boost || touch.boost,
    clutch: keys.clutch || touch.clutch,
  };
  if (touch.hands && !keys.steer) out.hands = true; // tilting the phone: `tilt` in ROAD, physics/road.js
  if (!pad) return out;
  if (pad.steer !== null) { out.steer = pad.steer; delete out.hands; }
  out.throttle = Math.max(out.throttle, pad.throttle);
  out.brake = Math.max(out.brake, pad.brake);
  for (const k of ['hand', 'boost', 'clutch']) out[k] ||= pad[k];
  return out;
}

/** One thumb on the combined pedal bar cannot hold the brake and the gas, so while staging on the drag strip HAND BRAKE is the brake. */
export const stagingInput = touch => (touch.hand ? { ...touch, hand: false, brake: 1 } : touch);
