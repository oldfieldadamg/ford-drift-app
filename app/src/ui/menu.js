// The menu: pages beside the car, and a bar with START that is always on screen. What the buttons do is in main.js.
import { MODES } from '../core/choose.js';
import { VERSION } from '../core/version.js';
import { button, el } from './dom.js';
import { drivePage, driveView, trackName } from './drive.js';
import { garagePage, garageView } from './garage.js';
import { helpPage, settingsPage } from './settings.js';
import { boardsPage } from '../online/boards-page.js';
import { communityPage } from '../online/community-page.js';
import { bestsPage } from './bests-page.js';
import { tuningPage } from './tuning.js';
import { workshopPage, workshopView } from '../workshop/page.js';

const PAGES = { drive: 'DRIVE', garage: 'GARAGE', tuning: 'TUNING', settings: 'SETTINGS', help: 'HELP' };
const INSIDE = { workshop: 'garage', boards: 'drive', community: 'drive', bests: 'drive' }; // pages without a tab of their own, and the page they belong to

/**
 * root: #menu in index.html. game: { sim, choice, own, broken, canResume, pick(change), pickCar(id), changed(), dressed(), set(key, value, now), show(page), start(), resume(), build(), edit(id), clearGhosts(), resetAll(), workshop, online }. workshop: from crafting.js, online: from connecting.js.
 * area is the free part of the screen, where the car is seen.
 */
export function createMenu(root, game) {
  const views = { drive: driveView(), garage: garageView(), workshop: workshopView(), bests: {} }, make = { drive: drivePage, garage: garagePage, tuning: (g, again) => tuningPage(g, again), settings: settingsPage, help: helpPage, workshop: workshopPage, boards: boardsPage, community: communityPage, bests: bestsPage };
  let at = 'drive', busy = false;
  const area = el('div.view', { title: 'Drag to turn the car' }), name = el('div.carname', { 'aria-live': 'polite' }), credits = el('div.credits'), page = el('div.page', { tabIndex: -1 }), what = el('div.what');
  const resume = button('RESUME', { key: 'resume', onclick: () => (own() ? own().other[1]() : game.resume()) }), start = button('START', { key: 'start', onclick: () => (own() ? own().main[1]() : game.start()) }, 'main');
  const own = () => at === 'workshop' && game.workshop.bar; // the car on the bench has buttons of its own
  const tabs = Object.entries(PAGES).map(([id, text]) => el('button', { key: `page-${id}`, onclick: () => show(id) }, text));
  start.dataset.first = '';
  start.dataset.do = 'go';
  resume.dataset.do = 'resume';
  area.append(name);
  root.append(area, el('div.side', {}, el('header', {}, el('h1', {}, el('small', {}, `FAN MADE · V${VERSION.toUpperCase()}`), 'Drift App'), credits), el('nav', { 'aria-label': 'Pages' }, tabs), page, el('footer', {}, what, el('div.buttons', {}, resume, start))));

  function bar() {
    const { garage } = game.sim, { choice } = game, allowed = garage.allowed(choice.track);
    credits.textContent = `\u2605 ${garage.credits.toLocaleString('en-US')}`;
    credits.setAttribute('aria-label', `${garage.credits} credits`);
    name.textContent = busy ? 'Loading' : garage.car.name;
    what.replaceChildren(el('b', {}, garage.car.name), el('span', {}, allowed === 'yes' ? `${trackName(choice.track, game.sim)} · ${MODES[choice.mode]}` : allowed === 'kit' ? 'Needs a Rally kit (Garage) for this track' : 'This car can\u2019t go off-road'));
    what.classList.toggle('warn', allowed !== 'yes');
    start.textContent = allowed === 'kit' ? 'GET RALLY KIT' : allowed === 'never' ? 'PICK A CAR' : game.canResume ? 'NEW RUN' : 'START';
    start.disabled = resume.disabled = busy;
    resume.hidden = !game.canResume;
    resume.textContent = 'RESUME';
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
    const focus = root.contains(document.activeElement) && document.activeElement.dataset.key, y = page.scrollTop, row0 = page.querySelector('.tracks'), x = row0?.scrollLeft;
    page.className = `page ${at}`;
    page.replaceChildren(...make[at](game, redraw, views[at]));
    bar();
    page.scrollTop = fresh === true ? 0 : y;
    const row = page.querySelector('.tracks:not(.grid)'), on = row?.querySelector('[aria-pressed="true"]');
    if (row) row.scrollLeft = row0?.childElementCount === row.childElementCount ? x : (on ? on.parentElement.offsetLeft - row.offsetLeft - (row.clientWidth - on.offsetWidth) / 2 : 0);
    if (focus) (root.querySelector(`[data-key="${CSS.escape(focus)}"]`) || (INSIDE[at] && page.querySelector('button')))?.focus({ preventScroll: true }); // the Workshop has other controls once a car is on the bench
  }
  function show(id = at) {
    const fresh = at !== id || root.hidden, before = root.hidden ? '' : at;
    at = Object.hasOwn(PAGES, id) || Object.hasOwn(INSIDE, id) ? id : 'drive';
    const tab = INSIDE[at] || at;
    game.workshop.show(at === 'workshop');
    if (root.hidden) { root.hidden = false; page.replaceChildren(); }
    tabs.forEach((t, i) => t.setAttribute('aria-current', Object.keys(PAGES)[i] === tab ? 'page' : 'false'));
    redraw(fresh);
    tabs[Object.keys(PAGES).indexOf(tab)].scrollIntoView({ block: 'nearest', inline: 'nearest' });
    if (fresh && INSIDE[at]) page.querySelector('button').focus({ preventScroll: true }); else if (fresh && INSIDE[before] === at) reveal(before);
  }
  /** Brings a control of the page into view. */
  function reveal(key) { const e = page.querySelector(`[data-key="${key}"]`); e?.scrollIntoView({ block: 'center' }); e?.focus({ preventScroll: true }); }
  return {
    area, show, redraw, reveal, bar,
    get open() { return !root.hidden; },
    hide() { game.workshop.show(false); at = INSIDE[at] || at; root.hidden = true; },
    /** 1: the next page, -1: the one before. */
    turn(by) { const ids = Object.keys(PAGES); show(ids[(ids.indexOf(INSIDE[at] || at) + by + ids.length) % ids.length]); },
    /** Esc or B: back to the page before, or into the run, if there is one. */
    leave() { if (INSIDE[at]) show(INSIDE[at]); else if (game.canResume) game.resume(); },
    focusStart() { start.focus({ preventScroll: true }); },
    /** While a car is loading. */
    set busy(on) { busy = on; root.classList.toggle('busy', on); bar(); },
  };
}

/** The drawer with the tuning sliders during a run. onClose is called when it was open. */
export function createLiveTuning(root, game, onClose) {
  const body = el('div.page.tuning'), close = button('CLOSE', { onclick: () => toggle(false) });
  root.append(el('header', {}, el('b', {}, 'LIVE TUNING'), close), body);
  function redraw() { const y = body.scrollTop; body.replaceChildren(...tuningPage(game, redraw, true)); body.scrollTop = y; }
  function toggle(on = root.hidden) {
    if (on === !root.hidden) return;
    root.hidden = !on;
    if (on) { redraw(); return; }
    document.activeElement?.blur(); // the arrow keys drive again
    onClose();
  }
  return { toggle, get open() { return !root.hidden; } };
}
