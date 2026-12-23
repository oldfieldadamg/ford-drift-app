// Results on a board: seasons/{season}/boards/{board}/scores/{player}. Everybody has one entry per board, their best.
import { quickest } from './boards.js';
import { words } from './words.js';

/** season: where new results go, for example 'v5.0'. */
export function createScores({ store, names, season }) {
  const at = (where, board) => `seasons/${where}/boards/${board}/scores`, better = (board, a, b) => (quickest(board) ? a < b : a > b);
  return {
    /** { rows: the first ones, me: the player's own entry with its rank, if there is one }. */
    async top(where, board, most = 10) {
      const path = at(where, board), rows = await store.list(path, { by: 'v', down: !quickest(board), most }), { uid } = store, i = rows.findIndex(e => uid && e.id === uid);
      if (i >= 0) return { rows, me: { ...rows[i], rank: i + 1 } };
      const mine = uid && rows.length === most ? await store.get(`${path}/${uid}`) : null; // a list that is not full has everybody
      return { rows, me: mine && { ...mine, rank: await store.count(path, ['v', quickest(board) ? 'LESS_THAN' : 'GREATER_THAN', mine.v]) + 1 } };
    },
    /** Sends a result from boardsOf(), if it beats the player's entry. Returns { sent, before: that entry or null }. */
    async post({ board, v, car, x }) {
      const name = await names.ensure(), { uid } = await store.signIn(), path = `${at(season, board)}/${uid}`, before = await store.get(path);
      if (Number.isFinite(before?.v) && !better(board, v, before.v)) return { sent: false, before };
      try { await store.write([{ path, fields: { name, car: words(car, 40), v, ...(x && { x: words(x, 60) }) }, stamp: true }]); } catch (e) { if (e.status === 403) names.doubt(); throw e; }
      return { sent: true, before };
    },
  };
}
