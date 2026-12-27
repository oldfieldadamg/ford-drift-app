// The SETTINGS page, made from the table in settings-list.js, and the HELP page.
import { OLD_GAME, siteFolder } from '../core/site.js';
import { VERSION } from '../core/version.js';
import { ask } from './ask.js';
import { button, check, choice, el, onTap, slider } from './dom.js';
import { JUMPS, SETTINGS, TABS, valueOf } from './settings-list.js';

let help; // its text is only downloaded for those who open the page

export function settingsPage(game, redraw) {
  if (!help) import('./settings-help.js').then(m => { if (help) return; help = m.HELP; redraw(); }, console.info);
  const { sim } = game, { opts } = sim.save, tab = Object.hasOwn(TABS, opts.setTab) ? opts.setTab : 'drive';
  const row = s => {
    const all = { ...s, help: help?.[s.key], key: `set-${s.key}`, value: valueOf(opts, s) }, set = v => game.set(s.key, v, s.now);
    return s.choices ? choice({ ...all, options: s.choices, onchange: v => { set(v); redraw(); } }) : s.show ? slider({ ...all, oninput: set }) : check({ ...all, onchange: set });
  };
  const act = (title, about, text, onclick, kind) => el('div.field', {}, el('div.top', {}, el('b', {}, title)), button(text, { key: `act-${text}`, onclick }, kind), about && el('p', {}, about));
  const more = {
    drive: [act('Ghosts and lap records', 'Deletes every saved ghost and lap record of this game. v4.8 keeps its own.', 'CLEAR', async () => { if (await ask({ title: 'Delete every ghost and lap record?', ok: 'DELETE', danger: true })) game.clearGhosts(); })],
    sound: [
      act('Radio', 'Stations, songs and what is playing. During a run it is in the pause panel.', 'OPEN THE RADIO', () => game.sounds.keys.radio()),
      act('Engine test', 'The car in the garage: idle, full gas, lift, a blip.', '\u25b6 HEAR THE ENGINE', () => game.sounds.preview()),
      ownSong(game, redraw),
    ],
    game: [
      act('Driver name', `${game.online.name ? `You drive as \u201c${game.online.name}\u201d. ` : ''}Shown on the online boards and on tracks you share. Nobody else can use it.`, game.online.name ? 'CHANGE NAME' : 'PICK A NAME', async () => { await game.online.askName(); redraw(); }),
      act('Something wrong?', 'Tell us what happened. A picture and what the game knows about the run go along.', 'REPORT A BUG', game.report),
      act('What\u2019s new', '', `SHOW WHAT\u2019S NEW IN ${VERSION.toUpperCase()}`, whatsNew),
      act('Reset all progress', 'Erases credits, upgrades, tunes, scores and settings of this game on this device. Your own cars and tracks and v4.8\u2019s progress stay. This cannot be undone.', 'RESET ALL PROGRESS', async () => {
        if (await ask({ title: 'Erase all credits, upgrades, tunes, scores and settings?', detail: 'This cannot be undone.', ok: 'ERASE', danger: true }) && await ask({ title: 'Are you sure?', ok: 'ERASE EVERYTHING', danger: true })) game.resetAll();
      }, 'danger'),
    ],
    dev: [
      act('Jump physics', '', 'RESET JUMP PHYSICS', () => { for (const s of SETTINGS) if (JUMPS.includes(s.key)) game.set(s.key, s.or); redraw(); }),
      act('Test credits', 'For trying upgrades.', '+5,000 TEST CREDITS', () => { sim.save.credits = sim.garage.credits + 5000; game.changed(); redraw(); }),
    ],
  }[tab] || [];
  return [
    el('div.chips', { role: 'group', 'aria-label': 'Kind of setting' }, Object.entries(TABS).map(([id, name]) => el('button.chip', { key: `tab-${id}`, 'aria-pressed': id === tab, onclick: () => { opts.setTab = id; game.changed(); redraw(true); } }, name))),
    el('div.rows', {}, [...SETTINGS.filter(s => s.tab === tab).map(s => onTap(row(s), s.label)), ...more]),
  ];
}

let guide; // its text is only downloaded for those who open the page

export function helpPage(game) {
  const box = el('div.guide');
  if (guide) fillGuide(box, game);
  else import('../../data/how-to-play.html?raw').then(m => { guide = m.default; fillGuide(box, game); }, e => { console.info(e); box.textContent = 'This page could not be loaded. Check your connection and open it again.'; });
  return [el('div.buttons', {}, button('REPORT A BUG', { key: 'help-report', onclick: game.report })), box];
}
function fillGuide(box, game) {
  box.innerHTML = guide;
  const credits = [...new Set(game.sim.garage.cars().map(c => c.credit).filter(Boolean))];
  box.querySelector('[data-credits]').replaceWith(...credits.map(c => el('p', {}, c)));
  box.querySelector('[data-old]').href = siteFolder(location.pathname) + OLD_GAME;
}

function ownSong({ sounds }, redraw) {
  const pick = el('input', { type: 'file', accept: 'audio/*', hidden: true });
  pick.onchange = () => { if (pick.files[0]) sounds.pickFile(pick.files[0]).then(redraw, e => ask({ title: 'That file could not be stored', detail: e.message, cancel: '' })); };
  return el('div.field', {}, el('div.top', {}, el('b', {}, 'My own music file'), button('CHOOSE A FILE', { key: 'act-song', onclick: () => pick.click() })), pick,
    el('p', {}, sounds.file.name ? `Loaded: ${sounds.file.name}. ` : '', 'A song you own (mp3, m4a, ogg, wav). It stays on this device and repeats while you drive.'));
}

/** Resolves when the player has read it. The texts are only downloaded for the first visit after an update; without a connection there is no popup. */
export async function whatsNew() {
  const news = await import('../../data/whats-new.json').then(m => m.default, e => console.info(e));
  if (!news) return;
  await new Promise(done => {
    const box = el('dialog.ask.news', { 'aria-label': 'What\u2019s new' }, el('strong', {}, `What\u2019s new in ${VERSION}`), el('ul', {}, news[VERSION].map(([title, text]) => el('li', {}, el('b', {}, title), text))), el('div.buttons', {}, button('LET\u2019S DRIFT', { onclick: () => box.close() }, 'main')));
    box.onclose = () => { box.remove(); done(); };
    document.body.append(box);
    box.showModal();
    box.scrollTop = 0;
  });
}
