// The game's side of the helper (helper.js) that works out endless ground on a thread of its own. Where there is none, or when it fails, everything is worked out by the game itself, a little in each picture, as before.
const MOST = 80; // tiles asked for at once: what comes later changes with every few metres

/** open: { id, seed } of the track. at: [x, z] of the truck, metres. ways: of the trails that are laid already (endless-network.js). Returns nothing where the browser has no threads. */
export function createCrew(open, at, ways) {
  if (typeof Worker === 'undefined') return undefined;
  let worker; try { worker = new Worker(new URL('./helper.js', import.meta.url), { type: 'module' }); } catch { return undefined; }
  const come = [], news = [];
  const crew = {
    /** false once it has failed. */
    works: true,
    /** Tiles that are done: [{ tile: [level, i, j], position, about, tint, low, high }]. */
    come,
    /** New trails: [{ ways, boxes }]. */
    news,
    /** What is missing, the most urgent first, and what has only to be made anew: lists of [level, i, j]. */
    ask(at, tiles, later) { worker.postMessage({ at, tiles: tiles.slice(0, MOST), later: later.slice(0, MOST) }); },
    /** A tile of come has been copied. */
    done({ position, about, tint }) { worker.postMessage({ back: { position, about, tint } }, [position.buffer, about.buffer, tint.buffer]); },
    dispose() { crew.works = false; worker.terminate(); },
  };
  const fail = text => { if (crew.works) console.warn(`The helper for the ground stopped: ${text}`); crew.dispose(); };
  worker.onerror = e => { e.preventDefault?.(); fail(e.message || 'it did not start'); };
  worker.onmessage = ({ data: d }) => { if (d.error) fail(d.error); else if (d.tile) come.push(d); else news.push(d); };
  worker.postMessage({ open, at, ways: ways && [...ways] });
  return crew;
}
