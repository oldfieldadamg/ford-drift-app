// What the page was doing, written down every two seconds. When a phone ends a page that hangs or takes too much memory, the page gets no word of it: no error, no event. So the next page finds the note of the last one and can say where it ended.
export const KEY = 'frd_next_last', EVERY = 2000, STEPS = 14; // milliseconds between two notes; how many steps are kept
const SOON = 600000; // milliseconds: a page that ended longer ago is of no interest any more

/** storage: localStorage, or nothing. page: window. look(): what the page is doing now, plain values; what is in `steps` of it is listed with its time whenever it changes. now(): the clock. */
export function createBlackBox({ storage, page, now = Date.now, wait = ms => new Promise(done => setTimeout(done, ms)) }) {
  const read = () => { try { const n = JSON.parse(storage.getItem(KEY)); return n && typeof n === 'object' ? n : undefined; } catch { return undefined; } };
  const write = note => { try { storage.setItem(KEY, JSON.stringify(note)); } catch { /* full or blocked: then there is no note */ } };
  const id = now().toString(36), opened = now(), before = read(), steps = [];
  let look, last = {}, count = 0, longest = 0, still = 0, times = 0, off = false, drawn = 0, took = 0; // longest: milliseconds that the page stood still, the longest since the last note; still: since the last step. times: pages in a row that ended without a word
  const secs = () => Math.round((now() - opened) / 100) / 10;
  function step(text) { steps.push([secs(), text]); if (steps.length > STEPS) steps.shift(); }
  function note(away) {
    if (!look || off) return;
    let seen;
    try { seen = look(); } catch (e) { seen = { failed: String(e) }; }
    const { steps: marks = {}, ...rest } = seen;
    still = Math.max(still, longest);
    for (const [k, v] of Object.entries(marks)) if (last[k] !== v) { step(`${k} ${v}`); still = longest; }
    last = marks;
    write({ ...marks, ...rest, id, n: ++count, at: now(), secs: secs(), ...(away && { away: true }), ...(times && { times }), fps: took ? Math.round(drawn / took) : 0, longest, still, steps });
    longest = drawn = took = 0;
  }
  page.document.addEventListener('visibilitychange', () => note(page.document.hidden)); // what ends in the background was closed by the player or by the phone, as usual
  page.addEventListener('pagehide', () => { off = true; try { if (read()?.id === id) storage.removeItem(KEY); } catch { /* blocked */ } });
  page.addEventListener('pageshow', () => { off = false; });
  return {
    /** After every picture. seconds: since the one before. */
    frame(seconds) { if (page.document.hidden) return; longest = Math.max(longest, Math.round(seconds * 1000)); drawn++; took += seconds; },
    step,
    /** Begins to take notes. Resolves to the last note of the page before, if that ended without a word. */
    async begin(what) {
      const old = before && !before.away && now() - before.at < SOON && before;
      if (old && opened - old.at < EVERY * 2) { await wait(EVERY * 2 + 500); if (read()?.n > old.n) return undefined; } // another tab, which is well
      if (old) times = (old.times || 0) + 1;
      look = what;
      note();
      page.setInterval(() => { if (!page.document.hidden) note(); }, EVERY);
      return old || undefined;
    },
  };
}
