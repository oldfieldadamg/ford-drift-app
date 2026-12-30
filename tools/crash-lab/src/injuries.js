// What the crash did to the dummy, beside the limits of the American rule: a figure whose parts take the color of their load, the readings, and what it hit.
import { LIMITS } from '../../../app/src/crash/dummy/injury.js';

const LB = 0.224809, IN = 1 / 25.4, SVG = 'http://www.w3.org/2000/svg';
/** The dummy from the front: for each reading the shape that stands for it. */
const SHAPES = {
  rest: 'M20 41 q-7 2 -8 10 l-3 27 q0 4 3 4 q3 0 4 -4 l3 -17 z M44 41 q7 2 8 10 l3 27 q0 4 -3 4 q-3 0 -4 -4 l-3 -17 z M21 68 h22 l1 11 h-24 z M21 113 h9 l-1 27 h-7 z M43 113 h-9 l1 27 h7 z',
  head: 'M32 6 q10 0 10 11 q0 12 -10 14 q-10 -2 -10 -14 q0 -11 10 -11 z', neck: 'M27 31 h10 v6 h-10 z', chest: 'M21 39 q11 -3 22 0 l1 27 h-24 z', legs: 'M20 81 h11 l-1 30 h-9 z M44 81 h-11 l1 30 h9 z',
};
const tone = share => (share >= 1 ? '#ff5a4d' : share >= 0.8 ? '#ff9d3b' : share >= 0.5 ? '#f2cf4a' : '#5fcf86');
const el = (tag, attrs = {}, ...kids) => { const e = tag === 'svg' || tag === 'path' ? document.createElementNS(SVG, tag) : document.createElement(tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); e.append(...kids); return e; }, n0 = v => Math.round(v).toLocaleString('en-US'), lb = N => `${n0(Math.round(N * LB / 10) * 10)} lb`;

/** The readings of a ride (measure() in injury.js) for people: name, part of the figure, value, limit, and how close it came. */
export function readings(m) {
  const legs = Math.max(m.femurL.value, m.femurR.value);
  const neck = [['Neck, bending', m.nij.value.toFixed(2), LIMITS.nij.toFixed(2), m.nij.value / LIMITS.nij], ['Neck, pulled', lb(m.tension.value), lb(LIMITS.tension), m.tension.value / LIMITS.tension], ['Neck, pressed', lb(m.compression.value), lb(LIMITS.compression), m.compression.value / LIMITS.compression]].sort((a, b) => b[3] - a[3])[0]; // the one of its three figures that came closest
  return [
    { name: 'Head', part: 'head', is: n0(m.hic), of: n0(LIMITS.hic), share: m.hic / LIMITS.hic },
    { name: neck[0], part: 'neck', is: neck[1], of: neck[2], share: neck[3] },
    { name: 'Chest pressed in', part: 'chest', is: `${(m.sink.value * IN).toFixed(1)} in`, of: `${(LIMITS.sink * IN).toFixed(1)} in`, share: m.sink.value / LIMITS.sink },
    { name: 'Chest slowed', part: 'chest', is: `${n0(m.chest3)} g`, of: `${LIMITS.chest} g`, share: m.chest3 / LIMITS.chest },
    { name: 'Thighs', part: 'legs', is: lb(legs), of: lb(LIMITS.femur), share: legs / LIMITS.femur },
  ];
}

/** box: where it goes; ride: what the worker sent, or null; test: the kind of crash; note: said while there is no ride. */
export function drawInjuries(box, ride, test, note = '') {
  if (!ride) { box.replaceChildren(el('p', {}, note)); return; }
  const m = ride.hurt, rows = readings(m), over = rows.filter(r => r.share >= 1).length, worst = part => Math.max(...rows.filter(r => r.part === part).map(r => r.share)), svg = el('svg', { viewBox: '6 4 52 138', 'aria-hidden': 'true' }, el('path', { d: SHAPES.rest, fill: '#5b636d' }), ...['head', 'neck', 'chest', 'legs'].map(p => el('path', { d: SHAPES[p], fill: tone(worst(p)) })));
  const table = el('table', {}, el('tbody', {}, ...rows.map(r => el('tr', {}, el('th', { scope: 'row' }, r.name), el('td', { style: `color:${tone(r.share)}` }, r.is), el('td', {}, `of ${r.of}`)))));
  const front = ['wall', 'offset', 'small'].includes(test), lines = [];
  if (front) lines.push(`${n0(m.risk.joint * 100)}% chance of a serious injury${test === 'wall' ? `, ${m.risk.stars} of 5 stars` : ''}`); else lines.push(over ? `${over === 1 ? 'One reading is' : `${over} readings are`} past the limit` : 'All readings are below the limits');
  const hits = [...ride.hits].filter(h => !/seat$|seat back|floor/.test(h.on) && h.most > 250 && (h.from < 0.3 || ['flip', 'krail'].includes(test))).sort((a, b) => b.most - a.most).slice(0, 4).sort((a, b) => a.from - b.from), list = el('ol', {}, ...hits.map(h => el('li', { 'data-from': h.from }, el('span', {}, `${n0(h.from * 1000)} ms`), ` ${h.side ? { L: 'Left ', R: 'Right ' }[h.side] + h.who.toLowerCase() : h.who} on ${h.on}, ${lb(h.most)}`)));
  if (ride.belted) list.prepend(el('li', { 'data-from': m.shoulder.at }, el('span', {}, `${n0(m.shoulder.at * 1000)} ms`), ` Belt pulls hardest, ${lb(m.shoulder.value)}`)); [...list.children].sort((a, b) => a.dataset.from - b.dataset.from).forEach(c => list.append(c));
  box.replaceChildren(el('div', {}, svg, table), el('p', { class: 'sum' }, lines.join('. ')), list);
}
