// The game's side of the helpers (helper.js) that build the scenery of the off-road park on threads of their own, while the page goes on. Where there are none, or when one fails, the game builds it itself as before, and the page stands still for that long.
// Its ground is most of the work and comes in pieces. What comes out is the same as without helpers, to the last bit: test/crew.test.js.
const MOST = 2, AHEAD = 2; // helpers at most: a third saves 4% of the time and takes 200 MB more for a moment; pieces that each has before it, so that it need not wait for the page to answer
const threads = () => new Worker(new URL('./helper.js', import.meta.url), { type: 'module' });

/** about: { file, dressed, guests }, see helper.js. told(share): how far it is, 0 to 1. Returns { done: resolves to what buildWorld() returns, with chunks joined already, or to nothing if it cannot be done here; stop() }. */
export function createCrew(about, { cores = globalThis.navigator?.hardwareConcurrency || 2, thread = threads } = {}) {
  const crew = new Map(), all = []; let world, last, many, next = 0, came = 0, over = false, finish, told; // crew: each helper with the number of answers it owes
  const done = new Promise(answer => { finish = answer; });
  const end = result => { if (over) return; over = true; for (const w of crew.keys()) w.terminate(); all.length = 0; finish(result); };
  const fail = text => { if (!over) console.warn(`The helpers for the scenery stopped: ${text}`); end(); };
  const ask = (w, d, moved) => { crew.set(w, crew.get(w) + 1); w.postMessage(d, moved || []); };
  const give = w => { if (next < many) ask(w, { what: 'ground', k: many - 1 - next++ }); }; // the last one takes longest and cannot be shared, so it is the first
  function take(w, d) {
    if (over) return;
    if (d.error) { fail(d.error); return; }
    crew.set(w, crew.get(w) - 1);
    if (d.what === 'join') { end({ ...world, chunks: d.land }); return; }
    if (d.what === 'many') { many ??= d.many; for (let k = 0; k < AHEAD; k++) give(w); }
    if (d.what === 'ground') { all[d.k] = d.packed; came++; give(w); }
    if (d.what === 'rest') { ({ world, packed: last } = d); if (!(next >= many)) ask(w, { what: 'many' }); }
    told?.(0.95 * (came + (world ? 3 : 0)) / ((many || 20) + 3));
    if (world && came === many) { const parts = [...all, last]; all.length = 0; last = undefined; ask(w, { what: 'join', all: parts }, parts.flatMap(c => [c.position.buffer, c.normal.buffer, c.tint.buffer, c.index.buffer])); }
    if (!crew.get(w)) { w.terminate(); crew.delete(w); } // nothing left for it: its memory is free for the others
  }
  try {
    for (let k = 0; k < Math.max(1, Math.min(MOST, cores - 1)); k++) {
      const w = thread(); crew.set(w, 0);
      w.onerror = e => { e.preventDefault?.(); fail(e.message || 'one did not start'); };
      w.onmessage = ({ data }) => take(w, data);
      w.postMessage({ what: 'open', ...about });
      ask(w, { what: k ? 'many' : 'rest' }); // the first begins with what stands on the ground
    }
  } catch (e) { fail(e.message); }
  return { done, stop: () => end(), set told(f) { told = f; } };
}
