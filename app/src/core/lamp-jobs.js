// What the lamps of a car do. In the car files the triangles that shine are parts of their own, `lamps` (of the pop-up headlights: `lamps_pop`, of the small copies' simple shape: `lampsfar`),
// a hair in front of the lens, and the material number of their points says when: one of these. While a lamp is off, its triangles are not drawn and one sees the lens. Made by tools/lamps.mjs; docs/lamps.md.
export const JOBS = {
  BEAM: 40, // low beam: with the lights
  TAIL: 41, // dim with the lights, bright on braking
  STOP: 42, // only on braking, such as the third brake light
  DAY: 43, // daytime running light: always, dimmer while the lights are on
  MARK: 44, // side markers, parking lights, strips that are not brake lights: with the lights, the same on braking
  BACK: 45, // in reverse
  DUAL: 46, // the Raptor's: white by day, amber with the lights
  RAIN: 47, // of the F1 car: with the lights and in the rain, blinks while the car slows down
  LID: 48, POD: 49, // only in small copies: pop-up headlights as they stand while the lights are on, the painted lid and the dark housing. No lamps, they only come and go like one
};
export const FIRST = 40, COUNT = 10;
export const isLamps = name => name.startsWith('lamps');

/** How bright each job shines, in the order of JOBS. power: lampPower() in world/weather.js, braking, back: in reverse, blink: is the F1 car's light in its bright half. */
export function lampLevels({ power = 0, braking = false, back = false, blink = true }, out = new Float32Array(COUNT)) {
  const on = power > 0;
  out[0] = on ? 2 + power : 0;
  out[1] = braking ? 3 : on ? 0.42 : 0;
  out[2] = braking ? 3 : 0;
  out[3] = on ? 1.3 : 3;
  out[4] = on ? 0.8 : 0;
  out[5] = back ? 1.3 : 0;
  out[6] = on ? 1 : 3;
  out[7] = braking ? (blink ? 3 : 0) : on ? 1.2 : 0;
  out[8] = out[9] = on ? 1 : 0;
  return out;
}
