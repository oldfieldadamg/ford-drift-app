// The online boards, driver names and community tracks in the game. The rules are in online/, where nothing knows of the game.
import cards from '../data/track-cards.json';
import { keepResult } from './core/device-boards.js';
import { NUMBER, OLD_SEASONS, SEASON, VERSION } from './core/version.js';
import { afterRun } from './online/after.js';
import { boardFor, boardTracks, boardsOf } from './online/boards.js';
import { createCommunity } from './online/community.js';
import { RULE, createNames, tidy, valid } from './online/names.js';
import { createScores } from './online/scores.js';
import { serverFor } from './online/server.js';
import { createStore } from './online/store.js';
import { createUnsent } from './online/unsent.js';
import { v27Order } from './modes/race.js';
import { v27DriveOf } from './physics/cars.js';
import { v27GM } from './physics/settings.js';
import { ask } from './ui/ask.js';
import { bestTable } from './ui/bests-page.js';
import { el } from './ui/dom.js';

const PREVIEW = VERSION === NUMBER ? '' : `These are test boards. They are emptied when version ${NUMBER} comes out.`;

/** m, from main.js: { sim, choice, storage, makeRoom(), panel, menu, changed(), keepTrack(id, spec), driveTrack(id) }. */
export function createConnecting(m) {
  const server = serverFor(location, m.storage), save = () => m.sim.save, isStage = id => !!cards[id]?.open;
  const picked = () => { const gm = v27GM({ save: structuredClone({ gm: save().gm }) }); return gm.practice ? { ...gm, taLaps: 0 } : gm; }; // practice has no last lap
  const usual = track => boardFor(track, isStage(track), save().opts.time, picked());
  const view = { track: 'fair', board: '', season: SEASON, key: '' }, shared = { q: '', filter: 'all', said: '', list: undefined, error: '' };
  const store = server && createStore({ server, fetch: (...a) => fetch(...a), storage: m.storage, makeRoom: m.makeRoom }), common = { store, save, changed: m.changed };
  const names = server && createNames(common), scores = server && createScores({ store, names, season: SEASON }), unsent = server && createUnsent({ storage: m.storage, season: SEASON, scores });
  const tracks = server ? createCommunity({ ...common, names, tracks: () => m.sim.tracks, version: NUMBER }) : { mine: () => false, local: () => undefined };
  let invited = false; // to pick a name for sharing, once per visit

  async function askName({ title = 'Driver name', detail = 'It is shown on the online boards and on tracks that you share. Results you already posted keep their name.' } = {}) {
    let how = '';
    const check = async text => {
      const name = tidy(text);
      if (!valid(name)) return RULE;
      if (names) how = await names.take(name); else { Object.assign(save(), { driver: name, nameOk: '' }); m.changed(); }
      return how === 'taken' ? `\u201c${name}\u201d is taken. Try another one.` : '';
    };
    await ask({ title, detail, text: online.name, most: 16, ok: 'SAVE', check });
    if (how === 'later') await ask({ title: 'Your name is kept', detail: 'There is no connection now. It is reserved for you as soon as there is one, if nobody else has it.', cancel: '' });
    return !!online.name;
  }
  /** The best times on this device, with this run in them, for below the results. */
  function here(done) {
    const { sim } = m, { state, track } = sim, order = state.gm === 'race' ? v27Order({ G: state }, state) : [];
    const kept = keepResult({ state, track, save: save(), done, driver: tidy(save().driver), drive: v27DriveOf(sim, state.car), order });
    return kept && el('section.boards', {}, el('h2', {}, `This device: ${kept.title}`), bestTable(save(), kept.key, kept.entry));
  }
  const online = {
    on: !!server, OFF: 'Online boards and shared tracks only work on the game\u2019s own page.', PREVIEW, season: SEASON, scores, unsent, tracks, view, shared, usual, isStage, askName,
    seasons: Object.fromEntries([[SEASON, PREVIEW ? `${VERSION} (test)` : `${NUMBER} (this version)`], ...OLD_SEASONS.map(s => [s, s.slice(1)])]),
    get name() { const n = tidy(save().driver); return valid(n) ? n : ''; },
    get posting() { return save().opts.fblPost !== false; }, get sharing() { return save().opts.fctShare !== false; },
    keep: m.keepTrack, drive: m.driveTrack,
    /** Opens the boards at this track, or at the one that is picked. */
    look(track = m.choice.track, board) {
      const t = Object.hasOwn(boardTracks, track) ? track : 'fair';
      Object.assign(view, { track: t, board: board || usual(t), season: SEASON, key: '' });
    },
    hasBoards: track => Object.hasOwn(boardTracks, track),
    /** After the results are on the screen. counts: false for a run that the page address chose. */
    finished({ done, counts }) {
      const { state, track } = m.sim, runs = counts && server ? boardsOf({ state, track, done, diff: v27GM({ save: save() }).diff }) : [], best = here(done);
      online.look(state.track, runs[0]?.board);
      if (!runs.length) { const why = state.free && counts && server ? 'A free build, so this one stays off the online boards.' : ''; if (best || why) m.panel.add(why, best || ''); return; }
      const { said, boards } = afterRun(runs, online, PREVIEW);
      if (best) boards.append(best);
      m.panel.add(said, boards);
    },
    /** A track was saved in the Track Builder. Resolves to what to say about it, if anything. */
    async saved(id) {
      const { name, comm } = save().custom[id];
      if (!server || !online.sharing) return '';
      if (comm) return `Saved \u201c${name}\u201d. It came from Community tracks (by ${comm.author}), so it is not shared again.`;
      if (!online.name) {
        if (invited) return '';
        invited = true;
        if (!await askName({ title: 'Share your tracks?', detail: `\u201c${name}\u201d is saved. Tracks that you save can also go to Community tracks, for everybody to drive. That needs a driver name. Settings > Game turns sharing off.` })) return `Saved \u201c${name}\u201d. It is not shared. SHARE under My tracks does that later.`;
      }
      try { await tracks.share(id); shared.list = undefined; return `Saved \u201c${name}\u201d and shared it in Community tracks.`; } catch (e) { console.info(e); return `Saved \u201c${name}\u201d. It is not shared: ${e.message}. SHARE under My tracks tries again.`; }
    },
    /** SHARE and UNSHARE under My tracks. Both resolve to what to say. */
    async share(id) {
      if (!server) return online.OFF;
      if (!online.name && !await askName()) return 'Sharing needs a driver name.';
      try { await tracks.share(id); shared.list = undefined; return `\u201c${save().custom[id]?.name}\u201d is in Community tracks.`; } catch (e) { console.info(e); return `Sharing did not work: ${e.message}.`; }
    },
    async unshare(id) {
      const { sh, name } = save().custom[id];
      try { await tracks.remove(sh.id); shared.list = undefined; return `\u201c${name}\u201d is no longer shared.`; } catch (e) { console.info(e); return `That did not work: ${e.message}.`; }
    },
  };
  const resend = () => { if (server && unsent.count && online.name && online.posting) unsent.send(); };
  setTimeout(resend, 5000); // after the start, which has enough to do
  window.addEventListener('online', resend);
  return online;
}
