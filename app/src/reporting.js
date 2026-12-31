// The bug report button in the game. The parts are in report/. It also works when the game could not start, so nothing here counts on a run.
import { VERSION } from './core/version.js';
import { reportServer } from './online/server.js';
import { createStore } from './online/store.js';
import { createBlackBox } from './report/black-box.js';
import { watchErrors } from './report/errors.js';
import { deviceFacts, pack, runFacts } from './report/facts.js';
import { reportForm } from './report/form.js';
import { fromFile, shrink } from './report/picture.js';
import { createPost, spoken } from './report/post.js';
import { createTrail } from './report/trail.js';
import { ask } from './ui/ask.js';

const BUILD = import.meta.url.split('/').pop().split('?')[0], TEST = location.pathname.includes('/test/'); // the name of the file says which build it is

/** storage: localStorage, or nothing. */
export function createReporting({ storage }) {
  const errors = watchErrors(window), trail = createTrail(), box = createBlackBox({ storage, page: window }), server = reportServer(location, storage);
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

  /** What the game is doing, for the note that the next page finds if this one ends without a word. */
  function doing() {
    const { sim, run, sharp, camera, canvas, stage, picture } = game, { state: s } = sim, { info } = stage.renderer.gl, driving = run && sim.mode === 'play';
    return {
      steps: { where: game.where, ...(run && { track: run.track, car: run.car, mode: run.mode, camera: camera?.id }), ...(picture.times && { graphicsLost: picture.times }), ...(driving && s.hurt && { damage: 'yes' }) },
      ...(driving && { run: Math.round(s.t || 0), place: [Math.round(s.x), Math.round(s.y)], mph: Math.round((s.sp || 0) * 0.22) }),
      sharp: sharp && Math.round(sharp.ratio * 100) / 100, size: `${canvas.width} x ${canvas.height}`, shaders: info.programs.length, textures: info.memory.textures, shapes: info.memory.geometries, dialsMB: Math.round(stage.cockpit?.gauges?.sent || 0), errors: errors.list.length,
      heap: Math.round((performance.memory?.usedJSHeapSize || 0) / 1048576) || undefined, build: BUILD, version: VERSION,
    };
  }
  /** The page before this one ended by itself in the middle of something. The player may send what it noted. */
  async function offer(note) {
    if (!note?.track || !post || location.hash === '#test') return; // our own checks close pages without a word
    if (!await ask({ title: 'The game stopped last time', ok: 'SEND', cancel: 'NO', detail: 'The page ended by itself in the middle of a run. Send what it was doing then? That is the track, the car, the frame rate, the kind of device and the last steps before it, nothing about you.' })) return;
    const { how, code, why } = await reporting.send({ text: `The page ended by itself, ${note.where} on ${note.track}, ${note.secs} s after it was opened`, more: { ended: note } });
    await ask({ title: how === 'refused' ? 'It could not be sent' : 'Thank you', cancel: '', ok: 'DONE', detail: how === 'refused' ? why : `${how === 'sent' ? 'It is sent.' : 'It goes out as soon as there is a connection.'} Its code: ${spoken(code)}` });
  }

  const reporting = {
    trail, frame: box.frame, step: box.step,
    /** Sends without asking for words: the phone test. more: goes into the facts. sheet: a canvas. Resolves as createPost().send() does. */
    async send({ text, more, sheet }) {
      const pic = safe(() => shrink(sheet));
      return post ? post.send({ text, ver: `${VERSION}${TEST ? ' test' : ''}`, facts: facts(more), trail: JSON.stringify(trail.data), ...(typeof pic === 'string' && pic && { pic }) }) : { how: 'refused', why: 'there is no server here' };
    },
    /** The game is there. */
    ready(g) { game = g; box.begin(doing).then(offer).catch(e => console.info(e)); if (post) { setTimeout(() => post.resend(), 8000); window.addEventListener('online', () => post.resend()); } },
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
