// Every screen at every size, for tools/drive-next.mjs: menus, popups, a run with its readouts, pause, results. Finds cut-off or tiny text, text and buttons on top of each other
// or under an iPhone's notch, low contrast and buttons that are hard to hit. --size=iphone for the sizes with that in their name, --all lists every fault.
import fs from 'node:fs';
import path from 'node:path';
import { filled, open, said } from './drive-online.mjs';
import { calm, driving, half, inGarage, press, runOn } from './drive-menu.mjs';

const WAIT = { timeout: 60000 };
const { tracks } = JSON.parse(fs.readFileSync(new URL('../app/test/live/tracks.json', import.meta.url), 'utf8'));
const phone = { hasTouch: true, isMobile: true, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1' };
const tall = [59, 0, 34, 0], wide = [0, 59, 21, 59]; // what the notch and the home bar of an iPhone take: top, right, bottom, left
/** Width, height, and the safe area. "app": from the Home Screen, without the browser's bars. */
export const SCREENS = {
  'iphone upright': [393, 660], 'iphone sideways': [852, 340, wide], 'iphone app upright': [393, 852, tall], 'iphone app sideways': [852, 393, wide],
  'small iphone upright': [375, 548], 'small iphone sideways': [667, 331], 'large iphone app upright': [440, 956, tall], 'large iphone app sideways': [956, 440, wide],
  'android upright': [360, 640], 'android sideways': [800, 360], 'tablet upright': [820, 1180], 'tablet sideways': [1180, 820],
  'laptop': [1280, 720], 'low laptop': [1366, 600], 'small window': [900, 560], 'full hd': [1920, 1080],
};

/** In the page: everything that is wrong with what can be seen now. safe: [top, right, bottom, left]. */
function look([top, right, bottom, left]) {
  const out = new Set(), W = innerWidth, H = innerHeight, dialog = document.querySelector('dialog[open]');
  const seen = e => e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && e.getBoundingClientRect().width > 0.5;
  const root = [dialog, ...['#shade', '#builder', '#live', '#menu', '#replay'].map(s => document.querySelector(s))].find(e => e && seen(e)), playing = !dialog && !document.body.classList.contains('inmenu') && root?.id !== 'builder';
  const roots = [root, ...(playing && !['shade', 'live'].includes(root?.id) ? [document.querySelector('.songcard.on')] : []), ...(playing && !['shade', 'replay', 'live'].includes(root?.id) ? ['#hud', '#touch'].map(s => document.querySelector(s)) : [])].filter(e => e && seen(e));
  const short = t => t.trim().replace(/\s+/g, ' ').slice(0, 44), nameOf = e => e.dataset.key || e.dataset.do || e.dataset.hud || (e.id && `#${e.id}`) || `${e.tagName.toLowerCase()}.${e.className?.baseVal ?? e.className}`;
  const meet = (a, b) => ({ left: Math.max(a.left, b.left), top: Math.max(a.top, b.top), right: Math.min(a.right, b.right), bottom: Math.min(a.bottom, b.bottom) }), full = r => r.right - r.left > 1.5 && r.bottom - r.top > 1.5;
  /** The part of a rectangle that the scrolling boxes around it show. */
  const shown = (e, r) => { let part = { left: r.left, top: r.top, right: r.right, bottom: r.bottom }; for (let p = e.parentElement; p; p = p.parentElement) { const s = getComputedStyle(p); if (s.overflowX !== 'visible' || s.overflowY !== 'visible') part = meet(part, p.getBoundingClientRect()); if (s.position === 'fixed') break; } return part; };
  const scrolls = (e, axis) => { for (let p = e; p && p !== document.body; p = p.parentElement) { const s = getComputedStyle(p); if (/auto|scroll/.test(s[`overflow${axis}`]) && (axis === 'X' ? p.scrollWidth > p.clientWidth + 1 : p.scrollHeight > p.clientHeight + 1)) return p; if (s.position === 'fixed') break; } return null; };
  const parse = c => { const m = c.match(/[\d.]+/g)?.map(Number) || [0, 0, 0, 0]; return [m[0], m[1], m[2], m[3] ?? 1]; }, over = (a, b) => [0, 1, 2].map(i => a[i] * a[3] + b[i] * (1 - a[3]));
  const light = c => { const [r, g, b] = c.map(v => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  /** The colour behind an element. Where the road can be seen through, a bright sky is behind it. */
  const behind = e => { const layers = []; let see = 1; for (let p = e; p && see > 0.02; p = p.parentElement) { const s = getComputedStyle(p), g = s.backgroundImage.startsWith('linear') && s.backgroundImage.match(/rgba?\([^)]*\)/); for (const c of [parse(s.backgroundColor), g && parse(g[0])]) if (c && c[3]) { layers.push(c); see *= 1 - c[3]; } if (p === root && p.matches('dialog')) break; } return layers.reverse().reduce((under, c) => over(c, under), [190, 210, 230]); };

  const STICKY = '.parts, .said, .tested, .radio .buttons, #live header', texts = [], controls = [];
  for (const base of roots) {
    const walk = document.createTreeWalker(base, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      const e = n.parentElement;
      if (!n.data.trim() || !seen(e) || e.closest('select, textarea, svg, style')) continue;
      const range = document.createRange();
      range.selectNodeContents(n);
      const r = range.getBoundingClientRect(), part = shown(e, r), what = `"${short(n.data)}"`, s = getComputedStyle(e);
      if (r.width < 0.5) continue;
      for (let p = e; p && p !== base.parentElement; p = p.parentElement) {
        const c = getComputedStyle(p), b = p.getBoundingClientRect();
        if (/hidden|clip/.test(c.overflowX) && (r.right > b.right + 1 || r.left < b.left - 1)) { out.add(`${what} is cut off sideways in ${nameOf(p)}`); break; }
        if (c.overflowY === 'hidden' && (r.bottom > b.bottom + 3 || r.top < b.top - 3)) { out.add(`${what} is cut off below in ${nameOf(p)}`); break; }
        if (p.matches('button, a, .hp, .tb, .box, .field, .panel, .parts') && (r.right > b.right + 1 || r.left < b.left - 1 || r.bottom > b.bottom + 2 || r.top < b.top - 2)) { out.add(`${what} sticks out of ${nameOf(p)}`); break; }
        if (/auto|scroll/.test(c.overflowX + c.overflowY) || c.position === 'fixed') break;
      }
      const size = parseFloat(s.fontSize);
      if (size < 10.9) out.add(`${what} is only ${size} px`);
      if (!full(part)) continue; // scrolled away
      const sx = scrolls(e, 'X'), sy = scrolls(e, 'Y');
      if (!sx && (r.left < left - 0.5 || r.right > W - right + 0.5)) out.add(`${what} is ${r.left < -0.5 || r.right > W + 0.5 ? 'off the screen' : 'under the notch'}`);
      if (!sy && (r.top < Math.min(top, 47) - 0.5 || r.bottom > H + 0.5)) out.add(`${what} is ${r.top < -0.5 || r.bottom > H + 0.5 ? 'off the screen' : 'under the status bar'}`);
      if (!e.closest(':disabled') && s.textShadow === 'none') {
        const b = behind(e), f = over(parse(s.color), b), [hi, lo] = [light(f), light(b)].sort((x, y) => y - x), ratio = (hi + 0.05) / (lo + 0.05);
        if (ratio < (size >= 24 || (size >= 18.6 && +s.fontWeight >= 700) ? 3 : 4.5)) out.add(`${what} has a contrast of only ${ratio.toFixed(1)}`);
      }
      for (const line of range.getClientRects()) if (line.width > 1) texts.push({ e, r: shown(e, line), what });
    }
    for (const e of base.querySelectorAll('button, select, input, textarea, a, summary')) {
      if (!seen(e) || e.matches('.halves button')) continue; // half the start screen each, from edge to edge
      const box = /checkbox|radio/.test(e.type) ? e.closest('label') : e, r = box.getBoundingClientRect(), part = shown(box, r), what = nameOf(e);
      if (r.height < 43.5) out.add(`${what} is ${Math.round(r.height)} px high`);
      if (r.width < 43.5) out.add(`${what} is ${Math.round(r.width)} px wide`);
      if (e.matches('select, input[type=search], input[type=text]') && !(e.maxLength > 60)) {
        const s = getComputedStyle(e), pen = document.createElement('canvas').getContext('2d'), words = e.matches('select') ? e.selectedOptions[0]?.text : e.placeholder;
        pen.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
        const room = e.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight) - (e.matches('select') ? 18 : 0), need = pen.measureText(words || '').width;
        if (need > room + 1 && !e.value.startsWith('WWW')) out.add(`${what}: "${short(words)}" needs ${Math.round(need)} px and has ${Math.round(room)}`);
      }
      if (!full(part)) continue;
      const sx = scrolls(box.parentElement, 'X'), sy = scrolls(box.parentElement, 'Y');
      if (!sx && (r.left < left - 0.5 || r.right > W - right + 0.5)) out.add(`${what} is ${r.left < -0.5 || r.right > W + 0.5 ? 'cut off' : 'under the notch'}`);
      if (!sy && (r.top < Math.min(top, 47) - 0.5 || r.bottom > H - (e.closest('#touch') ? 0 : Math.min(bottom, 10)) + 0.5)) out.add(`${what} is ${r.top < -0.5 || r.bottom > H + 0.5 ? 'off the screen' : 'under the status or home bar'}`);
      if (part.right - part.left > 0.7 * Math.min(200, r.width) && part.bottom - part.top > 0.7 * Math.min(60, r.height) && !e.disabled) { // what a finger in its middle hits
        const [x, y] = [(part.left + part.right) / 2, (part.top + part.bottom) / 2], hit = document.elementFromPoint(x, y);
        if (hit && !box.contains(hit) && !hit.contains(e) && !(e.closest('label') || e).contains(hit) && !hit.closest(STICKY)) out.add(`${what} is covered by ${nameOf(hit)}`);
      }
      controls.push({ e: box, r: part, what });
    }
  }
  if (playing && !['shade', 'live'].includes(root?.id)) for (const e of document.querySelectorAll('#touch .tb, #touch .tbar, .hp, #hMap')) if (seen(e) && !e.matches('button')) controls.push({ e, r: e.getBoundingClientRect(), what: nameOf(e) });
  const sticky = e => e.closest(STICKY) || null, layer = e => e.closest('#live, #shade, #builder, dialog, .songcard, #menu, #replay') || document.body;
  const grown = +getComputedStyle(document.documentElement).getPropertyValue('--ui') || 1; // menus on a large screen are drawn larger (ui/scale.js), and so are the small overlaps a slider is allowed
  const clash = (a, b) => {
    if ([[a, b], [b, a]].some(([x, y]) => x.e.closest('.star') && y.e.matches('.pick') && x.e.closest('.star').parentElement === y.e.parentElement)) return; // a star stands on its card
    if (a.e.contains(b.e) || b.e.contains(a.e) || sticky(a.e) !== sticky(b.e) || layer(a.e) !== layer(b.e) && (layer(a.e).id === 'live' || layer(b.e).id === 'live')) return;
    if ([[a, b], [b, a]].some(([x, y]) => x.e.matches('#toast, #note') && y.e.closest('.tb.left, .tb.right'))) return; // a message may cross the arrows for a moment
    const m = meet(a.r, b.r);
    if (m.right - m.left > 2 * grown && m.bottom - m.top > 3 * grown) out.add(`${a.what} on ${b.what}`);
  };
  texts.forEach((a, i) => { for (const b of texts.slice(i + 1)) clash(a, b); for (const b of controls) clash(a, b); });
  controls.forEach((a, i) => { for (const b of controls.slice(i + 1)) clash(a, b); });
  const page = root?.querySelector('.page');
  if (page && seen(page)) {
    if (page.scrollWidth > page.clientWidth + 1) out.add('the page scrolls sideways');
    if (root.matches('.strip') ? false : root.matches('.viewing') ? page.scrollHeight > page.clientHeight + 1 : page.clientHeight < (root.id === 'builder' ? 90 : 130)) out.add(`only ${Math.round(page.clientHeight)} px for the page`);
  }
  if (root?.id === 'shade' && root.scrollWidth > root.clientWidth + 1) out.add('the panel scrolls sideways');
  return [...out];
}

const W16 = 'Wilhelmina Wood9';
/** A player who has been everywhere: long names, every kind of button, records on many tracks. */
const SAVE = {
  driver: W16, up: { engine: 2, tires: 5 }, grip53: 1, dirt62: 1, road72: 1, favs: { t: ['depot'], c: ['mustang'] },
  presets: { mustang: [{ n: 'Custom (Grip 1)', t: {}, ty: 'sport' }] }, best: { 'mustang|depot': 1234567 }, laps: { 'mustang|depot': { t: 83.456 } }, bestT: { 'mustang|haruna': 283.4 },
  custom: { c9: { ...tracks.owncircuit.spec, name: 'My very long circuit name' }, broken: { name: 'Half a track', raw: [[1, 2]], opts: {}, theme: 'fair' } }, opts: { a2hs: 1, res: 0.5, time: 90, steerMode: 'tilt' },
  lb: { 'ta|depot|3': Array.from({ length: 10 }, (_, i) => ({ n: W16, car: 'Porsche 911 GT3 RS (992)', dr: 'rwd', t: 200 + i })) },
};

async function one(tools, name) {
  const [w, h, safe = [0, 0, 0, 0]] = SCREENS[name], hand = !/laptop|window|hd/.test(name), server = filled(), found = {};
  const { page, problems } = await open(tools, server, SAVE, [w, h], hand ? phone : {});
  const wire = await page.context().newCDPSession(page);
  await wire.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: safe[0], right: safe[1], bottom: safe[2], left: safe[3] } });
  await page.addStyleTag({ content: '.songcard, #hSlip { transition: none !important; } @keyframes pop { 0%, 100% { opacity: 0; } 12%, 80% { opacity: 1; } }' });
  await page.route(u => !/^(127\.0\.0\.1|online\.test)$/.test(u.hostname), r => r.abort()); // the map's servers
  if (!tools.shots) await page.evaluate(() => { const { stage } = game, { draw } = stage; stage.draw = (...a) => { if (window.drawing) draw(...a); }; stage.spot = () => ({ x: innerWidth / 2, y: innerHeight * 0.63, unit: innerHeight / 430 }); }); // the picture behind the menus takes most of the time
  let n = 0;
  const see = async (what, scroll) => {
    n++;
    if (scroll === true) await calm(page);
    if (!/song/.test(what)) await page.evaluate(() => { const c = document.querySelector('.songcard'); if (c) { c.style.transition = 'none'; c.classList.remove('on'); } }); // it has a look of its own
    await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))); // a busy computer may not have drawn the last change yet
    await page.waitForTimeout(30);
    if (/song/.test(what)) await page.evaluate(() => { const c = document.querySelector('.songcard.on'); if (c) c.classList.toggle('on', game.sounds.card.place()); }); // as it does in a run: a message may have come since
    const list = await page.evaluate(look, safe);
    if (scroll) { // the rest of a long page
      const box = scroll !== true ? scroll : await page.evaluate(() => !!document.querySelector('#menu.strip.list .lane')?.checkVisibility()) ? '#menu .lane:not(.gone)' : '.page'; // on a phone the list scrolls and not the page
      for (let i = 1; i < 12; i++) {
        const more = await page.evaluate(([s, k]) => { const p = [...document.querySelectorAll(s)].find(e => e.checkVisibility()), y = k * p.clientHeight * 0.8; if (y > p.scrollHeight - p.clientHeight * 0.95 && k > 1) return false; p.scrollTop = y; return p.scrollHeight > p.clientHeight + 2; }, [box, i]);
        if (!more) break;
        list.push(...await page.evaluate(look, safe));
        if (tools.shots && i < 4) await page.screenshot({ path: path.join(tools.shots, `${name}-${String(n).padStart(2, '0')}-${what}-${i}.jpg`.replaceAll(' ', '_')), type: 'jpeg', quality: 80 });
      }
      await page.evaluate(s => { const p = [...document.querySelectorAll(s)].find(e => e.checkVisibility()); if (p) p.scrollTop = 0; }, box);
    }
    for (const f of new Set(list)) (found[f] ||= []).push(what);
    if (tools.shots) await page.screenshot({ path: path.join(tools.shots, `${name}-${String(n).padStart(2, '0')}-${what}.jpg`.replaceAll(' ', '_')), type: 'jpeg', quality: 80 });
  };
  const go = async key => { await page.evaluate(k => { const e = document.querySelector(k); if (!e) throw new Error(`no ${k}`); e.click(); }, key.startsWith('[') ? key : press(key)); }, show = p => page.evaluate(x => game.menu.show(x), p);
  const shut = () => page.evaluate(() => document.querySelector('dialog[open]')?.close()), pop = async (key, what, scroll) => { await go(key); await page.waitForSelector('dialog[open]'); await see(what, scroll); await shut(); await page.waitForFunction(() => !document.querySelector('dialog[open]')); };
  const part = async (what, f) => { await f().catch(e => { (found[`COULD NOT LOOK: ${e.message.split('\n')[0]}`] ||= []).push(what); }); };

  const menus = async () => {
    const quiet = car => page.waitForFunction(c => !document.querySelector('#menu.busy') && (game.choice.car === 'ford_bronco_4dr_2022') === c, car, WAIT);
    await show('home'); await page.waitForTimeout(300); await see('start screen'); await show('drive');
    await half(page, 'off'); await quiet(true);
    for (const m of ['race', 'roam', 'practice']) { await go(`mode-${m}`); await see(`off-road ${m}`, true); }
    for (const p of ['car', 'track']) { await go(`show-${p}`); await see(`off-road pick ${p}`, true); }
    await half(page, 'on'); await quiet(false);
    for (const m of ['drift', 'race', 'ta', 'practice']) { await go(`mode-${m}`); await see(`drive ${m}`, true); }
    await go('mode-race'); await go('track-drag'); await see('drive drag strip', true);
    await go('mode-drift');
    for (const p of ['car', 'track']) { await go(`show-${p}`); await see(`pick ${p}`, true); }
    await go('mode-practice'); await go('track-skid'); await see('pick skid pad', true); await go('mode-drift');
    await go('track-c9'); await see('pick own track', true);
    await go('track-grid'); await see('all tracks', true); await go('track-grid');
    await page.evaluate(() => { game.sim.save.track = 'depot'; });
    await go('track-depot');
    await show('garage'); await page.waitForSelector(press('part-cars')); await page.waitForFunction(() => game.shopping.here, null, WAIT);
    for (const p of ['cars', 'paint', 'wheels']) {
      await go(`part-${p}`);
      if (p === 'paint') await go('stripe-lemans');
      if (p === 'wheels') await go('wStyle-te37');
      await see(`garage ${p}`, true);
    }
    await go('part-driver');
    for (const p of ['helmet', 'suit', 'gloves', 'shoes']) { await go(`piece-${p}`); await see(`garage ${p}`, true); }
    await inGarage(page, 'parts'); await see('parts', true);
    for (const id of ['battery', 'coilovers']) { await go(`item-${id}`); await calm(page); await see(`part ${id}`, true); }
    await go('act'); await calm(page); await see('part fitted', true); await page.evaluate(() => { game.sim.garage.fit('coilovers', false); });
    await inGarage(page, 'tuning');
    const groups = async what => {
      for (const g of ['list-simple', 'tunes', 'list-all']) { await go(g); await calm(page); await see(`tuning ${what} ${g}`, true); }
      for (const g of await page.evaluate(() => [...document.querySelectorAll('#menu [data-key^="row-"]')].map(e => e.dataset.key))) { await go(g); await calm(page); await see(`tuning ${what} ${g}`, true); }
    };
    await groups('stock');
    await page.evaluate(() => { for (const id of ['coilovers', 'bars', 'plates', 'bias', 'lsd']) game.sim.garage.fit(id); game.menu.redraw(); });
    await groups('parts');
    await go('tunes');
    await pop('tune-save', 'popup name a tune');
    await pop('[data-key^="delete-"]', 'popup delete a tune');
    await show('settings'); await page.waitForSelector(press('tab-drive'));
    for (const t of ['drive', 'controls', 'view', 'sound', 'game', 'dev']) { await go(`tab-${t}`); await page.evaluate(() => document.querySelectorAll('.why').forEach(b => b.click())); await see(`settings ${t}`, true); }
    await go('tab-game');
    await pop('[data-key^="act-SHOW"]', 'popup whats new', 'dialog');
    await pop('act-REPORT A BUG', 'popup bug report', 'dialog');
    await pop('act-RESET ALL PROGRESS', 'popup reset');
    await pop('act-CHANGE NAME', 'popup driver name');
    await go('tab-sound');
    await pop('act-OPEN THE RADIO', 'radio', 'dialog');
    await show('help');
    await page.waitForSelector('.guide details');
    await page.evaluate(() => document.querySelectorAll('.guide details').forEach(d => { d.open = true; }));
    await see('help', true);
  };
  const others = async () => {
    await page.evaluate(() => game.online.look('depot', 'drift~depot~90'));
    await show('boards'); await page.waitForSelector('#menu .board', WAIT); await see('online boards', true);
    await go('mode-ta').catch(() => {});
    await show('drive'); await go('mode-ta'); await show('bests'); await see('best times', true);
    await show('community'); await page.waitForSelector('.shared', WAIT); await see('community tracks', true);
    await show('workshop'); await see('workshop', true);
    await go('w-copy'); await page.waitForFunction(() => document.querySelector('[data-key="w-name"]'), null, WAIT); await see('workshop with a car', true);
    await page.evaluate(() => { game.workshop.close(); }); await page.waitForTimeout(200);
    if (await page.$('dialog[open]')) { await see('popup put away'); await page.evaluate(() => [...document.querySelectorAll('dialog[open] button')].at(-1).click()); }
  };
  const builder = async () => {
    await page.evaluate(() => game.builder.show({ id: 'c9' }));
    await page.waitForFunction(() => /^Opened/.test(document.querySelector('#builder .hint').textContent), null, WAIT);
    for (const m of ['free', 'click', 'branch', 'jump', 'hills']) { await page.selectOption(press('b-mode'), m); await page.waitForTimeout(80); await see(`builder ${m}`, m === 'free'); }
    if (await page.$(press('b-map'))) await pop('b-map', 'builder map');
    await page.evaluate(() => game.builder.leave());
  };
  const start = async (mode, track, gm = {}, car) => {
    await page.evaluate(() => { if (!game.menu.open) game.toMenu('drive'); });
    await runOn(page, mode, track || 'drag');
    if (car) { await show('garage'); await page.waitForSelector(press('part-cars')); await go('part-cars'); await page.waitForSelector(press(`car-${car}`), { ...WAIT, state: 'attached' }); /* the list comes after the names of the pages */ await go(`car-${car}`); await page.waitForFunction(id => game.sim.garage.car.id === id && !document.querySelector('#menu.busy'), car, WAIT); await show('drive'); }
    await page.evaluate(g => { Object.assign(game.sim.save.gm ||= {}, g); document.querySelector('[data-key="start"]').click(); }, gm);
    await driving(page);
  };
  const say = (toast, note, color) => page.evaluate(([t, x, c]) => { const a = document.querySelector('#toast'), b = document.querySelector('#note'); a.textContent = t; a.classList.remove('big'); a.classList.toggle('show', !!t); /* as in a run: the drift zone makes room for it, also when an earlier note goes */ a.style.cssText = `color:${c};animation:none;opacity:1`; b.textContent = x; b.classList.add('show'); b.style.cssText = `color:${c};transition:none`; game.settle?.(); }, [toast, note, color || '#fff']);
  const quiet = () => page.evaluate(() => { const a = document.querySelector('#toast'); a.style.cssText = ''; a.classList.remove('show', 'big'); a.textContent = ''; const b = document.querySelector('#note'); b.style.cssText = 'transition:none'; b.classList.remove('show'); });
  /** The readouts with everything that can stand in them. */
  const LONG = ['CHAIN LOST - OFF TRACK', 'A  ·  angle 38/40  speed 25/30  line 28/30  +12,345'], DRAG = ['', '10.812 s @ 131.8 mph'];
  const readouts = async what => { await see(what); await say(...(/drag/.test(what) ? DRAG : LONG)); await see(`${what} with messages`); await quiet(); await card(true); await see(`${what} with a new song`); await card(false); };
  const card = on => page.evaluate(o => { const c = document.querySelector('.songcard'); c.classList.remove('slim'); if (!o) { c.classList.remove('on'); c.style.cssText = ''; return; } c.innerHTML = '<div class="cover none"></div><div><small>BACKROAD COUNTRY<i> · NOW PLAYING</i></small><b>Acid Jazz Groove</b><span>alex-morgan</span></div>'; c.style.transition = 'none'; c.classList.toggle('on', game.sounds.card.place()); }, on);
  const over = change => page.evaluate(c => { const s = game.sim.state; s.cd = 0; Object.assign(s, c); game.pause(false); }, change).then(() => page.waitForSelector('[data-do="retry"]', WAIT));
  const runs = async () => {
    await start('drift', 'depot');
    await page.evaluate(() => { game.sim.state.score = 1234567; game.sim.state.chain = 123456; game.sim.state.mult = 8; });
    await page.waitForTimeout(400);
    await page.evaluate(() => { game.sim.state.cd = 0; });
    await page.evaluate(() => game.advance(5, () => ({ throttle: 0, brake: 0, steer: 0 }))); // a replay needs some seconds
    await page.evaluate(() => { const s = game.sim.state; s.score = 1234567; s.chain = 123456; s.mult = 8; s.grace = 1; });
    await page.waitForTimeout(150);
    await readouts('run drift');
    await page.evaluate(() => game.pause(true));
    await see('paused', '#shade');
    await go('[data-do="radio"]'); await page.waitForSelector('dialog[open]'); await see('paused radio', 'dialog'); await shut();
    await go('[data-do="report"]'); await page.waitForSelector('dialog[open] img'); await see('paused bug report', 'dialog');
    await page.fill('.report textarea', 'x'); await go('report-send'); await page.waitForSelector('.report .code'); await see('bug report sent', 'dialog'); await shut();
    await go('[data-do="tune"]'); await page.evaluate(() => Promise.all(document.querySelector('#live').getAnimations().map(a => a.finished))); // it slides in
    for (const g of ['tunes', 'list-simple', 'list-all', 'row-press', 'row-ack', 'live-view']) { await go(g); await calm(page); await see(`live tuning ${g}`, '#live .page'); }
    const picked = await page.evaluate(() => { const { camDr, camGr } = game.sim.save.opts; return { camDr, camGr }; });
    await go('seat-show'); await see('cockpit view bar'); await page.evaluate(() => { const i = document.querySelector('[data-key="seat-up"]'); i.value = -5.5; i.dispatchEvent(new Event('input')); }); await see('cockpit view bar, changed'); await go('seat-reset');
    await page.evaluate(was => { Object.assign(game.sim.save.opts, was); game.camera = was.camDr ?? 0; }, picked);
    await go('live-close');
    await over({ score: 1234567, t: 0.001 });
    await said(page, 'number \\d+|Posted').catch(() => {});
    await see('results drift', '#shade');
    if (await page.$('[data-do="replay"]')) { await go('[data-do="replay"]'); await page.waitForTimeout(500); await see('drone replay'); await page.keyboard.press('Escape'); await page.waitForTimeout(100); }
  };
  const races = async () => {
    await start('ta', 'offroad'); await readouts('run time attack on dirt');
    await start('ta', 'depot', { taLaps: 3 });
    await page.evaluate(() => { const c = game.sim.state; c.cd = 0; c.laps = 1; c.lap = { ...c.lap, n: 1, laps: [71.5], sbest: 71.5 }; });
    await page.waitForSelector('[data-do="retry"]', WAIT); await see('results time attack', '#shade');
    await start('race', 'depot', { bots: 7, rLaps: 3 }); await readouts('run race');
    await page.evaluate(() => game.finish()).catch(() => {});
    await page.waitForSelector('[data-do="retry"]', WAIT); await see('results race', '#shade');
    await start('drag', null, { dOpp: 'same' }); await readouts('run drag');
    await page.evaluate(() => game.finish()).catch(() => {});
    await page.waitForSelector('[data-do="retry"]', WAIT); await see('results drag', '#shade');
    await start('tandem', 'depot'); await readouts('run tandem');
    await page.evaluate(() => game.pause(true));
    await start('ta', 'park', {}, 'ford_bronco_4dr_2022'); await readouts('run off-road park');
    await page.evaluate(() => { game.sim.range(); for (let k = 0; k < 60; k++) game.sim.step(1 / 120, {}); game.drawOnce(0.01); }); await readouts('run off-road park in low range');
    await page.evaluate(() => { game.sim.state.trail = { id: 'fins', share: 1, t: 754.3, gates: [] }; game.drawOnce(0.01); }); await see('run off-road park, the longest text');
    await page.evaluate(() => { game.sim.state.trail = { ...game.sim.state.trail, strip: 'water' }; game.drawOnce(0.01); }); await see('run off-road park, on a strip of the Surface Lab');
    await page.evaluate(() => { game.sim.state.trail = { id: 'dunes', share: 1, t: 754.3, gates: [] }; game.drawOnce(0.01); }); await see('run off-road park, on the dunes');
    await page.evaluate(() => game.pause(true)); await see('paused in the off-road park', '#shade');
    await go('[data-do="elsewhere"]'); await see('start elsewhere', '#shade');
    await page.evaluate(() => game.toMenu('drive')); await calm(page); await see('drive page of the off-road park'); await start('ta', 'park', {}, 'ford_bronco_4dr_2022'); await page.evaluate(() => game.pause(true));
    for (const id of ['endlessdunes', 'endlesstrail', 'endlessrockies']) { await start('ta', id, {}, 'f150_raptor_r'); await page.evaluate(() => { const { trip } = game.sim.state; if (trip) Object.assign(trip, { far: 20500, t: 1995, flips: 12, air: 114.2 }); game.drawOnce(0.01); }); await readouts(`run ${id}, the longest text`); } await page.evaluate(() => game.pause(true));
  };
  const layouts = async () => {
    if (!hand) return;
    for (const [truck, modes] of [[false, ['drift', 'ta', 'race', 'drag']], [true, ['drift', 'ta', 'race']]]) { // a car on the road, then a truck with a low range on dirt
    await page.evaluate(() => { document.querySelector('#menu').hidden = false; });
    if (truck) await start('ta', 'park', {}, 'ford_bronco_4dr_2022'); else await start('drift', 'depot', {}, 'mustang');
    await page.evaluate(() => game.pause(true));
    for (const hudStyle of ['clean', 'min']) for (const mode of modes) for (const [steerMode, pedals, manual, swap, footTwo = false] of [['tilt', 'slider', true, false], ['stick', 'slider', false, true], ['buttons', 'buttons', true, false], ['buttons', 'slider', true, true], ...(mode === 'drag' ? [] : [['tilt', 'slider', true, false, true], ['stick', 'slider', false, true, true], ['buttons', 'slider', true, false, true]])]) {
      await page.evaluate(([h, m, s, p, g, l, two]) => { for (const s of ['#shade', '#menu']) document.querySelector(s).hidden = true; document.body.classList.remove('inmenu'); Object.assign(game.sim.save.opts, { hudStyle: h, steerMode: s, pedals: p, swap: l, footTwo: two }); game.layout(m, g); }, [hudStyle, mode, steerMode, pedals, manual, swap, footTwo]);
      const at = `${truck ? 'truck ' : ''}${hudStyle} ${mode} ${steerMode} ${pedals}${manual ? ' manual' : ''}${swap ? ' left-handed' : ''}${footTwo ? ' two bars' : ''}`;
      if (truck) { await quiet(); await page.addStyleTag({ content: '.songcard { display: none !important; }' }).then(async tag => { n++; for (const f of await page.evaluate(look, safe)) (found[f] ||= []).push(`${at} without a message`); await tag.evaluate(t => t.remove()); }); }
      await say(...(mode === 'drag' ? DRAG : LONG));
      for (const song of [false, true]) {
        await card(song);
        const list = await page.evaluate(look, safe);
        n++;
        for (const f of list) (found[f] ||= []).push(at + (song ? ' with a new song' : ''));
      }
      if (tools.shots) await page.screenshot({ path: path.join(tools.shots, `${name}-hud-${truck ? 'truck-' : ''}${hudStyle}-${mode}-${steerMode}-${pedals}${footTwo ? '-two' : ''}.jpg`.replaceAll(' ', '_')), type: 'jpeg', quality: 80 });
    }
    await card(false);
    }
  };
  const all = { menus, others, builder, runs, races, layouts }, only = process.argv.find(a => a.startsWith('--part='))?.slice(7);
  for (const [what, f] of Object.entries(all)) if (!only || only.split(',').includes(what)) await part(what, f);
  const list = Object.entries(found), bad = problems.filter(t => !/ERR_FAILED|ERR_BLOCKED|status of [45]|^[45]\d\d /.test(t));
  tools.check(`${n} screens fit: ${name}`, !list.length && !bad.length, list.length ? `${list.length} faults, such as ${list.slice(0, 3).map(([f]) => f).join(' | ')}` : bad[0] || 'nothing cut off, covered, too small or too pale');
  if (list.length && process.argv.includes('--all')) console.log(list.map(([f, at]) => `    ${f}  [${at.length > 3 ? `${at.length}x: ` : ''}${at.slice(0, 3).join(', ')}]`).join('\n'));
  if (bad.length) console.log(bad.slice(0, 5).join('\n'));
  await page.close();
}

/** tools: { newPage, origin, check, shots } from drive-next.mjs. */
export async function screenChecks(tools) {
  if (tools.shots) fs.mkdirSync(tools.shots, { recursive: true });
  const size = process.argv.find(a => a.startsWith('--size='))?.slice(7).split(','), queue = Object.keys(SCREENS).filter(n => !size || size.some(s => n === s || n.includes(s) && !Object.hasOwn(SCREENS, s)));
  await Promise.all(Array.from({ length: +process.argv.find(a => a.startsWith('--jobs='))?.slice(7) || 4 }, async () => { while (queue.length) { const n = queue.shift(); await one(tools, n).catch(e => tools.check(`screens: ${n}`, false, e.message.split('\n')[0])); } }));
}
