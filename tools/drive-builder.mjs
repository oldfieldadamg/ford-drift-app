// The Track Builder's checks for tools/drive-next.mjs: tracks from v4.8, drawing by mouse and by thumb, test drives, shared links, the map without a connection.
import fs from 'node:fs';
import path from 'node:path';
import { SIZES, driving, faults, inMenu, press } from './drive-menu.mjs';

const WAIT = { timeout: 60000 };
const { tracks } = JSON.parse(fs.readFileSync(new URL('../app/test/live/tracks.json', import.meta.url), 'utf8'));
const specOf = id => tracks[id].spec;
const phone = { hasTouch: true, isMobile: true, userAgent: 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 Chrome/140.0 Mobile Safari/537.36' };
const quiet = list => list.filter(t => !/ERR_FAILED|ERR_BLOCKED/.test(t)); // the map's requests that were stopped on purpose
const drawing = async page => (await page.waitForFunction(() => game.builder.sketch, null, WAIT)) && page.evaluate(() => { const { snapshot, name } = game.builder.sketch; return [name, snapshot().replace(/\d+\.\d+/g, n => Math.round(n * 10) / 10)].join(); });
const hint = page => page.textContent('#builder .hint');
const picture = (page, shots, name) => shots && page.screenshot({ path: path.join(shots, `builder-${name}.png`) });

/** Where a point of the drawing (900 x 600) is on the screen. */
async function onPaper(page) {
  const b = await page.locator('#builder canvas').boundingBox(), k = Math.min(b.width / 900, b.height / 600);
  return ([x, y]) => [b.x + (b.width - 900 * k) / 2 + x * k, b.y + (b.height - 600 * k) / 2 + y * k];
}
const oval = (n, rx = 300, ry = 190) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return [450 + rx * Math.cos(a) * (1 + 0.12 * Math.sin(3 * a)), 300 + ry * Math.sin(a)]; });

/** A player with tracks from v4.8 drives one, builds one with the mouse, tests it, saves it, changes it and deletes it. */
async function byMouse({ newPage, origin, check, shots }) {
  const { page, problems } = await newPage(1280, 720), live = JSON.stringify({ credits: 900, car: 'mustang', track: 'owncircuit', gm: { mode: 'drift' }, custom: { owncircuit: specOf('owncircuit'), broken: { name: 'Half a track', theme: 'fair', raw: [[1, 2]], opts: {} }, odd: null } });
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('ford_racing_drift_next')));
  await page.addInitScript(v => { if (location.protocol === 'http:' && !localStorage.getItem('ford_racing_drift_v2')) localStorage.setItem('ford_racing_drift_v2', v); }, live);
  await page.goto(`${origin()}#test`);
  await inMenu(page);
  await page.waitForSelector('dialog[open]');
  await page.keyboard.press('Escape');
  const cards = await page.evaluate(() => [game.choice.track, !!document.querySelector('[data-key="track-owncircuit"] svg path'), document.querySelectorAll('.track.broken').length, document.querySelector('.track.broken')?.textContent].join());
  check('tracks from v4.8 are on the DRIVE page, broken ones say why', /^owncircuit,true,2,Half a track/.test(cards), cards);
  await page.click(press('start'));
  await driving(page);
  const most = await page.evaluate(() => { game.pause(true); const v = Array.from({ length: 16 }, (_, i) => game.look(i / 16)); return [game.sim.state.track, Math.max(...v.map(x => x.draws)), Math.max(...v.map(x => x.triangles))]; });
  check('a track from v4.8 drives, within the budget', most[0] === 'owncircuit' && most[1] < 230 && most[2] < 520000, `${most[1]} draws, ${most[2].toLocaleString()} triangles`);
  await picture(page, shots, 'driving');
  await page.click('[data-do="menu"]');

  await page.click(press('build'));
  await page.waitForSelector('#builder:not([hidden])');
  const at = await onPaper(page), line = [...oval(60), oval(60)[0]].map(at);
  await page.mouse.move(...line[0]);
  await page.mouse.down();
  for (const p of line) await page.mouse.move(...p);
  await page.mouse.up();
  await page.waitForFunction(() => game.builder.sketch.good, null, WAIT);
  await page.fill(press('b-name'), 'Mouse Ring');
  await page.selectOption(press('b-mode'), 'jump');
  const road = await page.evaluate(() => { const l = game.builder.sketch.line(); return l[Math.floor(l.length * 0.6)]; });
  await page.mouse.click(...at(road));
  await page.selectOption(press('b-mode'), 'hills');
  await page.mouse.move(...at([700, 200]));
  await page.mouse.down();
  await page.mouse.move(...at([640, 180]), { steps: 6 });
  await page.mouse.up();
  await page.waitForTimeout(300);
  await picture(page, shots, 'page');
  const drawn = await drawing(page), made = await page.evaluate(() => [game.builder.sketch.jumps.length, !!game.builder.sketch.hills, game.builder.sketch.pts.length]);
  check('a track is drawn with the mouse, with a jump and a hill', made[0] === 1 && made[1] && made[2] >= 6, `${made[2]} points`);

  await page.click(press('b-test'));
  await driving(page);
  await page.evaluate(() => { game.sim.state.cd = 0.01; });
  await page.keyboard.down('KeyW');
  const moved = await page.waitForFunction(() => game.sim.state.sp * 0.22 > 20, null, WAIT).then(() => true, () => false);
  await page.keyboard.up('KeyW');
  await page.waitForTimeout(300);
  const during = await saved();
  await page.keyboard.press('Escape');
  const names = await page.evaluate(() => [...document.querySelectorAll('#shade button')].map(b => b.dataset.do).join());
  await page.click('[data-do="builder"]');
  const after = await page.evaluate(() => [game.builder.open, game.choice.track, game.sim.save.track].join());
  check('a test drive, and back to the same drawing', moved && names.endsWith('report,builder') && after === 'true,owncircuit,owncircuit' && await drawing(page) === drawn, after);
  check('nothing of a test drive is saved', during.track === 'owncircuit' && !JSON.stringify(during).includes('__test') && !Object.keys(during.custom).some(k => k.startsWith('c')), `${Object.keys(during.custom).length} tracks`);

  await page.click(press('b-save'));
  await page.waitForFunction(() => /^Saved/.test(document.querySelector('#builder .hint').textContent));
  await page.click(press('b-back'));
  const id = await page.evaluate(() => Object.keys(game.sim.tracks.good).find(k => k !== 'owncircuit'));
  await page.selectOption(press('track-filter'), 'mine');
  await page.click(press(`track-${id}`));
  await page.click(press('start'));
  await driving(page);
  const mine = await page.evaluate(() => game.sim.state.track);
  await page.keyboard.press('Escape');
  await page.click('[data-do="menu"]');
  await page.click(press('edit'));
  await page.waitForFunction(() => /as you left it/.test(document.querySelector('#builder .hint').textContent));
  await page.selectOption(press('b-surf'), 'dirt');
  await page.click(press('b-save'));
  await page.waitForFunction(() => /^Saved/.test(document.querySelector('#builder .hint').textContent), null, WAIT);
  await page.waitForTimeout(300);
  const s = await saved();
  check('it is saved, driven, changed and saved again', mine === id && s.custom[id]?.name === 'Mouse Ring' && s.custom[id].opts.surf === 'dirt' && s.custom[id].theme === 'dirt' && Object.keys(s.custom).length === 4, `${s.custom[id]?.name}, ${s.custom[id]?.opts.surf}`);
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.click(press('b-link'));
  await page.waitForFunction(() => document.querySelector('[data-key="b-text"]').value.includes('#frd=FRD1:T:'));
  const link = await page.inputValue(press('b-text'));
  await page.click(press('b-test'));
  await driving(page);
  await page.evaluate(l => { location.hash = new URL(l).hash; }, link);
  await page.waitForFunction(() => /imported/.test(document.querySelector('#builder .hint').textContent), null, WAIT);
  await page.click(press('b-test'));
  const again = await driving(page).then(() => true, () => false);
  if (again) { await page.keyboard.press('Escape'); await page.click('[data-do="builder"]'); }
  check('a shared link in the middle of a test drive leaves TEST DRIVE working', again, again);
  await page.click(press(`b-del-${id}`));
  await page.click('dialog .danger');
  await page.waitForFunction(() => /deleted/.test(document.querySelector('#builder .hint').textContent), null, WAIT);
  await page.click(press('b-back'));
  await page.waitForTimeout(300);
  const left = await saved();
  check('deleting the picked track leaves a menu that works, in the same half', !left.custom[id] && left.track === 'offroad' && await page.textContent(press('start')) === 'START' && await page.evaluate(() => localStorage.getItem('ford_racing_drift_v2')) === live, left.track);
  check('no errors in the Track Builder', !problems.length, problems.slice(0, 2).join(' | ') || 'none');
  await page.close();
  await shared(link, { newPage, check });
}

async function shared(link, { newPage, check }) {
  const { page, problems } = await newPage(1000, 600);
  await page.goto(link);
  await page.waitForFunction(() => /imported/.test(document.querySelector('#builder .hint')?.textContent), null, WAIT).catch(() => {});
  const seen = await page.evaluate(() => [document.querySelector('[data-key="b-name"]')?.value, document.querySelector('[data-key="b-test"]')?.disabled, location.hash].join());
  check('a shared link opens in the builder', seen === 'Mouse Ring,false,' && !problems.length, problems[0] || seen);
  await page.close();
}

/** Point by point on a phone, both ways up, then a drive with the thumb, and the drawing is there after a reload. */
async function byThumb({ newPage, origin, check, shots }) {
  const { page, problems } = await newPage(844, 390, phone);
  await page.addInitScript(() => { if (location.protocol === 'http:' && !localStorage.getItem('ford_racing_drift_next')) localStorage.setItem('ford_racing_drift_next', JSON.stringify({ seenVer: '7.1', opts: { steerMode: 'stick', a2hs: 1 } })); });
  await page.goto(`${origin()}#test`);
  await inMenu(page);
  await page.tap(press('build'));
  await page.selectOption(press('b-mode'), 'click');
  let at = await onPaper(page);
  const points = oval(8);
  for (const p of points.slice(0, 4)) { await page.touchscreen.tap(...at(p)); await page.waitForTimeout(60); }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(200);
  at = await onPaper(page);
  for (const p of points.slice(4)) { await page.touchscreen.tap(...at(p)); await page.waitForTimeout(60); }
  await page.touchscreen.tap(...at(points[0]));
  const closed = await page.waitForFunction(() => game.builder.sketch.good, null, { timeout: 10000 }).then(() => true, () => false);
  const wire = await page.context().newCDPSession(page), touch = (type, p) => wire.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [{ x: p[0], y: p[1], id: 1 }] : [] });
  await touch('touchStart', at(points[2]));
  await touch('touchMove', at([points[2][0], points[2][1] - 30]));
  await touch('touchMove', at([points[2][0], points[2][1] - 60]));
  await touch('touchEnd');
  const pulled = await page.evaluate(() => game.builder.sketch.pts[2][1]);
  await picture(page, shots, 'phone');
  check('a track is tapped out on a phone, and a point dragged', closed && Math.abs(pulled - points[2][1] + 60) < 6, `${await page.evaluate(() => game.builder.sketch.pts.length)} points`);
  await page.setViewportSize({ width: 844, height: 390 });
  const drawn = await drawing(page);
  await page.tap(press('b-test'));
  await driving(page);
  await page.evaluate(() => { game.sim.state.cd = 0.01; });
  await page.waitForFunction(() => document.fullscreenElement, null, { timeout: 10000 }).then(() => page.evaluate(() => document.exitFullscreen()), () => {}); // its change of size builds the controls again
  await page.waitForTimeout(400);
  const gas = await page.locator('.tbar').boundingBox();
  await touch('touchStart', [gas.x + gas.width / 2, gas.y + 20]);
  const moved = await page.waitForFunction(() => game.sim.state.sp * 0.22 > 20, null, WAIT).then(() => true, () => false);
  await touch('touchEnd');
  await page.tap('[data-do="pause"]');
  await page.tap('[data-do="builder"]');
  check('a test drive with the thumb, and back', moved && await drawing(page) === drawn, moved);
  await page.goto('about:blank');
  await page.goto(`${origin()}#test`);
  await inMenu(page);
  await page.tap(press('build'));
  const kept = await drawing(page);
  check('an unsaved drawing is still there the next time', kept === drawn && !problems.length, problems[0] || await hint(page));
  await page.close();
}

/** The map without a connection says so; with one, a picture of it is traced. */
async function map({ newPage, origin, check, shots }) {
  const { page, problems } = await newPage(1000, 640), asked = [];
  let online = false;
  await page.route(u => u.hostname !== '127.0.0.1', async route => {
    asked.push(new URL(route.request().url()).hostname);
    if (!online) { await route.abort(); return; }
    await route.fulfill({ contentType: 'image/svg+xml', headers: { 'access-control-allow-origin': '*' }, body: '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><rect width="256" height="256" fill="#3c5a32"/><circle cx="128" cy="128" r="70" fill="none" stroke="#777" stroke-width="16"/></svg>' });
  });
  await page.addInitScript(() => localStorage.setItem('ford_racing_drift_next', JSON.stringify({ seenVer: '7.1' })));
  await page.goto(`${origin()}#test`);
  await inMenu(page);
  await page.click(press('build'));
  await page.waitForTimeout(300);
  const before = asked.length;
  await page.click(press('b-map'));
  const said = await page.waitForFunction(() => /could not be loaded/.test(document.querySelector('.map .note').textContent), null, WAIT).then(() => true, () => false);
  await page.fill(press('map-q'), 'Suzuka');
  await page.click('dialog >> text=FIND');
  await page.waitForFunction(() => /did not answer/.test(document.querySelector('.map .note').textContent), null, WAIT);
  await page.click('dialog >> text=CANCEL');
  check('nothing outside is asked before the map is opened, and without a connection it says so', !before && said && asked.length > 0, `${asked.length} requests`);
  online = true;
  await page.click(press('b-map'));
  await page.fill(press('map-q'), '36.37, 140.93');
  await page.click('dialog >> text=FIND');
  for (let i = 0; i < 4; i++) await page.click('dialog [aria-label="Zoom in"]');
  await page.waitForTimeout(700);
  await picture(page, shots, 'map');
  await page.click(press('map-use'));
  await page.waitForFunction(() => !document.querySelector('dialog[open]'), null, WAIT);
  await page.click(press('b-trace'));
  const spot = await page.evaluate(() => { // a grey pixel of the road, away from the edges
    const c = document.querySelector('#builder canvas'), k = c.width / 900, d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
    for (let y = 250; y < 500; y += 3) for (let x = 250; x < 650; x += 3) { const grey = (dx, dy) => { const i = (Math.round((y + dy) * k) * c.width + Math.round((x + dx) * k)) * 4; return Math.abs(d[i] - d[i + 1]) < 12 && d[i] > 60; }; if (grey(0, 0) && grey(4, 0) && grey(-4, 0) && grey(0, 4) && grey(0, -4)) return [x, y]; }
    return null;
  });
  if (spot) await page.mouse.click(...(await onPaper(page))(spot));
  await page.waitForTimeout(500);
  const got = await page.evaluate(() => [game.builder.sketch.pts.length, game.builder.sketch.mpp]);
  check('a view of the map is put behind the drawing and traced', got[0] >= 4 && got[1] > 0 && !quiet(problems).length, quiet(problems)[0] || `${got[0]} points, ${got[1]?.toFixed(2)} m per unit, ${await hint(page)}`);
  await page.close();
}

/** Dirt is for trucks: a test drive of a dirt track takes one, and afterwards everything is as it was. */
async function truck({ newPage, origin, check }) {
  const { page, problems } = await newPage(640, 360);
  await page.addInitScript(v => localStorage.setItem('ford_racing_drift_next', v), JSON.stringify({ seenVer: '7.1', car: 'redbull_rb22_2026', track: 'depot', home: 'motorland', custom: { owndirt: specOf('owndirt') } }));
  await page.goto(`${origin()}#test`);
  await inMenu(page);
  await page.evaluate(() => game.builder.show({ id: 'owndirt' }));
  await page.waitForFunction(() => /^Opened/.test(document.querySelector('#builder .hint').textContent));
  await page.click(press('b-test'));
  await driving(page);
  const said = await page.evaluate(() => game.sim.car.id);
  await page.keyboard.press('Escape');
  await page.click('[data-do="builder"]');
  await page.click(press('b-back'));
  await page.waitForFunction(() => game.choice.car === 'redbull_rb22_2026' && !document.querySelector('#menu.busy'), null, WAIT);
  await page.evaluate(() => { document.querySelector('[data-key="track-depot"]').click(); });
  await page.waitForFunction(() => JSON.parse(localStorage.getItem('ford_racing_drift_next')).track === 'depot', null, { timeout: 10000 }).catch(() => {}); // it is written now and then
  const s = await page.evaluate(() => { const { track, car } = JSON.parse(localStorage.getItem('ford_racing_drift_next')); return `${car} on ${track}`; });
  check('a dirt track is tested in a truck, and then everything is as it was', said === 'ford_bronco_4dr_2022' && s === 'redbull_rb22_2026 on depot' && !problems.length, problems[0] || `${said}, then ${s}`);
  await page.close();
}

/** Every way of working at every size, with everything the page can show. */
async function fits({ newPage, origin, check, shots }) {
  for (const [name, [width, height]] of Object.entries(SIZES)) { // one after the other: five at once are too slow without a graphics card
    const { page, problems } = await newPage(width, height, name === 'desktop' ? {} : phone), bad = [];
    await page.addInitScript(v => localStorage.setItem('ford_racing_drift_next', v), JSON.stringify({ seenVer: '7.1', opts: { a2hs: 1 }, custom: { owndirt: specOf('owndirt'), ownstage: { ...specOf('ownstage'), name: 'A very long name for a mountain stage' }, broken: { name: 'Half', raw: [] } } }));
    await page.goto(`${origin()}#test`);
    await inMenu(page);
    await page.evaluate(() => game.builder.show({ id: 'ownstage' }));
    await page.waitForFunction(() => /^Opened/.test(document.querySelector('#builder .hint').textContent));
    for (const mode of ['free', 'click', 'branch', 'jump', 'hills']) {
      await page.selectOption(press('b-mode'), mode);
      await page.waitForFunction(m => document.querySelector('#builder .brush').hidden === (m !== 'hills') && document.querySelector('[data-key="b-cut"]').hidden === (m !== 'click'), mode, WAIT);
      const found = await page.evaluate(faults, '#builder'), paper = await page.evaluate(() => { const r = document.querySelector('#builder canvas').getBoundingClientRect(); return Math.min(r.width / 900, r.height / 600); });
      bad.push(...found.map(t => `${mode}: ${t}`));
      if (paper < (mode === 'hills' ? 0.3 : 0.37)) bad.push(`${mode}: the drawing is only ${Math.round(paper * 900)} px wide`);
      const covered = await page.evaluate(() => { const r = document.querySelector('#builder canvas').getBoundingClientRect(); return [[0.1, 0.1], [0.5, 0.5], [0.9, 0.9]].some(([x, y]) => document.elementFromPoint(r.left + r.width * x, r.top + r.height * y)?.tagName !== 'CANVAS'); });
      if (covered) bad.push(`${mode}: something lies on the drawing`);
      await picture(page, shots, `${name}-${mode}`.replaceAll(' ', '-'));
    }
    check(`the builder fits: ${name}`, !bad.length && !problems.length, bad.length ? `${bad.length} faults, such as ${bad.slice(0, 3).join(' | ')}` : problems[0] || '5 ways of working');
    await page.close();
  }
}

/** tools: { newPage, origin, check, shots } from drive-next.mjs. */
/** --only=byMouse runs one of them. */
/** The scenery of the mountain roads is a file of its own, which a player's track can ask for too. */
async function mountain({ newPage, origin, check, shots }) {
  const { page, problems } = await newPage(1280, 720);
  await page.addInitScript(v => localStorage.setItem('ford_racing_drift_next', v), JSON.stringify({ seenVer: '7.1', opts: { a2hs: 1 }, car: 'mustang', track: 'owncircuit', gm: { mode: 'drift' }, sides: { side: 'road' }, custom: { owncircuit: { ...specOf('owncircuit'), theme: 'touge' } } }));
  await page.goto(`${origin()}#test`);
  await inMenu(page);
  await page.click(press('start'));
  await driving(page);
  const [track, triangles] = await page.evaluate(() => { game.pause(true); return [game.sim.state.track, Math.max(...[0, 1, 2, 3].map(i => game.look(i / 4).triangles))]; });
  await picture(page, shots, 'mountain');
  check("a player's track with mountain scenery drives", track === 'owncircuit' && triangles > 100000 && !problems.length, `${triangles.toLocaleString()} triangles; ${problems.join('; ') || 'no errors'}`);
  await page.close();
}

export async function builderChecks(tools) {
  if (tools.shots) fs.mkdirSync(tools.shots, { recursive: true });
  const only = process.argv.find(a => a.startsWith('--only='))?.slice(7), part = async f => { if (!only || f.name === only) await f(tools).catch(e => tools.check(`builder, ${f.name}`, false, e.message.split('\n').slice(0, 3).join(' '))); };
  await Promise.all([part(byMouse), part(byThumb), part(map).then(() => part(truck)).then(() => part(mountain)).then(() => part(fits))]);
}
