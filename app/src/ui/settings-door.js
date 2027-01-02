// The way into SETTINGS and HELP: their pages are only downloaded when they are opened.
import { door } from './door.js';

export const settingsPage = door(() => import('./settings.js').then(m => m.settingsPage), 'The settings');
export const settingsNow = door(() => import('./settings.js').then(m => m.settingsNow), 'The settings');
export const helpPage = door(() => import('./settings.js').then(m => m.helpPage), 'This page');
