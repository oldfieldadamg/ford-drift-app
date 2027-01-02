// The microphone switch without a browser: made-up media devices.
import assert from 'node:assert/strict';
import test from 'node:test';
import { createVoice } from '../src/friends/voice.js';

const tick = () => new Promise(r => { setTimeout(r, 5); });
function made({ answer } = {}) {
  const got = { tracks: [], changes: 0, failed: '', audios: [], types: [] }, session = { set type(t) { got.types.push(t); } };
  const track = () => { const on = {}, t = { live: true, stop() { t.live = false; }, addEventListener: (n, f) => { on[n] = f; }, end: () => on.ended() }; got.tracks.push(t); return t; };
  const page = {
    addEventListener() {}, MediaStream: class { constructor(l) { this.list = l; } }, Audio: class { constructor() { got.audios.push(this); } play() { this.plays = true; return Promise.resolve(); } pause() { this.plays = false; } },
    navigator: { audioSession: session, mediaDevices: { getUserMedia: async asks => { got.asks = asks; if (answer) await answer(); const t = track(); return { getAudioTracks: () => [t] }; } } },
  };
  return { got, voice: createVoice({ page, changed() { got.changes++; }, failed(text) { got.failed = text; } }) };
}

test('the microphone is asked for only on a tap, and let go when it is switched off', async () => {
  const { got, voice } = made();
  assert.equal(voice.on, false); assert.equal(got.asks, undefined); assert.equal(voice.records, false);
  const asked = voice.toggle();
  assert.ok(voice.asking && voice.records);
  await asked;
  assert.ok(voice.on && voice.track.live && got.asks.audio.echoCancellation);
  assert.deepEqual(got.types, ['play-and-record']);
  await voice.toggle();
  assert.ok(!voice.on && !voice.records && !got.tracks[0].live, 'the browser’s sign goes out');
  await voice.toggle(); got.tracks[1].end();
  assert.ok(!voice.on, 'a phone call takes it away');
});
test('a refusal is said in words, and an answer that comes too late switches nothing on', async () => {
  const no = made({ answer() { throw Object.assign(new Error('x'), { name: 'NotAllowedError' }); } });
  await no.voice.toggle();
  assert.match(no.got.failed, /does not let/); assert.ok(!no.voice.on && !no.voice.records);
  let yes; const late = made({ answer: () => new Promise(r => { yes = r; }) }), asked = late.voice.toggle();
  await tick(); late.voice.close(); yes(); await asked;
  assert.ok(!late.voice.on && !late.got.tracks[0].live);
});
test('each friend is heard once, and not after leaving', () => {
  const { got, voice } = made(), bo = {}, cy = {};
  voice.hear([[1, bo]]); voice.hear([[1, bo], [2, cy]]); voice.hear([[2, cy]]);
  assert.equal(got.audios.length, 2); assert.ok(!got.audios[0].plays && got.audios[1].plays);
  voice.close();
  assert.ok(!got.audios[1].plays && !got.audios[1].srcObject);
});
