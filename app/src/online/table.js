// A board as a table. Names, cars and notes are other players' words: only ever text, never HTML.
import { el } from '../ui/dom.js';
import { quickest, result } from './boards.js';
import { words } from './words.js';

/** top: { rows, me } from scores.js. */
export function boardTable(board, { rows, me }) {
  if (!rows.length) return el('p.note', {}, 'No results here yet. Be the first.');
  const line = (e, rank) => el(`tr${me && e.id === me.id ? '.me' : ''}`, {}, el('td', {}, String(rank)), el('td', {}, words(e.name, 16) || '?'), el('td', {}, words(e.car, 40)), el('td', {}, el('b', {}, Number.isFinite(e.v) ? result(board, e.v) : '-'), words(e.x, 60) && el('small', {}, words(e.x, 60))));
  return el('table.board', {}, el('tr', {}, ['#', 'Driver', 'Car', quickest(board) ? 'Time' : 'Score'].map(t => el('th', {}, t))), rows.map((e, i) => line(e, i + 1)),
    me && !rows.some(e => e.id === me.id) && [el('tr.gap', {}, el('td', { colSpan: 4 }, '\u00b7 \u00b7 \u00b7')), line(me, me.rank)]);
}
