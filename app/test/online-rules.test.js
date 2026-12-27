// What the rules of the database (firebase/firestore.rules) let through has to fit the game. The rules themselves are tried in the emulator: tools/leaderboard-rules-test.mjs.
import assert from 'node:assert/strict';
import test from 'node:test';
import { SEASON } from '../src/core/version.js';
import { boardFor, boardTracks, boardsFor } from '../src/online/boards.js';
import { follow, startOn } from './line-driver.js';
import { openSeason, possible } from './online-server.js';

test('the rules accept results of this version and of v4.8, not of older ones', () => {
  for (const s of [SEASON, 'v4.8', 'v0.0']) assert.ok(openSeason(s), `${s} is closed: change openSeason() in firestore.rules and publish it before the release`);
  for (const s of ['v4.7', 'v5.0', 'v5.8']) assert.ok(!openSeason(s), s);
});

test('every board of the game can take a result', () => {
  for (const id of Object.keys(boardTracks)) for (const open of [false, true]) for (const board of Object.keys(boardsFor(id, open, 120))) assert.ok(possible(board, board.startsWith('drift~') ? 5000 : 3600), board);
  assert.ok(possible(boardFor('fair', false, 90, { mode: 'race', rLaps: 20 }), 600));
});

test('the fastest car stays well above the shortest time that the rules accept', () => {
  for (const id of Object.keys(boardTracks)) {
    if (id === 'drag') continue;
    // on dirt nothing takes the gas away from this driver any more: the two fastest cars spin after the last jump, so the fastest one that gets there counts
    const cars = id === 'offroad' ? ['porsche_911_gt3rs_992_2023', 'ford_gt_2017', 'ford_mustang_gtd_2025', 'chevrolet_corvette_c8', 'mustang'] : ['redbull_rb22_2026'], car = cars.at(-1);
    const there = cars.map(c => follow(c, id)).filter(r => !r.lost).map(r => r.time), time = Math.min(...there), lost = !there.length, open = startOn(car, id).track.open, board = open ? `ta~${id}~stage` : `lap~${id}`;
    assert.ok(!lost && possible(board, time * 0.7), `${id}: ${time.toFixed(1)} s`); // with every slider and upgrade at its most it takes 0.83 to 0.93 of this
    assert.ok(!possible(board, time * 0.25), `${id}: a quarter of ${time.toFixed(1)} s`);
  }
});
