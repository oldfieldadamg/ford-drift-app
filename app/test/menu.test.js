// The menu without a browser: every setting of v4.8 is there, the lists filter and sort, and the arrow keys find their way.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import news from '../data/whats-new.json' with { type: 'json' };
import cards from '../data/track-cards.json' with { type: 'json' };
import drawings from '../data/track-drawings.json' with { type: 'json' };
import { line } from '../src/core/track-card.js';
import { TRACKS, choose, weatherFor } from '../src/core/choose.js';
import { GONE } from '../src/core/quality.js';
import { VERSION } from '../src/core/version.js';
import { nearest } from '../src/ui/focus.js';
import { GROUPS, rowFor, rowOf, ROWS } from '../src/ui/tuning-door.js';
import { lane } from '../src/ui/sheet.js';
import { PARAM_DEFS } from '../src/physics/car-data.js';
import { listCars } from '../src/ui/garage-door.js';
import { REMEMBERED, SETTINGS, TABS, valueOf } from '../src/ui/settings-list.js';
import { SETUP_KEYS } from '../src/physics/chassis.js';
import { both } from '../src/physics/units.js';
import { MADE_UP } from '../src/physics/parts.js';
import { SETUP_HELP } from '../src/ui/setup-help.js';

test('every setting v4.8 saves is in the menu, or gone on purpose', () => {
  const live = fs.readFileSync(new URL('../../Ford_Racing_Drift_App_v4.8.html', import.meta.url), 'utf8'), from = live.indexOf('function buildSettings(el){');
  const names = new Set([...live.matchAll(/\bsave\.opts\.(\w+)/g), ...live.slice(from, live.indexOf('function openSettings(', from)).matchAll(/\bo\.(\w+)\s*=(?!=)/g)].map(m => m[1]));
  assert.ok(names.size > 45, `${names.size} found`);
  const known = [...SETTINGS.map(s => s.key), ...REMEMBERED, ...GONE];
  assert.deepEqual([...names].filter(n => !known.includes(n)), ['jGrav', 'online', 'jKick']); // gravity is real now and has a setting of its own, airG; the kick at take-off is gone, jPush took its place; Adam dropped "Cars from the website" (online), the cars come with the game
  assert.equal(new Set(known).size, known.length, 'one is listed twice');
});

test('a setting shows what is saved, and nonsense shows the default', () => {
  for (const s of SETTINGS) {
    assert.ok(TABS[s.tab], s.key);
    assert.equal(valueOf({}, s), s.or, s.key);
    assert.doesNotThrow(() => valueOf({ [s.key]: 'nonsense' }, s));
    if (s.choices) assert.ok(s.choices.some(c => c[0] === s.or), s.key);
  }
  const s = key => SETTINGS.find(x => x.key === key);
  assert.equal(valueOf({ zoom: 9 }, s('zoom')), 1.6);
  assert.equal(valueOf({ hudStyle: 'x' }, s('hudStyle')), 'clean');
  assert.equal(valueOf({ camDr: 3 }, s('camDr')), 3);
});

test('every track has a card, and this version has news', () => {
  assert.deepEqual(Object.keys(cards).sort(), Object.keys(TRACKS).sort());
  assert.deepEqual(Object.keys(drawings), Object.keys(cards));
  for (const [id, c] of Object.entries(cards)) assert.ok(c.name && c.desc && (c.layouts ? Object.keys(c.layouts).every(k => drawings[id].layouts[k].pad) : drawings[id].road), id);
  assert.ok(news[VERSION].length);
});

test('the drawing of a track goes through its points, written as short steps', () => {
  const points = [[10, 11.34], [10.5, 11.3], [230, 0.04], [0.2, 148.8], [-3, 149]], path = line(points, p => p.map(v => Math.round(v * 10) / 10), true);
  assert.equal(path, 'M10 11.3l.5 0 219.5-11.3-229.8 148.8-3.2 .2Z');
});

test('tuning is one list: every slider of the set-up has a row, and every row a heading and sliders', () => {
  const known = [...PARAM_DEFS.map(d => d.k).filter(k => !MADE_UP.includes(k)), ...SETUP_KEYS], keys = Object.values(ROWS).flatMap(r => r.keys);
  assert.deepEqual(SETUP_KEYS.filter(k => !ROWS[rowOf(k)]), []);
  assert.deepEqual(keys.filter(k => !known.includes(k)), []);
  assert.equal(new Set(keys).size, keys.length, 'a slider is in two rows');
  assert.ok(Object.values(ROWS).every(r => GROUPS[r.g] && r.name));
  assert.equal(ROWS[rowOf('camF')].g, 'suspension'); // and not tires (Adam, Jan 1)
  assert.equal(rowOf('mass'), 'mass'); // a row of its own
});

test('ADJUST opens the row that a part is about', () => {
  assert.equal(rowFor(['sprF', 'sprR', 'dmpF', 'ride']), 'ride');
  assert.equal(rowFor(['lockP', 'preload']), 'diff');
  assert.equal(rowFor(['camR']), 'camber');
});

test('two values of a row are one text', () => {
  assert.equal(both('33.0 psi', '31.5 psi'), '33.0 / 31.5 psi');
  assert.equal(both('-2.5\u00b0', '-1.0\u00b0'), '-2.5 / -1.0\u00b0');
  assert.equal(both('42%', '40%'), '42 / 40%');
  assert.equal(both('As it came', '40%'), 'As it came / 40%');
});

test('the sheet of the garage is as high as what is in it, up to 40% of a phone, and 68% when it is pulled up', () => {
  assert.equal(lane({ screen: 800, content: 200 }), 200);
  assert.equal(lane({ screen: 800, content: 2000 }), 320);
  assert.equal(lane({ screen: 800, content: 2000, pulled: 450 }), 450);
  assert.equal(lane({ screen: 800, content: 2000, pulled: 790 }), 544);
  assert.equal(lane({ screen: 800, content: 10 }), 92);
  assert.equal(lane({ screen: 800, content: 2000, pulled: 450, row: true }), 92);
});

test('the car list: search, own cars, favourites first', () => {
  const garage = { cars: () => ['a', 'b', 'c'].map(id => ({ id, name: `Car ${id}`, author: id === 'b' ? 'Ann' : '', builtin: id === 'a' })), isFavourite: (k, id) => id === 'c', recent: () => ['b', 'a'] };
  const list = view => listCars({ garage, view: { q: '', filter: 'all', ...view }, own: ['c'] }).map(c => c.id).join('');
  assert.equal(list({}), 'cab');
  assert.equal(list({ q: 'ann' }), 'b');
  assert.equal(list({ filter: 'recent' }), 'ba');
  assert.equal(list({ filter: 'own' }), 'c');
});

test('the arrow keys go to the nearest control that way', () => {
  const box = (left, top) => ({ left, top, right: left + 80, bottom: top + 40 }), grid = [box(0, 0), box(100, 0), box(0, 60), box(100, 60), box(300, 200)];
  assert.equal(nearest(box(0, 0), grid, 'right'), 1);
  assert.equal(nearest(box(100, 0), grid, 'down'), 3);
  assert.equal(nearest(box(100, 60), grid, 'left'), 2);
  assert.equal(nearest(box(100, 60), grid, 'down'), 4);
  assert.equal(nearest(box(0, 60), grid, 'left'), -1);
});

test('races start in low evening sun, unless the player picked another time of day', () => {
  const tod = (mode, wx) => choose('', { car: 'mustang', track: 'suzuka', gm: { mode }, ...(wx && { wx }) }).weather.tod;
  assert.deepEqual([tod('race'), tod('ta'), tod('race', { tod: 'night' })], ['golden', 'day', 'night']);
  const after = (mode, time, next) => weatherFor({ mode, weather: { sky: 'rain', tod: time } }, next);
  assert.deepEqual([after('drift', 'day', 'race').tod, after('race', 'golden', 'drift').tod, after('race', 'night', 'drift').tod, after('ta', 'dusk', 'race').tod], ['golden', 'day', 'night', 'dusk']);
  assert.equal(after('drift', 'day', 'race').sky, 'rain');
});

test('every slider of the set-up has its help', () => assert.deepEqual(Object.keys(SETUP_HELP).sort(), [...SETUP_KEYS, 'diff'].sort()));
