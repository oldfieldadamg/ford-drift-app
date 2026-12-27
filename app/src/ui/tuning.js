// The TUNING page, also beside the road during a run (T). The rules are in physics/tuning.js.
import { TYRES } from '../physics/car-data.js';
import { SETUP_KEYS } from '../physics/chassis.js';
import { DRIVES } from '../physics/garage.js';
import { paramText } from '../physics/tuning.js';
import { ask } from './ask.js';
import { aidText } from '../physics/aids.js';
import { button, check, choice, el, onTap, parts, slider } from './dom.js';
import { readout } from './test-drive.js';

const share = v => `${v >= 1 ? '+' : ''}${Math.round((v - 1) * 100)}%`;

/** The groups of the live tuning tray, and which sliders are in them. A slider that is in none goes under Springs. */
export const GROUPS = { mode: 'Mode', power: 'Power', grip: 'Tyres', aids: 'Aids', brakes: 'Brakes', body: 'Springs' }; // seven buttons with the tray's View: more are too narrow for a thumb
const IN = { body: ['sprF', 'sprR', 'arbF', 'arbR'], power: ['power', 'maxSpeed', 'drag', 'awdF', 'lockP', 'lockC', 'preload'], grip: ['psiF', 'psiR', 'grip', 'oversteer', 'offroad', 'steerRate', 'yawResp'], aids: ['stability'], brakes: ['brake', 'bbias', 'hbGrip'] };
export const groupOf = k => Object.keys(IN).find(g => IN[g].includes(k)) || 'body';

/** The groups of the car in use: an old car has no driver aids. */
export const groupsOf = game => Object.fromEntries(Object.entries(GROUPS).filter(([id]) => id !== 'aids' || game.sim.tuning.aids()));

export const tuningView = () => ({ part: 'mode' });

/** group: a name from GROUPS, the part to show. menu: true for the page in the menu, which also says what it is about and can share a tune. */
function tuningPart(game, redraw, group, menu) {
  const { garage, tuning } = game.sim, tyre = TYRES[garage.tyre] || TYRES.sport, drive = garage.drive, presets = tuning.presets(), every = tuning.sliders(), at = s => { const i = (IN[group] || []).indexOf(s.def.k); return i < 0 ? 99 : i; }, sliders = every.filter(s => groupOf(s.def.k) === group).sort((a, b) => at(a) - at(b));
  const again = () => { game.dressed(); redraw(); };
  const chip = p => el('span.chipbox', {}, el('button.chip', { key: `tune-${p.key}`, title: p.about, 'aria-pressed': p.on, onclick: () => { tuning.use(p.key); again(); } }, p.name),
    p.own && el('button.icon', { key: `rename-${p.key}`, 'aria-label': `Rename ${p.name}`, title: 'Rename', onclick: () => rename(p) }, '\u270E'),
    p.own && el('button.icon', { key: `delete-${p.key}`, 'aria-label': `Delete ${p.name}`, title: 'Delete', onclick: () => remove(p) }, '\u00D7'));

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

  const all = [];
  const refresh = () => all.forEach(f => f());
  const rows = sliders.map(({ def, value, back, backText, changed, idle }) => {
    const f = def.f || 1, step = def.dstep || def.step, near = v => Math.round(v * f / step) * step;
    const undo = el('button.icon', { key: `revert-${def.k}`, title: `Back to ${tuning.reference} (${backText})`, 'aria-label': `${def.label}: back to ${backText}`, hidden: !changed, onclick: () => { tuning.revert(def.k); again(); } }, '\u21BA');
    all.push(() => { undo.hidden = !tuning.sliders().find(s => s.def.k === def.k)?.changed; });
    const line = slider({
      label: def.label, help: idle ? [el('b.warn', {}, idle), ` ${def.desc}`] : def.desc, key: `p-${def.k}`, min: near(def.min), max: near(def.max), step, value: value * f, extra: undo, show: v => paramText(def, v / f),
      oninput: v => { tuning.set(def.k, v / f); if (def.k === 'ride') game.dressed(); refresh(); }, onchange: () => redraw(),
    });
    return SETUP_KEYS.includes(def.k) ? onTap(line, def.label) : line;
  });

  /** ABS, traction control and stability control, all in one place. */
  function aidsPart() {
    const list = tuning.aids(), idle = list[0].idle, here = list.map(({ k, label, desc: help, tick, value, usual, changed }) => {
      const set = v => { tuning.setAid(k, v); again(); };
      if (tick) return onTap(check({ label, help, key: `aid-${k}`, value, onchange: on => set(on ? 1 : 0) }), label);
      const undo = el('button.icon', { key: `aid-back-${k}`, title: `Back to ${aidText(k, usual)}`, 'aria-label': `${label}: back to ${aidText(k, usual)}`, hidden: !changed, onclick: () => set(usual) }, '\u21BA');
      return onTap(slider({ label, help, key: `aid-${k}`, min: 0, max: 10, step: 1, value, extra: undo, show: v => aidText(k, v), oninput: v => { tuning.setAid(k, v); undo.hidden = !tuning.aids().find(a => a.k === k).changed; }, onchange: () => redraw() }), label);
    });
    return [el('p.note', {}, idle ? [el('b.warn', {}, 'ABS, traction and stability control work outside Drift, on asphalt. '), 'Each car keeps its own.'] : 'Each car keeps its own, in every drive mode.'), el('div.rows', {}, idle ? [...here, ...rows] : here)];
  }

  const text = el('textarea', { key: 'tune-text', rows: 4, spellcheck: false, 'aria-label': 'Tune as text', placeholder: 'EXPORT puts the tune here as text. Paste one and press IMPORT to use it.' });
  if (group === 'aids') return aidsPart();
  if (group === 'power' && tuning.diff) {
    const { value, kinds } = tuning.diff, first = sliders.findIndex(s => s.def.k === 'lockP');
    rows.splice(first, 0, onTap(choice({ label: 'Differential', key: 'diff', options: { ...(!value && { '': 'My own setting' }), ...kinds }, value, help: 'How the two driven wheels are tied together. Each kind sets the three sliders below it.', onchange: k => { tuning.setDiff(k); again(); } }), 'Differential'));
  }
  if (group !== 'mode') return [el('div.rows', {}, rows), group !== 'aids' && readout(tuning, group)].filter(Boolean);
  return [
    menu && el('p.note', {}, `Everything here is about the ${garage.car.name}. Upgrades are added on top. Changes are kept by themselves.`),
    el('h2', {}, 'Drive modes'),
    el('div.chips', {}, presets.filter(p => !p.own).map(chip)),
    el('h2', {}, 'My tunes'),
    el('div.chips', {}, el('button.chip', { key: 'tune-mine', 'aria-pressed': tuning.mine, title: 'The sliders as you last left them without a drive mode', onclick: () => { tuning.use('mine'); again(); } }, 'My sliders'), presets.filter(p => p.own).map(chip), el('button.chip.add', { key: 'tune-save', onclick: keep }, '+ SAVE AS CUSTOM')),
    el('h2', {}, 'Set-up'),
    el('div.rows', {},
      choice({ label: 'Tyres', key: 'tyre', options: Object.fromEntries(Object.entries(TYRES).map(([k, t]) => [k, t.n])), value: garage.tyre, help: `${tyre.d} Grip ${share(tyre.g)}, dirt ${tyre.off >= 0 ? '+' : ''}${Math.round(tyre.off * 100)}.`, onchange: k => { garage.setTyre(k); again(); } }),
      choice({ label: 'Driven wheels', key: 'drivetrain', options: { '': `The car\u2019s own (${drive.own.toUpperCase()})`, ...DRIVES }, value: drive.chosen, help: 'RWD: the throttle steers the car and holds drifts. AWD: launches well and digs out of slides. FWD: grips and pulls straight; slide it with the handbrake and by lifting off.', onchange: k => { garage.setDrive(k); again(); } }),
      el('div.field', {}, button(`\u21BA REVERT ALL TO ${tuning.reference.toUpperCase()}`, { key: 'revert-all', disabled: !every.some(s => s.changed), onclick: () => { tuning.revertAll(); again(); } }), el('p', {}, '\u21BA beside a slider reverts just that one.')),
    ),
    menu && el('h2', {}, 'Share'),
    menu && el('div.box', {}, text, el('div.buttons', {}, button('EXPORT', { key: 'export', onclick: () => { text.value = tuning.toText(); text.select(); } }), button('IMPORT', { key: 'import', onclick: () => { if (tuning.fromText(text.value)) again(); else wrong('That text is not a tune.'); } }))),
  ].filter(Boolean);
}

/** live: a name from GROUPS, during a run: the tray has buttons of its own. In the menu the buttons are on the page. */
export function tuningPage(game, redraw, live, view) {
  if (live) return tuningPart(game, redraw, live, false);
  const groups = groupsOf(game);
  if (!groups[view.part]) view.part = 'mode';
  return [parts('What to tune', groups, view.part, id => { view.part = id; redraw(true); }), ...tuningPart(game, redraw, view.part, true)];
}
