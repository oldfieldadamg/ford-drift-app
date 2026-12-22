// Gamepad, with the live game's buttons: left stick steers, RT gas, LT brake, A handbrake, X or RB boost, LB clutch, Y and B change gear.
// START pauses and BACK changes the camera. In a menu: the D-pad or the stick moves, A presses, B goes back, LB and RB change the page.
const DEAD = 0.12, REST = 0.1, FAR = 0.6, FIRST = 0.4, AGAIN = 0.11; // FIRST, AGAIN: seconds until a held direction repeats
const PRESS = { 1: 'down', 3: 'up', 8: 'camera', 9: 'pause' }, MENU = { 0: 'ok', 1: 'back', 4: 'before', 5: 'after' }, WAYS = { 12: 'up', 13: 'down', 14: 'left', 15: 'right' };

/**
 * nav: navigator. onPress(name) gets up, down (gears), camera or pause. Call poll() once per frame, also while paused.
 * inMenu(): is a menu open? Then onMenu(name) gets ok, back, before, after, up, down, left or right.
 */
export function createGamepad(nav, onPress, inMenu = () => false, onMenu = () => {}, clock = () => performance.now() / 1000) {
  let now = null, was = {}, way, next = 0;
  const first = () => { try { return [...(nav.getGamepads?.() || [])].find(p => p?.connected !== false && p) || null; } catch { return null; } }; // some browsers block it
  return {
    poll() {
      const pad = first(), held = i => !!pad?.buttons[i]?.pressed, pulled = i => { const v = pad.buttons[i]?.value || 0; return v > REST ? v : 0; };
      const [x = 0, y = 0] = pad?.axes || [], menu = inMenu();
      now = pad && {
        steer: Math.abs(x) > DEAD ? Math.max(-1, Math.min(1, x)) : null,
        throttle: pulled(7), brake: pulled(6), hand: held(0), boost: held(2) || held(5), clutch: held(4),
      };
      const before = was, list = menu ? { ...MENU, 9: 'pause' } : PRESS;
      was = Object.fromEntries(Object.keys({ ...MENU, ...PRESS }).map(i => [i, held(i)]));
      for (const i of Object.keys(list)) if (was[i] && !before[i]) (MENU[i] && menu ? onMenu : onPress)(list[i]);

      const stick = Math.max(Math.abs(x), Math.abs(y)) < FAR ? undefined : Math.abs(x) > Math.abs(y) ? (x > 0 ? 'right' : 'left') : (y > 0 ? 'down' : 'up');
      const to = menu ? WAYS[Object.keys(WAYS).find(held)] || stick : undefined, time = clock();
      if (to && (to !== way || time >= next)) { next = time + (to === way ? AGAIN : FIRST); onMenu(to); }
      way = to;
    },
    read: () => now,
  };
}
