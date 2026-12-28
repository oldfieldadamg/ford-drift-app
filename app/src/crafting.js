// The Car Workshop in the game: the car on the bench, saving, sharing and importing cars. The page itself is in workshop/.
import { carCode, findCode } from './builder/share.js';
import { readCarFile } from './core/car-file.js';
import { CARS } from './core/choose.js';
import { dropCar, keepCar, loadCarFile } from './core/saved-cars.js';
import { PARAM_DEFS } from './physics/car-data.js';
import { sanitizeLook } from './physics/cars.js';
import { createArrow } from './render/arrow.js';
import { ask } from './ui/ask.js';
import { el } from './ui/dom.js';

const TUNES = ['tuneBy', 'tuneTag', 'myTune', 'edits'], EVERYTHING = [...TUNES, 'parts', 'free', 'colorBy', 'lookBy', 'driveBy', 'perfCls', 'presets'];
const LONG = 60000; // characters: a longer share code is too much for most chat apps
const START = 'Open a 3D model to make a car of it, or change one of your cars.';
const breathe = () => new Promise(done => requestAnimationFrame(() => setTimeout(done)));
let shop; // workshop/tools.js. There is no car on the bench before it is loaded
async function open() {
  try { shop ||= await import('./workshop/tools.js'); } catch (e) { console.info(e); throw new Error('The workshop could not be loaded. Check your connection and try again.'); }
}
let simplifier;
const ready = async () => { simplifier ||= (await import('three/addons/libs/meshopt_simplifier.module.js')).MeshoptSimplifier; await simplifier.ready; return simplifier; };

/** m, from main.js: { sim, choice, lent, menu, cars, stage, rivals, sounds, toPad(), start(), changed(), openTrack(code) }. cars: from players-cars.js. */
export function createCrafting(m) {
  const arrow = createArrow(), { cars, stage, choice } = m;
  let draft = null, note = { text: START }, up = false, onBench = false, working = false, pasted = '';
  const say = (text, bad = false) => { note = { text, bad }; }, name = d => d.file.name.trim() || 'My car';

  /** What stands on the screen: the car on the bench while the page is open, or else the car in use. */
  function present() {
    if (up && draft) { stage.setCar(shop.modelOf(draft), { extra: arrow.before(draft.file.dims) }); stage.dress(m.sim, shop.lookOfDraft(draft)); onBench = true; } else if (onBench && cars.shown) { cars.stand(); stage.dress(m.sim); onBench = false; }
  }
  /** One piece of work at a time, with "busy" on the screen. */
  async function job(text, work) {
    if (working) return;
    working = m.menu.busy = true;
    say(text);
    m.menu.redraw();
    await breathe();
    try { await open(); await work(); } catch (e) { console.info(e); say(e.message, true); }
    working = m.menu.busy = false;
    m.menu.redraw();
  }
  const mayGo = async () => !draft?.changed || !!(await ask({ title: `Put \u201c${name(draft)}\u201d away?`, detail: 'It has changes that are not saved.', ok: 'PUT IT AWAY', danger: true }));
  function bench(d, changed = false) { draft = d; draft.changed = changed; present(); }

  /** Puts a finished file into the garage. Tunes and colours from before go when they would hide what is new. */
  async function keep(file) {
    const { settings } = readCarFile(file), before = cars.all[file.uid], { save } = m.sim, id = file.uid;
    try { await keepCar(file); } catch (e) { console.info(e); throw new Error('There is no room for the car in this browser. Export it, or delete a car first.'); }
    const drop = names => { for (const k of names) if (save[k] && typeof save[k] === 'object') delete save[k][id]; };
    if (before && PARAM_DEFS.some(({ k }) => settings.base[k] !== before.base[k])) drop(TUNES);
    if (before && settings.color !== before.color) drop(['colorBy']);
    if (before && settings.drive !== before.drive) drop(['driveBy']);
    drop(['lookBy']); // the look is in the file
    cars.set(id, settings);
    cars.kept.add(id);
    m.rivals.forget();
  }
  /** The list of cars has changed, so the sim starts again, with this car. A run that waited is over. */
  async function use(id, model) {
    choice.car = id;
    delete m.lent.car;
    await m.toPad();
    if (onBench && cars.shown?.id === id) cars.stand(); else await cars.show(id, model && { model });
    stage.dress(m.sim);
    onBench = false;
    present();
    m.changed();
  }
  const save = go => draft && job('Saving', async () => {
    const file = shop.finish(draft), text = name(draft);
    await keep(file);
    draft.file.created = file.created;
    draft.fresh = draft.changed = false;
    await use(file.uid, shop.modelOf(draft));
    say(`\u201c${text}\u201d is saved and picked.`);
  }).then(() => { if (go && !note.bad) m.start(); });

  /** found: from readFiles() or readText(). */
  async function take({ cars: files, tracks, pack, skipped }) {
    const names = list => list.map(c => c.name || 'Car').join(', '), known = files.filter(c => cars.mine(c.uid)), many = files.length + tracks.length > 1;
    if (many && !await ask({ title: pack ? `Install \u201c${pack.name}\u201d?` : 'Import these?', detail: [files.length && `Cars: ${names(files)}`, tracks.length && `Tracks: ${tracks.map(t => t.spec.name).join(', ')}`].filter(Boolean).join('. '), ok: pack ? 'INSTALL' : 'IMPORT' })) { say('Nothing was imported.'); return; }
    let list = files;
    if (known.length && !await ask({ title: `You already have ${names(known)}`, detail: 'Replace it with this version? A car that you changed here loses those changes.', ok: 'REPLACE', cancel: 'KEEP MINE' })) list = files.filter(c => !known.includes(c));
    const bad = [];
    let last, lighter = 0, made = 0, added = 0;
    for (const f of list) try {
      const d = shop.draftOfFile(f);
      if (shop.tooHeavy(d)) { d.set.detail = shop.DETAIL[0][0]; shop.rebuild(d, await ready()); lighter++; }
      await keep(shop.finish(d));
      last ||= d;
      made++;
      await breathe();
    } catch (e) { console.info(e); bad.push(`${f.name || 'a car'} (${e.message})`); }
    for (const t of tracks) { const why = m.sim.tracks.put(t.id, t.spec); if (why) bad.push(`${t.spec.name} (${why})`); else added++; }
    if (added) m.changed();
    const n = made + added;
    if (last && draft?.file.uid === last.file.uid) draft = null;
    if (last) await use(last.file.uid, shop.modelOf(last)); else if (added) await use(choice.car);
    const what = !many && last ? `\u201c${last.file.name}\u201d${last.file.author ? ` by ${last.file.author}` : ''} is in your garage and picked.` : n > 0 ? `${n} imported${last ? `, and \u201c${last.file.name}\u201d is picked` : ''}.${added ? ' Tracks are on the DRIVE page.' : ''}` : 'Nothing was imported.';
    say([what, lighter && 'A very heavy model was made lighter.', bad.length && `This did not work: ${bad.join(', ')}.`, skipped.length && many && `${skipped.length} other files were left out.`].filter(Boolean).join(' '), bad.length > 0);
  }
  async function importText(text) {
    const code = findCode(text);
    if (!up) m.menu.show('workshop');
    if (/^FRD1:T:/i.test(code)) { m.openTrack(code); return; }
    await job('Reading the car', async () => { await take(await shop.readText(text, code)); pasted = ''; });
  }
  async function importFiles(list) {
    const files = [...list];
    if (!files.length) return;
    if (!up) m.menu.show('workshop');
    await job(`Reading ${files[0].name}`, async () => {
      const found = await shop.readFiles(files);
      if (!found.model) { await take(found); return; }
      if (!await mayGo()) { say(''); return; }
      const d = shop.draftOfModel(found.model.name, found.model.src, String(m.sim.save.driver || '').slice(0, 40));
      shop.rebuild(d, await ready());
      bench(d, true);
      say('The orange arrow must point away from the nose. If it does not, change \u201cFront\u201d and \u201cTop\u201d. Then set weight and power, and save.');
    });
  }
  async function fileOf(id) {
    const file = id ? await loadCarFile(id) : shop.finish(draft);
    if (!file) throw new Error('That car is no longer stored in this browser.');
    return file;
  }
  const asFile = file => new File([JSON.stringify(file)], shop.carFileName(file.name), { type: 'application/json' });

  let hovering = false;
  const dropped = e => e.dataTransfer?.types?.includes('Files') && m.menu.open && !document.querySelector('dialog[open], #builder:not([hidden])');
  window.addEventListener('dragover', e => { if (!dropped(e)) return; e.preventDefault(); if (!hovering) { hovering = true; document.body.classList.add('dropping'); } });
  window.addEventListener('dragleave', e => { if (!e.relatedTarget) { hovering = false; document.body.classList.remove('dropping'); } });
  window.addEventListener('drop', e => { hovering = false; document.body.classList.remove('dropping'); if (dropped(e)) { e.preventDefault(); importFiles(e.dataTransfer.files); } });

  return {
    get draft() { return draft; }, get note() { return note; }, get pasted() { return pasted; }, set pasted(t) { pasted = t; },
    get canShare() { return !!navigator.canShare?.({ files: [new File(['{}'], 'car.json', { type: 'application/json' })] }); },
    said: say,
    /** The size of the car on the bench with the arrow before it, for the camera. */
    get size() { return onBench ? { len: draft.file.dims.len + 24, h: draft.file.dims.h } : undefined; },
    /** What the bar below the page says while a car is on the bench. */
    get bar() { return draft && { name: name(draft), line: draft.changed ? 'Not saved yet' : 'Saved', main: ['SAVE & DRIVE', () => save(true)], other: ['SAVE', () => save(false)] }; },
    /** The player's cars: [{ id, name, author, here: it is in this game's own storage }] */
    list: () => Object.values(cars.own).map(c => ({ id: c.uid, name: c.name, author: c.author, here: cars.kept.has(c.uid) })),
    games: () => Object.fromEntries(Object.entries(CARS).filter(([id]) => id !== 'mustang')),
    /** The page opens or closes. The car on the bench stays there. */
    show(on) { if (up === on) return; up = on; if (on && !draft) say(START); present(); },
    /** After a change that is only seen (paint), only written down (words), or needs the model again. */
    touch() { draft.changed = true; m.menu.bar(); }, dress() { this.touch(); stage.dress(m.sim, shop.lookOfDraft(draft)); }, repaint() { this.touch(); present(); },
    set: change => job('Building the car', async () => {
      const before = { ...draft.set };
      Object.assign(draft.set, change);
      try { shop.rebuild(draft, await ready()); } catch (e) { draft.set = before; throw e; }
      draft.changed = true;
      present();
      say('Done. Check that the arrow points away from the nose.');
    }),
    tuneInUse: () => Object.fromEntries(m.sim.tuning.sliders().map(s => [s.def.k, s.value])),
    importFiles, importText, save,
    async edit(id) {
      if (draft?.file.uid === id) { present(); return; }
      if (await mayGo()) await job('Opening the car', async () => {
        const d = shop.draftOfFile(await fileOf(id));
        d.file.look = { ...d.file.look, ...sanitizeLook(m.sim.save.lookBy?.[id]) };
        bench(d);
        say(cars.kept.has(id) ? `This is \u201c${name(d)}\u201d. SAVE changes the car in your garage.` : `This is \u201c${name(d)}\u201d from v4.8. What you save here is a copy: v4.8 keeps its own.`);
      });
    },
    async copy(id) {
      if (await mayGo()) await job('Copying the car', async () => {
        bench(shop.draftOfGame(await cars.load(id), m.sim.garage.published(id)), true);
        say('A copy of a car of the game. The maker of the 3D model stays named in it.');
      });
    },
    async close() { if (!await mayGo()) return; draft = null; present(); say(START); m.menu.redraw(); },
    exportFile: id => job('Making the file', async () => {
      const file = asFile(await fileOf(id)), a = el('a', { download: file.name, href: URL.createObjectURL(file) });
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      say(`Exported as ${file.name}. It opens in this game and in v4.8.`);
    }),
    async share(id) {
      try { await open(); const file = asFile(await fileOf(id)); await navigator.share({ files: [file], title: file.name }); say('Shared.'); } catch (e) { say(e.name === 'AbortError' ? 'Not shared.' : 'This device cannot share the file. Export it instead.', e.name !== 'AbortError'); }
      m.menu.redraw();
    },
    code: id => job('Making the code', async () => {
      const code = await carCode(await fileOf(id)), copied = await navigator.clipboard?.writeText(code).then(() => true, () => false), long = code.length > LONG;
      if (!long) pasted = code;
      if (long && !copied) throw new Error('The code of this car is too long to show. Export the car as a file instead.');
      say(`${copied ? 'The share code is copied' : 'Copy the share code from the text box below'}.${long ? ' It is long, because the 3D model is in it: most chat apps need the exported file instead.' : ''}`);
    }),
    async remove(id) {
      const car = cars.own[id], rest = await loadLive(id);
      if (!await ask({ title: `Delete \u201c${car.name}\u201d?`, detail: rest ? 'Your changes go, and the car from v4.8 comes back.' : Object.hasOwn(CARS, id) ? 'Your version goes, and the game\u2019s own car comes back.' : 'It cannot be undone. Export it first if you may want it again.', ok: 'DELETE', danger: true })) return;
      await job('Deleting', async () => {
        await dropCar(id);
        cars.kept.delete(id);
        cars.set(id, rest);
        m.rivals.forget();
        if (!cars.all[id]) for (const k of EVERYTHING) if (m.sim.save[k] && typeof m.sim.save[k] === 'object') delete m.sim.save[k][id];
        if (draft?.file.uid === id) draft.changed = true;
        await use(cars.all[choice.car] || choice.car === 'mustang' ? choice.car : 'mustang');
        say(`\u201c${car.name}\u201d is deleted.`);
      });
    },
  };
}
/** The settings of v4.8's car with this id, if there is one that can be read. */
async function loadLive(id) { try { const file = await loadCarFile(id, undefined, true); return file && !(file.pack?.id === 'online' && Object.hasOwn(CARS, id)) ? readCarFile(file).settings : undefined; } catch { return undefined; } }
