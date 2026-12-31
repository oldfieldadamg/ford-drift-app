// When the browser takes the graphics card away from the page (webglcontextlost). iPhones do that when their graphics process fails or runs out of memory, and to pages in the background. Without this the picture stood still for good, and only a reload helped.
// three.js hands everything that the page has a copy of to the card again once the browser gives it back. What was worked out on the card, such as reflections and shade, is made anew by again().
import { ask } from './ui/ask.js';

export const PATIENCE = 8000; // milliseconds until the player is told that it does not come back

/** canvas: of the game. stop(): the picture is gone. again(): it is back, may take a while. gone(): it did not come back, or not in one piece. */
export function watchPicture(canvas, { stop, again, gone }, patience = PATIENCE) {
  const watch = { times: 0, lost: false }; // times: how often since the page was opened
  let late;
  const failed = e => { if (e) console.error(e); gone(); };
  canvas.addEventListener('webglcontextlost', () => {
    watch.times++; watch.lost = true;
    clearTimeout(late);
    late = setTimeout(failed, patience);
    stop();
  });
  canvas.addEventListener('webglcontextrestored', () => {
    clearTimeout(late);
    const mine = watch.times; // it may be taken away again meanwhile
    Promise.resolve().then(again).then(() => { if (mine === watch.times) watch.lost = false; }).catch(failed);
  });
  return watch;
}

const nextPicture = () => new Promise(done => requestAnimationFrame(done));
/** What the game does then. game: from main.js. A run waits behind a few words, and the player drives on where it was. */
export function createLostPicture(canvas, game) {
  let held = false; // a run waits for the picture
  const words = { title: 'The picture is gone', detail: 'The browser took it away from the game and does not give it back. Your progress is saved: reload the page to drive on.' };
  return watchPicture(canvas, {
    stop() {
      if (game.replay.open) game.replay.pause();
      held ||= game.driving;
      if (!held) return;
      game.pause(true);
      game.panel.show({ title: 'One moment', detail: 'The browser took the picture away from the game. It is coming back.' });
    },
    async again() {
      while (game.coming) await nextPicture(); // a track that is being built; its light comes from a card that is gone
      game.light(game.stage.again(game.sim));
      await game.stage.renderer.warm();
      if (!held) return;
      held = false;
      game.pause(true);
      game.redraw();
    },
    gone() {
      held = false;
      if (game.menu.open) ask({ ...words, ok: 'RELOAD', cancel: '' }).then(() => location.reload()); else game.panel.show({ ...words, names: ['reload', 'report'] });
    },
  });
}
