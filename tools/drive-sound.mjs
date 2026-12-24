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
const started = page => until(page, () => !game.menu.open && !game.paused && game.sounds.sound.state.voices === 14);

export async function soundChecks({ newPage, origin, check, shots }) {
  await Promise.all([visit, stations, staging, broken].map(f => f({ newPage, origin, check, shots })));
}

/** From the first tap to the pause panel. */
async function visit({ newPage, origin, check, shots }) {
  const { page, problems } = await newPage(960, 540);
  await page.goto(`${origin()}#test`);
  await inMenu(page);
  const before = await now(page);
  await page.click('[data-key="page-garage"]');
  const lounge = await until(page, () => game.sounds.radio.audio.currentTime > 0.3), menu = await now(page);
  check('sound starts with the first tap, with the lounge in the menu', !before.context && lounge && menu.context === 'running' && menu.station === 'lobby', `${menu.title} on ${menu.station}`);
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
  await page.keyboard.press('KeyR');
  await page.waitForTimeout(300);
  if (shots) await page.screenshot({ path: path.join(shots, 'song-card.png') });
  check('M is silence, N the next song', muted < 1e-3 && next !== song, `${song}, then ${next}`);

  // The player's own file, kept beside v4.8's.
  await page.evaluate(() => new Promise(done => { const r = indexedDB.open('frd_music', 1); r.onupgradeneeded = () => r.result.createObjectStore('f'); r.onsuccess = () => { const t = r.result.transaction('f', 'readwrite'); t.objectStore('f').put({ name: 'old.mp3', blob: new Blob(['x']) }, 'track'); t.oncomplete = () => { r.result.close(); done(); }; }; }));
  await page.evaluate(() => { game.toMenu('settings'); document.querySelector('[data-key="tab-sound"]').click(); });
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

/** Which station plays, in the real game. */
async function stations({ newPage, origin, check }) {
  const { page, problems } = await newPage(320, 180), found = [];
  await page.goto(`${origin()}?track=fair#test`);
  await until(page, () => window.game?.sim?.state);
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
  await until(page, () => window.game?.sim?.state?.dg);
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

/** Songs that are missing, and no network at all. */
async function broken({ newPage, origin, check }) {
  const { page } = await newPage(320, 180), errors = []; // seven missing songs one after another take 12 s and more on a slow computer
  let missing = f => f.includes('/drift/');
  page.on('pageerror', e => errors.push(String(e)));
  await page.route('**/music/**', r => (missing(r.request().url()) ? r.abort() : r.continue()));
  await page.addInitScript(() => localStorage.setItem('ford_racing_drift_next', JSON.stringify({ opts: { radioAuto: 1, musicSrc: 'radio', radioStation: 'all', radioShuffle: false } })));
  await page.goto(`${origin()}?track=skid#test`);
  await until(page, () => window.game?.sim?.state);
  await page.keyboard.press('ShiftLeft');
  const on = await page.waitForFunction(() => game.sounds.radio.audio.currentTime > 0.2, null, { timeout: 60000 }).then(() => true, () => false), first = await now(page);
  missing = () => true;
  for (let i = 0; i < 80 && (await now(page)).source === 'radio'; i++) { await page.keyboard.press('KeyN'); await until(page, () => game.sounds.music.source !== 'radio' || game.sounds.radio.now?.bad); } // a slow computer needs a moment to see that a song is missing
  const last = await now(page);
  await page.waitForTimeout(500);
  const eurobeat = await loudest(page);
  check('missing songs are skipped, and without any the built-in music plays', on && !first.song.startsWith('drift/') && last.source === 'synth' && eurobeat > 0.02 && !errors.length, errors[0] || `${first.song}, then ${last.title}`);
  await page.close();
}
