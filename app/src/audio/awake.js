// Keeps the sound awake. An iPhone stops it when the app goes to the background or a call comes in, and sometimes does not bring it back: resume() fails, never answers,
// or says "running" while the clock of the sound stands still (bugs.webkit.org 202846, 263627, 276687, 281566). So this file trusts only that clock, and tries again until it moves.
const SETTLE = 300, STUCK = 1000, LONGEST = 30000, ENOUGH = 3; // ms: an iPhone needs a moment after coming back; a clock that stands still this long is stuck; the longest wait between two tries. And the tries before a new context.
const CONTEXTS = 3; // new ones in a row; a device without a speaker would get them for ever

/** context(): the AudioContext, or undefined. renew(): makes a new one, only from a tap. */
export function createAwake({ context, hidden, renew, later = (f, ms) => setTimeout(f, ms), clock = () => performance.now() }) {
  let ctx, seen, moved = 0, due = 0, tries = 0, made = 0;
  const quietly = p => Promise.resolve(p).catch(() => {});
  function fresh(wait) { moved = clock(); due = moved + wait; tries = 0; }
  /** Does its clock stand still? */
  function stuck() {
    const now = clock(), c = context();
    if (c !== ctx) { ctx = c; seen = undefined; fresh(STUCK); }
    if (!ctx || ctx.state === 'closed') return false;
    if (ctx.currentTime !== seen) { seen = ctx.currentTime; moved = now; if (ctx.state === 'running') tries = made = 0; }
    return ctx.state !== 'running' || now - moved >= STUCK;
  }
  const resume = c => { if (c === context() && !hidden()) quietly(c.resume()); };
  function wake() {
    const c = ctx;
    due = clock() + Math.min(LONGEST, STUCK * 2 ** tries);
    if (!tries++ && c.state !== 'running') { resume(c); return; }
    quietly(c.suspend()).then(() => resume(c)); // resume() does nothing while it says "running"
    later(() => resume(c), SETTLE); // suspend() may not answer either
  }
  return {
    get tries() { return tries; },
    hide() { if (context()) quietly(context().suspend()); },
    show() { fresh(SETTLE); },
    /** All the time while the page is seen. */
    tick() { if (!hidden() && stuck() && clock() >= due) wake(); },
    /** From a tap or a key: the only moment in which a browser surely allows sound. */
    tap() {
      if (hidden() || !stuck()) return;
      if (tries >= ENOUGH && made < CONTEXTS) { made++; renew(); stuck(); return; }
      if (ctx.state !== 'running') resume(ctx); else if (clock() >= due) wake();
    },
  };
}
