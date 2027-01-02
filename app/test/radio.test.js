// The radio and the music with a pretend player and network: stations, broken songs, going back to a song, tags, and what an old save gets.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fetchTag, readOldTag, readTag } from '../src/audio/id3.js';
import { LOUD } from '../src/audio/loudness.js';
import { createMusic, levelFor, soundDefaults } from '../src/audio/music.js';
import { createRadio, listSongs, musicFolder } from '../src/audio/radio.js';
import { createHeard, createQueue, songList } from '../src/audio/stations.js';

class Player extends EventTarget {
  paused = true; ended = false; currentTime = 0; src = '';
  play() { this.paused = false; return Promise.resolve(); }
  pause() { this.paused = true; }
}
const FILES = ['drift/A - One.mp3', 'drift/B - Two.mp3', 'race/C - Three.mp3', 'lobby/D - Four.mp3'], none = async () => ({ ok: false });
const at = path => musicFolder(new URL(path));
function radioFor(opts = {}, files = FILES) {
  const audio = new Player(), world = { run: { track: 'haruna' }, heard: 0 };
  const radio = createRadio({ audio, folder: at('http://x/next/'), opts: () => ({ radioShuffle: false, ...opts }), where: () => world.run, onSong: () => { world.heard++; }, later: f => f(), get: none });
  radio.songs = songList(files);
  return { radio, audio, world };
}
const bytes = (...parts) => Uint8Array.from(parts.flatMap(p => (typeof p === 'string' ? [...Buffer.from(p, 'latin1')] : p)));
const frame = (id, body) => bytes(id, [0, 0, 0, body.length, 0, 0], [...body]);

test('the music folder is beside the game, before and after the switch', () => {
  const live = 'https://oldfieldadamg.github.io/ford-drift-app/';
  for (const page of [live, `${live}next/`, `${live}next/index.html?car=x`]) assert.deepEqual(at(page), { base: `${live}music/`, here: `${page.replace(/index.*/, '')}music/`, api: 'https://api.github.com/repos/oldfieldadamg/ford-drift-app/git/trees/HEAD:music?recursive=1' });
  assert.deepEqual(at('http://localhost:8765/next/'), { base: 'http://localhost:8765/music/', here: 'http://localhost:8765/next/music/', api: undefined });
  assert.equal(at('file:///x/next/index.html'), undefined);
});

test('GitHub says which songs there are; without it, the list of the build', async () => {
  const folder = { base: '', api: 'x' }, names = async get => (await listSongs(folder, FILES, get)).map(s => s.title).join();
  assert.equal(await names(async () => ({ ok: true, json: async () => ({ tree: [{ type: 'tree', path: 'race' }, { type: 'blob', path: 'race/New.mp3' }, { type: 'blob', path: 'README.md' }] }) })), 'New');
  assert.equal(await names(none), 'One,Two,Four,Three');
  assert.equal(await names(async () => { throw new Error('offline'); }), 'One,Two,Four,Three');
  assert.equal(await names(async () => ({ ok: true, json: async () => ({}) })), 'One,Two,Four,Three');
});

test('nothing is downloaded until the radio is wanted, and pausing keeps the place', () => {
  const { radio, audio } = radioFor();
  radio.tick(false);
  assert.equal(audio.src, '');
  radio.tick(true);
  assert.equal(audio.src, 'http://x/music/drift/A%20-%20One.mp3');
  assert.equal(audio.paused, false);
  radio.tick(false);
  assert.equal(audio.paused, true);
  radio.tick(true);
  assert.equal(radio.now.title, 'One');
  audio.dispatchEvent(new Event('ended'));
  assert.equal(radio.now.title, 'Two');
});

test('the menu has its own station, and the run goes on with its song; a new run starts another', () => {
  const { radio, audio, world } = radioFor();
  radio.tick(true);
  audio.currentTime = 42;
  const { run } = world;
  world.run = undefined;
  radio.tick(true);
  assert.equal(radio.now.title, 'Four');
  world.run = run;
  radio.tick(true);
  audio.dispatchEvent(new Event('loadedmetadata'));
  assert.deepEqual([radio.now.title, audio.currentTime], ['One', 42]);
  world.run = { track: 'suzuka' };
  radio.fresh();
  radio.tick(true);
  assert.equal(radio.now.title, 'Three');
});

test('a broken song is skipped, and with none left the radio says so', () => {
  const { radio, audio, world } = radioFor({}, FILES.slice(0, 2));
  radio.tick(true);
  audio.dispatchEvent(new Event('error'));
  assert.equal(radio.now.title, 'Two');
  audio.dispatchEvent(new Event('error'));
  assert.equal(radio.works, false);
  assert.ok(world.heard > 0);
  for (const s of radio.songs) delete s.bad; // the network is back
  assert.equal(radio.works, true);
  radio.tick(true);
  assert.ok(radio.now);
});

test('which music is wanted, where', () => {
  const opts = { musicOn: true, musicSrc: 'radio' }, world = { place: 'menu' }, { radio } = radioFor();
  const music = createMusic({ opts: () => opts, place: () => world.place, radio, onSong() {} });
  assert.equal(music.wanted, false);
  opts.menuMusic = true;
  assert.equal(music.wanted, true);
  opts.menuMusic = false;
  music.trial = true;
  assert.equal(music.wanted, true);
  music.trial = false;
  world.place = 'pause';
  assert.equal(music.wanted, true);
  opts.musicOn = false;
  assert.equal(music.wanted, false);
  assert.equal(music.source, 'radio');
  opts.musicSrc = 'synth';
  assert.equal(music.source, 'synth');
  radio.songs = [];
  opts.musicSrc = 'radio';
  assert.equal(music.source, 'synth');
});

test('all music stays behind the cars, equally loud, also the built-in songs', () => {
  const opts = { musicSrc: 'radio', music: 0.5 }, world = { place: 'play' }, { radio, world: w } = radioFor(), heard = {};
  const param = (at = () => {}) => ({ value: 0, setTargetAtTime: at, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} }), gains = [];
  const node = more => ({ connect: n => n, start() {}, stop() {}, setPeriodicWave() {}, getChannelData: () => new Float32Array(8), threshold: param(), ratio: param(), delayTime: param(), frequency: param(), detune: param(), Q: param(), gain: param(), ...more });
  const ctx = new Proxy({ state: 'running', currentTime: 0, sampleRate: 4 }, { get: (o, k) => o[k] ?? (k === 'createGain' ? () => { const first = !gains.length, n = node({ gain: param(v => { if (first) heard.now = v; }) }); gains.push(n); return n; } : () => node()) });
  const music = createMusic({ opts: () => opts, place: () => world.place, radio, onSong() {} }), now = () => { music.tick(); music.tick(); return +heard.now.toFixed(4); }; // the first tick picks the song
  music.connect(ctx, node());
  const at = (...a) => +(0.3 * levelFor(...a)).toFixed(4);
  assert.equal(now(), at('play', true)); // a made-up song counts as usual
  assert.equal(at('play', true), +(0.3 * 10 ** (-12 / 20)).toFixed(4));
  world.place = 'pause';
  assert.equal(now(), at('play', true)); // not quieter still
  opts.quietMusic = false;
  assert.ok(now() < 0.3 / 2);
  world.place = 'play';
  assert.equal(now(), 0.3);
  opts.quietMusic = true;
  w.run = { track: 'suzuka' };
  assert.equal(now(), at('play', true));
  opts.musicSrc = 'synth';
  assert.equal(now(), at('play', true));
});

test('every song on the air has its loudness, and comes out at one level', () => {
  const dir = new URL('../../music/', import.meta.url), songs = songList(fs.readdirSync(dir, { recursive: true }).map(f => f.replaceAll('\\', '/')));
  assert.ok(songs.length > 20);
  for (const { file } of songs) assert.ok(LOUD[file] < 0, `${file}: measure it, see audio/loudness.js`);
  const out = (file, place, quiet) => LOUD[file] + 20 * Math.log10(levelFor(place, quiet, LOUD[file]));
  for (const { file, station } of songs) { assert.ok(Math.abs(out(file, 'play', true) + 21.6) < 1e-6); if (station === 'lobby') assert.ok(Math.abs(levelFor('menu', true, LOUD[file]) - 1) < 0.1, file); }
});

test('without its songs the radio is silent, and only on the downhill touge the built-in eurobeat stands in', () => {
  const { radio, world } = radioFor({}, []), music = createMusic({ opts: () => ({}), place: () => 'play', radio, onSong() {} });
  assert.equal(music.source, 'synth');
  world.run = { track: 'suzuka' };
  assert.equal(music.source, 'radio');
  radio.tick(true);
  assert.equal(music.about, undefined);
});

test('with friends music is off until it is switched on there, and that leaves the other runs alone', () => {
  const opts = {}, world = { place: 'menu', friends: true }, { radio } = radioFor();
  const music = createMusic({ opts: () => opts, place: () => world.place, radio, friends: () => world.friends, onSong() {} });
  opts.menuMusic = true;
  assert.equal(music.wanted, true);
  world.place = 'play';
  assert.deepEqual([music.wanted, music.on, music.key], [false, false, 'friendsMusic']);
  opts.friendsMusic = true;
  assert.equal(music.wanted, true);
  opts.friendsMusic = false;
  world.friends = false;
  assert.deepEqual([music.wanted, music.on, music.key], [true, true, 'musicOn']);
});

test('an old save gets the radio and menu music once, and keeps what the player chose', () => {
  const pick = ({ musicSrc, menuMusic, music, musicOn }) => [musicSrc, menuMusic, music, musicOn];
  assert.deepEqual(pick(soundDefaults(undefined)), ['radio', true, 0.6, true]);
  assert.deepEqual(pick(soundDefaults({ musicSrc: 'synth', music: 0.2 })), ['radio', true, 0.2, true]);
  assert.deepEqual(pick(soundDefaults({ musicSrc: 'synth', radioAuto: 1, lobbyAuto: 1, menuMusic: false, musicOn: false })), ['synth', false, 0.6, false]);
});

test('names and covers come out of the MP3 tags', async () => {
  const body = [...frame('TIT2', bytes([3], 'Caf\u00c3\u00a9')), ...frame('TPE1', bytes([1, 0xff, 0xfe], [0x41, 0, 0x62, 0])), ...frame('APIC', bytes([0], 'image/png', [0, 3], 'x', [0], [9, 8, 7]))];
  const file = bytes('ID3', [3, 0, 0, 0, 0, 0, body.length], body, 'music'), tag = readTag(file);
  assert.deepEqual([tag.title, tag.artist, tag.art.mime, [...tag.art.data]], ['Caf\u00e9', 'Ab', 'image/png', [9, 8, 7]]);
  assert.deepEqual(readTag(bytes('RIFFxxxxxxxx')), {});
  assert.doesNotThrow(() => readTag(file.subarray(0, 25)));
  const old = bytes('music', 'TAG', 'Song'.padEnd(30, '\0'), 'Singer'.padEnd(30, '\0'), 'Album'.padEnd(30, '\0'), ''.padEnd(35, '\0'));
  assert.deepEqual(readOldTag(old), { title: 'Song', artist: 'Singer', album: 'Album' });
  const answer = (status, b) => async () => ({ ok: true, status, arrayBuffer: async () => b.slice().buffer });
  assert.equal((await fetchTag('a.mp3', answer(200, old))).title, 'Song');
  assert.equal((await fetchTag('a.mp3', answer(206, file))).artist, 'Ab');
  assert.deepEqual(await fetchTag('a.mp3', async () => { throw new Error('offline'); }), {});
});

test('each visit starts with another song, also without shuffle', () => {
  const songs = songList(['a', 'b', 'c', 'd', 'e', 'f'].map(f => `lobby/${f}.mp3`)), notes = {}, store = { read: () => notes.text, write: t => { notes.text = t; } };
  const visit = (n, o) => { const heard = createHeard(store), q = createQueue(Math.random, heard); let now; return Array.from({ length: n }, () => { now = q.next(songs, { ...o, now }); heard.add(now.file); return now.title; }); };
  let last = [];
  for (let i = 0; i < 200; i++) { const [first, second] = visit(2); assert.ok(!last.includes(first), `${first} after ${last}`); last = [first, second]; }
  assert.ok(new Set(Array.from({ length: 200 }, () => visit(1)[0])).size === 6);
  const [first] = visit(1, { shuffle: false }), [next] = visit(1, { shuffle: false });
  assert.equal('abcdef'.indexOf(next), ('abcdef'.indexOf(first) + 1) % 6);
  assert.equal(createQueue(Math.random, createHeard({ read() { throw new Error('blocked'); }, write() { throw new Error('blocked'); } })).next(songs.slice(0, 1)).title, 'a');
});

test('a song that says it plays but stands still is loaded again where it was, less and less often', () => {
  const audio = new Player(), loads = [], time = { now: 0 };
  Object.defineProperty(audio, 'src', { set(v) { loads.push(time.now); this.file = v; }, get() { return this.file || ''; } });
  const radio = createRadio({ audio, folder: at('http://x/next/'), opts: () => ({}), where: () => undefined, onSong() {}, get: none, clock: () => time.now });
  radio.songs = songList(FILES);
  const run = (secs, plays) => { for (let i = 0; i < secs * 10; i++) { time.now += 100; if (plays) audio.currentTime += 0.1; radio.tick(true); } };
  run(60, true);
  assert.equal(loads.length, 1);
  const { currentTime } = audio;
  run(10, false);
  assert.equal(loads.length, 2);
  audio.currentTime = 0;
  audio.dispatchEvent(new Event('loadedmetadata'));
  assert.equal(audio.currentTime, currentTime);
  audio.currentTime = 0; // the new download does not start either: it gets more time
  run(30, false);
  assert.equal(loads.length, 2);
  run(200, false);
  assert.ok(loads.length > 2 && loads.length <= 5, `${loads.length} downloads`);
  radio.tick(false);
  time.now += 1e6; // half an hour in the background is no standstill
  audio.dispatchEvent(new Event('loadedmetadata'));
  assert.equal(audio.currentTime, currentTime);
  const before = loads.length;
  run(5, true);
  assert.equal(loads.length, before);
});

test('songs that failed in the background are tried again; a second list and a new player keep the song', () => {
  const { radio, audio } = radioFor({}, FILES.slice(0, 2));
  radio.tick(true);
  audio.dispatchEvent(new Event('error'));
  audio.dispatchEvent(new Event('error'));
  assert.equal(radio.works, false);
  radio.forgive();
  radio.tick(true);
  assert.equal(audio.paused, false);
  const { title } = radio.now;
  audio.currentTime = 12;
  radio.songs = songList(FILES);
  assert.deepEqual([radio.now.title, audio.currentTime, radio.list.filter(s => s.on).length], [title, 12, 1]);
  const other = new Player();
  radio.audio = other;
  other.dispatchEvent(new Event('loadedmetadata'));
  assert.deepEqual([radio.audio === other, audio.paused, other.paused, other.currentTime, other.src === audio.src], [true, true, false, 12, true]);
  audio.dispatchEvent(new Event('ended'));
  assert.equal(radio.now.title, title);
});
