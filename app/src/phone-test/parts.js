// Where the time of a picture goes on this device: the same place drawn again and again, each time without one part. For the phone test, because none of our computers has such a graphics chip.
// Every picture is waited for (one point is read back), so these times add up script and graphics chip, which work side by side while playing.
import { tryPicture } from '../core/quality.js';

/** What is left out or drawn in another way. set({ renderer, opts, redraw }) returns what puts it back. */
export const PARTS = {
  everything: () => () => {},
  'without the cabin': ({ renderer }) => { renderer.cabin.visible = false; return () => { renderer.cabin.visible = true; }; },
  'without the landscape': ({ renderer }) => { renderer.scene.visible = false; return () => { renderer.scene.visible = true; }; },
  'without new shadows': ({ renderer }) => { const suns = renderer.scene.children.filter(o => o.isDirectionalLight && o.castShadow); for (const s of suns) s.shadow.autoUpdate = false; return () => { for (const s of suns) s.shadow.autoUpdate = true; }; },
  'without glow and streaks': ({ opts }) => { const { rush } = opts, back = tryPicture({ glow: false }); opts.rush = false; return () => { opts.rush = rush; back(); }; },
  'without moving dials': () => () => {}, // see still
  'with fewer points': () => () => {}, // see share
  'with every point': () => tryPicture({ rebuild: false }),
  'cabin with every point': ({ renderer }) => { renderer.behind = true; return () => { renderer.behind = false; }; }, // as up to 7.0
};
/** The same for the land, seen from outside the car. */
export const OUTSIDE = {
  everything: PARTS.everything,
  'without the landscape': PARTS['without the landscape'],
  'without photos on the ground': ({ redraw }) => { const back = tryPicture({ photos: false }); redraw(1); return () => { back(); redraw(1); }; }, // they fade
  'without holes in the ground': () => tryPicture({ deepRuts: false }),
  'without shade of trees': () => tryPicture({ shade: false, sceneShade: false }),
  'without clouds and mist': () => tryPicture({ clouds: false, mist: false }),
  'without new shadows': PARTS['without new shadows'],
  'without glow and streaks': PARTS['without glow and streaks'],
  'with fewer points': PARTS['with fewer points'],
  'with every point': PARTS['with every point'],
};
const still = 'without moving dials', share = { 'with fewer points': 0.66 };
const ROUNDS = 3, LONGER = 8, FIRST = 3, PICTURES = 8; // LONGER: rounds for OUTSIDE, whose parts differ by less than single times do. FIRST: not counted, they may still make shaders

export const middle = list => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];

/** app: as phoneTest() takes it. Returns { part: [milliseconds for a picture, of these the script's] }. */
export async function measureParts(app, now = () => performance.now(), list = PARTS) {
  const { renderer, sharp } = app, { opts } = app.sim.save, gl = renderer.gl.getContext(), point = new Uint8Array(4), all = {};
  for (let round = 0; round < (app.quick ? 1 : list === OUTSIDE ? LONGER : ROUNDS); round++) {
    for (const [name, set] of Object.entries(list)) {
      await new Promise(done => setTimeout(done, 30)); // the page stays awake
      const back = set({ renderer, opts, redraw: app.redraw });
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
