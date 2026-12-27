// The Track Builder in the game: saving a track, driving one, test drives and shared links. The page itself is in builder/, and is only downloaded when it is opened for the first time.
import { findCode } from './builder/share.js';
import { isDirt, modesFor, withMode } from './core/choose.js';
import { pickOf } from './core/sides.js';
import { stageTime } from './core/format.js';
import { TEST } from './physics/own-tracks.js';

/**
 * root: #builder in index.html. m, from main.js: { sim, choice, lent, storage, panel, menu, open(want), start(), tapped(), pick(change), toMenu(), toPad(), changed(), failed(error), openCar(code), online: from connecting.js }.
 */
export function createBuilding(root, m) {
  let kept; // what m.lent held before the test drive, while there is one
  const giveBack = () => { for (const k of Object.keys(m.lent)) if (!Object.hasOwn(kept, k)) delete m.lent[k]; kept = undefined; };
  /** Into the menu. The end of a test drive, if there is one. */
  function leave() {
    m.toMenu();
    if (!kept) return;
    giveBack();
    m.sim.choose(m.choice);
    if (m.cars.shown.id !== m.choice.car) m.pickCar(m.choice.car); // a truck has driven it
  }
  /** Dirt is for trucks and SUVs: the one that was picked last, if the car in use is none. */
  const carFor = dirt => (dirt && m.sim.garage.allowed('offroad', m.choice.car) !== 'yes' ? pickOf(m.sim, m.choice, 'off').car : m.choice.car);
  /** A track that is being changed must not be under the car any more. */
  async function keep(id, spec) {
    if (m.sim.state?.track === id) await m.toPad();
    const why = m.sim.tracks.put(id, structuredClone(spec));
    if (why) throw new Error(why);
    m.changed();
    const car = m.choice.track === id ? carFor(isDirt(id, m.sim.tracks.good)) : m.choice.car; // its surface may be dirt now
    if (car !== m.choice.car) await m.pickCar(car);
  }
  async function drive(id) {
    if (builder.open) builder.leave();
    const own = m.sim.tracks.good, modes = modesFor(id, own), car = carFor(isDirt(id, own));
    if (car !== m.choice.car) await m.pickCar(car);
    m.pick({ track: id, mode: modes.includes(m.choice.mode) ? m.choice.mode : modes[0] });
    m.start();
  }
  const game = {
    get tracks() { return m.sim.tracks; },
    get custom() { return m.sim.save.custom || {}; },
    keep, drive,
    async remove(id) {
      if (m.sim.state?.track === id) await m.toPad();
      m.sim.tracks.remove(id);
      if (m.choice.track === id) m.pick(withMode({ ...m.choice, track: 'fair' }, m.choice.mode));
      m.changed();
    },
    async test(spec) {
      if (kept) return; // one press is one start
      kept = { ...m.lent };
      await m.tapped();
      await m.open({ car: carFor(isDirt(TEST, { [TEST]: spec })), track: TEST, mode: 'drift', weather: { ...m.choice.weather }, draft: spec }).catch(e => { giveBack(); m.failed(e); });
    },
    car: m.openCar,
    saved: id => m.online.saved(id), share: id => m.online.share(id), unshare: id => m.online.unshare(id), community: () => m.menu.show('community'),
    closed() { m.menu.redraw(); m.menu.focusStart(); },
  };
  let page, coming;
  const load = () => coming ||= import('./builder/page.js').then(({ createBuilder }) => { page = createBuilder(root, game, m.storage); }, e => { coming = undefined; throw e; });
  /** The page, or what stands for it until it is there. */
  const builder = {
    get sketch() { return page?.sketch; },
    get open() { return !!page?.open; },
    leave() { page?.leave(); }, frame() { page?.frame(); }, flush() { page?.flush(); },
    async show(what) { try { await load(); } catch (e) { m.failed(e); return; } await page.show(what); },
  };

  return {
    builder, keep, drive,
    /** What a test drive must not leave in the save. Call before its run starts. */
    borrow() {
      const { car, track, gm } = m.sim.save;
      m.lent.car ??= car;
      m.lent.track ??= track;
      m.lent.gm ??= { mode: gm?.mode, tandem: gm?.tandem };
    },
    /** A stage was driven to its end, or the player ended the test drive. */
    over({ done }) {
      const c = m.sim.state;
      m.panel.show({
        title: done ? 'TEST DRIVE COMPLETE' : 'TEST DRIVE OVER', detail: 'Nothing of it is saved.',
        facts: [c.stage && ['Stage time', done ? stageTime(c.t) : 'DNF'], ['Drift score', Math.floor(c.score).toLocaleString('en-US')]].filter(Boolean), names: ['retry', 'builder'],
      });
    },
    back() {
      leave();
      builder.show({ note: 'Back from the test drive. Change what you like, then SAVE.' });
    },
    /** A track or a car in the page address, from COPY SHARE LINK. Says whether there was one. */
    shared() {
      const code = /[#&]frd=/i.test(location.hash) && findCode(location.hash);
      if (!code) return false;
      history.replaceState(null, '', location.pathname + location.search);
      if (!m.menu.open) leave();
      if (/^FRD1:C:/i.test(code)) m.openCar(code); else builder.show({ code });
      return true;
    },
  };
}
