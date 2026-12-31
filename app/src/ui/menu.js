// The menu: the start screen (home.js), pages beside the car, and a bar with START that is always on screen. What the buttons do is in main.js.
import { SIDES, sideOf, typeName } from '../core/sides.js';
import { NAME } from '../core/version.js';
import { button, el } from './dom.js';
import { drivePage, driveView, trackName } from './drive.js';
import { garagePage, garageView, shopPage } from './garage-door.js';
import { createHome } from './home.js';
import { padHints } from './pad-hints.js';
import { helpPage, settingsPage } from './settings-door.js';
import { boardsPage, communityPage } from '../online/doors.js';
import { bestsPage } from './bests-page.js';
import { tuningPage, tuningView } from './tuning-door.js';
import { workshopPage, workshopView } from '../workshop/door.js';

const PAGES = { drive: 'DRIVE', garage: 'GARAGE', shop: 'SHOP', tuning: 'SETUP', settings: 'SETTINGS', help: 'HELP' };
const STRIP = '(max-height: 520px) and (orientation: landscape), (max-width: 520px) and (orientation: portrait)'; // phones: here the pages of STRIPS are a strip along the bottom edge, and the car has the rest
const STRIPS = ['garage', 'shop', 'tuning'], PLAIN = ['settings', 'help']; // PLAIN: on an upright phone they have the whole screen
const INSIDE = { workshop: 'garage', boards: 'drive', community: 'drive', bests: 'drive' }; // pages without a tab of their own, and the page they belong to

/**
 * root: #menu in index.html. game: { sim, choice, own, broken, canResume, pick(change), pickCar(id), changed(), dressed(extras), set(key, value, now), show(page), shop(part), take(side, now), start(), resume(), build(), edit(id), clearGhosts(), resetAll(), workshop, online, report() }. workshop: from crafting.js, online: from connecting.js.
 * area is the free part of the screen, where the car is seen; on the start screen (`home`), home.area.
 */
export function createMenu(root, game, still) {
  const views = { drive: driveView(), garage: garageView(), shop: {}, tuning: tuningView(), workshop: workshopView(), bests: {} }, make = { drive: drivePage, garage: garagePage, shop: shopPage, tuning: (g, again, view) => tuningPage(g, again, undefined, view), settings: settingsPage, help: helpPage, workshop: workshopPage, boards: boardsPage, community: communityPage, bests: bestsPage };
  let at = 'home', busy = false, ready = false, drawn; // ready: the first picture is there
  const small = window.matchMedia(STRIP), facts = el('div.facts');
  const area = el('div.view', { title: 'Drag to turn the car' }), name = el('div.carname', { 'aria-live': 'polite' }), credits = el('div.credits'), page = el('div.page', { tabIndex: -1 }), what = el('div.what');
  const resume = button('RESUME', { key: 'resume', onclick: () => (own() ? own().other[1]() : game.resume()) }), start = button('START', { key: 'start', onclick: () => (own() ? own().main[1]() : game.start()) }, 'main');
  const act = button('', { key: 'act', hidden: true, onclick: () => views[at].act?.run() }, 'main'); // what a page wants to have beside START: views[page].act = { text, run, off: true if it cannot be pressed }
  const own = () => at === 'workshop' && game.workshop.bar; // the car on the bench has buttons of its own
  const tabs = Object.entries(PAGES).map(([id, text]) => el('button', { key: `page-${id}`, onclick: () => show(id) }, text));
  const half = el('b'), back = el('button.half', { key: 'home', title: 'On-road or off-road', onclick: () => { show('home'); home.focus(); } }, half, el('small', {}, NAME)), home = createHome(game, still);
  start.dataset.first = '';
  start.dataset.do = 'go';
  resume.dataset.do = 'resume';
  const hints = padHints({ ok: 'Select', back: 'Back', pages: 'Pages', go: 'Drive' });
  area.append(name);
  root.append(home.box, area, el('div.side', {}, el('header', {}, el('h1', {}, back), credits), el('nav', { 'aria-label': 'Pages' }, tabs), facts, page, el('footer', {}, what, el('div.buttons', {}, act, resume, start)), hints.box));

  function bar() {
    const side = sideOf(game.choice.track, game.sim.tracks.good);
    document.documentElement.classList.toggle('off', side === 'off'); // earth tones, theme.css
    if (at === 'home') { home.draw(busy); return; }
    half.textContent = SIDES[side];
    back.setAttribute('aria-label', `${SIDES[side]}. Back to the start screen`);
    back.disabled = busy;
    const { garage } = game.sim, { choice } = game, allowed = busy ? 'yes' : garage.allowed(choice.track), chosen = game.sim.tuning.driveModes().find(m => m.on && !m.isDefault);
    credits.textContent = `\u2605 ${garage.credits.toLocaleString('en-US')}`;
    credits.setAttribute('aria-label', `${garage.credits} credits`);
    const person = at === 'garage' && views.garage.part === 'driver';
    name.textContent = busy ? 'Loading' : person ? 'Your driver' : garage.car.name;
    const told = page.querySelector('.told'); // what a page has to say about the car
    if (root.classList.contains('strip')) facts.replaceChildren(...(told ? [told] : person ? [el('b', {}, name.textContent)] : [el('b', {}, name.textContent), el('span', {}, garage.cars().find(c => c.id === garage.car.id)?.line), ...garage.figures().map(([text, share]) => el('div.figure', {}, el('span', {}, text), el('i', {}, el('b', { style: `width:${Math.round(share * 100)}%` }))))]));
    what.replaceChildren(el('b', {}, garage.car.name), el('span', {}, allowed === 'yes' ? [trackName(choice.track, game.sim), typeName(choice, game.sim.tracks.good), chosen?.name].filter(Boolean).join(' · ') : allowed === 'trucks' ? 'Dirt is for trucks and SUVs' : allowed === 'low' ? 'The trail needs a Bronco or a Raptor R' : 'This car can\u2019t go off-road'));
    what.classList.toggle('warn', allowed !== 'yes');
    start.textContent = allowed !== 'yes' ? 'PICK A CAR' : game.canResume ? 'NEW RUN' : 'START';
    start.disabled = resume.disabled = busy;
    resume.hidden = !game.canResume;
    resume.textContent = 'RESUME';
    const extra = views[at]?.act;
    act.hidden = !extra;
    start.classList.toggle('main', !extra);
    if (extra) { act.textContent = extra.text; act.disabled = busy || !!extra.off; start.hidden = game.canResume; } else start.hidden = false;
    if (!own()) return;
    const { name: car, line, main, other } = own();
    name.textContent = busy ? 'Working' : car;
    what.replaceChildren(el('b', {}, car), el('span', {}, line));
    what.classList.remove('warn');
    [start.textContent, resume.textContent] = [main[0], other[0]];
    resume.hidden = false;
  }
  /** Draws the page again. The focus and the place in the page stay, unless `fresh`. */
  function redraw(fresh = false) {
    root.classList.toggle('home', at === 'home');
    home.playing = at === 'home' && !root.hidden && ready;
    if (at === 'home') { bar(); return; }
    const now = sideOf(game.choice.track, game.sim.tracks.good);
    if (now !== drawn) { drawn = now; views.drive = driveView(); } // the other half has other tracks: no search from here
    const focus = root.contains(document.activeElement) && document.activeElement.dataset.key, y = page.scrollTop, row0 = page.querySelector('.tracks'), x = row0?.scrollLeft, places = [...page.querySelectorAll('.lane, .lane .pictures')].map(e => [e.scrollLeft, e.scrollTop]);
    page.className = `page ${at}`;
    const strip = STRIPS.includes(at) && small.matches;
    root.classList.toggle('strip', strip);
    root.classList.toggle('plain', PLAIN.includes(at));
    root.classList.toggle('list', strip && (at !== 'garage' || !['cars', undefined].includes(views.garage.part))); // settings below each other: only pictures move sideways
    facts.replaceChildren();
    page.replaceChildren(...make[at](game, redraw, views[at]));
    bar();
    page.scrollTop = fresh === true ? 0 : y;
    const row = page.querySelector('.tracks:not(.grid)'), on = row?.querySelector('[aria-pressed="true"]');
    if (row) row.scrollLeft = row0?.childElementCount === row.childElementCount ? x : (on ? on.parentElement.offsetLeft - row.offsetLeft - (row.clientWidth - on.offsetWidth) / 2 : 0);
    const lane = page.querySelector('.lane'), its = lane?.querySelector('.car [aria-pressed="true"]');
    if (fresh !== true) page.querySelectorAll('.lane, .lane .pictures').forEach((e, i) => { if (places[i]) [e.scrollLeft, e.scrollTop] = places[i]; });
    else if (its) lane.scrollLeft = its.offsetLeft - (lane.clientWidth - its.offsetWidth) / 2;
    if (focus) (root.querySelector(`[data-key="${CSS.escape(focus)}"]`) || (INSIDE[at] && page.querySelector('button')))?.focus({ preventScroll: true }); // the Workshop has other controls once a car is on the bench
  }
  const undress = () => { if (views.shop.tried) { views.shop.tried = ''; game.dressed(); } }; // what was only tried on in the SHOP
  function show(id = at) {
    const fresh = at !== id || root.hidden, before = root.hidden ? '' : at;
    if (id !== 'shop') undress();
    if (id === 'home') { at = id; game.workshop.show(false); root.hidden = false; redraw(); return; }
    at = Object.hasOwn(PAGES, id) || Object.hasOwn(INSIDE, id) ? id : 'drive';
    const tab = INSIDE[at] || at;
    game.workshop.show(at === 'workshop');
    if (root.hidden) { root.hidden = false; page.replaceChildren(); }
    tabs.forEach((t, i) => t.setAttribute('aria-current', Object.keys(PAGES)[i] === tab ? 'page' : 'false'));
    if (fresh && (at === 'shop' || at === 'tuning')) { game.sim.tuning.ready(); game.dressed(); }
    redraw(fresh);
    tabs[Object.keys(PAGES).indexOf(tab)].scrollIntoView({ block: 'nearest', inline: 'nearest' });
    if (before === 'home') tabs[Object.keys(PAGES).indexOf(tab)].focus({ preventScroll: true });
    if (fresh && INSIDE[at]) page.querySelector('button').focus({ preventScroll: true }); else if (fresh && INSIDE[before] === at) reveal(before);
  }
  small.addEventListener('change', () => { if (STRIPS.includes(at) && !root.hidden) redraw(true); });
  /** The SHOP, at one part. */
  function shop(id) { views.shop = { at: id }; show('shop'); }
  /** The SETUP page, at one group of tuning-door.js. */
  function setup(part) { views.tuning.part = part; show('tuning'); }
  /** The DRIVE page with one of its pickers: car or track. */
  function pick(what) { views.drive.pick = what; show('drive'); reveal(`show-${what}`); }
  /** Brings a control of the page into view. */
  function reveal(key) { const e = page.querySelector(`[data-key="${key}"]`); e?.scrollIntoView({ block: 'center' }); e?.focus({ preventScroll: true }); }
  return {
    area, show, shop, setup, pick, redraw, reveal, bar,
    get open() { return !root.hidden; },
    /** The start screen, while it is shown. */
    get home() { return !root.hidden && at === 'home' ? home : undefined; },
    get page() { return root.hidden ? '' : at; },
    get wears() { return at === 'garage' && !root.hidden && views.garage.part === 'driver' ? views.garage.piece || 'helmet' : undefined; }, // the part of the driver's outfit that is looked at
    get part() { return at === 'shop' ? views.shop.group : undefined; }, get item() { return at === 'shop' ? views.shop.at : undefined; },
    hide() { undress(); game.workshop.show(false); at = at === 'home' ? 'drive' : INSIDE[at] || at; root.hidden = true; home.playing = false; },
    /** The first picture is there: what is not needed for it may be downloaded now. */
    ready() { if (ready) return; ready = true; home.playing = at === 'home' && !root.hidden; },
    /** 1: the next page, -1: the one before. */
    turn(by) { if (at === 'home') { show('drive'); return; } const ids = Object.keys(PAGES); show(ids[(ids.indexOf(INSIDE[at] || at) + by + ids.length) % ids.length]); },
    /** Esc or B: back to the page before, into the run, if there is one, or to the start screen. */
    leave() { if (INSIDE[at]) show(INSIDE[at]); else if (game.canResume) game.resume(); else if (at !== 'home') { show('home'); home.focus(); } },
    focusStart() { if (at === 'home') home.focus(); else start.focus({ preventScroll: true }); },
    /** START on a gamepad: drives on if a run waits, or begins one. The car on the bench of the Workshop cannot be driven yet. */
    go() { if (at === 'home') home.go(); else if (!own()) (resume.hidden ? start : resume).click(); },
    /** While a car is loading: its id, if it was picked in a list, or true. */
    set busy(id) {
      busy = !!id;
      root.classList.toggle('busy', busy);
      for (const b of page.querySelectorAll('[data-key^="car-"]')) b.toggleAttribute('data-coming', b.dataset.key === `car-${id}`);
      bar();
    },
  };
}
