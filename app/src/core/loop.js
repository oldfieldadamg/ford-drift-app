// The game clock: physics runs in fixed steps, drawing happens whenever the screen is ready.
export const STEP = 1 / 120; // what the live game does on a 60 Hz screen
const MAX_FRAME = 0.05; // longer gaps are dropped, so a tab left in the background does not make the car jump

/** step(dt) runs once per physics step. advance(seconds) returns where to draw: 0 = the step before last, 1 = the last one. */
export function createLoop(step) {
  let owed = 0;
  return {
    advance(seconds) {
      owed += Math.min(Math.max(seconds, 0), MAX_FRAME);
      while (owed >= STEP - 1e-9) { step(STEP); owed -= STEP; }
      return Math.max(owed / STEP, 0);
    },
  };
}
