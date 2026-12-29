// The SHOP: parts for the car in use, by group. Picking one shows what the car does with it before it is paid: figures like those of a road test, and the silent test drive of SETUP. The button that fits it stands beside START (view.act in menu.js).
// On a phone it is a strip along the bottom edge, like the garage, with the figures beside the car (.told in menu.js).
import { find, GROUPS } from '../physics/catalog.js';
import { openShelves } from '../physics/parts.js';
import { el, parts } from './dom.js';
import { apart, cellsOf, found, measure } from './test-drive.js';
import './garage.css';
import './shop.css';

openShelves(find);

const LB = 2.20462; // pounds in a kg, for the player
const price = n => `\u2605 ${n.toLocaleString('en-US')}`;
const ROAD_TEST = [
  { k: 'hp', name: 'POWER', text: v => `${v.toFixed(0)} hp`, step: 1, by: v => v.toFixed(0), more: 1 },
  { k: 'kg', name: 'WEIGHT', text: v => `${(v * LB).toFixed(0)} lb`, step: 1, by: v => (v * LB).toFixed(0), more: -1 },
  { k: 't60', name: '0-60 MPH', text: v => `${v.toFixed(2)} s`, step: 0.01, by: v => v.toFixed(2), more: -1 },
  { k: 'q', name: '1/4 MILE', text: v => `${v.toFixed(2)} s`, step: 0.01, by: v => v.toFixed(2), more: -1 },
];
/** How a truck stands over the ground: only where the part changes it. */
const STANDS = [
  { k: 'cg', name: 'CG HEIGHT', text: v => `${(v / 0.0254).toFixed(1)} in`, step: 0.00254, by: v => (v / 0.0254).toFixed(1), more: -1 },
  { k: 'lean', name: 'TIPS AT', text: v => `${v.toFixed(1)}\u00b0`, step: 0.1, by: v => v.toFixed(1), more: 1 },
  { k: 'approach', name: 'APPROACH', text: v => `${v.toFixed(0)}\u00b0`, step: 1, by: v => v.toFixed(0), more: 1 },
  { k: 'departure', name: 'DEPARTURE', text: v => `${v.toFixed(0)}\u00b0`, step: 1, by: v => v.toFixed(0), more: 1 },
  { k: 'air', name: 'AIR INTAKE', text: v => `${(v / 0.0254).toFixed(0)} in`, step: 0.0254, by: v => (v / 0.0254).toFixed(0), more: 1 },
];
/** What counts for each group: rows of the road test, then of the test drive (outside Drift and in it). */
const COUNTS = {
  engine: ['hp', 'kg', 't60', 'q'], drive: ['t60', 'q', 'exit', 'lift', 'angle', 'kept'], body: ['side', 'spare', 'lift', 'turn', 'goes', 'angle', 'kept', 'swing'],
  tyres: ['t60', 'side', 'stop', 'exit'], brakes: ['kg', 'q', 'stop', 'angle'], weight: ['kg', 't60', 'q', 'side', 'kept'], trail: ['kg'], camp: ['kg'],
};
const SETTING = { sprF: 'springs', dmpF: 'shocks', ride: 'height', arbF: 'roll bars', camF: 'camber', lockP: 'lock', bbias: 'brake bias' };
const opens = p => (p.opens || []).map(k => SETTING[k]).filter(Boolean);
const lower = n => n[0].toLowerCase() + n.slice(1);
const signed = (v, unit) => `${v > 0 ? '+' : '\u2212'}${Math.abs(v)} ${unit}`;

/** What a card says under the name: what the part is mostly about. */
function brief(p) {
  const list = opens(p);
  if (p.says) return p.says;
  if (list.length) return `Opens ${list.join(', ')}`;
  if (p.shot) return `+${p.shot} hp while you hold it`;
  if (p.more) return `+${Math.round(p.more * 100)}% power`;
  if (p.hp) return signed(p.hp, 'hp');
  if (p.final) return `Gears ${Math.round((p.final - 1) * 100)}% shorter`;
  if (p.tread === 'mud') return 'More pull in mud';
  if (p.grip) return `+${Math.round((p.grip - 1) * 100)}% grip`;
  if (p.air) return `+${Math.round((p.air - 1) * 100)}% downforce`;
  if (p.kg) return signed(Math.round(p.kg * LB), 'lb');
  return p.ride ? signed(p.ride, 'mm height') : '';
}

/** view: { group, at: the id of the part that is looked at }. */
export function shopPage(game, redraw, view) {
  const { garage, tuning } = game.sim, all = garage.parts(), groups = Object.fromEntries(Object.entries(GROUPS).filter(([g]) => all.some(p => p.g === g)));
  view.act = null;
  if (!all.length) return [el('div.lane', {}, el('p.note', {}, 'There are no parts for a Formula car. Everything on it can be set under SETUP.'))];
  let part = all.find(p => p.id === view.at);
  if (part) view.group = part.g;
  if (!groups[view.group]) [view.group] = Object.keys(groups);
  const here = all.filter(p => p.g === view.group);
  if (!part) part = here[0];
  view.at = part.id;

  const pick = id => { view.at = id; redraw(); }, state = p => (p.on ? 'On the car' : p.have ? 'Yours' : price(p.price));
  const cards = here.map(p => el(p.on ? 'button.part.on' : 'button.part', { key: `item-${p.id}`, 'aria-pressed': p === part, onclick: () => pick(p.id) }, el('b', {}, p.n), el('small', {}, brief(p)), el('span', {}, state(p))));

  // With the part and without it. What stands there is the car with it, also if it is on the car now.
  const without = garage.with(part.id, false), on = garage.with(part.id), now = part.on ? on : garage.with(), key = parts => `${JSON.stringify([garage.car.id, parts, garage.free])}`;
  const before = part.on ? without : now, test = parts => tuning.test(false, parts), where = test(on)?.on, wanted = COUNTS[view.group], rows = [...ROAD_TEST.filter(r => wanted.includes(r.k)), ...(where ? cellsOf(where, wanted) : [])];
  const [flat, tall] = part.acc ? [before, on].map(parts => garage.stands(parts)) : [], stands = flat ? STANDS.filter(r => Math.abs(flat[r.k] - tall[r.k]) >= r.step / 2) : []; // known at once
  rows.push(...stands);
  const both = [before, on].map(parts => ({ road: { key: `road ${key(parts)}`, start: () => () => garage.sprint(parts) }, drive: test(parts) }));
  const values = rows.map(r => ({ value: el('b', {}, '\u2026'), by: el('small', {}, '') }));
  const show = () => rows.forEach((r, i) => {
    const [a, b] = stands.includes(r) ? [flat, tall] : both.map(t => found(ROAD_TEST.includes(r) ? t.road : t.drive));
    if (!a || !b) return;
    const { d, text } = apart(r, a, b);
    values[i].value.textContent = r.text(b[r.k]);
    values[i].by.textContent = text;
    values[i].by.className = !d || !r.more ? '' : d * r.more > 0 ? 'good' : 'bad';
  });
  show();
  measure([...both.map(t => t.road), ...(rows.some(r => !ROAD_TEST.includes(r) && !stands.includes(r)) ? both.map(t => t.drive) : [])], show);

  const tried = part.acc && !part.on ? garage.wears(on) : undefined; // the truck wears what is looked at
  if (`${tried || ''}` !== (view.tried || '')) { view.tried = `${tried || ''}`; game.dressed(tried); }
  const poor = !part.have && garage.credits < part.price, off = part.off.join(' and ');
  view.act = { text: part.on ? 'TAKE OFF' : part.have ? 'FIT' : `FIT ${price(part.price)}`, off: poor || !!part.lacks, run() { if (part.have) garage.fit(part.id, !part.on); else garage.buy(part.id); view.tried = ''; game.dressed(); redraw(); } };
  const told = el(part.acc ? 'div.told.shopped.across' : 'div.told.shopped', { 'aria-live': 'polite' }, el('h2', {}, part.n), el('p', {}, part.d),
    [part.idle, part.lacks && `Needs the ${lower(part.lacks)}.`, !part.lacks && poor && `You have ${price(garage.credits)} of ${price(part.price)}. Driving earns more.`, !part.on && off && `${off} ${part.off.length > 1 ? 'come' : 'comes'} off for it, and stays yours.`, part.on && part.with.length > 0 && `${part.with.join(' and ')} ${part.with.length > 1 ? 'come' : 'comes'} off with it.`].filter(Boolean).map(t => el('p.warn', {}, t)),
    el('div.figures', {}, rows.map((r, i) => el('div', {}, el('span', {}, r.name), values[i].value, values[i].by))),
    el('p.from', {}, `Figures: ${part.src}.${part.est ? ` Estimated: ${part.est}.` : ''}`));
  return [groups && parts('Kinds of parts', groups, view.group, id => { view.group = id; view.at = ''; redraw(true); }), el('div.lane', {}, el('div.shelf', { role: 'group', 'aria-label': GROUPS[view.group] }, cards)), told];
}
