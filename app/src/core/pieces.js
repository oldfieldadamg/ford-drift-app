// Long work beside the game, in pieces: a few milliseconds after each picture, so that no picture has to wait for all of it. The work is a generator that says `yield` wherever it may stop for a moment.
const PIECE = 4; // milliseconds after each picture; where pictures are slow anyway, an eighth of one
export const nextPicture = () => new Promise(done => { let going = false; const go = () => { if (!going) { going = true; setTimeout(done); } }; requestAnimationFrame(go); setTimeout(go, 250); }); // a page in the background gets no pictures

/** Does it all now and returns the result. */
export function atOnce(steps) { for (;;) { const { done, value } = steps.next(); if (done) return value; } }

/** hurry: nobody sees the pictures, because the loading screen is open. */
export const pace = { hurry: false };
let line = Promise.resolve(); // one piece of work after the other: together they take no more of a picture than one does
/** Does it beside the game, after what was asked for before. */
export function inPieces(steps) {
  const mine = line.then(async () => {
    for (let room = 0, from = 0; ;) {
      if (performance.now() - from >= room) { const last = performance.now(); await nextPicture(); from = performance.now(); room = pace.hurry ? 40 : Math.max(PIECE, Math.min(60, (from - last) / 8)); }
      const { done, value } = steps.next();
      if (done) return value;
    }
  });
  line = mine.catch(() => {});
  return mine;
}
