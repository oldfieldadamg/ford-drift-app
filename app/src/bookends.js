// Before a run a few slow shots of the car and the grid, after it the last seconds again, slowly, with the result. This stands in for src/bookend-shots.js, which has all of it and is loaded with the first run.
/** m: what the shots need of the game, see createShots(). calm: the player's device asks for less movement, so the camera fades to the player's own instead of gliding there. */
export function createBookends(m, calm) {
  let shots, off = false;
  const wanted = () => !off && m.sim.save.opts.shots !== false;
  const load = async () => {
    if (shots || !wanted()) return;
    try { shots = (await import('./bookend-shots.js')).createShots(m, calm); } catch (e) { console.info(e); } // without a connection the game goes on without
  };
  window.addEventListener('keydown', e => { if (shots?.now === 'before' && ['KeyW', 'ArrowUp'].includes(e.code) && !e.repeat) shots.press('start'); }, true); // before anything else hears of it: the car has the gas at once
  return {
    /** Nothing is loaded or shown from now on: for checks of everything else. */
    set off(on) { off = on; }, get off() { return off; },
    load,
    /** 'before' or 'after' a run while the shots are on the screen, otherwise nothing. */
    get now() { return shots?.now; }, get box() { return shots?.box; }, get film() { return shots?.film; }, to: (n, share) => shots.to(n, share),
    /** Before a run. Does nothing where there is no room for a camera. */
    before: () => { if (wanted()) shots?.before(); },
    /** After a run. result: title and short from endRun(). names: which buttons. */
    after: (result, names) => { if (wanted()) shots?.after(result, names); },
    frame: dt => shots.frame(dt),
    view: (view, pose, dt) => shots?.view(view, pose, dt) || view,
    press: name => shots.press(name),
    /** One of the keys of a run. */
    key(name) {
      if (shots.now === 'before') { if (name === 'pause') shots.press('start'); if (name === 'tune') shots.press('tune'); } else if (name === 'pause') shots.press('more'); else if (['restart', 'restarthint'].includes(name)) shots.press('retry'); // a tap is enough: there is no run to lose
    },
    close: () => shots?.close(),
  };
}
