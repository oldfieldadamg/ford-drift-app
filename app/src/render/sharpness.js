// Keeps the game smooth on slow devices by drawing fewer pixels, and sharpens the picture again when there is room.
const LOOK = 0.75, SLOW = 1 / 45, MILD = 1 / 54, FAST = 1 / 56; // seconds: how long to measure, and frame times. MILD: one step down and no more, or a screen that could show 60 stays at 46 with pixels to spare
const LEAST = 0.6, DOWN = 0.82, UP = 1.12, HELPS = 0.94; // HELPS: fewer pixels must cut the frame time at least this much

/** most: the sharpest pixel ratio for this screen. */
export function createSharpness(most) {
  let ratio = most, stalled = false, time = 0, frames = 0, calm = 0, wait = 4, trial = null, rest = 0;
  const floor = Math.min(most, LEAST);
  return {
    most,
    get ratio() { return ratio; },
    /** Frame rate over the last measurement. */
    fps: 0,
    /** seconds: since the last frame. Returns the pixel ratio to use now. */
    frame(seconds) {
      const alone = seconds > 0.25 && !stalled; // one long picture is a pause or a tab in the background; one after another, the device is that slow
      stalled = seconds > 0.25;
      if (!(seconds > 0) || alone || seconds > 2) return ratio;
      time += seconds;
      frames++;
      if (time < LOOK) return ratio;
      const each = time / frames;
      this.fps = 1 / each;
      rest = Math.max(0, rest - time);
      calm = each < FAST ? calm + time : 0;
      time = frames = 0;
      if (trial && ratio <= trial.ratio * DOWN ** trial.steps * 1.001) { // two steps down, or the one: did it help?
        if (each > trial.each * HELPS) { ratio = trial.ratio; trial = null; rest = 30; return ratio; } // no: the pixels are not the problem (a phone saving power runs at 30)
        trial = null;
      }
      if ((each > SLOW ? ratio > floor : each > MILD && ratio * DOWN > floor && ratio > most * 0.99) && !rest) {
        trial ||= { ratio, each, steps: each > SLOW ? 2 : 1 };
        ratio = Math.max(floor, ratio * DOWN);
        if (ratio === floor) trial = null;
        wait = Math.min(60, wait * 2); // so it does not go up and down all the time
      } else if (calm > wait && ratio < most) {
        ratio = Math.min(most, ratio * UP);
        calm = 0;
        trial = null;
      }
      return ratio;
    },
  };
}

/** The sharpest this screen and the player's resolution setting ask for. */
export const mostSharp = (devicePixelRatio, res) => Math.max(0.5, Math.min(2, (devicePixelRatio || 1) * (+res || 1)));
