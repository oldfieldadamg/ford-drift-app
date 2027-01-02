// GARAGE, Tuning, also beside the road during a run (T): every setting of the car in one list, a row each, which opens its sliders. What the car has no part for says which one it needs, and fits it right there.
// Or five simple settings, or the tunes: drive modes, the player's own, and what belongs to them. The rules are in physics/tuning.js and simple.js. It is loaded when it is opened (tuning-door.js).
// On a phone what the test drive says stands beside the car (.told in menu.js).
import { practiceMode, typeName } from '../core/sides.js';
import { TYRES } from '../physics/car-data.js';
import { find } from '../physics/catalog.js';
import { openShelves } from '../physics/parts.js';
import { simple, STEPS } from '../physics/simple.js';
import { paramText } from '../physics/tuning.js';
import { ackermannView } from './ackermann-view.js';
import { ask } from './ask.js';
import { aidText } from '../physics/aids.js';
import { button, check, choice, el, onTap, slider } from './dom.js';
import { hold } from './glide.js';
import { say } from './say.js';
import { SETUP_HELP } from './setup-help.js';
import { readout } from './test-drive.js';
import { GROUPS, rowOf, ROWS } from './tuning-door.js';
import './garage.css';
import './shop.css';

openShelves(find);

const SEEN = ['ride', 'camF', 'camR', 'cast', 'psiF', 'psiR']; // what the picture of the car shows at once
const STOPS = ['press', 'bias', 'force', 'hand', 'abs', 'tcs', 'esc']; // rows that change how the car stops: the test drive shows that in place of the turn-in
const share = v => `${v >= 1 ? '+' : ''}${Math.round((v - 1) * 100)}%`;

/** Two values as one text: "33.0 / 31.5 psi". */
export function both(a, b) {
  const [, x, unit] = /^([^ %\u00b0]+)(.*)$/.exec(a) || [], [, y, same] = /^([^ %\u00b0]+)(.*)$/.exec(b) || [];
  return unit !== undefined && unit === same ? `${x} / ${y}${unit}` : `${a} / ${b}`;
}

/** view: see tuningView() in tuning-door.js. live: during a run, where the tray has buttons of its own. */
export function tuningPage(game, redraw, view, live = false) {
  const { garage, tuning } = game.sim, { opts } = game.sim.save, presets = tuning.presets(), every = tuning.sliders(), easy = !!opts.easyTune;
  const again = () => { game.dressed(); redraw(); };
  const chip = p => el('span.chipbox', {}, el('button.chip', { key: `tune-${p.key}`, title: p.about, 'aria-pressed': p.on, onclick: () => { if (!live) handles(p.key); tuning.use(p.key); again(); } }, p.name),
    p.own && el('button.icon', { key: `rename-${p.key}`, 'aria-label': `Rename ${p.name}`, title: 'Rename', onclick: () => rename(p) }, '\u270E'),
    p.own && el('button.icon', { key: `delete-${p.key}`, 'aria-label': `Delete ${p.name}`, title: 'Delete', onclick: () => remove(p) }, '\u00D7'));

  /** Practice has no game type that says how the car handles, so the drive mode does. */
  function handles(key) {
    const mode = practiceMode(game.choice, key, game.sim.tracks.good);
    if (mode !== game.choice.mode) game.pick({ mode });
  }
  const wrong = text => ask({ title: text, cancel: '' });
  async function rename(p) {
    const name = await ask({ title: 'Rename this tune', text: p.name, ok: 'RENAME' }), problem = name && tuning.rename(p.key, name);
    if (problem) await wrong(problem);
    redraw();
  }
  async function remove(p) {
    if (await ask({ title: `Delete \u201c${p.name}\u201d?`, ok: 'DELETE', danger: true })) tuning.remove(p.key);
    redraw();
  }
  async function keep() {
    const name = await ask({ title: 'Name this tune', text: tuning.suggestName(), ok: 'SAVE' });
    if (name === undefined || (tuning.has(name) && !await ask({ title: `Replace your tune \u201c${name.trim()}\u201d?`, ok: 'REPLACE' }))) return;
    const problem = tuning.save(name);
    if (problem) await wrong(problem);
    redraw();
  }

  /** A slider with a button at each end, for one step. */
  function stepped(what) {
    const line = slider(what), thumb = line.querySelector('.slide'), i = thumb.firstChild, by = n => () => { const v = +i.value; if (n > 0) i.stepUp(); else i.stepDown(); if (+i.value !== v) { i.oninput(); i.onchange(); } };
    const less = el('button.icon', { key: `less-${what.key}`, 'aria-label': `${what.label}: less`, onclick: by(-1) }, '\u2212'), more = el('button.icon', { key: `more-${what.key}`, 'aria-label': `${what.label}: more`, onclick: by(1) }, '+');
    if (what.says) line.querySelector('b').textContent = what.says;
    const box = el('div.stepped');
    thumb.replaceWith(box);
    box.append(less, what.ends ? el('div.ends', {}, thumb, el('small', {}, what.ends[0]), el('small', {}, what.ends[1])) : thumb, more);
    return line;
  }
  /** What the car has no part for, with the button that fits it. goto: the key of what is opened by that; fit(on): what the button does, if it is not a part. */
  function locked(name, part, { goto, row = '', fit, note }) {
    const go = e => {
      const place = hold(e.currentTarget), was = garage.with(), off = garage.parts().find(p => p.id === part.id)?.off || [];
      if (fit) fit(true); else garage.fit(part.id);
      view.open = row;
      again();
      place.unfold(goto, true);
      say(place.box, fit ? note : `${part.n} fitted${off.length ? `, ${off.join(' and ')} off` : ''}.`, () => { if (fit) fit(false); else garage.putBack(was); view.open = ''; again(); });
    };
    return el('div.set.locked', {}, el('b', {}, name, el('small', {}, `Needs: ${part.n}`)), button('FIT', { key: `fit-${part.id}`, 'aria-label': `Fit: ${part.n}`, onclick: go }, 'main'));
  }

  const stock = () => `${tuning.ackermann.toFixed(1)}\u00b0`, all = []; // stock: its Ackermann, counted like the angle kit's
  const refresh = () => all.forEach(f => f());
  /** One slider of a row that has `of` of them: two are for front and rear, and one alone needs no name. */
  function line({ def, value, back, backText, changed, sold, soldText, asSold, idle }, of) {
    const f = def.f || 1, step = def.dstep || def.step, near = v => Math.round(v * f / step) * step;
    const undo = sold === undefined
      ? el('button.icon', { key: `revert-${def.k}`, title: `Back to ${tuning.reference} (${backText})`, 'aria-label': `${def.label}: back to ${backText}`, hidden: !changed, onclick: () => { tuning.revert(def.k); again(); } }, '\u21BA')
      : el('button.stock', { key: `stock-${def.k}`, title: `As the car left the factory: ${soldText}`, 'aria-label': `${def.label}: stock, ${soldText}`, disabled: asSold, onclick: () => { tuning.toStock(def.k); if (def.k === 'ack') game.steered?.(sold); again(); } }, 'STOCK'); // wheels and suspension: always there, and always to the car as it came (Adam, Jan 1)
    all.push(() => { const now = tuning.sliders().find(s => s.def.k === def.k); if (sold === undefined) undo.hidden = !now?.changed; else undo.disabled = !!now?.asSold; });
    const wheels = def.k === 'ack' && ackermannView(value, tuning.ackermann, tuning.trueAckermann);
    const field = stepped({
      label: def.label, says: of === 2 ? (def.k.endsWith('F') ? 'Front' : 'Rear') : '', help: idle ? [el('b.warn', {}, idle), ` ${def.desc}`] : def.desc || SETUP_HELP[def.k] + (def.k === 'ack' ? ` This car left the factory with ${stock()}.` : ''), key: `p-${def.k}`, min: near(def.min), max: near(def.max), step, value: value * f, extra: undo, show: v => paramText(def, v / f),
      oninput: v => { tuning.set(def.k, v / f); if (SEEN.includes(def.k)) game.dressed(); if (wheels) { wheels.show(v); game.steered?.(v); } refresh(); }, onchange: () => redraw(),
    });
    if (wheels) field.querySelector('.stepped').before(wheels); // above the slider, or the thumb covers it
    if (of === 1) field.classList.add('alone');
    return idle ? field : onTap(field, def.label);
  }

  /** A row of the list: its name and what is set, and below it what sets it, while it is open. inside(): the controls. says(): the value as text. */
  function row(id, name, says, inside) {
    const open = view.open === id, text = el('span.v', {}, says());
    if (open) all.push(() => { text.textContent = says(); });
    const head = el('button.line', { key: `row-${id}`, 'aria-expanded': String(open), onclick: e => { const place = hold(e.currentTarget); view.open = open ? '' : id; redraw(); place.unfold(`row-${id}`, !open); } }, el('b', {}, name), text, el('i.arrow'));
    return el(open ? 'div.set.open' : 'div.set', {}, head, open && el('div.more', {}, inside()));
  }

  /** The rows of sliders, by the headings of GROUPS: { suspension: [element], ... }. */
  function settings() {
    const list = Object.fromEntries(Object.keys(GROUPS).map(g => [g, []])), order = Object.keys(ROWS), mine = {}, kit = tuning.angle();
    for (const s of every) (mine[rowOf(s.def.k)] ||= []).push(s);
    const shut = new Map(); // the part that a row waits for, by its first row: one part may open several
    for (const p of tuning.shut()) {
      const ids = order.filter(id => !mine[id] && ROWS[id].keys.some(k => p.opens.includes(k)));
      if (ids.length) shut.set(ids[0], { p, name: ids.map((id, i) => (i ? ROWS[id].name.toLowerCase() : ROWS[id].name)).join(', ') });
    }
    for (const id of [...order, ...Object.keys(mine).filter(k => !ROWS[k])]) {
      const { g, name, keys } = ROWS[id] || { g: 'car', name: mine[id][0].def.label, keys: [id] }, has = mine[id]?.sort((a, b) => keys.indexOf(a.def.k) - keys.indexOf(b.def.k)), needs = shut.get(id);
      if (has) {
        const says = () => { const now = tuning.sliders().filter(s => keys.includes(s.def.k)).map(s => s.text); return id === 'diff' ? lockText() : now.length > 1 ? both(...now) : now[0]; };
        list[g].push(row(id, name, says, () => [id === 'diff' && kinds(), el(has.length === 2 ? 'div.pair' : 'div', {}, has.map(s => line(s, has.length)))]));
      } else if (needs) list[g].push(locked(needs.name, needs.p, { row: id, goto: `row-${id}` }));
      else if (id === 'ack' && kit.counts && !kit.on && garage.drifts()) list[g].push(locked(name, { id: 'angle', n: 'Angle kit' }, { row: id, goto: `row-${id}`, note: kit.drift ? 'Angle kit on.' : 'Angle kit on: this car now steers and slides like in Drift.', fit: on => tuning.setAngle(on) }));
    }
    list.brakes.push(...aids());
    return list;
  }
  const lockText = () => { const { diff } = tuning, lock = tuning.sliders().find(s => s.def.k === 'lockP'); return diff?.value ? diff.kinds[diff.value] : lock.value >= lock.def.max ? 'Locked' : lock.text; };
  function kinds() {
    if (!tuning.diff) return null;
    const { value, kinds: list } = tuning.diff;
    return onTap(choice({ label: 'Kind', key: 'diff', options: { ...(!value && { '': 'My own setting' }), ...list }, value, help: 'How the two driven wheels are tied together. Each kind sets the three sliders below it.', onchange: k => { tuning.setDiff(k); again(); } }), 'Differential');
  }
  /** ABS, traction control and stability control. An old car has none. */
  function aids() {
    const list = tuning.aids() || [];
    if (list[0]?.idle) return [el('div.set.idle', {}, el('b', {}, 'ABS, traction, stability control', el('small', {}, 'Only on asphalt, and not in Drift or with the angle kit')))];
    return list.map(({ k, label, desc: help, tick, value, usual }) => {
      const set = v => { tuning.setAid(k, v); again(); };
      if (tick) return el('div.set', {}, onTap(check({ label, help, key: `aid-${k}`, value, onchange: on => set(on ? 1 : 0) }), label));
      return row(k, label, () => aidText(k, tuning.aids().find(a => a.k === k).value), () => {
        const undo = el('button.icon', { key: `aid-back-${k}`, title: `Back to ${aidText(k, usual)}`, 'aria-label': `${label}: back to ${aidText(k, usual)}`, hidden: value === usual, onclick: () => set(usual) }, '\u21BA');
        const field = stepped({ label, help: `${help} Each car keeps its own, in every drive mode.`, key: `aid-${k}`, min: 0, max: 10, step: 1, value, extra: undo, show: v => aidText(k, v), oninput: v => { tuning.setAid(k, v); undo.hidden = v === usual; refresh(); }, onchange: () => redraw() });
        field.classList.add('alone');
        return onTap(field, label);
      });
    });
  }

  function five() {
    const list = simple(tuning).sort((a, b) => !!a.needs - !!b.needs);
    return [
      !live && list.length > 0 && list.every(s => s.needs) && el('div.field.asis', {}, el('span', {}, 'This car is as it came. Parts open its settings, and Free build opens them all, but stays off the online boards.'), button('FREE BUILD', { key: 'go-free', onclick: () => { garage.setFree(true); again(); } })),
      el('div.rows.five', {}, list.length ? list.map(({ id, name, low, high, help, value, needs, set }) => (needs ? locked(name, needs, { goto: `simple-${id}` }) : onTap(stepped({ label: name, help, key: `simple-${id}`, min: -STEPS, max: STEPS, step: 1, value, ends: [low, high], show: v => (v > 0 ? `+${v}` : v < 0 ? `\u2212${-v}` : '0'), oninput: v => { set(v); if (id === 'height') game.dressed(); }, onchange: () => redraw() }), name))) : el('p.note', {}, 'There is nothing simple to set on this car.')),
      el('div.buttons', {}, button(`\u21BA BACK TO ${tuning.reference.toUpperCase()}`, { key: 'revert-simple', disabled: !every.some(s => s.changed), onclick: () => { tuning.revertAll(); again(); } })),
    ];
  }

  /** The tunes, and what goes for the whole car. */
  function tunes() {
    const tyre = TYRES[garage.tyre] || TYRES.sport, { free, drives, drive } = garage, kit = tuning.angle(), modes = tuning.driveModes(), on = modes.find(m => m.on), usual = modes.find(m => m.isDefault), mine = tuning.mine || modes.some(m => m.key === 'mine');
    const kitHelp = !kit.counts ? 'Changes nothing here.' : kit.drift ? '65\u00b0 of steering angle and adjustable Ackermann. Off: the angle the car left the factory with, and it spins sooner. The rest of Drift stays either way.' : 'Makes a drift car of it in this game type too: 65\u00b0 of steering angle and adjustable Ackermann, with the tires, steering and locked differential of Drift. It grips less in corners then, and has no ABS, traction or stability control.';
    const text = el('textarea', { key: 'tune-text', rows: 4, spellcheck: false, 'aria-label': 'Tune as text', placeholder: 'EXPORT puts the tune here as text. Paste one and press IMPORT to use it.' });
    return [
      el('h2', {}, 'Drive modes'),
      el('div.chips', {}, presets.filter(p => !p.own).map(chip)),
      !live && el('p.note', {}, [on?.about, usual && usual !== on && `${typeName(game.choice, game.sim.tracks.good)} starts on ${usual.name}.`, 'Changes are kept by themselves, for each drive mode.'].filter(Boolean).join(' ')),
      el('h2', {}, 'My tunes'),
      el('div.chips', {}, mine && el('button.chip', { key: 'tune-mine', 'aria-pressed': tuning.mine, title: 'The sliders as you last left them without a drive mode', onclick: () => { tuning.use('mine'); again(); } }, 'My sliders'), presets.filter(p => p.own).map(chip), el('button.chip.add', { key: 'tune-save', onclick: keep }, '+ SAVE AS CUSTOM')),
      el('h2', {}, 'The whole car'),
      el('div.rows', {},
        el('div.field', {}, button(`\u21BA REVERT ALL TO ${tuning.reference.toUpperCase()}`, { key: 'revert-all', disabled: !every.some(s => s.changed) && !kit.changed, onclick: () => { tuning.revertAll(); again(); } })),
        garage.drifts() && check({ label: 'Angle kit', key: 'angle', value: kit.on, help: kitHelp, onchange: yes => { tuning.setAngle(yes); again(); } }),
        check({ label: 'Free build', key: 'free', value: free, help: 'Opens every slider on this car without parts: power, weight, any tires and driven wheels. Runs in a free build stay off the online boards.', onchange: yes => { garage.setFree(yes); again(); } }),
        free && choice({ label: 'Tires', key: 'tyre', options: Object.fromEntries(Object.entries(TYRES).map(([k, t]) => [k, t.n])), value: garage.tyre, help: `${tyre.d} Grip ${share(tyre.g)}, dirt ${tyre.off >= 0 ? '+' : ''}${Math.round(tyre.off * 100)}.`, onchange: k => { garage.setTyre(k); again(); } }),
        Object.keys(drives).length > 0 && choice({ label: 'Driven wheels', key: 'drivetrain', options: { '': `The car\u2019s own (${drive.own.toUpperCase()})`, ...drives }, value: drive.chosen, help: 'RWD: the throttle steers the car and holds drifts. AWD: launches well and digs out of slides. FWD: grips and pulls straight; slide it with the handbrake and by lifting off.', onchange: k => { garage.setDrive(k); again(); } }),
        choice({ label: 'Units', key: 'units', options: { metric: 'Metric: N/mm, Nm, kg', us: 'US: lb/in, lb-ft, lb' }, value: opts.units === 'us' ? 'us' : 'metric', help: 'Tire pressure stays in psi. SETTINGS, Game has it in bar too.', onchange: v => { game.set('units', v); redraw(); } }),
      ),
      !live && el('h2', {}, 'Share'),
      !live && el('div.box', {}, text, el('div.buttons', {}, button('EXPORT', { key: 'export', onclick: () => { text.value = tuning.toText(); text.select(); } }), button('IMPORT', { key: 'import', onclick: () => { if (tuning.fromText(text.value)) again(); else wrong('That text is not a tune.'); } }))),
    ];
  }

  const list = yes => () => { game.set('easyTune', yes); view.tunes = false; redraw(true); }, here = presets.find(p => p.on), much = (text, yes) => el('button', { key: yes ? 'list-simple' : 'list-all', 'aria-pressed': !view.tunes && easy === yes, onclick: list(yes) }, text);
  const head = el('div.tuned', {}, el('button.tune', { key: 'tunes', 'aria-expanded': String(!!view.tunes), onclick: () => { view.tunes = !view.tunes; redraw(true); } }, el('span', {}, `Tune: ${tuning.mine || !here ? 'My sliders' : here.name}`), el('i.arrow')), el('div.seg', { role: 'group', 'aria-label': 'How much to set' }, much('Simple', true), much('All', false)));
  const rows = () => Object.entries(settings()).flatMap(([g, list]) => (list.length ? [el('h2', {}, GROUPS[g]), ...list] : []));
  const body = view.tunes ? tunes() : easy ? five() : rows();
  return [el('div.lane', {}, head, body.filter(Boolean)), !view.tunes && readout(tuning, !easy && STOPS.includes(view.open) ? 'brakes' : 'body', opts)].filter(Boolean);
}
