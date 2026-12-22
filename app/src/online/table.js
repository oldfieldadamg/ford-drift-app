// A board as a table. Names, cars and notes are other players' words: only ever text, never HTML.
import { el } from '../ui/dom.js';
import { quickest, result } from './boards.js';

/** top: { rows, me } from scores.js. */
export function boardTable(board, { rows, me }) {
  if (!rows.length) return el('p.note', {}, 'No results here yet. Be the first.');
  const line = (e, rank) => el(`tr${me && e.id === me.id ? '.me' : ''}`, {}, el('td', {}, String(rank)), el('td', {}, String(e.name || '?')), el('td', {}, String(e.car || '')), el('td', {}, el('b', {}, result(board, +e.v || 0)), e.x && el('small', {}, String(e.x))));
  return el('table.board', {}, el('tr', {}, ['#', 'Driver', 'Car', quickest(board) ? 'Time' : 'Score'].map(t => el('th', {}, t))), rows.map((e, i) => line(e, i + 1)),
    me && !rows.some(e => e.id === me.id) && [el('tr.gap', {}, el('td', { colSpan: 4 }, '\u00b7 \u00b7 \u00b7')), line(me, me.rank)]);
}
