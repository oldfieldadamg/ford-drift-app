// The ways to a controller: the browser's own gamepads, which can only shake, and a DualSense spoken to directly (WebHID: Chrome, Edge, Opera on a computer), which can do everything.
import { byAir, MODELS, readInput, report, SONY } from './dualsense.js';
import { STILL, withoutTriggers } from './effects.js';

const REST = 0.03, LASTS = 0.2, AGAIN = 0.1, KEEP = 0.5; // s: at most so often a message, for Bluetooth is slow; how long a gamepad shakes after a message; when it gets the next one though nothing changed; the same for a DualSense that shakes
const sony = pad => /0ce6|0df2|dual ?sense/i.test(pad?.id || '');

/** Shakes what the Gamepad API knows. pad(): the gamepad in use. clock: s. */
export function createShaker(pad, clock) {
  let sent = { strong: 0, weak: 0 }, next = 0, until = 0;
  return {
    feel(now) {
      const time = clock(), { strong, weak } = withoutTriggers(now, time), still = !strong && !weak, same = Math.abs(strong - sent.strong) < 0.04 && Math.abs(weak - sent.weak) < 0.04;
      if (time < next || (still ? !sent.strong && !sent.weak : same && time < until - LASTS + AGAIN)) return;
      sent = { strong, weak }; next = time + REST; until = time + LASTS;
      try { const a = pad()?.vibrationActuator; (still && a?.reset ? a.reset() : a?.playEffect?.('dual-rumble', { duration: LASTS * 1000, strongMagnitude: strong, weakMagnitude: weak }))?.catch?.(() => {}); } catch { /* cannot shake */ }
    },
  };
}

/**
 * A DualSense over WebHID. nav: navigator. changed(): connected or gone.
 * ask(): the browser's own question which controller, from a click. find(): one that was allowed before, without a question.
 */
export function createDualSense(nav, clock, changed = () => {}) {
  const filters = MODELS.map(productId => ({ vendorId: SONY, productId, usagePage: 1, usage: 5 })), ours = d => d.vendorId === SONY && MODELS.includes(d.productId);
  let device, air = false, pad = null, heard = -9, asked = 0, last = '', next = 0, sent = 0, busy = false, wrong = '', opening;
  const told = text => { wrong = text; changed(); };
  function lose() { device?.removeEventListener('inputreport', listen); device = undefined; pad = null; last = ''; heard = -9; }
  function listen({ reportId, data }) { const now = readInput(reportId, data); if (now) { pad = now; heard = clock(); asked = 0; } }
  async function open(d) {
    if (device === d && d.opened) return true;
    try {
      if (!d.opened) await d.open();
      if (device && device !== d) { const before = device; lose(); before.close().catch(() => {}); }
      device = d; air = byAir(d); wrong = '';
      d.addEventListener('inputreport', listen);
      if (air) await d.receiveFeatureReport(0x05).catch(() => {}); // by Bluetooth it only says the least until somebody asks for this
      last = '';
      changed();
      return true;
    } catch (e) { console.info(e); if (device === d) lose(); told('The browser could not open the controller. Close Steam, DS4Windows and other programs that use it, then try again.'); return false; }
  }
  async function write(now) {
    const { id, data } = report(now, air), text = String(data);
    if (text === last && (!(now.strong || now.weak) || clock() < sent + KEEP)) return;
    busy = true; last = text; sent = clock(); next = sent + REST;
    try { await device.sendReport(id, data); } catch (e) { console.info(e); last = ''; next = clock() + 1; } // gone, or a program in between; once a second is enough then
    busy = false;
  }
  nav.hid?.addEventListener('connect', e => { if (ours(e.device) && !device) open(e.device); });
  nav.hid?.addEventListener('disconnect', e => { if (e.device === device) { lose(); changed(); } });
  const self = {
    can: !!nav.hid,
    get on() { return !!device?.opened; }, get air() { return air; }, get wrong() { return wrong; },
    /** Resolves to whether there is one now. */
    async ask() {
      let list;
      try { list = await nav.hid.requestDevice({ filters }); } catch (e) { console.info(e); told('The browser did not ask for the controller. Click the button with the mouse.'); return false; }
      return list.length ? open(list[0]) : false;
    },
    find: () => opening ||= (async () => { try { for (const d of await nav.hid?.getDevices() || []) if (ours(d) && await open(d)) return true; } catch (e) { console.info(e); } return false; })(),
    feel(now) { if (self.on && !busy && clock() >= next) write(now); },
    /** At once, whatever else is on its way: the triggers keep their last order, also after the page is closed. */
    release() { if (self.on) { const { id, data } = report(STILL, air); last = String(data); device.sendReport(id, data).catch(() => { last = ''; }); } },
    /** What the player does, for input/gamepad.js. Null when it has said nothing for a second and for 30 pictures: after a picture that took long, its words are still waiting. */
    get pad() { return pad && (clock() - heard < 1 || ++asked < 30) ? { id: 'DualSense (054c direct)', mapping: 'standard', connected: true, ...pad } : null; },
    /** The list of navigator.getGamepads() with the controller's own words in place of the browser's, which may have stopped listening once it talks in the long way over Bluetooth. */
    among(list) {
      const own = self.pad, all = [...list];
      if (!own) return all;
      let at = all.findIndex(sony);
      if (at < 0) at = all.findIndex(p => !p); // where the browser will put it, once a button has been pressed
      if (at < 0) at = all.length;
      all[at] = { ...own, id: all[at]?.id || own.id };
      return all;
    },
  };
  return self;
}
