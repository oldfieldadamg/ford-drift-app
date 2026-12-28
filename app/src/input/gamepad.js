// Gamepad: left stick steers, RT gas, LT brake, A handbrake, X or RB boost, LB clutch, Y and B change gear, START pauses, BACK changes the camera.
// D-pad during a run: up recovers the car, down opens live tuning, left turns the music on or off, right plays the next song.
// Trucks off-road: a press on the left stick changes between high and low range, one on the right stick the lockers, RB the air in the tyres, X the winch, if there is one. The right stick turns the camera that goes around the truck.
// In a menu: the D-pad or the stick moves, A presses, B goes back, LB and RB change the page, START drives, the right stick scrolls.
const DEAD = 0.12, FAR = 0.6, FIRST = 0.4, AGAIN = 0.11, REST = 0.1; // FIRST, AGAIN: seconds until a held direction repeats
const PRESS = { 1: 'down', 2: 'winch', 3: 'up', 5: 'pressure', 8: 'camera', 9: 'pause', 10: 'range', 11: 'locker', 12: 'reset', 13: 'tune', 14: 'music', 15: 'song' }, MENU = { 0: 'ok', 1: 'back', 4: 'before', 5: 'after', 9: 'go' }, WAYS = { 12: 'up', 13: 'down', 14: 'left', 15: 'right' };
const ALL = Object.keys({ ...MENU, ...PRESS });

/** The stick without its dead zone, from 0 at the edge of it to 1. curve: above 1 is gentler around the middle. */
export function stickSteer(x, curve = 1) {
  const past = Math.min(1, (Math.abs(x) - DEAD) / (1 - DEAD));
  return past > 0 ? Math.sign(x) * past ** curve : null;
}

/**
 * nav: navigator. onPress(name) gets a name of PRESS. Call poll() once per frame, also while paused.
 * inMenu(): is a menu open? Then onMenu(name) gets ok, back, before, after, go, up, down, left or right, and onScroll(share) the right stick, -1 to 1.
 * truck(): is it a truck with a low range, off-road? Then RB is for its tyres, and only X boosts.
 * curve(): how gentle the stick is. onUse(id): called while a button or a stick is moved, with the name of the gamepad. onLost(): the gamepad in use is gone.
 */
export function createGamepad(nav, onPress, { inMenu = () => false, onMenu = () => {}, onScroll = () => {}, truck = () => false, curve = () => 1, onUse = () => {}, onLost = () => {}, clock = () => performance.now() / 1000 } = {}) {
  let now = null, was = {}, way, next = 0, mine = -1, pad;
  const busy = p => p.buttons.some(b => b.pressed || b.value > 0.3) || p.axes.slice(0, 2).some(v => Math.abs(v) > 0.3);
  /** The one that was touched last. Until then: the first one whose buttons the browser knows. Some devices that are no gamepad call themselves one. */
  function find() {
    let all;
    try { all = [...(nav.getGamepads?.() || [])].map((p, i) => [p, i]).filter(([p]) => p && p.connected !== false); } catch { all = []; } // some browsers block it
    const kept = all.find(([, i]) => i === mine), used = all.find(([p]) => busy(p));
    const lost = mine >= 0 && !kept, pick = kept && busy(kept[0]) ? kept : used || kept;
    mine = pick ? pick[1] : -1;
    if (lost) onLost();
    return (pick || all.find(([p]) => p.mapping === 'standard') || all[0])?.[0];
  }
  return {
    poll() {
      pad = find();
      const held = i => !!pad?.buttons[i]?.pressed, pulled = i => { const v = pad.buttons[i]?.value || 0; return v > REST ? v : 0; };
      const [x = 0, y = 0, , down = 0] = pad?.axes || [], menu = inMenu();
      now = pad ? {
        steer: stickSteer(x, curve()),
        throttle: pulled(7), brake: pulled(6), hand: held(0), boost: held(2) || (held(5) && !truck()), clutch: held(4),
      } : null;
      if (pad && busy(pad)) onUse(pad.id);
      const before = was, list = menu ? MENU : PRESS;
      was = Object.fromEntries(ALL.map(i => [i, held(i)]));
      for (const i of Object.keys(list)) if (was[i] && !before[i] && (list[i] !== 'pressure' || truck())) (menu ? onMenu : onPress)(list[i]);

      const stick = Math.max(Math.abs(x), Math.abs(y)) < FAR ? undefined : Math.abs(x) > Math.abs(y) ? (x > 0 ? 'right' : 'left') : (y > 0 ? 'down' : 'up');
      const to = menu ? WAYS[Object.keys(WAYS).find(held)] || stick : undefined, time = clock();
      if (to && (to !== way || time >= next)) { next = time + (to === way ? AGAIN : FIRST); onMenu(to); }
      way = to;
      if (menu && pad?.mapping === 'standard' && Math.abs(down) > 0.2) onScroll(down);
    },
    read: () => now,
    /** The right stick: [right, down]. */
    look: () => (pad?.mapping === 'standard' ? [stickSteer(pad.axes[2] || 0) || 0, stickSteer(pad.axes[3] || 0) || 0] : [0, 0]),
    /** Shakes the gamepad, where the browser can. strength: 0 to 1. */
    shake(strength, ms) {
      try { pad?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: strength, weakMagnitude: strength * 0.6 })?.catch?.(() => {}); } catch { /* cannot shake */ }
    },
  };
}
