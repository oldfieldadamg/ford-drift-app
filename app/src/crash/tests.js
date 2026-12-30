// The crash tests: how the car starts and what stands in its way. Figures and their sources: docs/crash.md.
import { PSI, block, cart, honeycomb, krail, pinRow, pole } from './obstacles.js';

const MPH = 0.44704, INCH = 0.0254, RAD = Math.PI / 180;
const wallAt = 0.02; // room between car and obstacle at the start, metres

/** Each: name, rule: whose test it is, mph: its speed, make(speed in m/s, car: its line in plans.js) => { v: the car's speed, obstacles, each: what else happens at every step, long: seconds }. */
export const TESTS = {
  wall: { name: 'Solid wall', rule: 'NHTSA frontal rating test', says: 'Full width into a rigid wall', real: 'Real small cars: 28 to 37 in', mph: 35, most: 60, long: 0.9, view: 'side',
    make: (v, CAR) => ({ v: [0, 0, v], obstacles: [block({ at: [0, 1, CAR.front + wallAt + 0.75], half: [2.4, 1, 0.75], mu: 0.5 })] }) },
  offset: { name: 'Offset, soft', rule: 'IIHS moderate overlap', says: '40% of the width into crushable honeycomb', mph: 40, most: 60, long: 1.3, view: 'front',
    make: (v, CAR) => { const mid = CAR.half - 0.4 * 2 * CAR.half + 0.5, z = CAR.front + wallAt + 0.54; return { v: [0, 0, v], obstacles: [
      honeycomb({ at: [mid, 0, z], wide: 1, blocks: [[0.2, 0.85, 0.45, 50 * PSI], [0.2, 0.53, 0.54, 250 * PSI]] }), block({ at: [mid, 0.8, z + 0.75], half: [0.5, 0.8, 0.75], round: 0.01, mu: 0.4 })] }; } },
  small: { name: 'Small overlap', rule: 'IIHS small overlap', says: '25% of the width into a rigid, rounded wall', mph: 40, most: 60, long: 1.5, view: 'front',
    make: (v, CAR) => ({ v: [0, 0, v], obstacles: [block({ at: [CAR.half - 0.25 * 2 * CAR.half + 0.75, 0.76, CAR.front + wallAt + 0.75], half: [0.75, 0.762, 0.75], round: 0.15, mu: 0.35 })] }) },
  side: { name: 'Side cart', rule: 'NHTSA side rating test', says: 'A 3,015 lb cart at 27 degrees into the driver\'s door', mph: 38.5, most: 60, long: 1.4, view: 'top',
    // the cart's face is parallel to the car; it comes from the left and rolls 27 degrees off, toward the rear. Its front edge meets the car 37 in ahead of the middle of the wheelbase, or where `cart` says
    make: (v, CAR) => ({ v: [0, 0, 0], brakes: 0, obstacles: [cart({ at: [CAR.half + wallAt + 19 * INCH, 0, (CAR.cart || 37 * INCH) - 33 * INCH], yaw: Math.PI / 2, v: [-v * Math.cos(27 * RAD), 0, -v * Math.sin(27 * RAD)], crab: [-Math.cos(27 * RAD), -Math.sin(27 * RAD)] })] }) },
  pole: { name: 'Pole', rule: 'NHTSA side pole test', says: 'Sideways at 75 degrees into a 10 in pole', mph: 20, most: 45, long: 1.2, view: 'top',
    // the car slides along a line through the middle of the driver's head, so the pole stands where that line leaves the car (49 CFR 571.214, S10.11 and S10.12)
    make: (v, CAR) => { const a = 75 * RAD, d = [Math.sin(a), 0, Math.cos(a)], x = CAR.half + 0.127 + wallAt; return { v: d.map(k => k * v), slide: 0.12, obstacles: [pole({ at: [x, 0, CAR.head[1] + (x - CAR.head[0]) / Math.tan(a)], mu: 0.35 })] }; } },
  rear: { name: 'Rear hit', rule: 'FMVSS 301 fuel system test', says: 'The cart into 70% of the tail', mph: 50, most: 70, long: 1.8, view: 'side',
    make: (v, CAR) => ({ v: [0, 0, 0], brakes: 0, obstacles: [cart({ lower: 2 * INCH, at: [CAR.half - 0.7 * 2 * CAR.half + 33 * INCH, 0, CAR.back - wallAt - 19 * INCH], yaw: Math.PI, v: [0, 0, v], crab: [0, 1] })] }) },
  krail: { name: 'K-rail', rule: 'MASH test 3-10', says: 'Into loose concrete barriers at 25 degrees', mph: 62, most: 90, long: 2.6, view: 'front',
    make: (v, CAR) => { // the car drives along its own z; the row stands 25 degrees across its way and is met by its left front corner
      const a = -25 * RAD, along = [Math.sin(a), Math.cos(a)], out = [Math.cos(a), -Math.sin(a)], at = [CAR.half - 0.062, CAR.front - 0.06], L = 20 * 12 * INCH, mid = [at[0] + out[0] * 0.33, at[1] + out[1] * 0.33];
      const list = [-1.35, -0.35, 0.65, 1.65, 2.65, 3.65].map(k => krail({ at: [mid[0] + along[0] * k * L, 0, mid[1] + along[1] * k * L], yaw: a }));
      return { v: [0, 0, v], obstacles: list, each: pinRow(list), brakesFrom: 1.3 };
    } },
  flip: { name: 'Flip', rule: 'FMVSS 208 rollover cart', says: 'Thrown sideways off a cart tilted 23 degrees', mph: 30, most: 50, long: 6, view: 'side',
    // the cart slides toward +x, the car's left, and stops at 20 g or more; a 4 in edge holds the wheels
    make: (v, CAR) => { const roll = -23 * RAD, c = Math.cos(roll), s = Math.sin(roll), edge = CAR.wheels.front.at[1] + 0.115, low = 0.23, put = (u, h) => [c * (u - edge) - s * h, low + s * (u - edge) + c * h]; // u along the platform, h above it
      const plate = (u, h, half) => { const [x, y] = put(u, h); return block({ at: [x, y, 0], roll, half, round: 0.01, mu: 0.7, v: [v, 0, 0], stops: 21 * 9.81, tray: true }); };
      return { v: [v, 0, 0], roll, put, brakes: 0.9, obstacles: [plate(-0.05, -0.05, [edge + 0.075, 0.05, Math.max(2.3, CAR.front, -CAR.back)]), plate(edge + 0.03, 0.02, [0.03, 0.1, Math.max(2.3, CAR.front, -CAR.back)])] }; } },
};
export { MPH };
