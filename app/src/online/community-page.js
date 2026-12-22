// The page with the tracks that players share, reached from DRIVE and from the Track Builder.
import { ask } from '../ui/ask.js';
import { button, el, search } from '../ui/dom.js';
import { TAGS, picture } from '../ui/drive.js';
import { driverChip } from './boards-page.js';

const FILTERS = { all: 'All tracks', race: 'Racing tracks', drift: 'Drift tracks', off: 'Dirt tracks', stage: 'Stages (A to B)', circuit: 'Circuits', mine: 'Shared by me' }, HARD = ['', 'Easy', 'Medium', 'Hard'];
const metres = m => (m >= 1000 ? `${(m / 1000).toFixed(1)} km` : `${Math.round(m)} m`);

/** Which entries to show. list: from community.js, view: { q, filter }, mine(entry). */
export function pickShared(list, { q, filter }, mine) {
  const words = q.trim().toLowerCase(), fits = { all: () => true, mine, stage: m => m.open, circuit: m => !m.open }[filter] || (m => m.tags.includes(filter));
  return list.filter(m => fits(m) && (!words || `${m.name}\n${m.author}`.toLowerCase().includes(words)));
}

export function communityPage(game, redraw) {
  const { online } = game, { tracks, shared: view } = online, note = el(`p.note.said${view.bad ? '.warn' : ''}`, { role: 'status' }, view.said);
  const say = (said, bad = false) => { Object.assign(view, { said, bad }); }, name = m => `\u201c${m.name}\u201d`;
  /** One thing at a time. */
  async function job(text, work) {
    if (view.busy) return;
    view.busy = true;
    say(text);
    redraw();
    try { say(await work()); } catch (e) { console.info(e); say(`That did not work: ${e.message}`, true); }
    view.busy = false;
    view.redraw();
  }
  view.redraw = redraw;
  const load = again => tracks.all(again).then(list => { Object.assign(view, { list, error: '' }); }, e => { view.error = e.message; }).then(() => { view.asked = false; view.fill(); });
  async function get(m, local) {
    if (local && !await ask({ title: `Replace your copy of ${name(m)}?`, detail: 'The shared version takes its place. Changes that you made to your copy are lost.', ok: 'REPLACE' })) return;
    job(`Downloading ${name(m)}\u2026`, async () => { const { id, spec } = await tracks.fetch(m); await online.keep(id, spec); return `${name(m)} is in your tracks. Press DRIVE to try it.`; });
  }
  async function remove(m) {
    if (!await ask({ title: `Take ${name(m)} out of Community tracks?`, detail: 'Your own copy stays under My tracks.', ok: 'TAKE IT OUT', danger: true })) return;
    job('Taking it out\u2026', async () => { await tracks.remove(m.id); view.list = await tracks.all(); return `${name(m)} is no longer shared.`; });
  }
  const card = m => {
    const local = tracks.local(m.id), mine = tracks.mine(m), props = (what, onclick) => ({ key: `${what}-${m.id}`, 'aria-label': `${what === 'get' ? (local ? 'Update' : 'Download') : what === 'go' ? 'Drive' : 'Take out'} ${m.name}`, onclick, disabled: !!view.busy });
    return el('div.box.shared', {}, m.card ? picture(m.card) : el('div.map'), el('b', {}, m.name), el('small', {}, `by ${m.author}${mine ? ' (you)' : ''}`),
      el('small', {}, [m.open ? 'Stage' : 'Circuit', m.metres && metres(m.metres), HARD[m.stars]].filter(Boolean).join(' \u00b7 ')), el('span.tags', {}, m.tags.filter(t => Object.hasOwn(TAGS, t)).map(t => el(`i.${t}`, {}, TAGS[t]))),
      el('div.buttons', {}, local && button('DRIVE', props('go', () => online.drive(local))), (!local || !mine) && button(local ? 'UPDATE' : 'DOWNLOAD', props('get', () => get(m, local))), mine && button('TAKE OUT', props('out', () => remove(m)))));
  };
  const box = el('div.sharedlist'), found = el('p.note', {});
  view.fill = () => {
    const list = pickShared(view.list || [], view, tracks.mine);
    box.replaceChildren(...list.map(card));
    found.textContent = view.error ? `The list could not be loaded: ${view.error}.` : !view.list ? 'Loading\u2026' : list.length ? '' : view.list.length ? 'No track fits.' : 'No shared tracks yet. Save one in the Track Builder to be the first.';
  };
  if (online.on && !view.list && !view.error && !view.asked) { view.asked = true; load(); }
  if (online.on) view.fill(); else found.textContent = online.OFF;
  return [
    el('div.buttons', {}, button('\u2039 DRIVE', { key: 'c-back', onclick: () => game.show('drive') }), button('REFRESH', { key: 'c-again', onclick: () => { if (view.asked) return; Object.assign(view, { list: undefined, error: '', asked: true }); say(''); redraw(); if (online.on) load(true); } }), button('BUILD A TRACK', { key: 'c-build', onclick: () => game.build() })),
    el('h2', {}, 'Community tracks'),
    el('p.note', {}, `Tracks that players made and shared. ${online.sharing ? 'Tracks that you save in the Track Builder are shared here too; Settings > Game turns that off.' : 'Your tracks are only shared when you press SHARE in the Track Builder.'}`),
    driverChip(online, redraw),
    el('div.tools', {}, search('Search by track or driver', 'c-q', view.q, v => { view.q = v; view.fill(); }),
      el('select', { key: 'c-filter', 'aria-label': 'Show', onchange: e => { view.filter = e.target.value; view.fill(); } }, Object.entries(FILTERS).map(([v, t]) => el('option', { value: v, selected: v === view.filter }, t)))),
    note, box, found,
  ];
}
