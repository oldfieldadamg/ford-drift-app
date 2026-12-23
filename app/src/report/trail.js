// The last seconds of driving, for a bug report: where the car was, how it moved and what the player pressed.
export const KEEP = 20, RATE = 10; // seconds, and pictures per second
export const NAMES = ['time', 'x', 'y', 'z', 'heading', 'mph', 'slip', 'gear', 'steer', 'gas', 'brake', 'hand'];
const MPH = 0.22;
const round = (v, digits) => (Number.isFinite(+v) ? +(+v).toFixed(digits) : String(v)); // NaN is what a report is about, and JSON would lose it

export function createTrail() {
  let rows = [], track, time = 0, due = 0;
  return {
    /** After every step of the physics. */
    step(dt, { state }, input = {}) {
      if (!state) return;
      if (state.track !== track) { track = state.track; rows = []; }
      time += dt;
      due -= dt;
      if (due > 0) return;
      due += 1 / RATE;
      if (!(due > 0)) due = 1 / RATE; // a very long step
      rows.push([
        round(time, 1), round(state.x, 1), round(state.y, 1), round(state.z ?? 0, 1), round(state.a, 3), round(Math.hypot(state.vx, state.vy) * MPH, 1), round(state.slip ?? 0, 2), state.gear ?? 0,
        round(input.steer ?? 0, 2), round(input.throttle ?? 0, 2), round(input.brake ?? 0, 2), +!!input.hand,
      ]);
      if (rows.length > KEEP * RATE) rows.shift();
    },
    /** Rows of numbers under NAMES, oldest first. A new run on the same track goes on below the last one. */
    get data() { return { track, names: NAMES, rows }; },
  };
}
