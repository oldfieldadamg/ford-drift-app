// Vibration and adaptive triggers: the door to feel/, which is fetched with the first controller. docs/controller-feel.md.

/** page: window. game: { opts(), pad(): the gamepad in use, on: the player drives with it, set(key, value) }. */
export function createFeelings({ page = window, game }) {
  const nav = page.navigator, clock = () => performance.now() / 1000;
  let feel, coming;
  const load = () => (coming ||= import('./feel/index.js').then(m => { feel = m.createFeel({ nav, clock, game }); return feel; }, e => { console.info(e); coming = undefined; }));
  nav.hid?.getDevices().then(list => { if (list.some(d => d.vendorId === 0x054c)) load(); }, e => console.info(e)); // allowed on an earlier visit: no question this time
  const release = () => feel?.release();
  page.addEventListener('pagehide', release);
  page.document.addEventListener('visibilitychange', () => { if (page.document.hidden) release(); }); // no more pictures, so nobody would ever tell the triggers to let go
  return {
    /** Stands in for navigator in input/gamepad.js. */
    nav: { getGamepads: () => { const all = nav.getGamepads?.() || []; return feel ? feel.dual.among(all) : all; } },
    used: load,
    hit({ impact, player }) { if (player) feel?.hit(impact); },
    /** Once a picture. sim: null while nobody drives. */
    frame(sim, dt) { feel?.frame(sim, dt); },
    show: () => load().then(f => f?.show()),
    get feel() { return feel; },
  };
}
