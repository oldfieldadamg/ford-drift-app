// Keyboard: held keys drive the car, single presses do one thing. Same keys as the live game, but R has to be held: beside E, F and T a slip would throw the run away.
const HELD = {
  right: ['ArrowRight', 'KeyD'], left: ['ArrowLeft', 'KeyA'], gas: ['ArrowUp', 'KeyW'], brake: ['ArrowDown', 'KeyS'],
  hand: ['Space'], boost: ['ShiftLeft', 'ShiftRight'], clutch: ['KeyQ'],
};
const PRESS = { Escape: 'pause', KeyP: 'pause', KeyF: 'reset', KeyC: 'camera', KeyT: 'tune', KeyE: 'up', KeyX: 'down', KeyM: 'mute', KeyL: 'range', KeyK: 'locker', KeyI: 'pressure', KeyH: 'winch', KeyJ: 'camp', KeyB: 'music', KeyN: 'song' };
const LONG = { KeyR: 'restart' }, HOLD = 500; // milliseconds
const SCROLLS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'];

/** page: window. onPress(name) gets pause, restart (after HOLD; restarthint if it is let go before), reset, camera, tune, up or down (gears), mute, music, song, range, locker, pressure (air in the tyres), winch or camp. */
export function createKeyboard(page, onPress) {
  const down = new Set(), waits = new Map(), held = name => HELD[name].some(code => down.has(code));
  page.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const on = e.target?.tagName, typing = ['SELECT', 'INPUT', 'TEXTAREA'].includes(on);
    if ((typing && (e.code !== 'Escape' || (e.target.type === 'search' && e.target.value))) || (on === 'BUTTON' && (e.code === 'Space' || e.code === 'Enter'))) return; // the menu is being used
    if (SCROLLS.includes(e.code)) e.preventDefault();
    if (e.repeat) return;
    down.add(e.code);
    if (PRESS[e.code]) onPress(PRESS[e.code]);
    const long = LONG[e.code];
    if (long) waits.set(e.code, { since: e.timeStamp, timer: setTimeout(() => { waits.delete(e.code); onPress(long); }, HOLD) });
  });
  const drop = code => { const wait = waits.get(code); clearTimeout(wait?.timer); waits.delete(code); return wait; };
  page.addEventListener('keyup', e => { // where a picture takes long, this can come before the timer although the key was held long enough
    down.delete(e.code);
    const wait = drop(e.code);
    if (wait) onPress(e.timeStamp - wait.since >= HOLD ? LONG[e.code] : `${LONG[e.code]}hint`);
  });
  page.addEventListener('blur', () => { down.clear(); for (const code of [...waits.keys()]) drop(code); });
  return {
    read: () => ({
      steer: held('right') - held('left'), throttle: +held('gas'), brake: +held('brake'),
      hand: held('hand'), boost: held('boost'), clutch: held('clutch'),
    }),
  };
}
