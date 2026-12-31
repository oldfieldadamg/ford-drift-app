// The Car Workshop's checks for tools/drive-next.mjs: a 3D model becomes a car that drives, v4.8 opens it, v4.8's cars stay as they are, every screen size.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { smallCar, toGlb } from '../app/test/own-cars.js';
import { SIZES, driving, faults, inMenu, press } from './drive-menu.mjs';

const WAIT = { timeout: 60000 }, root = fileURLToPath(new URL('..', import.meta.url));
const phone = { hasTouch: true, isMobile: true, userAgent: 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 Chrome/140.0 Mobile Safari/537.36' };
const NEXT = JSON.stringify({ seenVer: '7.0.1', opts: { a2hs: 1 } });
const said = page => page.textContent('#menu .said');
const says = (page, what) => page.waitForFunction(t => !document.querySelector('#menu.busy') && new RegExp(t).test(document.querySelector('#menu .said')?.textContent), what, WAIT).catch(async () => { throw new Error(`It should say ${what}, and says: ${await said(page)}`); });
const picture = (page, shots, name) => shots && page.screenshot({ path: path.join(shots, `workshop-${name}.png`) });
const model = () => ({ name: 'my_first-car.glb', mimeType: 'model/gltf-binary', buffer: toGlb(smallCar()) });
const carFile = () => JSON.parse(fs.readFileSync(path.join(root, 'cars/Cartoon_Sports_Car.drcar.json'), 'utf8'));

/** Opens the device's file picker with this button and picks files. */
async function pick(page, key, files) {
  const [chooser] = await Promise.all([page.waitForEvent('filechooser', WAIT), page.click(press(key))]);
  await chooser.setFiles(files);
}
/** Puts cars where v4.8 keeps them. */
const store = (page, cars) => page.evaluate(list => new Promise((done, fail) => {
  const r = indexedDB.open('ford_racing_drift', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('cars', { keyPath: 'uid' });
  r.onsuccess = () => { const t = r.result.transaction('cars', 'readwrite'); for (const c of list) t.objectStore('cars').put(c); t.oncomplete = () => { r.result.close(); done(); }; t.onerror = () => fail(t.error); };
}), cars);
const stored = (page, name) => page.evaluate(db => new Promise(done => { const r = indexedDB.open(db, 1); r.onsuccess = () => { const q = r.result.transaction('cars').objectStore('cars').getAll(); q.onsuccess = () => { r.result.close(); done(q.result); }; }; }), name);
async function open(tools, size, save = NEXT, more) {
  const { page, problems } = await tools.newPage(...size, more);
  await page.addInitScript(v => { if (location.protocol === 'http:' && !localStorage.getItem('ford_racing_drift_next')) localStorage.setItem('ford_racing_drift_next', v); }, save);
  await page.goto(`${tools.origin()}#test`);
  await inMenu(page);
  return { page, problems };
}
async function download(page, key) { const [d] = await Promise.all([page.waitForEvent('download', WAIT), page.click(press(key))]); return { name: d.suggestedFilename(), text: fs.readFileSync(await d.path(), 'utf8') }; }

/** A model from a 3D program: set up, saved, driven, exported, shared, opened in v4.8, deleted. */
async function fromModel(tools) {
  const { check, shots } = tools, { page, problems } = await open(tools, [1000, 600]);
  await page.click(press('page-garage'));
  await page.click(press('workshop'));
  await pick(page, 'w-model', model());
  await says(page, 'arrow');
  const made = await page.evaluate(() => { const { file, built } = game.workshop.draft; return [file.name, file.mesh.wheels.length, built.triangles, Math.round(file.dims.len)].join(); });
  check('a 3D model becomes a car with wheels', made === 'my first car,4,400,45', made);
  await page.fill(press('w-name'), 'First Car');
  await page.selectOption(press('w-fwd'), '-x');
  await says(page, 'Done');
  await page.click(press('w-turn'));
  await says(page, 'Done');
  await page.selectOption(press('w-up'), '+x');
  await says(page, 'same direction');
  const kept = await page.evaluate(() => [game.workshop.draft.set.up, document.querySelector('[data-key="w-up"]').value].join());
  await page.selectOption(press('w-mat-0'), 'chrome');
  await page.selectOption(press('w-mat-0'), 'paint');
  await page.locator(press('w-power')).fill('500');
  await page.locator(press('w-mass')).fill('1000');
  await page.selectOption(press('w-engine'), 'v10');
  await page.click(press('w-rev'));
  await picture(page, shots, 'page');
  await page.click(press('w-back'));
  const back = await page.evaluate(() => [game.shown.id, document.querySelector('#menu .carname').textContent].join());
  await page.click(press('workshop'));
  check('a wrong setting is taken back, and leaving the page keeps the car on the bench', kept === '+y,+y' && back === 'mustang,Ford Mustang Dark Horse SC' && await page.inputValue(press('w-name')) === 'First Car', `${kept}, ${back}`);

  await page.click(press('start'));
  await driving(page).catch(async e => { throw new Error(`${e.message.split('\n')[0]} ${await page.evaluate(() => document.querySelector('#menu .said')?.textContent)}`); });
  await page.evaluate(() => { game.sim.state.cd = 0.01; });
  await page.keyboard.down('KeyW');
  const moved = await page.waitForFunction(() => game.sim.state.sp * 0.22 > 20, null, WAIT).then(() => true, () => false);
  await page.keyboard.up('KeyW');
  const run = await page.evaluate(() => { const { car } = game.sim.state; return [car.name, Math.round(car.base.power), Math.round(car.base.mass), game.sim.save.car === car.id].join(); });
  check('it is saved and drives', moved && run === 'First Car,400,1000,true', run);
  await picture(page, shots, 'driving');
  await page.keyboard.press('Escape');
  await page.click('[data-do="menu"]');
  await page.click(press('page-garage'));
  await page.click(press('craft'));
  await page.click(press('w-close'));
  const id = await page.evaluate(() => game.sim.car.id), file = await download(page, `w-file-${id}`);
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.click(press(`w-code-${id}`));
  await says(page, 'share code is copied');
  const code = await page.evaluate(() => navigator.clipboard.readText());
  await page.waitForTimeout(300);
  const before = await page.evaluate(() => [localStorage.getItem('ford_racing_drift_next').includes(game.sim.car.id), localStorage.getItem('ford_racing_drift_v2')].join());
  check('nothing of it goes into the storage of v4.8', before === 'true,' && !(await page.evaluate(() => indexedDB.databases())).some(d => d.name === 'ford_racing_drift'), before);

  await page.goto('about:blank');
  await page.goto(`${tools.origin()}#test`);
  await inMenu(page);
  const again = await page.evaluate(() => [game.shown.id === game.sim.car.id, game.sim.garage.car.name].join());
  await page.click(press('page-garage'));
  await page.click(press('workshop'));
  await page.click(press(`w-del-${id}`));
  await page.click('dialog .danger');
  await says(page, 'deleted');
  const gone = await page.evaluate(() => [game.sim.car.id, game.shown.id, game.menu.open].join());
  await page.click(press('start'));
  await driving(page);
  check('it is there the next time, and can be deleted', again === 'true,First Car' && gone === 'mustang,mustang,true' && !(await stored(page, 'ford_racing_drift_next')).length, `${again}, then ${gone}`);
  check('no errors in the Workshop', !problems.length, problems.slice(0, 2).join(' | ') || 'none');
  await page.close();
  await Promise.all([inLiveGame(tools, file), shared(tools, code)]);
}

/** v4.8 opens what the new game exports. */
async function inLiveGame({ newPage, origin, check }, { name, text }) {
  const { page, problems } = await newPage(640, 360);
  await page.route(u => u.hostname !== '127.0.0.1' || u.pathname.startsWith('/cars'), route => route.abort());
  await page.goto(`${origin()}Ford_Racing_Drift_App_v4.8.html`);
  await page.waitForFunction(() => typeof v31ImportFiles === 'function' && typeof G !== 'undefined', null, WAIT); // eslint-disable-line no-undef
  const got = await page.evaluate(async ([n, t]) => { /* global v31ImportFiles, CARS, save, startSession, G */
    await v31ImportFiles([new File([t], n)]);
    const c = CARS[save.car];
    startSession();
    return [c.name, c.pkg.mesh.wheels.length, Math.round(c.base.power), c.pkg.sound.preset, G.car.id === c.id].join();
  }, [name, text]);
  const own = problems.filter(t => !/ERR_FAILED|404/.test(t));
  check('v4.8 opens and drives the exported file', got === 'First Car,4,400,v10,true' && !own.length, own[0] || got);
  await page.close();
}
async function shared({ newPage, origin, check }, code) {
  const { page, problems } = await newPage(1000, 600);
  await page.goto(`${origin()}#frd=${code}`);
  await says(page, 'in your garage').catch(e => problems.push(e.message));
  const list = await page.locator('.owntrack b').allTextContents();
  await page.click(press('w-back'));
  await page.click(press('page-drive'));
  await page.click(press('build'));
  await page.fill(press('b-text'), code);
  await page.click(press('b-import'));
  await page.waitForSelector('dialog[open]', WAIT);
  const asked = await page.textContent('dialog strong');
  await page.click('dialog >> text=KEEP MINE');
  await says(page, 'Nothing was imported').catch(e => problems.push(e.message));
  check('a share code opens from a link and from the Track Builder', list.join() === 'First Car' && /already have First Car/.test(asked) && !problems.length, problems[0] || `${list.join()}. ${asked}`);
  await page.close();
}

/** A player with cars from v4.8 changes one: a copy, and v4.8 keeps its own. A heavy car file gets lighter. */
async function fromLive(tools) {
  const { check, shots } = tools, { page, problems } = await open(tools, [1000, 640], JSON.stringify({ ...JSON.parse(NEXT), car: 'mine', tuneBy: { mine: { power: 300 } }, lookBy: { mine: { stripe: 'lemans' } } })), car = carFile();
  await store(page, [{ ...car, uid: 'mine', name: 'My car', pack: undefined }, { ...car, uid: 'second', name: 'Second car', pack: undefined }]);
  await page.goto('about:blank');
  await page.goto(`${tools.origin()}#test`);
  await inMenu(page);
  const old = JSON.stringify(await stored(page, 'ford_racing_drift'));
  await page.click(press('page-garage'));
  await page.waitForSelector(press('car-mine'), { ...WAIT, state: 'attached' }); // the garage is loaded when it is opened
  await page.evaluate(k => document.querySelector(k).click(), press('car-mine'));
  await page.waitForFunction(() => game.shown.id === 'mine' && !document.querySelector('#menu.busy'), null, WAIT);
  await page.click(press('craft'));
  await says(page, 'from v4.8');
  const stripes = await page.evaluate(() => game.workshop.draft.file.look.stripe);
  await page.fill(press('w-name'), 'My better car');
  await page.locator(press('w-mass')).fill('900');
  await page.click(press('resume'));
  await says(page, 'is saved');
  await picture(page, shots, 'editing');
  const [next, live, tune] = [await stored(page, 'ford_racing_drift_next'), JSON.stringify(await stored(page, 'ford_racing_drift')), await page.evaluate(() => [Math.round(game.sim.params.mass), game.sim.save.tuneBy.mine?.power].join())];
  check('a car from v4.8 is changed as a copy', next.length === 1 && next[0].name === 'My better car' && next[0].bin === car.bin && next[0].look.stripe === 'lemans' && stripes === 'lemans' && live === old && tune === '900,', `${next.map(c => c.name).join()}, ${tune}`);
  await page.click(press('w-close'));
  await page.click(press('w-del-mine'));
  await page.click('dialog .danger');
  await says(page, 'deleted');
  const back = await page.locator('.owntrack').allTextContents(), buttons = await page.locator('.owntrack >> text=DELETE').count();
  check('deleting the copy brings the one from v4.8 back', /My car.*from v4\.8/.test(back[0]) && back.length === 2 && buttons === 0 && await page.evaluate(() => game.shown.id) === 'mine', back.map(t => t.slice(0, 40)).join(' | '));

  await page.selectOption(press('w-from'), 'ford_gt_2017');
  await page.click(press('w-copy'));
  await says(page, 'copy of a car');
  await page.click(press('resume'));
  await says(page, 'is saved');
  const gt = await page.evaluate(() => { const p = game.sim.garage.performance(); return [game.sim.garage.car.name, p.real, /647/.test(p.about)].join(); });
  check('a car of the game is the start of an own one', gt === 'My Ford GT (2017),true,true', gt);
  const race = await page.evaluate(() => game.open({ car: game.sim.car.id, track: 'fair', mode: 'race', weather: { sky: 'clear', tod: 'day' } }).then(() => { game.pause(true); const m = game.look(0.1); return [game.sim.state.bots.length, m.triangles]; }));
  check('and races', race[0] > 0 && race[1] < 520000, `${race[0]} others, ${race[1].toLocaleString()} triangles`);
  await page.evaluate(() => game.toMenu('workshop'));
  await page.click(press('w-close'));
  await pick(page, 'w-file', path.join(root, 'cars/Ford_F-150_Raptor_R.drcar.json')); // 147,344 triangles
  await says(page, 'in your garage');
  const heavy = (await stored(page, 'ford_racing_drift_next')).find(c => /Raptor/.test(c.name)), now = heavy?.mesh.parts.reduce((n, p) => n + p.t, 0);
  check('a heavy car file is made lighter', /made lighter/.test(await said(page)) && now < 110000 && heavy.mesh.wheels.length === 4, `${now?.toLocaleString()} triangles, ${await said(page)}`);
  await pick(page, 'w-model', { name: 'broken.glb', mimeType: 'model/gltf-binary', buffer: Buffer.from('nothing') });
  await says(page, 'not a 3D model');
  check('no errors with cars from v4.8', !problems.length, problems.slice(0, 2).join(' | ') || 'none');
  await page.close();
}

/** By keys only: into the Workshop, a copy of a car, a change, save, and back. */
async function byKeys(tools) {
  const { page, problems } = await open(tools, [900, 500]);
  await page.evaluate(() => game.menu.show('garage')); await page.waitForSelector(press('part-cars')); await page.evaluate(() => game.menu.reveal('workshop'));
  await page.keyboard.press('Enter');
  await page.waitForSelector(press('w-copy'));
  const to = async key => { for (let i = 0; i < 60; i++) { if (await page.evaluate(k => document.activeElement?.dataset.key === k, key)) return true; await page.keyboard.press('ArrowDown'); } return false; };
  const found = [await to('w-from')];
  for (const key of ['Enter', 'ArrowDown', 'Enter']) await page.keyboard.press(key); // another car from the list
  found.push(await to('w-copy'));
  await page.keyboard.press('Enter');
  await says(page, 'copy of a car');
  found.push(await to('w-power'));
  const before = await page.evaluate(() => game.workshop.draft.file.base.power);
  await page.keyboard.press('ArrowRight');
  const after = await page.evaluate(() => [game.workshop.draft.file.base.power, document.activeElement.dataset.key]);
  await page.keyboard.press('Escape');
  const at = await page.evaluate(() => document.querySelector('#menu .page').className);
  tools.check('the Workshop works with the keys alone', found.every(Boolean) && after[0] > before && after[1] === 'w-power' && at === 'page garage' && !problems.length, problems[0] || `${found.join()}, ${before} to ${after.join()}, ${at}`);
  await page.close();
}

/** Both faces of the page at every size, with everything they can show. */
async function fits(tools) {
  const car = { ...carFile(), uid: 'mine', name: 'A car with a very long name indeed 40 chr', author: 'Somebody', pack: undefined }, silence = Buffer.alloc(44 + 8000);
  silence.write('RIFF');
  silence.writeUInt32LE(8036, 4);
  silence.write('WAVEfmt ', 8);
  [[16, 16], [22050, 24], [44100, 28], [8000, 40]].forEach(([v, at]) => silence.writeUInt32LE(v, at));
  [[1, 20], [1, 22], [2, 32], [16, 34]].forEach(([v, at]) => silence.writeUInt16LE(v, at));
  silence.write('data', 36);
  const left = Object.entries(SIZES), one = async ([name, size]) => {
    const { page, problems } = await open(tools, size, NEXT, name === 'desktop' ? {} : phone), bad = [];
    await store(page, [car]);
    await page.goto('about:blank');
    await page.goto(`${tools.origin()}#test`);
    await inMenu(page);
    await page.evaluate(() => game.menu.show('workshop'));
    for (const face of ['start', 'bench']) {
      if (face === 'bench') {
        await pick(page, 'w-model', model());
        await says(page, 'arrow');
        await pick(page, 'w-loops', ['on_1000.wav', 'a recording with a long name off_7000.wav'].map(n => ({ name: n, mimeType: 'audio/wav', buffer: silence })));
        await says(page, '2 recordings added');
        await page.click(press('w-more'));
      }
      const pages = await page.evaluate(() => { const p = document.querySelector('#menu .page'); return Math.ceil(p.scrollHeight / p.clientHeight); });
      for (let i = 0; i < pages; i++) {
        await page.evaluate(k => { const p = document.querySelector('#menu .page'); p.scrollTop = k * p.clientHeight; }, i);
        bad.push(...(await page.evaluate(faults, '#menu')).map(t => `${face}: ${t}`));
        if (i < 5) await picture(page, tools.shots, `${name}-${face}-${i}`.replaceAll(' ', '-'));
      }
    }
    const seen = await page.evaluate(() => { const r = document.querySelector('#menu .view').getBoundingClientRect(); return Math.min(r.width, r.height); });
    if (seen < 100) bad.push(`the car has only ${Math.round(seen)} px`);
    tools.check(`the Workshop fits: ${name}`, !bad.length && !problems.length, bad.length ? `${bad.length} faults, such as ${[...new Set(bad)].slice(0, 4).join(' | ')}` : problems[0] || 'with and without a car');
    await page.close();
  };
  await Promise.all([1, 2].map(async () => { while (left.length) await one(left.shift()); })); // two at once: each draws the tuner shop, and five of them run out of time
}

/** tools: { newPage, origin, check, shots } from drive-next.mjs. --only=fromModel runs one of them. */
export async function workshopChecks(tools) {
  if (tools.shots) fs.mkdirSync(tools.shots, { recursive: true });
  const only = process.argv.find(a => a.startsWith('--only='))?.slice(7), part = async f => { if (!only || f.name === only) await f(tools).catch(e => tools.check(`Workshop, ${f.name}`, false, e.message.split('\n').slice(0, 3).join(' '))); };
  await Promise.all([part(fromModel), part(fromLive), part(byKeys)]);
  await part(fits);
}
