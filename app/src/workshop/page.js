// The Workshop's page in the menu, downloaded by ui/menu.js when it is opened. The car on the bench stands beside it. What the buttons do is in crafting.js, the rules are in draft.js.
import '../builder/builder.css';
import './workshop.css';
import { CAR, PARAM_DEFS, VKINDS } from '../physics/car-data.js';
import { DRIVES } from '../physics/garage.js';
import { paramText } from '../physics/tuning.js';
import { reads } from '../physics/units.js';
import { button, choice, el, fileButton, slider } from '../ui/dom.js';
import { AXES, DETAIL } from './build.js';
import { setRole, warnings } from './draft.js';
import { CAR_TYPES, MODEL_TYPES } from './import.js';
import { soundPart } from './sound.js';
import { ROLES } from './source.js';

const FIRST = ['power', 'mass', 'maxSpeed', 'front'], MANY = 60; // sliders at the top, and materials in the list
const FACES = Object.fromEntries(Object.keys(AXES).map(k => [k, `${k[0] === '+' ? '+' : '\u2212'}${k[1].toUpperCase()}`]));
const WHEELS = { auto: 'Find them by themselves', names: 'Parts called wheel, tyre or rim', shape: 'By their round shape', off: 'Part of the body: they do not turn' };
const SEATS = { auto: 'Auto, from the name', left: 'Left', right: 'Right' };
const other = axis => (axis[0] === '+' ? '-' : '+') + axis[1], metres = v => `${(v / 10).toFixed(2)} m`, count = n => n.toLocaleString('en-US');
const hex = c => `#${c.map(v => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, '0')).join('')}`;
const bytes = n => (n > 1e6 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.ceil(n / 1024)} KB`);

const words = (label, key, value, most, oninput, help) => { const i = el('input', { type: 'text', key, maxLength: most, 'aria-label': label, autocomplete: 'off' }); i.value = value; i.oninput = () => oninput(i.value); return el('div.field', {}, el('div.top', {}, el('b', {}, label)), i, help && el('p', {}, help)); };

export function workshopPage(game, redraw, view) {
  const w = game.workshop, { draft, note } = w;
  return [
    el('div.buttons', {}, button('\u2039 GARAGE', { key: 'w-back', onclick: () => game.show('garage') }), draft && button('PUT THIS CAR AWAY', { key: 'w-close', onclick: () => w.close() })),
    el('h2', {}, 'Car Workshop'),
    el(`p.note.said${note.bad ? '.warn' : ''}`, { role: 'status' }, note.text),
    ...(draft ? bench(game, w, draft, redraw, view) : start(w, redraw, view)),
  ].flat(3).filter(Boolean);
}

function start(w, redraw, view) {
  const mine = w.list(), games = w.games(), box = el('textarea', { key: 'w-text', rows: 3, spellcheck: false, 'aria-label': 'Share code', placeholder: 'Paste a share code (FRD1:C:\u2026) here.' });
  box.value = w.pasted;
  box.oninput = () => { w.pasted = box.value; };
  view.from ||= Object.keys(games)[0];
  return [
    el('h2', {}, 'Make a car'),
    el('div.buttons', {}, fileButton('OPEN A 3D MODEL', { key: 'w-model', accept: MODEL_TYPES, multiple: true, take: w.importFiles }, 'main')),
    el('p', {}, '.glb, .gltf, .obj (pick its .mtl file too) or .stl. The game finds the wheels, sets the size and makes heavy models lighter. Use only models whose licence allows it.'),
    choice({ label: 'Or start from a car of the game', key: 'w-from', options: games, value: view.from, onchange: id => { view.from = id; } }),
    el('div.buttons', {}, button('MAKE A COPY', { key: 'w-copy', onclick: () => w.copy(view.from) })), // below, not beside: the arrow keys change the list
    el('h2', {}, 'My cars'),
    mine.map(c => el('div.owntrack', {}, el('span', {}, el('b', {}, c.name), c.author && ` by ${c.author}`, !c.here && el('small', {}, ' from v4.8')), el('div.buttons', {},
      button('EDIT', { key: `w-edit-${c.id}`, onclick: () => w.edit(c.id) }), button('EXPORT', { key: `w-file-${c.id}`, onclick: () => w.exportFile(c.id) }), w.canShare && button('SHARE', { key: `w-share-${c.id}`, onclick: () => w.share(c.id) }),
      button('CODE', { key: `w-code-${c.id}`, title: 'Copy a share code', onclick: () => w.code(c.id) }), c.here && button('DELETE', { key: `w-del-${c.id}`, onclick: () => w.remove(c.id) })))),
    !mine.length && el('p.note', {}, 'None yet.'),
    mine.some(c => !c.here) && el('p.note', {}, 'Cars from v4.8 are only read here. To delete one, delete it in v4.8.'),
    el('h2', {}, 'Import a car'),
    el('div.buttons', {}, fileButton('OPEN A CAR FILE', { key: 'w-file', accept: CAR_TYPES, multiple: true, take: w.importFiles })),
    el('p', {}, 'Car files (.drcar.json) and car packs (.zip), also from v4.8. On a computer you can drop them onto the menu.'),
    box, el('div.buttons', {}, button('IMPORT THE CODE', { key: 'w-import', onclick: () => w.importText(box.value) })),
  ];
}

function bench(game, w, draft, redraw, view) {
  const { file, set, built, src } = draft, wheels = file.mesh.wheels, front = wheels.filter(x => x.front).length, look = () => { w.dress(); redraw(); };
  const number = d => {
    const def = reads(d, game.sim.save.opts);
    const f = def.f || 1, step = def.dstep || def.step, near = v => Math.round(v * f / step) * step;
    return slider({ label: def.label, help: def.desc, key: `w-${def.k}`, min: near(def.min), max: near(def.max), step, value: file.base[def.k] * f, show: v => paramText(def, v / f), oninput: v => { file.base[def.k] = v / f; if (def.k === 'ride') w.dress(); else w.touch(); }, onchange: redraw });
  };
  const known = PARAM_DEFS.filter(d => Number.isFinite(+file.base[d.k]) && (d.k !== 'awdF' || file.drive === 'awd'));
  const parts = src.mats.map((m, i) => [m, i]).filter(([m]) => m.triangles).sort((a, b) => b[0].triangles - a[0].triangles), shown = parts.slice(0, MANY);
  const more = el('details', { open: view.more, ontoggle: e => { view.more = e.target.open; } }, el('summary', { key: 'w-more' }, 'All numbers'), el('div.rows', {}, known.filter(d => !FIRST.includes(d.k)).map(number)));
  const text = key => v => { file[key] = v; w.touch(); };
  return [
    el('div.rows', {}, words('Name', 'w-name', file.name, 40, text('name')), words('Made by', 'w-author', file.author, 40, text('author')), words('About the car', 'w-desc', file.desc, 300, text('desc')),
      choice({ label: 'Kind', key: 'w-kind', options: Object.fromEntries(Object.entries(VKINDS).map(([k, v]) => [k, v.n])), value: file.kind, help: 'SUVs and trucks are softer and roll more. Open-wheel cars are stiff and have a formula cockpit.', onchange: v => { file.kind = v; w.touch(); } }),
      choice({ label: 'Driven wheels', key: 'w-drive', options: DRIVES, value: file.drive, help: 'RWD drifts on the throttle, AWD needs more commitment, FWD slides with the handbrake.', onchange: v => { file.drive = v; w.touch(); redraw(); } }),
      choice({ label: 'Driver\u2019s seat', key: 'w-seat', options: SEATS, value: SEATS[file.seat] ? file.seat : 'auto', help: 'Where the steering wheel is in the cockpit view. Auto: on the right for Japanese and British makes.', onchange: v => { if (v === 'auto') delete file.seat; else file.seat = v; w.touch(); redraw(); } }),
      el('div.field', {}, el('div.top', {}, el('b', {}, 'Paint')), el('label.own', {}, el('input', { type: 'color', key: 'w-color', value: file.color, 'aria-label': 'Paint', oninput: e => { file.color = e.target.value; w.dress(); } })), el('p', {}, 'Its first colour. Anybody can repaint it in the garage.'))),
    file.credit && el('p.note', {}, file.credit),

    el('h2', {}, 'Model'),
    el('p', {}, `${count(built.triangles)} triangles${built.before > built.triangles ? `, ${count(built.before)} in the file` : ''} · ${metres(file.dims.len)} long, ${metres(file.dims.wid)} wide, ${metres(file.dims.h)} high · the car takes about ${bytes(draft.bytes.length * 4 / 3)}`),
    warnings(draft).map(t => el('p.warn', {}, t)),
    el('div.rows', {},
      choice({ label: 'Front', key: 'w-fwd', options: FACES, value: set.fwd, help: 'The orange arrow must point away from the nose.', onchange: fwd => w.set({ fwd }) }),
      choice({ label: 'Top', key: 'w-up', options: FACES, value: set.up, help: 'Most .glb files have +Y on top, many .stl files +Z.', onchange: up => w.set({ up }) }),
      el('div.field', {}, el('div.buttons', {}, button('TURN AROUND', { key: 'w-turn', onclick: () => w.set({ fwd: other(set.fwd) }) }), button('TURN UPSIDE DOWN', { key: 'w-flip', onclick: () => w.set({ up: other(set.up) }) }))),
      slider({ label: 'Length', key: 'w-length', help: 'From bumper to bumper. A Mustang is 4.8 m long.', min: 1.5, max: 15, step: 0.05, value: set.length, show: v => `${v.toFixed(2)} m`, onchange: length => w.set({ length }) }),
      choice({ label: 'Detail', key: 'w-detail', options: DETAIL, value: set.detail, help: 'Fewer triangles run better on phones. The shape stays.', onchange: detail => w.set({ detail }) }),
      choice({ label: 'Wheels', key: 'w-wheels', options: WHEELS, value: set.wheels, help: wheels.length ? `${wheels.length} wheels turn, ${front} of them steer.${built.how ? ` Found by ${built.how}.` : ''}` : `${built.why}. They do not turn.`, onchange: v => w.set({ wheels: v }) })),

    el('h2', {}, 'Weight and power'),
    el('div.rows', {}, known.filter(d => FIRST.includes(d.k)).sort((a, b) => FIRST.indexOf(a.k) - FIRST.indexOf(b.k)).map(number)),
    more,
    el('div.buttons', {}, button('COPY THE MUSTANG', { key: 'w-stock', title: 'All numbers as in the stock Mustang', onclick: () => { file.base = { ...CAR.base }; look(); } }), button(`COPY ${game.sim.garage.car.name.toUpperCase()}`, { key: 'w-tune', title: 'All numbers of the car in use, with its tune', onclick: () => { Object.assign(file.base, w.tuneInUse()); look(); } })),

    el('h2', {}, 'Materials'),
    el('p', {}, 'What takes the paint, what is glass and what is a light.'),
    el('div.mats', {}, shown.map(([m, i]) => { const s = el('select', { key: `w-mat-${i}`, 'aria-label': m.name }, Object.entries(ROLES).map(([v, t]) => el('option', { value: v, selected: v === m.role }, t))); s.onchange = () => { setRole(draft, i, s.value); w.repaint(); }; return el('div.mat', {}, el('i', { style: `background:${hex(m.average)}` }), el('span', {}, el('b', {}, m.name), el('small', {}, `${count(m.triangles)} triangles`)), s); })),
    parts.length > shown.length && el('p.note', {}, `${parts.length - shown.length} smaller ones keep their role.`),

    soundPart(game, w, file, redraw),

    el('h2', {}, 'Give it to others'),
    el('div.buttons', {}, button('EXPORT AS A FILE', { key: 'w-export', onclick: () => w.exportFile() }), w.canShare && button('SHARE', { key: 'w-share', onclick: () => w.share() })),
    el('p', {}, 'Everything is in the file: the model, the numbers and the sound. It opens in this game and in v4.8.'),
  ];
}
