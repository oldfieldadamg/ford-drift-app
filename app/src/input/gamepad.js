// Gamepad, with the live game's buttons: left stick steers, RT gas, LT brake, A handbrake, X or RB boost, LB clutch, Y and B change gear.
// START pauses and BACK changes the camera.
const DEAD = 0.12, REST = 0.1;
const PRESS = { 0: 'ok', 1: 'down', 3: 'up', 8: 'camera', 9: 'pause' };

/** nav: navigator. onPress(name) gets ok, up, down (gears), camera or pause. Call poll() once per frame, also while paused. */
export function createGamepad(nav, onPress) {
  let now = null, was = {};
  const first = () => { try { return [...(nav.getGamepads?.() || [])].find(p => p?.connected !== false && p) || null; } catch { return null; } }; // some browsers block it
  return {
    poll() {
      const pad = first(), held = i => !!pad?.buttons[i]?.pressed, pulled = i => { const v = pad.buttons[i]?.value || 0; return v > REST ? v : 0; };
      const axis = pad?.axes[0] || 0;
      now = pad && {
        steer: Math.abs(axis) > DEAD ? Math.max(-1, Math.min(1, axis)) : null,
        throttle: pulled(7), brake: pulled(6), hand: held(0), boost: held(2) || held(5), clutch: held(4),
      };
      const before = was;
      was = Object.fromEntries(Object.keys(PRESS).map(i => [i, held(i)]));
      for (const i of Object.keys(PRESS)) if (was[i] && !before[i]) onPress(PRESS[i]);
    },
    read: () => now,
  };
}
