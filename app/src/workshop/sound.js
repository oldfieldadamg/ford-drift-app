// The Workshop's engine sound: a made-up engine, or recordings of a real one, and the sounds around it.
import { CLIPS, ENGINES, INDUCTION, LIMITERS, engineOf, readSound } from '../audio/engines.js';
import { fromBase64, toBase64 } from '../core/base64.js';
import { clamp } from '../physics/util.js';
import { button, choice, el, fileButton, slider } from '../ui/dom.js';

const MOST = 12 * 1048576, MOST_CLIP = 2e6, MOST_LOOPS = 24, AUDIO = 'audio/*,.wav,.mp3,.ogg,.m4a,.flac', KEPT = ['ind', 'indVol', 'pops', 'lim', 'fx'];
const sizeOf = files => files.reduce((n, f) => n + f.b64.length * 0.75, 0), mb = n => `${(n / 1048576).toFixed(1)} MB`;

/** What the name of a recording says: "on_3000.wav", "V8 decel 4500rpm.mp3". rpm 0: nothing. */
export function readName(name) {
  const n = String(name).toLowerCase(), m = n.match(/(\d{3,5})\s*(rpm)?/);
  return { rpm: m ? clamp(+m[1], 300, 20000) : 0, load: /(^|[^a-z])(off|decel|coast|overrun|lift)/.test(n) ? 0 : 1 };
}
/** sound: as from readSound(). loops: [{ name, mime, b64 }]. Those without revs in their name are spread from idle to the red line. */
export function addLoops(sound, loops) {
  const own = sound.type === 'samples', idle = own ? sound.idle : 800, red = own ? sound.red : 7000, made = loops.map(l => ({ ...l, ...readName(l.name) })), unnamed = made.filter(l => !l.rpm);
  unnamed.forEach((l, i) => { l.rpm = Math.round(idle * (red / idle) ** (unnamed.length > 1 ? i / (unnamed.length - 1) : 0) / 50) * 50; });
  const files = [...(own ? sound.files : []), ...made].slice(0, MOST_LOOPS), revs = files.map(f => f.rpm);
  return { sound: readSound({ ...others(sound), type: 'samples', files, idle: own ? idle : Math.min(...revs), red: own ? red : Math.max(...revs) }), unnamed: unnamed.length };
}
/** All but the engine itself. */
const others = sound => Object.fromEntries(KEPT.filter(k => sound[k] !== undefined).map(k => [k, sound[k]]));
/** Another made-up engine: it brings its own induction. */
export const useEngine = (sound, preset) => { const { ind, ...rest } = others(sound); return readSound({ ...rest, type: 'synth', preset }); };

/** Can the browser play it? Then { name, mime, b64 }. */
async function recording(f, ctx) {
  const data = new Uint8Array(await f.arrayBuffer()), b64 = toBase64(data);
  if (ctx) await ctx.decodeAudioData(fromBase64(b64).buffer); // decoding empties what it gets
  return { name: f.name.slice(0, 60), mime: f.type || 'audio/wav', b64 };
}

/** file: the car file on the bench. w: the Workshop, from crafting.js. */
export function soundPart(game, w, file, redraw) {
  const s = file.sound, own = s.type === 'samples', now = engineOf(s).settings, { sounds } = game;
  const change = patch => { file.sound = readSound({ ...file.sound, ...patch }); w.touch(); }, again = patch => { change(patch); redraw(); };
  const say = (text, bad) => { w.said(text, bad); redraw(); };
  async function loops(files) {
    sounds.wake();
    const good = [], bad = [];
    let size = own ? sizeOf(s.files) : 0;
    for (const f of files) {
      if (size + f.size > MOST) { bad.push(`${f.name} (more than ${mb(MOST)} in all)`); continue; }
      try { good.push(await recording(f, sounds.sound.ctx)); size += f.size; } catch (e) { console.info(e); bad.push(f.name); }
    }
    let unnamed = 0;
    if (good.length) { const r = addLoops(file.sound, good); file.sound = r.sound; unnamed = r.unnamed; w.touch(); }
    say([good.length ? `${good.length} recording${good.length > 1 ? 's' : ''} added.` : 'Nothing was added.', unnamed && `${unnamed} had no revs in the name: check the numbers.`, bad.length && `Could not be used: ${bad.join(', ')}.`].filter(Boolean).join(' '), bad.length > 0);
  }
  async function clip(kind, f) {
    if (f.size > MOST_CLIP) { say('Keep these short: up to 2 MB.', true); return; }
    sounds.wake();
    try { again({ fx: { ...file.sound.fx, [kind]: await recording(f, sounds.sound.ctx) } }); } catch (e) { console.info(e); say('That file is not a sound the browser can play.', true); }
  }
  const number = (label, key, value, min, max, onchange) => { const i = el('input', { type: 'number', key, min, max, step: 50, 'aria-label': label, value }); i.onchange = () => { onchange(clamp(Math.round(+i.value) || value, min, max)); redraw(); }; return i; };
  const change1 = (i, patch) => again({ files: s.files.map((f, k) => (k === i ? { ...f, ...patch } : f)) });
  const drop = i => { const files = s.files.filter((_, k) => k !== i); if (files.length) again({ files }); else { file.sound = useEngine(file.sound, 'v8sc'); w.touch(); redraw(); } };

  return [
    el('h2', {}, 'Engine sound'),
    el('div.buttons', {}, button('\u25b6 HEAR IT REV', { key: 'w-rev', onclick: () => sounds.preview({ id: `bench ${file.uid}`, pkg: { sound: file.sound } }) }), fileButton(own ? 'ADD RECORDINGS' : 'USE RECORDINGS', { key: 'w-loops', accept: AUDIO, multiple: true, take: loops })),
    el('p', {}, 'Recordings are short loops at steady revs. Names such as on_3000.wav and off_3000.wav tell the game the revs, and whether the foot is on the gas. Four to eight steps from idle to the red line are best.'),
    own && el('div.box', {}, el('p', {}, `${s.files.length} recordings, ${mb(sizeOf(s.files))}.${s.files.some(f => !f.load) ? '' : ' None is off the gas, so the others are used more quietly there.'}${sizeOf(s.files) > MOST * 0.7 ? ' That is a lot: MP3 or OGG files keep the car small.' : ''}`),
      el('div.loop', {}, el('span', {}, 'Idle and red line'), number('Idle', 'w-idle', s.idle, 300, 5000, idle => change({ idle })), number('Red line', 'w-red', s.red, 1500, 20000, red => change({ red }))),
      s.files.map((f, i) => { const on = el('select', { key: `w-load-${i}`, 'aria-label': `${f.name}: on or off the gas` }, [[1, 'On the gas'], [0, 'Off the gas']].map(([v, t]) => el('option', { value: v, selected: v === f.load }, t))); on.onchange = () => change1(i, { load: +on.value }); return el('div.loop', {}, el('span', { title: f.name }, f.name), number(`${f.name}: revs`, `w-rpm-${i}`, f.rpm, 300, 20000, rpm => change1(i, { rpm })), on, button('\u00D7', { key: `w-drop-${i}`, 'aria-label': `Remove ${f.name}`, onclick: () => drop(i) }, 'icon')); })),
    el('div.rows', {},
      choice({ label: 'Engine', key: 'w-engine', options: { ...(own && { '': 'Recordings' }), ...Object.fromEntries(Object.entries(ENGINES).map(([k, e]) => [k, e.name])) }, value: own ? '' : s.preset, onchange: k => { if (!k) return; file.sound = useEngine(file.sound, k); w.touch(); redraw(); } }),
      choice({ label: 'Air intake', key: 'w-ind', options: INDUCTION, value: now.ind, help: 'A supercharger whines with the revs. A turbo whistles, and hisses when you lift.', onchange: ind => again({ ind }) }),
      slider({ label: 'Whine and whistle', key: 'w-whine', min: 0, max: 2, step: 0.1, value: now.indVol, show: v => `${Math.round(v * 100)}%`, oninput: indVol => change({ indVol }) }),
      slider({ label: 'Pops and crackle', key: 'w-pops', min: 0, max: 2, step: 0.1, value: now.pops, show: v => `${Math.round(v * 100)}%`, oninput: pops => change({ pops }) }),
      choice({ label: 'Rev limiter', key: 'w-lim', options: LIMITERS, value: now.lim, onchange: lim => again({ lim }) })),
    el('p', {}, 'Short sounds of your own in place of the built-in ones:'),
    Object.entries(CLIPS).map(([k, t]) => el('div.loop', {}, el('span', {}, el('b', {}, t), ` ${s.fx?.[k]?.name || ''}`), fileButton('PICK', { key: `w-fx-${k}`, accept: AUDIO, take: ([f]) => clip(k, f) }), s.fx?.[k] && button('\u00D7', { key: `w-fxdel-${k}`, 'aria-label': `Remove the sound for ${t}`, onclick: () => { const { [k]: gone, ...fx } = s.fx; again({ fx }); } }, 'icon'))),
  ];
}
