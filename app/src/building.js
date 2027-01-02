// The Track Builder in the game: saving a track, driving one, test drives and shared links. The page itself is in builder/, and is only downloaded when it is opened for the first time.
import { findCode } from './builder/share.js';
import { HOME, isDirt } from './core/choose.js';
import { carFits, pickOf, withTrack } from './core/sides.js';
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
  /** Dirt is for trucks and SUVs, the road for all others: the one that was picked last on that side, if the car in use does not belong there. */
  const carFor = (dirt, side = dirt ? 'off' : 'on') => (carFits(m.sim.garage, m.choice.car, side) ? m.choice.car : pickOf(m.sim, { car: '', track: '' }, side).car);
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
    const own = m.sim.tracks.good, car = carFor(isDirt(id, own));
    if (car !== m.choice.car) await m.pickCar(car);
    m.pick(withTrack({ ...m.choice }, id, own));
    m.start();
  }
  const game = {
    get tracks() { return m.sim.tracks; },
    get custom() { return m.sim.save.custom || {}; },
    keep, drive,
    async remove(id) {
      if (m.sim.state?.track === id) await m.toPad();
      const now = m.choice.track === id && withTrack({ ...m.choice }, isDirt(id, m.sim.tracks.good) ? 'offroad' : HOME, m.sim.tracks.good);
      m.sim.tracks.remove(id);
      if (now) m.pick(now);
      m.changed();
    },
    async test(spec) {
      if (kept) return; // one press is one start
      kept = { ...m.lent };
      await m.tapped();
      const car = carFor(isDirt(TEST, { [TEST]: spec })), mode = m.sim.garage.drifts(car) ? 'drift' : 'ta';
      await m.open({ car, track: TEST, mode, practice: mode === 'ta', weather: { ...m.choice.weather }, draft: spec }).catch(e => { giveBack(); m.failed(e); });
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
      m.lent.gm ??= { mode: gm?.mode, tandem: gm?.tandem, practice: gm?.practice };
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
