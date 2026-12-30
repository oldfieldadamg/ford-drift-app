// Where the time of a picture goes on this device: the same place drawn again and again, each time without one part. For the phone test, because none of our computers has such a graphics chip.
// Every picture is waited for (one point is read back), so these times add up script and graphics chip, which work side by side while playing.

/** What is left out or drawn in another way. set({ renderer, opts }) returns what puts it back. */
export const PARTS = {
  everything: () => () => {},
  'without the cabin': ({ renderer }) => { renderer.cabin.visible = false; return () => { renderer.cabin.visible = true; }; },
  'without the landscape': ({ renderer }) => { renderer.scene.visible = false; return () => { renderer.scene.visible = true; }; },
  'without new shadows': ({ renderer }) => { const suns = renderer.scene.children.filter(o => o.isDirectionalLight && o.castShadow); for (const s of suns) s.shadow.autoUpdate = false; return () => { for (const s of suns) s.shadow.autoUpdate = true; }; },
  'without glow and streaks': ({ opts }) => { const { glow, rush } = opts; opts.glow = opts.rush = false; return () => { Object.assign(opts, { glow, rush }); }; },
  'without moving dials': () => () => {}, // see still
  'with fewer points': () => () => {}, // see share
  'with every point': ({ opts }) => { const { rebuild } = opts; opts.rebuild = false; return () => { opts.rebuild = rebuild; }; },
  'cabin with every point': ({ renderer }) => { renderer.behind = true; return () => { renderer.behind = false; }; }, // as up to 7.0
};
const still = 'without moving dials', share = { 'with fewer points': 0.66 };
const ROUNDS = 3, FIRST = 3, PICTURES = 8; // FIRST: not counted, they may still make shaders

export const middle = list => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];

/** app: as phoneTest() takes it. Returns { part: [milliseconds for a picture, of these the script's] }. */
export async function measureParts(app, now = () => performance.now()) {
  const { renderer, sharp } = app, { opts } = app.sim.save, gl = renderer.gl.getContext(), point = new Uint8Array(4), all = {};
  for (let round = 0; round < (app.quick ? 1 : ROUNDS); round++) {
    for (const [name, set] of Object.entries(PARTS)) {
      await new Promise(done => setTimeout(done, 30)); // the page stays awake
      const back = set({ renderer, opts });
      try {
        for (let k = app.quick ? FIRST - 1 : 0; k < (app.quick ? FIRST + 1 : FIRST + PICTURES); k++) {
          renderer.setRatio(sharp.most * (share[name] || 1), sharp.most);
          const began = now();
          app.redraw(name === still ? 0 : 1 / 60);
          const script = now() - began;
          gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, point);
          if (k >= FIRST) (all[name] ||= []).push([now() - began, script]);
        }
      } finally { back(); }
    }
  }
  return Object.fromEntries(Object.entries(all).map(([name, times]) => [name, [0, 1].map(i => Math.round(middle(times.map(t => t[i])) * 10) / 10)]));
}
