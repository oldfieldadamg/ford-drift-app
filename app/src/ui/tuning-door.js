// The way into GARAGE, Tuning and the tuning tray of a run: the page, with its silent test drive, is only downloaded when it is opened.
import { door } from './door.js';

/** The headings of the list, and the settings below them: one row each, with the sliders it opens (physics/tuning.js). A slider that is in no row gets one of its own under the last heading. */
export const GROUPS = { suspension: 'Suspension', drive: 'Drivetrain', brakes: 'Brakes and aids', car: 'Power and weight' };
export const ROWS = {
  press: { g: 'suspension', name: 'Tire pressure', keys: ['psiF', 'psiR'] }, ride: { g: 'suspension', name: 'Ride height', keys: ['ride'] }, springs: { g: 'suspension', name: 'Springs', keys: ['sprF', 'sprR', 'soft'] },
  shocks: { g: 'suspension', name: 'Shocks', keys: ['dmpF', 'dmpR'] }, bars: { g: 'suspension', name: 'Roll bars', keys: ['arbF', 'arbR'] }, camber: { g: 'suspension', name: 'Camber', keys: ['camF', 'camR'] },
  caster: { g: 'suspension', name: 'Caster', keys: ['cast'] }, ack: { g: 'suspension', name: 'Ackermann', keys: ['ack'] },
  diff: { g: 'drive', name: 'Differential', keys: ['lockP', 'lockC', 'preload'] }, split: { g: 'drive', name: 'Front and rear split', keys: ['awdF'] },
  bias: { g: 'brakes', name: 'Brake bias', keys: ['bbias'] }, force: { g: 'brakes', name: 'Brake force', keys: ['brake'] }, hand: { g: 'brakes', name: 'Handbrake grip', keys: ['hbGrip'] },
};
/** The row of a slider: its name in ROWS, or the slider's own. */
export const rowOf = k => Object.keys(ROWS).find(id => ROWS[id].keys.includes(k)) || k;
/** The row that a part with these settings is mostly about: the highest in the list. */
export const rowFor = keys => Object.keys(ROWS).find(id => ROWS[id].keys.some(k => keys.includes(k))) || keys[0];

/** open: the row that is open. tunes: the list of tunes is open in place of the settings. */
export const tuningView = () => ({ open: '', tunes: false });

/** view: from tuningView(). live: during a run, where a tune cannot be shared as text. */
export const tuningPage = door(() => import('./tuning.js').then(m => m.tuningPage), 'The tuning');
