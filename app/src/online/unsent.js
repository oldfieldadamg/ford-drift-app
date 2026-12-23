// Results that could not be sent, for example in a tunnel or because the page was closed. They are kept in this browser, the best one per board, and sent later.
import { quickest } from './boards.js';

const KEY = 'frd_next_unsent', TRIES = 3; // how often the server may refuse one

/** season: results of another version of the game are dropped. scores: from scores.js. */
export function createUnsent({ storage, season, scores }) {
  let busy;
  const read = () => {
    try { const o = JSON.parse(storage.getItem(KEY)); if (o?.season === season && Array.isArray(o.runs)) return o.runs.filter(r => typeof r?.board === 'string' && Number.isFinite(r.v)); } catch { /* damaged or blocked */ }
    return [];
  };
  const write = runs => { try { if (runs.length) storage.setItem(KEY, JSON.stringify({ season, runs })); else storage.removeItem(KEY); return true; } catch { return false; } };
  const others = board => read().filter(r => r.board !== board), better = (a, b) => (quickest(a.board) ? a.v < b.v : a.v > b.v);
  /** May it work another time? Not when the server says that it does not want this result. */
  const later = e => !e.taken && ![400, 403].includes(e.status);
  const unsent = {
    get count() { return read().length; },
    later,
    /** Before it is sent. Says whether it is safe. */
    keep({ board, v, car, x }) {
      const before = read().find(r => r.board === board), run = { board, v, car, ...(x && { x }) };
      return before && !better(run, before) ? true : write([...others(board), run]);
    },
    /** The board has this result now, or a better one. A better one that waits stays. */
    done(run) { const waits = read().find(r => r.board === run.board); if (waits && !better(waits, run)) write(others(run.board)); },
    /** Sends what waits, one after another, until one does not work. Never throws. */
    send() {
      busy ||= (async () => {
        for (const run of read()) try { await scores.post(run); unsent.done(run); } catch (e) {
          if (later(e) || e.taken) return;
          const tries = (run.tries || 0) + 1;
          write([...others(run.board), ...(tries < TRIES ? [{ ...run, tries }] : [])]);
        }
      })().finally(() => { busy = undefined; });
      return busy;
    },
  };
  return unsent;
}
