// The bug report button in the game. The parts are in report/. It also works when the game could not start, so nothing here counts on a run.
import { VERSION } from './core/version.js';
import { reportServer } from './online/server.js';
import { createStore } from './online/store.js';
import { watchErrors } from './report/errors.js';
import { deviceFacts, pack, runFacts } from './report/facts.js';
import { reportForm } from './report/form.js';
import { fromFile, shrink } from './report/picture.js';
import { createPost } from './report/post.js';
import { createTrail } from './report/trail.js';

const BUILD = import.meta.url.split('/').pop().split('?')[0], TEST = location.pathname.includes('/test/'); // the name of the file says which build it is

/** storage: localStorage, or nothing. */
export function createReporting({ storage }) {
  const errors = watchErrors(window), trail = createTrail(), server = reportServer(location, storage);
  const post = server && createPost({ store: createStore({ server, fetch: (...a) => fetch(...a), storage }), storage });
  let game, open = false; // game: from main.js, once it is there: { sim, run, sharp, camera, canvas, redraw() }

  const safe = f => { try { return f(); } catch (e) { return { failed: String(e) }; } }; // what is broken must not stop the report about it
  const facts = more => pack({
    ...more,
    version: VERSION, build: BUILD, test: TEST, address: location.search, seconds: Math.round(performance.now() / 1000), errors: errors.list,
    ...(game && safe(() => ({ ...runFacts(game.sim, game.run), camera: game.camera?.id, fps: Math.round(game.sharp?.fps), sharpness: game.sharp?.ratio }))), device: safe(() => deviceFacts(window, game?.canvas.getContext('webgl2'))),
  });
  /** The game's picture, without the readouts over it. It has to be read in the same moment as it is drawn. */
  const picture = () => { try { if (!game) return ''; game.redraw(); return shrink(game.canvas); } catch (e) { console.info(e); return ''; } };

  const reporting = {
    trail,
    /** Sends without asking for words: the phone test. more: goes into the facts. sheet: a canvas. Resolves as createPost().send() does. */
    async send({ text, more, sheet }) {
      const pic = safe(() => shrink(sheet));
      return post ? post.send({ text, ver: `${VERSION}${TEST ? ' test' : ''}`, facts: facts(more), trail: JSON.stringify(trail.data), ...(typeof pic === 'string' && pic && { pic }) }) : { how: 'refused', why: 'there is no server here' };
    },
    /** The game is there. */
    ready(g) { game = g; if (post) { setTimeout(() => post.resend(), 8000); window.addEventListener('online', () => post.resend()); } },
    async open() {
      if (open) return;
      open = true;
      const fields = { ver: `${VERSION}${TEST ? ' test' : ''}`, facts: facts(), trail: JSON.stringify(trail.data) }; // as things are now, not when the player has finished writing
      const send = post && (({ text, pic }) => post.send({ text, ...fields, ...(pic && { pic }) }));
      try { await reportForm({ pic: picture(), other: fromFile, send, whole: ({ text }) => `Bug report, It\u2019s a Car Game ${fields.ver}\n\n${text}\n\n${fields.facts}\n\n${fields.trail}` }); } finally { open = false; }
    },
  };
  return reporting;
}
