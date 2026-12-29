// Making camp: tent and awning unfold while a truck stands off-road, and fold up again when it drives off. Only for the look. The shapes are in render/accessories/camp.js.
const SECONDS = 3.2, HURRY = 2.5, STILL = 1 / 0.22; // to unfold; this much faster when driving off; 1 mph

/** How far they are unfolded, one picture on. Without a screen, for the tests. */
export const unfolding = (open, on, dt, moving) => (on ? Math.min(1, open + dt / SECONDS) : Math.max(0, open - dt / SECONDS * (moving ? HURRY : 1)));

/** get: { sim, stage, hud }, as they are now. */
export function createCamping(get) {
  let on = false, open = 0;
  const speed = () => Math.hypot(get.sim.state.vx, get.sim.state.vy);
  return {
    get on() { return on; },
    get open() { return open; },
    /** A new run begins folded. */
    begin() { on = false; open = 0; get.stage.unfold(0); },
    toggle() {
      if (!get.sim.hasCamp) return;
      if (!on && speed() > STILL) { get.hud.note({ text: 'Stop the truck to make camp', secs: 3 }); return; }
      on = !on;
    },
    frame(dt) {
      if (!on && !open) return;
      const moving = speed() > STILL * 1.5;
      if (moving || !get.sim.hasCamp) on = false;
      open = unfolding(open, on, dt, moving);
      get.stage.unfold(open);
    },
  };
}
