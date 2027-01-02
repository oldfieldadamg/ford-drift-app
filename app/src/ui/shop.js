// GARAGE, Parts: every part there is for the car in use, in one list. Picking one shows what the car does with it before it goes on: figures like those of a road test, and the silent test drive of Tuning.
// The button that fits it stands beside START (view.act in menu.js); once it is on, ADJUST goes to the settings it opens. The figures stand beside the car (.told in menu.js).
import { find } from '../physics/catalog.js';
import { openShelves } from '../physics/parts.js';
import { button, el } from './dom.js';
import { hold } from './glide.js';
import { rowFor } from './tuning-door.js';
import { rowsIn } from '../physics/units.js';
import { apart, cellsOf, found, measure } from './test-drive.js';
import './garage.css';
import './shop.css';

openShelves(find);

/** The headings of the list, and the groups of catalog.js below each. */
const SHELVES = [['Engine', 'engine'], ['Drivetrain', 'drive'], ['Suspension', 'body'], ['Tires and brakes', 'tyres', 'brakes'], ['Weight', 'weight'], ['Trail', 'trail'], ['Camp', 'camp']];
const FOLDED = ['Trail', 'Camp']; // long lists that only trucks have: a tap opens them
const price = p => `$${p.usd.toLocaleString('en-US')}`; // about what it costs in real life. Here every part is free
const ROAD_TEST = [
  { k: 'hp', name: 'POWER', text: v => `${v.toFixed(0)} hp`, step: 1, by: v => v.toFixed(0), more: 1 },
  { k: 'kg', name: 'WEIGHT', unit: 'weight', more: -1 },
  { k: 't60', name: '0-60 MPH', text: v => `${v.toFixed(2)} s`, step: 0.01, by: v => v.toFixed(2), more: -1 },
  { k: 'q', name: '1/4 MILE', text: v => `${v.toFixed(2)} s`, step: 0.01, by: v => v.toFixed(2), more: -1 },
];
/** How a truck stands over the ground: only where the part changes it. */
const STANDS = [
  { k: 'cg', name: 'CG HEIGHT', unit: 'height', more: -1 },
  { k: 'lean', name: 'TIPS AT', text: v => `${v.toFixed(1)}\u00b0`, step: 0.1, by: v => v.toFixed(1), more: 1 },
  { k: 'approach', name: 'APPROACH', text: v => `${v.toFixed(0)}\u00b0`, step: 1, by: v => v.toFixed(0), more: 1 },
  { k: 'departure', name: 'DEPARTURE', text: v => `${v.toFixed(0)}\u00b0`, step: 1, by: v => v.toFixed(0), more: 1 },
  { k: 'air', name: 'AIR INTAKE', unit: 'height', more: 1 },
];
/** What counts for each group: rows of the road test, then of the test drive (outside Drift and in it). */
const COUNTS = {
  engine: ['hp', 'kg', 't60', 'q'], drive: ['t60', 'q', 'exit', 'lift', 'angle', 'kept'], body: ['side', 'spare', 'lift', 'turn', 'goes', 'angle', 'kept', 'swing'],
  tyres: ['t60', 'side', 'stop', 'exit'], brakes: ['kg', 'q', 'stop', 'angle'], weight: ['kg', 't60', 'q', 'side', 'kept'], trail: ['kg'], camp: ['kg'],
};
const SETTING = { sprF: 'springs', dmpF: 'shocks', ride: 'height', arbF: 'roll bars', camF: 'camber', cast: 'caster', lockP: 'differential lock', bbias: 'brake bias' };
const opens = p => (p.opens || []).map(k => SETTING[k]).filter(Boolean);
const lower = n => n[0].toLowerCase() + n.slice(1);
const signed = (v, unit) => `${v > 0 ? '+' : '\u2212'}${Math.abs(v)} ${unit}`;

/** What a card says under the name: what the part is mostly about. */
function brief(p, units) {
  const list = opens(p);
  if (p.says) return p.says;
  if (list.length) return `Opens ${list.join(', ')}`;
  if (p.more) return `+${Math.round(p.more * 100)}% power`;
  if (p.hp) return signed(p.hp, 'hp');
  if (p.final) return `Gears ${Math.round((p.final - 1) * 100)}% shorter`;
  if (p.tread === 'mud') return 'More pull in mud';
  if (p.grip) return `+${Math.round((p.grip - 1) * 100)}% grip`;
  if (p.air) return `+${Math.round((p.air - 1) * 100)}% downforce`;
  if (p.kg) return `${p.kg > 0 ? '+' : '\u2212'}${units.weight.text(Math.abs(p.kg))}`;
  return p.ride ? signed(p.ride, 'mm height') : '';
}

/** view: { at: the id of the part that is looked at, group: its group, open: the folded heading that is open }. */
export function shopPage(game, redraw, view) {
  const { garage, tuning } = game.sim, all = garage.parts();
  const units = rowsIn(game.sim.save.opts), read = r => (r.unit ? { ...r, ...units[r.unit] } : r);
  view.act = null;
  if (!all.length) return [el('div.lane', {}, el('p.note', {}, 'There are no parts for a Formula car. Everything on it can be set under Tuning.'), el('div.buttons', {}, button('TUNING', { key: 'to-tuning', onclick: () => game.setup() })))];
  const part = all.find(p => p.id === view.at), pick = id => { view.at = id; redraw(); }, shelf = p => SHELVES.find(([, ...groups]) => groups.includes(p.g))?.[0];
  view.group = part?.g;
  if (!part) view.at = ''; else if (view.was !== part.id && FOLDED.includes(shelf(part))) view.open = shelf(part);
  view.was = view.at;
  const card = p => el(p.on ? 'button.part.on' : 'button.part', { key: `item-${p.id}`, 'aria-pressed': p === part, onclick: () => pick(p.id) }, el('b', {}, p.n), el('small', {}, brief(p, units)), el('span', {}, p.on ? 'On the car' : price(p)));
  const fold = (name, n, on) => el('button.line.fold', { key: `shelf-${name}`, 'aria-expanded': String(on), onclick: e => { const place = hold(e.currentTarget); view.open = on ? '' : name; redraw(); place.unfold(`shelf-${name}`, !on); } }, el('b', {}, name), el('span.v', {}, `${n} part${n === 1 ? '' : 's'}`), el('i.arrow'));
  const list = SHELVES.flatMap(([name]) => {
    const here = all.filter(p => shelf(p) === name), folds = FOLDED.includes(name), on = !folds || view.open === name;
    return here.length ? [el(on && folds ? 'div.set.open' : folds ? 'div.set' : 'div', {}, folds ? fold(name, here.length, on) : el('h2', {}, name), on && el(folds ? 'div.shelf.more' : 'div.shelf', { role: 'group', 'aria-label': name }, here.map(card)))] : [];
  });
  const lane = el('div.lane', {}, el('p.note', {}, 'All parts are free. The prices are the real ones.'), list);
  if (!part) { if (view.tried) { view.tried = ''; game.dressed(); } return [lane]; }

  // With the part and without it. What stands there is the car with it, also if it is on the car now.
  const without = garage.with(part.id, false), on = garage.with(part.id), now = part.on ? on : garage.with(), key = parts => `${JSON.stringify([garage.car.id, parts, garage.free])}`;
  const before = part.on ? without : now, test = parts => tuning.test(false, parts), where = test(on)?.on, wanted = COUNTS[part.g], road = ROAD_TEST.filter(r => wanted.includes(r.k)).map(read), rows = [...road, ...(where ? cellsOf(where, wanted).map(read) : [])];
  const [flat, tall] = part.acc ? [before, on].map(parts => garage.stands(parts)) : [], stands = flat ? STANDS.map(read).filter(r => Math.abs(flat[r.k] - tall[r.k]) >= r.step / 2) : []; // known at once
  rows.push(...stands);
  const both = [before, on].map(parts => ({ road: { key: `road ${key(parts)}`, start: () => () => garage.sprint(parts) }, drive: test(parts) }));
  const values = rows.map(r => ({ value: el('b', {}, '\u2026'), by: el('small', {}, '') }));
  const show = () => rows.forEach((r, i) => {
    const [a, b] = stands.includes(r) ? [flat, tall] : both.map(t => found(road.includes(r) ? t.road : t.drive));
    if (!a || !b) return;
    const { d, text } = apart(r, a, b);
    values[i].value.textContent = r.text(b[r.k]);
    values[i].by.textContent = text;
    values[i].by.className = !d || !r.more ? '' : d * r.more > 0 ? 'good' : 'bad';
  });
  show();
  measure([...both.map(t => t.road), ...(rows.some(r => !road.includes(r) && !stands.includes(r)) ? both.map(t => t.drive) : [])], show);

  const tried = part.acc && !part.on ? garage.wears(on) : undefined; // the truck wears what is looked at
  if (`${tried || ''}` !== (view.tried || '')) { view.tried = `${tried || ''}`; game.dressed(tried); }
  const off = part.off.join(' and ');
  const swap = () => { garage.fit(part.id, !part.on); view.tried = ''; game.dressed(); redraw(); }, sets = part.on && [...tuning.sliders().map(s => s.def.k), ...(tuning.diff ? ['lockP'] : [])].filter(k => part.opens?.includes(k)); // a locked differential has a type and no slider
  view.act = !part.on ? { text: 'FIT', run: swap } : sets.length ? { text: 'ADJUST', run: () => game.setup(rowFor(sets)), other: { text: 'TAKE OFF', run: swap } } : { text: 'TAKE OFF', run: swap };
  const told = el(part.acc ? 'div.told.shopped.across' : 'div.told.shopped', { 'aria-live': 'polite' }, el('h2', {}, part.n), el('p', {}, part.d),
    [part.idle, !part.on && part.brings && `The ${lower(part.brings)} goes on with it.`, !part.on && off && `${off} ${part.off.length > 1 ? 'come' : 'comes'} off for it.`, part.on && part.with.length > 0 && `${part.with.join(' and ')} ${part.with.length > 1 ? 'come' : 'comes'} off with it.`].filter(Boolean).map(t => el('p.warn', {}, t)),
    el('div.figures', {}, rows.map((r, i) => el('div', {}, el('span', {}, r.name), values[i].value, values[i].by))),
    el('p.from', {}, `Figures: ${part.src}.${part.est ? ` Estimated: ${part.est}.` : ''}`));
  return [lane, told];
}
