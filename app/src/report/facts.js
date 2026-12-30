// What a bug report says about the run, the car, the settings and the device. No names of people, and nothing that says where the player is.

const MOST = 38000; // characters; firebase/firestore.rules takes 40,000
const plain = o => Object.fromEntries(Object.entries(o || {}).filter(([, v]) => ['string', 'number', 'boolean'].includes(typeof v)));
const pick = (o, names) => Object.fromEntries(names.filter(n => o?.[n] !== undefined).map(n => [n, o[n]]));

/** sim: from sim.js. run: what is being driven, or nothing in the menu. */
export function runFacts(sim, run) {
  const { state, save } = sim, car = state?.car?.id ?? save.car, track = state?.track ?? save.track;
  return {
    where: run && sim.mode !== 'menu' ? sim.mode : 'menu',
    run: { ...pick(run, ['car', 'track', 'mode', 'weather']), ...pick(state, ['gm', 'secs', 't', 'cd', 'score', 'chain', 'mult', 'laps', 'over', 'x', 'y', 'z', 'a', 'gear']), lap: plain(state?.lap) },
    car: { id: car, name: state?.car?.name, parts: plain(save.parts?.[car]), free: !!save.free?.[car], tune: plain(car === 'mustang' ? save.tune : save.tuneBy?.[car]), aids: plain(save.aidBy?.[car]) },
    chosen: plain(save.gm), settings: plain(save.opts),
    ownTrack: save.custom?.[track], // a drawn track, as it is shared too
  };
}

export function deviceFacts(page, gl) {
  const { navigator: n, screen: s } = page, more = gl?.getExtension('WEBGL_debug_renderer_info');
  return {
    browser: n.userAgent, window: `${page.innerWidth} x ${page.innerHeight}`, screen: `${s.width} x ${s.height}`, pixels: page.devicePixelRatio, touch: n.maxTouchPoints > 0, app: page.matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || !!n.standalone,
    lessMotion: page.matchMedia('(prefers-reduced-motion: reduce)').matches, cores: n.hardwareConcurrency, memory: n.deviceMemory, connected: n.onLine, graphics: gl && String(gl.getParameter(more ? more.UNMASKED_RENDERER_WEBGL : gl.RENDERER)), graphicsLost: gl?.isContextLost(),
  };
}

/** As text that fits. What is least needed goes first when it is too long. */
export function pack(facts) {
  const all = structuredClone(facts);
  for (const cut of [undefined, 'ownTrack', 'settings', 'errors']) {
    if (cut && all[cut] !== undefined) all[cut] = 'left out, too long';
    const text = JSON.stringify(all);
    if (text.length <= MOST) return text;
  }
  return JSON.stringify({ version: all.version, note: 'everything else was too long' });
}
