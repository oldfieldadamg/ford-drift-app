// The sound's checks for tools/drive-next.mjs. An analyser listens behind the volume control, so "silent" means that nothing comes out.
import fs from 'node:fs';
import path from 'node:path';
import { inMenu } from './drive-menu.mjs';

const WAIT = { timeout: 15000, polling: 50 };
const now = page => page.evaluate(() => { const { sound, radio, music } = game.sounds; return { ...sound.state, station: radio.station, song: radio.now?.file, source: music.source, playing: !radio.audio.paused, title: music.about?.title }; });
/** The loudest sample of the last `secs` seconds. */
const loudest = (page, secs = 0.6) => page.evaluate(async s => {
  const { ctx, master } = game.sounds.sound;
  if (!window.ear) { window.ear = ctx.createAnalyser(); ear.fftSize = 8192; master.connect(ear); }
  const d = new Float32Array(ear.fftSize), end = performance.now() + s * 1000;
  let most = 0;
  while (performance.now() < end) { await new Promise(r => setTimeout(r, 40)); ear.getFloatTimeDomainData(d); for (const v of d) most = Math.max(most, Math.abs(v)); }
  return most;
}, secs);
const until = (page, f, arg) => page.waitForFunction(f, arg, WAIT).then(() => true, () => false);
const there = (page, f = () => window.game?.sim?.state) => page.waitForFunction(f, null, { timeout: 90000, polling: 50 }); // three games side by side need 45 s here before the first one runs
const started = page => until(page, () => !game.menu.open && !game.paused && game.sounds.sound.state.ready);

export async function soundChecks({ newPage, origin, check, shots }) {
  await visit({ newPage, origin, check, shots }); // alone: beside three other pages this software renderer is too slow to fetch a song in 15 s
  await Promise.all([stations, staging, broken].map(f => f({ newPage, origin, check, shots })));
  await background({ newPage, origin, check });
  await engines({ newPage, origin, check }); // alone: the simulation needs a free processor
}

/** From the first tap to the pause panel. */
async function visit({ newPage, origin, check, shots }) {
  const { page, problems } = await newPage(960, 540);
  await page.goto(`${origin()}#test`);
  await inMenu(page);
  const before = await now(page);
  await page.click('[data-key="page-garage"]');
  const lounge = await until(page, () => game.sounds.radio.audio.currentTime > 0.3), menu = await now(page);
  check('sound starts with the first tap, with the lounge in the menu', !before.context && lounge && menu.context === 'running' && menu.station === 'lobby', `${menu.title} on ${menu.station}${lounge ? '' : ', never heard'}, ${before.context || 'no sound'} before, ${menu.context} after`);
  if (shots) await page.screenshot({ path: path.join(shots, 'song-card-menu.png') });
  await page.evaluate(() => { game.sounds.set('menuMusic', false); });
  await page.waitForTimeout(1800);
  const quiet = await loudest(page);
  await page.click('[data-key="engine"]');
  await until(page, () => game.sounds.sound.revs.rpm > 6000);
  const revved = await loudest(page, 1), rest = await until(page, () => !game.sounds.sound.state.open);
  await page.waitForTimeout(500);
  check('the garage plays the engine', quiet < 1e-3 && revved > 0.05 && rest && await loudest(page) < 1e-3, `${quiet.toFixed(4)} before, ${revved.toFixed(2)} at full gas`);

  await page.evaluate(() => { game.sounds.set('musicOn', false); });
  await page.click('[data-key="start"]');
  await started(page);
  await page.keyboard.down('KeyW');
  const free = await until(page, () => game.sim.state.cd > 0 && game.sounds.sound.revs.rpm > 5000), engine = await loudest(page);
  await until(page, () => game.sim.state.sp * 0.22 > 40);
  await page.keyboard.up('KeyW');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(500);
  const paused = await loudest(page);
  check('the engine is heard in a run and silent while paused', free && engine > 0.05 && paused < 1e-3, `${engine.toFixed(2)}, then ${paused.toFixed(4)}`);

  await page.click('[data-do="radio"]');
  await page.click('[data-key="r-on"]');
  const drift = await until(page, () => game.sounds.radio.station === 'drift' && game.sounds.radio.audio.currentTime > 0.2);
  if (shots) await page.screenshot({ path: path.join(shots, 'radio-panel.png') });
  const songs = await page.locator('.songs button').count();
  await page.locator('.songs button').nth(3).click();
  const picked = await until(page, () => document.querySelectorAll('.songs button')[3].getAttribute('aria-pressed') === 'true');
  await page.selectOption('[data-key="r-station"]', 'synth');
  const synth = (await now(page)).source;
  await page.waitForTimeout(700);
  const eurobeat = await loudest(page);
  await page.selectOption('[data-key="r-station"]', 'auto');
  await page.click('[data-key="r-done"]');
  check('the radio panel: on, a song, the built-in music, back', drift && picked && songs > 5 && synth === 'synth' && eurobeat > 0.02 && (await now(page)).source === 'radio', `${songs} songs, built-in music at ${eurobeat.toFixed(2)}`);
  await page.keyboard.press('KeyM');
  await page.waitForTimeout(400);
  const muted = await loudest(page);
  await page.keyboard.press('KeyM');
  const { song } = await now(page);
  await page.keyboard.press('KeyN');
  const next = (await now(page)).song;
  await page.keyboard.press('Escape');
  await page.keyboard.press('KeyR', { delay: 700 });
  await page.waitForTimeout(300);
  if (shots) await page.screenshot({ path: path.join(shots, 'song-card.png') });
  check('M is silence, N the next song', muted < 1e-3 && next !== song, `${song}, then ${next}`);

  // The player's own file, kept beside v4.8's.
  await page.evaluate(() => new Promise(done => { const r = indexedDB.open('frd_music', 1); r.onupgradeneeded = () => r.result.createObjectStore('f'); r.onsuccess = () => { const t = r.result.transaction('f', 'readwrite'); t.objectStore('f').put({ name: 'old.mp3', blob: new Blob(['x']) }, 'track'); t.oncomplete = () => { r.result.close(); done(); }; }; }));
  await page.evaluate(() => game.toMenu('settings'));
  await page.click('[data-key="tab-sound"]');
  const folder = new URL('../music/lobby/', import.meta.url);
  await page.setInputFiles('#menu input[type=file]', { name: 'My tune.mp3', mimeType: 'audio/mpeg', buffer: fs.readFileSync(new URL(encodeURI(fs.readdirSync(folder)[0]), folder)) });
  await until(page, () => game.sounds.file.name === 'My tune');
  await page.evaluate(() => { game.sounds.set('menuMusic', true); });
  const mine = await until(page, () => game.sounds.music.source === 'file' && game.sounds.file.audio.currentTime > 0.2);
  const kept = await page.evaluate(() => new Promise(done => { const r = indexedDB.open('frd_music', 1); r.onsuccess = () => { const q = r.result.transaction('f').objectStore('f').getAllKeys(); q.onsuccess = () => done(q.result.join()); }; }));
  check('an own music file plays, and v4.8 keeps its own', mine && kept === 'next,track', kept);
  check('no errors with the sound on', !problems.length, problems.slice(0, 3).join(' | ') || 'none');
  await page.close();
}

/** The simulated engine of every car, the driver's seat, the way back to the loops: by the setting, on a slow device, and without the file. */
async function engines({ newPage, origin, check }) {
  const { page, problems } = await newPage(320, 180), cars = ['mustang', 'ford_mustang_dark_horse_2024', 'ford_mustang_gtd_2025', 'ford_mustang_mach1_2021', 'ford_gt_2017', 'f150_raptor_r', 'ford_bronco_4dr_2022', 'chevrolet_corvette_c8', 'porsche_911_gt3rs_992_2023', 'toyota_ae86_trueno', 'redbull_rb22_2026', 'cartoon_sports_car_orig', 'ford_shelby_gt500_2020', 'ford_gt40_1968', 'porsche_911_turbo_s_2021', 'bmw_525i_e34_1990', 'nissan_silvia_s13_1992', 'toyota_ae86_trueno_coupe_beams'];
  await page.addInitScript(() => localStorage.setItem('ford_racing_drift_next', JSON.stringify({ opts: { musicOn: false, menuMusic: false, ambience: false } })));
  await page.goto(`${origin()}?track=skid#test`);
  await there(page);
  await page.keyboard.press('ShiftLeft');
  const open = car => page.evaluate(c => game.open({ car: c, track: 'skid', mode: 'ta', weather: { sky: 'clear', tod: 'day' } }), car), state = async () => (await now(page)), found = [];
  for (const car of cars) {
    await open(car);
    await until(page, id => game.sounds.sound.state.engine === `simulated ${id}` && game.sounds.sound.state.motor, car);
    await page.waitForTimeout(400);
    const loud = await loudest(page, 0.4), s = await state();
    if (!s.motor || s.voices || loud < 0.005) found.push(`${car}: ${loud.toFixed(3)} ${JSON.stringify(s)}`);
  }
  check('every car has its simulated engine', !found.length, found.join(' | ') || `${cars.length} cars`);
  const seat = [];
  for (let i = 0; i < 8 && seat.length < 1; i++) { await page.keyboard.press('KeyC'); await page.waitForTimeout(150); if (/COCKPIT/.test(await page.locator('[data-hud="toast"]').textContent())) await until(page, () => game.sounds.sound.state.seat); if ((await state()).seat) seat.push(await loudest(page, 0.4)); }
  await page.evaluate(() => { game.sounds.set('eng', 0); Object.assign(game.sim.state, { vx: Math.cos(game.sim.state.a) * 400, vy: Math.sin(game.sim.state.a) * 400 }); }); // 88 mph, without the engine
  const noisy = await until(page, () => game.sounds.sound.state.around?.wind > 0.05), wind = await loudest(page, 0.4);
  await page.keyboard.press('KeyC');
  await until(page, () => !game.sounds.sound.state.seat);
  check('in the cockpit view the engine is heard from the seat', seat[0] > 0.005 && !(await state()).seat, `${seat[0]?.toFixed(3)}`);
  const calm = await loudest(page, 0.4);
  await page.evaluate(() => game.sounds.set('eng', 1));
  check('wind and road are heard from the seat and not from outside', noisy && wind > 0.01 && calm < wind / 4, `${wind.toFixed(3)}, outside ${calm.toFixed(3)}`);
  await page.evaluate(() => game.sounds.set('motor', 'loops'));
  const light = await until(page, () => game.sounds.sound.state.voices === 14 && !game.sounds.sound.state.motor), loops = await loudest(page, 0.4);
  await page.evaluate(() => game.sounds.set('motor', 'sim'));
  const back = await until(page, () => game.sounds.sound.state.motor && !game.sounds.sound.state.voices);
  check('the setting changes to the earlier sounds and back during a run', light && loops > 0.005 && back && !problems.length, problems[0] || `${loops.toFixed(3)}`);
  await page.close();

  const other = await newPage(320, 180);
  await other.page.route('**/*.wasm', r => r.abort());
  await other.page.goto(`${origin()}?track=skid#test`);
  await until(other.page, () => window.game?.sim?.state);
  await other.page.keyboard.press('ShiftLeft');
  const without = await until(other.page, () => game.sounds.sound.state.voices === 14);
  await other.page.close();
  const slow = await newPage(320, 180);
  await slow.page.addInitScript(() => { // the simulation says that it takes too long
    const real = AudioWorklet.prototype.addModule;
    AudioWorklet.prototype.addModule = async function (url) { const text = await (await fetch(url)).text(); return real.call(this, URL.createObjectURL(new Blob([text.replace('this.busy / 1000', '1')], { type: 'text/javascript' }))); };
  });
  await slow.page.goto(`${origin()}?track=skid#test`);
  await until(slow.page, () => window.game?.sim?.state);
  await slow.page.keyboard.press('ShiftLeft');
  const first = await until(slow.page, () => game.sounds.sound.state.motor), falls = await until(slow.page, () => game.sounds.sound.state.voices === 14), said = await slow.page.evaluate(() => document.body.innerText.includes('the light one'));
  check('without the simulation, or on a device that is too slow, the earlier sounds play', without && first && falls && said && !slow.problems.length, slow.problems[0] || JSON.stringify({ without, first, falls, said }));
  await slow.page.close();
}

/** Which station plays, in the real game. */
async function stations({ newPage, origin, check }) {
  const { page, problems } = await newPage(320, 180), found = [];
  await page.goto(`${origin()}?track=fair#test`);
  await there(page);
  await page.keyboard.press('ShiftLeft');
  for (const [car, track, mode] of [['mustang', 'fair', 'drift'], ['mustang', 'depot', 'tandem'], ['mustang', 'fair', 'ta'], ['mustang', 'suzuka', 'race'], ['mustang', 'drag', 'drag'], ['f150_raptor_r', 'offroad', 'drift'], ['f150_raptor_r', 'offroad', 'race']]) {
    await page.evaluate(w => game.open({ ...w, weather: { sky: 'clear', tod: 'day' } }), { car, track, mode });
    await until(page, () => game.sounds.radio.now);
    const s = await now(page);
    found.push(`${mode} on ${track}: ${s.station}${s.song.startsWith(s.station) && s.voices + s.crowds >= 0 ? '' : ' WRONG SONG'}`);
  }
  const want = 'drift on fair: drift, tandem on depot: drift, ta on fair: race, race on suzuka: race, drag on drag: race, drift on offroad: offroad, race on offroad: offroad';
  const crowds = await page.evaluate(() => game.open({ car: 'mustang', track: 'fair', mode: 'drift', weather: { sky: 'clear', tod: 'day' } }).then(() => game.sounds.sound.state.crowds));
  check('every race type has its station', found.join(', ') === want && crowds > 0 && !problems.length, problems[0] || found.join(', '));
  await page.close();
}

/** The song card waits for the hint at the start of a drag run, which it would cover. */
async function staging({ newPage, origin, check }) {
  const { page, problems } = await newPage(900, 560);
  await page.goto(`${origin()}?track=drag&mode=drag#test`);
  await there(page, () => window.game?.sim?.state?.dg);
  await page.keyboard.press('ShiftLeft');
  await until(page, () => game.sounds.radio.now);
  const card = () => page.evaluate(() => document.querySelector('.songcard').classList.contains('on')), hint = () => page.evaluate(() => !!document.querySelector('[data-hud=hint]').getClientRects().length);
  await page.keyboard.press('KeyN');
  await page.waitForTimeout(1500);
  const waits = await hint() && !await card();
  await page.keyboard.down('KeyW'); // off the line, too early or not
  const after = await page.waitForFunction(() => !document.querySelector('[data-hud=hint]').getClientRects().length && document.querySelector('.songcard').classList.contains('on'), null, { timeout: 40000 }).then(() => true, () => false);
  check('the song card waits for the launch in a drag run', waits && after && !problems.length, problems[0] || `${waits ? 'waits' : 'covers the hint'}, then ${after ? 'shown' : 'never shown'}`);
  await page.close();
}

/** The app in the background and back, with a sound that misbehaves as on iPhones: "running", but its clock stands still (app/test/awake.test.js has the other cases). */
async function background({ newPage, origin, check }) {
  const { page, problems } = await newPage(320, 180);
  await page.addInitScript(() => {
    let hidden = false;
    Object.defineProperty(document, 'hidden', { get: () => hidden });
    window.away = on => { hidden = on; document.dispatchEvent(new Event('visibilitychange')); };
    const clock = Object.getOwnPropertyDescriptor(BaseAudioContext.prototype, 'currentTime').get;
    window.frozen = 0; // so many times waking it does not help
    window.dead = undefined; // this one never wakes
    let at, resumed = 0;
    const real = AudioContext.prototype.resume;
    AudioContext.prototype.resume = function () { if (++resumed > window.frozen) at = undefined; return real.call(this); };
    window.freeze = times => { resumed = 0; window.frozen = times; at = clock.call(game.sounds.sound.ctx); };
    Object.defineProperty(BaseAudioContext.prototype, 'currentTime', { get() { return this === window.dead ? 1 : at ?? clock.call(this); } });
  });
  await page.goto(`${origin()}#test`);
  await inMenu(page);
  await page.keyboard.press('ShiftLeft');
  const plays = () => until(page, () => { const { radio, sound } = game.sounds, t = radio.audio.currentTime, ok = sound.ctx.state === 'running' && !radio.audio.paused && window.last !== undefined && t > window.last; window.last = t; return ok; });
  const start = await plays(), { song } = await now(page);
  await page.evaluate(() => away(true));
  await page.waitForTimeout(600);
  const silent = await now(page);
  await page.evaluate(() => { freeze(2); away(false); });
  const thawed = await until(page, () => game.sounds.sound.ctx.currentTime > 1 && window.frozen && (window.frozen = 0, true)) && await plays(), again = await now(page), loud = await loudest(page);
  check('sound and song stop in the background and go on afterwards', start && !silent.playing && silent.context === 'suspended' && thawed && again.song === song && loud > 0.005, `${silent.context}, then ${again.context} at ${loud.toFixed(3)}`);
  await page.evaluate(() => { window.dead = game.sounds.sound.ctx; window.ear = undefined; });
  await page.waitForTimeout(8500);
  await page.keyboard.press('ShiftLeft');
  const other = await page.evaluate(() => game.sounds.sound.ctx !== window.dead) && await plays(), renewed = await loudest(page), same = (await now(page)).song === song;
  check('when nothing wakes the sound, a tap makes it new and the song goes on', other && same && renewed > 0.005 && !problems.length, problems[0] || renewed.toFixed(3));
  await page.close();
}

/** Songs that are missing, and no network at all. */
async function broken({ newPage, origin, check }) {
  const { page } = await newPage(320, 180), errors = []; // seven missing songs one after another take 12 s and more on a slow computer
  let missing = f => f.includes('/drift/');
  page.on('pageerror', e => errors.push(String(e)));
  await page.route('**/music/**', r => (missing(r.request().url()) ? r.abort() : r.continue()));
  await page.addInitScript(() => localStorage.setItem('ford_racing_drift_next', JSON.stringify({ opts: { radioAuto: 1, musicSrc: 'radio', radioStation: 'all', radioShuffle: false } })));
  await page.goto(`${origin()}?track=skid#test`);
  await there(page);
  await page.keyboard.press('ShiftLeft');
  const on = await page.waitForFunction(() => game.sounds.radio.audio.currentTime > 0.2, null, { timeout: 60000 }).then(() => true, () => false), first = await now(page);
  missing = () => true;
  for (let i = 0; i < 80 && (await now(page)).source === 'radio'; i++) { await page.keyboard.press('KeyN'); await until(page, () => game.sounds.music.source !== 'radio' || game.sounds.radio.now?.bad); } // a slow computer needs a moment to see that a song is missing
  const last = await now(page);
  let eurobeat = 0;
  for (let i = 0; i < 10 && eurobeat <= 0.02; i++) eurobeat = await loudest(page, 1); // on a busy computer its first note comes late
  check('missing songs are skipped, and without any the built-in music plays', on && !first.song.startsWith('drift/') && last.source === 'synth' && eurobeat > 0.02 && !errors.length, errors[0] || `${on ? '' : 'nothing played; '}${first.song}, then ${last.title} from the ${last.source}, loudness ${eurobeat.toFixed(3)}`);
  await page.close();
}
