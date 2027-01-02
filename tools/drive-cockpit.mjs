// The view from the driver's seat and the moving scenery, for drive-next.mjs: node tools/drive-next.mjs cockpit
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { CARS } from '../app/src/core/choose.js';

const OWN = ['ford_mustang_gtd_2025', 'ford_mustang_mach1_2021', 'ford_gt_2017', 'ford_bronco_4dr_2022', 'porsche_911_gt3rs_992_2023', 'toyota_ae86_trueno', 'ford_shelby_gt500_2020', 'ford_gt40_1968', 'porsche_911_turbo_s_2021', 'bmw_525i_e34_1990', 'nissan_silvia_s13_1992', 'toyota_ae86_trueno_coupe_beams'];
const DETAILED = ['porsche_911_turbo_s_2021', 'bmw_525i_e34_1990', 'ford_gt40_1968', 'nissan_silvia_s13_1992', 'ford_mustang_gtd_2025', 'ford_mustang_mach1_2021', 'ford_bronco_4dr_2022', 'toyota_ae86_trueno_coupe_beams', 'ford_gt_2017']; // the cabin is a file of its own and comes a moment later
const DRAWN = ['mustang', 'ford_mustang_dark_horse_2024', 'f150_raptor_r']; // cockpit/interiors/
const SCREENS = ['mustang', 'ford_mustang_dark_horse_2024', 'f150_raptor_r', 'toyota_ae86_trueno', 'toyota_ae86_trueno_coupe_beams', ...OWN.filter(id => id.startsWith('ford_') && id !== 'ford_gt40_1968')]; // with a screen like the real car's: a flat one of up to 21 points, two round dials have 68
const MOST = { draws: 270, triangles: 520000, shape: 130000 }; // more draws than from outside (a wide view, the cabin, a mirror), but fewer triangles, as the car's body is not drawn; seven other cars on a mountain road may take as many as from outside, 540,000 (drive-next.mjs)

export async function cockpitChecks({ newPage, origin, check, shots }) {
  if (shots) mkdirSync(shots, { recursive: true });
  const open = async (query, w, h, setup) => {
    const { page, problems } = await newPage(w, h);
    if (setup) await page.addInitScript(v => localStorage.setItem('ford_racing_drift_next', v), JSON.stringify(setup));
    await page.goto(`${origin()}${query}#test`);
    await page.waitForFunction(() => window.game?.sim?.state, null, { timeout: 60000 });
    await page.evaluate(() => { game.pause(true); game.camera = 3; });
    return { page, problems };
  };
  const say = m => `${m.draws} draws, ${m.triangles.toLocaleString()} triangles`;

  async function everyCar() {
    const { page, problems } = await open('?track=skid', 480, 270), wrong = [];
    const see = id => page.evaluate(async ([car, detailed]) => { await game.open({ car, track: 'skid', mode: 'drift', weather: { sky: 'clear', tod: 'day' } }); game.pause(true); game.camera = 3; game.look(0.1); game.drawOnce(); await game.stage.cockpit.soon; for (let i = 0; i < 100 && detailed.includes(car) && !game.stage.cockpit.own; i++) { await new Promise(r => setTimeout(r, 100)); game.drawOnce(); } await game.stage.cockpit.soon; game.drawOnce(); const m = game.renderer.info, c = game.stage.cockpit; return { ...m, screen: !!c.gauges && c.gauges.mesh.geometry.getAttribute('position').count < 30, own: c.own, drawn: !!c.centre, open: c.open }; }, [id, DETAILED]);
    for (const id of Object.keys(CARS)) {
      const m = await see(id);
      if (m.own !== OWN.includes(id) || m.open !== (id === 'redbull_rb22_2026') || m.screen !== SCREENS.includes(id) || m.drawn !== DRAWN.includes(id)) wrong.push(id);
      if (shots) { await page.evaluate(() => { document.querySelector('#shade').hidden = true; }); await page.screenshot({ path: path.join(shots, `cockpit-${id}.png`) }); }
    }
    check(`${Object.keys(CARS).length} cockpits, ${OWN.length} of them the cars\u2019 own, ${SCREENS.length} with the real car\u2019s screen`, !wrong.length && !problems.length, wrong.join() || problems[0] || 'as listed');
    const round = async () => { await see('ford_gt_2017'); await see('toyota_ae86_trueno'); await see('f150_raptor_r'); await see('mustang'); return see('chevrolet_corvette_c8'); }, before = await round(); // two with their own, one of them with mirrors and a picture, two drawn ones and a plain one
    for (let i = 0; i < 3; i++) await round();
    const after = await see('chevrolet_corvette_c8'), memory = [before, after].map(m => `${m.geometries} geometries, ${m.textures} textures`);
    check('changing cockpits leaves nothing behind', memory[0] === memory[1], memory.join(' then '));
    await page.close();
  }

  async function driving() {
    const { page, problems } = await open('?track=depot&mode=ta', 480, 270);
    const s = await page.evaluate(async () => {
      const gas = () => ({ steer: 0.3, throttle: 1, brake: 0, hand: false }), tach = () => getComputedStyle(document.querySelector('.tach')).display;
      game.look(0.1);
      game.sim.state.cd = 0.01;
      await game.advance(0.1, gas); // the first picture from the seat
      await game.advance(3, gas);
      const c = game.stage.cockpit, seen = { dice: c.string.instanceMatrix.array[13], mirrors: c.mirrors.filter(m => m.glass.visible).length, tach: tach() };
      Object.assign(game.sim.save.opts, { mirrors: false });
      game.drawOnce();
      seen.off = c.mirrors.filter(m => m.glass.visible).length;
      game.camera = 4;
      game.drawOnce();
      seen.after = tach();
      return seen;
    });
    check('the seat while driving', !problems.length && s.dice > 0 && s.mirrors === 2 && !s.off && s.tach === 'none' && s.after !== 'none', problems[0] || `dice swing, ${s.mirrors} mirrors in view, ${s.off} when switched off, the rev bar gives way to the dials`);
    await page.close();
  }

  /** The dials in a car's own interior, a picture on a model (a made-up square), and the AE86, which has both and mirrors in its own housings. */
  async function gauges() {
    const { page, problems } = await open('?track=depot&mode=ta&car=ford_mustang_gtd_2025', 480, 270);
    const s = await page.evaluate(async () => {
      game.look(0.1); game.drawOnce(0.1); await game.stage.cockpit.soon; game.drawOnce(0.1);
      const gas = () => ({ steer: 0, throttle: 1, brake: 0, hand: false }), { gauges: g } = game.stage.cockpit, before = g.shown;
      game.sim.state.cd = 0.01;
      await game.advance(2.5, gas);
      for (let i = 0; i < 4; i++) { await new Promise(done => setTimeout(done, 60)); game.drawOnce(0.1); } // the screen of the car may just have come
      const [, mph] = g.shown.split('|'), real = Math.round(game.sim.state.sp * 0.22);
      const gl = document.querySelector('canvas').getContext('webgl2');
      return { moved: before !== g.shown, mph: +mph, real, there: !!g.mesh.parent, error: gl.getError() };
    });
    check('the dials of a car\u2019s own interior work', !problems.length && s.moved && s.there && s.real > 20 && Math.abs(s.mph - s.real) <= 1 && !s.error, problems[0] || JSON.stringify(s));
    const colour = await page.evaluate(async () => {
      const c = Object.assign(document.createElement('canvas'), { width: 4, height: 4 }), x = c.getContext('2d');
      x.fillStyle = '#00ff00'; x.fillRect(0, 0, 4, 4);
      const n = 4, buffer = new ArrayBuffer(24 + 12 + 12 + 4 + 24 + 16);
      new Int16Array(buffer, 0, 12).set([0, 0, -300, 0, 0, 300, 0, 600, 300, 0, 600, -300]);
      new Int8Array(buffer, 24, 12).set([-127, 0, 0, -127, 0, 0, -127, 0, 0, -127, 0, 0]);
      new Uint8Array(buffer, 36, 12).fill(128);
      new Uint8Array(buffer, 48, 4).fill(11);
      new Uint32Array(buffer, 52, 6).set([0, 1, 2, 0, 2, 3]);
      new Uint16Array(buffer, 76, 8).set([0, 65535, 65535, 65535, 65535, 0, 0, 0]);
      const meta = { dims: { len: 60, wid: 60, h: 60 }, wheels: [], parts: [{ name: 'body', v: n, t: 2, c: [0, 0, 0], sc: 0.1, pos: 0, nor: 24, col: 36, mat: 48, idx: 52, uv: 76 }] };
      game.camera = 4;
      game.stage.setCar({ meta, buffer, picture: await createImageBitmap(c) });
      game.stage.dress(game.sim);
      game.look(0.1);
      game.drawOnce();
      const gl = document.querySelector('canvas').getContext('webgl2'), w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, all = new Uint8Array(w * h * 4);
      game.drawOnce();
      gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, all);
      let green = 0;
      for (let i = 0; i < all.length; i += 4) if (all[i + 1] > 60 && all[i + 1] > all[i] * 1.8 && all[i + 1] > all[i + 2] * 1.8) green++;
      return green / (w * h);
    });
    check('a picture on a car model is drawn', !problems.length && colour > 0.02, problems[0] || `${(colour * 100).toFixed(1)}% of the screen has its colour`);
    const own = await page.evaluate(async () => {
      await game.open({ car: 'toyota_ae86_trueno', track: 'skid', mode: 'drift', weather: { sky: 'clear', tod: 'day' } });
      game.pause(true);
      game.camera = 3;
      game.look(0.1);
      for (let i = 0; i < 6; i++) game.drawOnce();
      const c = game.stage.cockpit, there = c.mirrors.map(m => m.id).join(), seen = c.mirrors.filter(m => m.glass.visible).length;
      return { there, seen, picture: c.model.picture?.width, wheel: !!c.steer };
    });
    check('the AE86 has its own mirrors, dash and picture', !problems.length && own.there === 'rear,l,r' && own.seen >= 2 && own.picture > 1000 && own.wheel, problems[0] || JSON.stringify(own));
    const outside = await page.evaluate(async () => {
      await game.open({ car: 'f150_raptor_r', track: 'skid', mode: 'drift', weather: { sky: 'clear', tod: 'day' } });
      game.pause(true);
      const seen = {}, renderer = game.stage.renderer;
      for (const camera of [0, 3]) { game.camera = camera; game.look(0.1); game.drawOnce(); const c = renderer.scene.getObjectByName('cabin'); seen[camera] = [!!c?.visible, c?.children.length]; }
      return seen;
    });
    check('seats and dash show through the windows from outside, and not twice in the cockpit', !problems.length && outside[0][0] && outside[0][1] === 2 && !outside[3][0], problems[0] || JSON.stringify(outside));
    await page.close();
  }

  /** What the camera button and the setting do, with real keys. */
  async function choosing() {
    const { page, problems } = await newPage(480, 270);
    await page.goto(`${origin()}?track=skid#test`);
    await page.waitForFunction(() => window.game?.sim?.state, null, { timeout: 60000 });
    let words = '';
    await page.evaluate(() => { const box = document.querySelector('[data-hud="toast"]'); window.told = []; new MutationObserver(() => window.told.push(box.textContent)).observe(box, { childList: true, characterData: true, subtree: true }); }); // the countdown writes there too
    for (let i = 0; i < 6 && !/COCKPIT/.test(words); i++) { await page.keyboard.press('KeyC'); words = await page.evaluate(() => window.told.join(', ')); }
    await page.waitForFunction(() => game.stage.cockpit && game.sim.save.opts.camDr === 3, null, { timeout: 20000 }).catch(() => {}); // the seat is made ready first
    const saved = await page.evaluate(() => [game.sim.save.opts.camDr, !!game.stage.cockpit]);
    check('C reaches the cockpit and it is kept', /COCKPIT/.test(words) && saved[0] === 3 && saved[1] && !problems.length, problems[0] || words);
    await page.close();
  }

  async function budget(track, mode, car) {
    const { page, problems } = await open(`?track=${track}&mode=${mode}${car ? `&car=${car}` : ''}`, 844, 390, { gm: { bots: 7, botCars: 'mixed', grid: 'back' } });
    const whole = !DETAILED.includes(car) || await page.waitForFunction(() => { game.look(0); game.drawOnce(); return game.stage.cockpit?.own; }, null, { timeout: 90000 }).then(() => true, () => false); // without its cabin the car would seem 100,000 triangles lighter
    const most = await page.evaluate(() => { const all = Array.from({ length: 24 }, (_, i) => game.look(i / 24)); return { draws: Math.max(...all.map(v => v.draws)), triangles: Math.max(...all.map(v => v.triangles)), shape: Math.max(...all.map(v => v.shape)) }; });
    check(`cockpit on ${track}, ${mode}${car ? `, ${car}` : ''}`, !problems.length && whole && most.draws < MOST.draws && most.triangles < (mode === 'race' && track === 'haruna' ? 540000 : MOST.triangles) && most.shape > 0 && most.shape < MOST.shape, problems[0] || `${whole ? '' : 'THE CABIN NEVER CAME, '}up to ${say(most)}, mirrors included, and ${most.shape.toLocaleString()} for the shape of what the cabin hides`);
    await page.close();
  }

  /** Two pictures from the same place a moment apart. */
  async function alive() {
    const { page, problems } = await open('?track=depot&mode=drift', 640, 360);
    const s = await page.evaluate(async () => {
      const gl = document.querySelector('canvas').getContext('webgl2'), size = [gl.drawingBufferWidth, gl.drawingBufferHeight];
      const shot = dt => { game.drawOnce(dt); const a = new Uint8Array(size[0] * size[1] * 4); gl.readPixels(0, 0, ...size, gl.RGBA, gl.UNSIGNED_BYTE, a); return a; };
      const differ = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 40) n++; return n; };
      game.camera = 0;
      const T = game.sim.track, [x, y] = game.stage.crowd[0], near = T.pts.reduce((b, p, i) => (Math.hypot(p[0] - x, p[1] - y) < Math.hypot(T.pts[b][0] - x, T.pts[b][1] - y) ? i : b), 0);
      game.look((near - 20) / T.pts.length);
      game.sim.save.opts.ambience = false; // only the people, trees and flags
      shot(0);
      const first = shot(0), out = { still: differ(first, shot(0)), moves: differ(first, shot(0.25)), quiet: game.stage.life.mesh.visible };
      game.sim.save.opts.ambience = true;
      shot(0.01);
      return { ...out, life: game.stage.life.mesh.visible, drone: !!game.stage.life.drone };
    });
    check('people, trees and flags move, and stand still in a pause', !problems.length && !s.still && s.moves > 100, problems[0] || `${s.moves} points of the picture change in a quarter of a second, ${s.still} in a pause`);
    check('drone and birds follow the setting', s.life && s.drone && !s.quiet, 'there, and gone with Crowds and ambience off');
    await page.close();
  }

  /** A mirror that comes into view in a slide must not make shaders: each stops the page of an iPhone. And the graphics card that the browser takes away and gives back. */
  async function mirrors() {
    const { page, problems } = await open('?track=motorland&mode=drift&car=nissan_silvia_s13_1992', 480, 270), { gone, back, ...s } = await page.evaluate(async () => {
      const gl = document.querySelector('canvas').getContext('webgl2'), shaders = () => game.renderer.gl.info.programs.length, wait = ms => new Promise(done => setTimeout(done, ms));
      const some = async n => { for (let i = 0; i < n; i++) { game.drawOnce(0.05); await wait(20); } }, words = () => document.querySelector('#shade').innerText.replace(/\s+/g, ' ');
      const shot = () => { const a = new Uint8Array(gl.drawingBufferWidth * gl.drawingBufferHeight * 4); game.drawOnce(0); gl.readPixels(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight, gl.RGBA, gl.UNSIGNED_BYTE, a); return a; };
      Object.assign(game.sim.save.opts, { mirrors: false });
      game.look(0.1);
      await some(30); await game.stage.cockpit.soon; await wait(1500); await some(10);
      const without = shaders();
      Object.assign(game.sim.save.opts, { mirrors: true });
      await some(3);
      const seen = game.stage.cockpit.mirrors.filter(m => m.glass.visible).length, more = shaders() - without, before = shot(), card = gl.getExtension('WEBGL_lose_context');
      game.pause(false); await wait(200);
      card.loseContext(); await wait(500);
      const gone = words();
      card.restoreContext();
      for (let i = 0; i < 600 && !/Paused/.test(words()); i++) await wait(100);
      const back = words();
      game.look(0.1); await some(10);
      const after = shot(); let sum = 0; for (let i = 0; i < after.length; i++) sum += Math.abs(after[i] - before[i]);
      return { seen, more, gone, back, differs: Math.round(sum / after.length * 10) / 10 };
    }), bad = problems.filter(t => !/context/i.test(t));
    check('mirrors come into view without new shaders', !bad.length && s.seen > 0 && s.more <= 2, bad[0] || `${s.seen} mirrors, ${s.more} new shaders`);
    check('the picture comes back after the browser has taken it away', /One moment/.test(gone) && /Paused RESUME/.test(back) && s.differs < 5, `${gone} Then: ${back.slice(0, 20)}, the picture differs by ${s.differs} of 255`);
    await page.close();
  }

  const BUDGETS = [['haruna', 'ta'], ['irohadown', 'race'], ['suzuka', 'race'], ['haruna', 'race', 'toyota_ae86_trueno'], ['haruna', 'race', 'f150_raptor_r'], ...DETAILED.map(car => ['haruna', 'race', car]), ['irohaup', 'ta', 'porsche_911_gt3rs_992_2023']];
  const one = process.argv.find(a => a.startsWith('--car='))?.slice(6), parts = one || process.argv.includes('--only=budget') ? [] : [everyCar, driving, gauges, choosing, alive, mirrors]; // --only=budget: draws and triangles only, 1 min; --only=dials: only that they move, 20 s; --only=mirrors: also a lost picture, 20 s; --car=id: only this car's, for a slow computer, where four races at once run out of time
  const jobs = process.argv.includes('--only=dials') ? [gauges] : process.argv.includes('--only=mirrors') ? [mirrors] : process.argv.includes('--only=choosing') ? [choosing] : [...parts, ...(!one || BUDGETS.some(b => b[2] === one) ? BUDGETS.filter(b => !one || b[2] === one) : [['haruna', 'race', one]]).map(b => () => budget(...b))];
  await Promise.all(Array.from({ length: +process.argv.find(a => a.startsWith('--jobs='))?.slice(7) || 4 }, async () => { while (jobs.length) { const job = jobs.shift(); await job().catch(e => check('cockpit', false, e.message)); } }));
}
