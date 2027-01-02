// Stands in for index.js, which is loaded when the player opens the page for driving with friends, or a friend's link.
const IN_LINK = /[#&]room=([0-9a-z-]+)/i;

/** m: see index.js. failed(): the page could not be loaded. */
export function createFriends(m) {
  let game, coming;
  const load = () => coming ||= import('./index.js').then(x => game = x.createGame(m), e => { coming = undefined; throw e; });
  const does = name => () => game?.room && game.press[name]();
  const door = {
    get on() { return !!game?.on; }, get game() { return game; },
    async show(code) { try { await load(); } catch (e) { m.failed(e); return; } await game.show(code); },
    join(sim) { game?.join(sim); }, step(dt) { if (game?.on && !game.loads) game.step(dt); }, elsewhere() { game.elsewhere(); }, get records() { return !!game?.voice.records; }, changed() { if (game?.on) game.changed(); }, recovered() { if (game?.on) game.recovered(); }, frame(seconds) { game?.frame(seconds); }, draw(at) { if (game?.on && !game.loads) game.draw(at); },
    get panel() { return game.panel; }, get bar() { return game?.bar; }, enter() { game.enter(); },
    press: Object.fromEntries(['lineup', 'lobby', 'roomgarage', 'contact', 'delay', 'sendresult', 'leaveroom', 'voice', 'friend0', 'friend1', 'friend2', 'friend3'].map(n => [n, does(n)])),
    /** Was the page opened by a friend's link, or by one that only asks for the page (#friends)? */
    shared() {
      const code = location.hash.match(IN_LINK)?.[1];
      if (!code && location.hash !== '#friends') return false;
      history.replaceState(null, '', location.pathname + location.search);
      door.show(code);
      return true;
    },
  };
  window.addEventListener('pagehide', () => game?.bye());
  return door;
}
