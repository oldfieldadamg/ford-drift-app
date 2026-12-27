// The way into the TUNING page and the tuning tray of a run: the page, with its silent test drive, is only downloaded when it is opened. Until it is there, this stands for it.
import { el } from './dom.js';

let page;

/** The groups of the live tuning tray, and which sliders are in them. A slider that is in none goes under Springs. */
export const GROUPS = { mode: 'Mode', power: 'Power', grip: 'Tyres', aids: 'Aids', brakes: 'Brakes', body: 'Springs' }; // seven buttons with the tray's View: more are too narrow for a thumb
export const IN = { body: ['sprF', 'sprR', 'arbF', 'arbR', 'dmpF', 'dmpR'], power: ['power', 'maxSpeed', 'drag', 'awdF', 'lockP', 'lockC', 'preload'], grip: ['psiF', 'psiR', 'camF', 'camR', 'grip', 'oversteer', 'offroad', 'steerRate', 'yawResp'], aids: ['stability'], brakes: ['brake', 'bbias', 'hbGrip'] };
export const groupOf = k => Object.keys(IN).find(g => IN[g].includes(k)) || 'body';

/** The groups of the car in use: an old car has no driver aids. */
export const groupsOf = game => Object.fromEntries(Object.entries(GROUPS).filter(([id]) => id !== 'aids' || game.sim.tuning.aids()));

export const tuningView = () => ({ part: 'mode' });

/** live: a name from GROUPS, during a run: the tray has buttons of its own. In the menu the buttons are on the page. */
export function tuningPage(game, redraw, live, view) {
  if (page) return page(game, redraw, live, view);
  const said = el('p.note.said', { role: 'status' }, 'Loading');
  import('./tuning.js').then(m => { page = m.tuningPage; if (said.isConnected) redraw(true); }, e => { console.info(e); said.textContent = 'Tuning could not be loaded. Check your connection and open it again.'; });
  return [said];
}
