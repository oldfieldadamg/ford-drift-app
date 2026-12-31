// The way into the SETUP page and the tuning tray of a run: the page, with its silent test drive, is only downloaded when it is opened.
import { door } from './door.js';

/** The groups of the set-up, and which sliders are in them. A slider that is in none goes under Springs. Simple: five settings that move several sliders at once (physics/simple.js). */
export const GROUPS = { simple: 'Simple', mode: 'Mode', grip: 'Tyres', body: 'Springs', power: 'Power', brakes: 'Brakes', aids: 'Aids' }; // more than seven are too narrow for a thumb
export const IN = { body: ['sprF', 'sprR', 'arbF', 'arbR', 'dmpF', 'dmpR', 'ride'], power: ['lockP', 'lockC', 'preload', 'awdF', 'power', 'maxSpeed', 'drag'], grip: ['psiF', 'psiR', 'camF', 'camR', 'cast', 'ack', 'grip', 'oversteer', 'offroad', 'steerRate', 'yawResp'], aids: ['stability'], brakes: ['brake', 'bbias', 'hbGrip'] };
export const groupOf = k => Object.keys(IN).find(g => IN[g].includes(k)) || 'body';

/** The groups of the car in use: an old car has no driver aids. */
export const groupsOf = game => Object.fromEntries(Object.entries(GROUPS).filter(([id]) => id !== 'aids' || game.sim.tuning.aids()));

export const tuningView = () => ({ part: 'simple' });

/** live: a name from GROUPS, during a run: the tray has buttons of its own. In the menu the buttons are on the page. */
export const tuningPage = door(() => import('./tuning.js').then(m => m.tuningPage), 'The set-up');
