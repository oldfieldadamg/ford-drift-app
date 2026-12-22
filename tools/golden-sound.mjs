// Runs inside the live game's page before golden-page.mjs switches the sound off (see golden.mjs): window.__sound() writes down what v4.8 would play.
/* global save, G, P, AC, SND, ENGINES, RAD, SONGS, ARR, MUS, TRACK_DEFS, V37, mode, sndCfg, sanitizeSound, soundOf, engStep, engMix, synthLoop, rpmPoints, musStep, musAdvance, radModeCat, radStation, radNameFromFile */
export function installSoundRecorder() {
  const updateLive = updateAudio, r4 = v => (typeof v === 'number' ? +v.toFixed(4) : v);

  /** One drive as the sound sees it, 120 steps a second. Each part: seconds, then what is different from the part before. */
  const DRIVE = [
    [1, { cd: 2, gear: 1, sp: 0, thr: 0 }], [1, { thr: 1 }], [1, { cd: 0, v4p: true, v4px: 0.3, sp: 80, vf: 80, thr: 1, on: true, slip: 0 }], [1, { v4px: 0.99, sp: 200, vf: 200 }], [0.5, { v4px: 0.6, gear: 2 }],
    [1, { v4px: 1.02 }], [1.5, { thr: 0, v4px: 0.7 }], [0.7, { thr: 1, boosting: true }], [1, { gear: 3, v4px: 0.95, tg: 0, wr: 340, vf: 250, sp: 260, slip: 25, boosting: false }], [0.5, { snapT: 0.2, tg: 1, v4px: 0.5 }],
    [0.5, { held: true, thr: 0.8, snapT: 0 }], [0.7, { held: false, thr: 0, tg: null }], [0.5, { gear: 0, vf: -40, sp: 40, v4p: false, v4px: null, thr: 0.4 }], [1, { gear: 4, vf: 500, sp: 510, thr: 0.9, slip: 30, hand: true }], [0.5, { on: false }], [1, { sp: 5, vf: 5, gear: 1, thr: 0, slip: 0, hand: false }],
  ];

  function engine(sound) {
    let s = 7;
    Math.random = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    const cfg = sndCfg(sanitizeSound(sound)), E = ENGINES[sound?.preset] || ENGINES.v8sc, log = {}, bursts = [], samples = [];
    const param = name => ({ value: 0, setTargetAtTime(v) { log[name] = r4(v); } }), voice = (name, rpm) => ({ rpm, g: { gain: param(`${name} gain`) }, src: { playbackRate: param(`${name} rate`) } });
    AC = { state: 'running', currentTime: 0 };
    const pts = rpmPoints(E), bank = { idle: E.idle, red: E.red, offQuiet: !!sound?.quiet, vOn: pts.map((p, i) => voice(`on${i}`, p)), vOff: pts.map((p, i) => voice(`off${i}`, p)) };
    Object.assign(SND, { cur: bank, want: bank, cfg, fxNow: {}, lastGear: 1, rpm: bank.idle, load: 0, boost: 0, lim: 0, limCut: false, pThr: 0, popT: 0, tone: { frequency: param('tone') }, bus: { gain: param('bus') }, whO: { frequency: param('whine') }, whF: { frequency: param('whine filter') }, whG: { gain: param('whine gain') }, tuO: { frequency: param('turbo') }, tuG: { gain: param('turbo gain') } });
    skidG = { gain: param('skid') };
    master = { gain: {} };
    muted = false;
    mode = 'play';
    Object.assign(save.opts, { vol: 1, eng: 1, skid: 1 });
    engBurst = (...a) => bursts.push([k, ...a.map(r4)]);
    P = { ...P, maxSpeed: 800 };
    let k = 0, now = { a: 0, vy: 0 };
    const read = readInput;
    readInput = () => ({ throttle: now.thr });
    for (const [secs, change] of DRIVE) {
      now = { ...now, ...change };
      for (let i = 0; i < secs * 120; i++, k++) {
        const c = { ...now, vx: now.vf || 0 };
        G = c;
        V37.held = !!now.held;
        V37.thr = now.thr;
        updateLive(c, { throttle: now.held || now.cd > 0 ? 0 : now.thr, hand: !!now.hand }, 1 / 120);
        if (k % 20 === 19) samples.push([SND.rpm, SND.load, SND.boost].map(r4).concat({ ...log }));
      }
    }
    readInput = read;
    G = null;
    return { sound, settings: cfg, bank: { idle: bank.idle, red: bank.red, offQuiet: bank.offQuiet, points: pts }, samples, bursts };
  }

  function loops() {
    AC = { createBuffer: (n, length) => { const d = [new Float32Array(length), new Float32Array(length)]; return { d, getChannelData: c => ({ set: v => d[c].set(v) }) }; } };
    return Object.keys(ENGINES).flatMap(id => rpmPoints(ENGINES[id]).filter((r, i) => i % 3 === 0).flatMap(rpm => [1, 0].map(load => {
      const { d } = synthLoop(ENGINES[id], rpm, load, 24000);
      return { id, rpm, load, length: d[0].length, points: [0, 500, 1111].map(i => d.map(c => r4(c[i]))), total: d.map(c => +c.reduce((t, v) => t + Math.abs(v), 0).toFixed(2)) };
    })));
  }

  /** Every note of every song, added up per section and instrument. */
  function music() {
    const out = [];
    let sums = {};
    const tap = name => (...a) => { const s = (sums[name] ||= { n: 0, total: 0 }); s.n++; for (const v of a.flatMap(x => (x && typeof x === 'object' ? Object.values(x).flat() : x))) if (Number.isFinite(+v)) s.total += +v; };
    musTone = tap('tone'); musSuper = tap('super'); musNoise = tap('noise'); musKick = tap('kick'); musSnare = tap('snare'); musClap = tap('clap'); musRiser = tap('riser'); musHit = tap('hit');
    save.opts.musicTrack = 'auto';
    SONGS.forEach((S, song) => {
      Object.assign(MUS, { song, sec: 0, rep: 0, step: 0 });
      let t = 0;
      ARR.forEach(([part, times], sec) => {
        sums = {};
        for (let i = 0; i < times * 64; i++) { musStep(t); musAdvance(); t += 60 / S.bpm / 4; }
        for (const s of Object.values(sums)) s.total = +s.total.toFixed(3);
        out.push({ song: S.n, sec, part, sums });
      });
    });
    return out;
  }

  function stations() {
    const files = ['drift/Eu - A.mp3', 'drift/B.mp3', 'race/Jazz - C.mp3', 'offroad/D.mp3', 'lobby/E.mp3', 'F.mp3'], out = [];
    for (const without of [null, 'race/', 'drift/', 'offroad/', 'lobby/', '/']) for (const radioStation of ['auto', 'drift', 'race', 'offroad', 'lobby', 'all']) {
      RAD.all = files.filter(f => !without || !f.includes(without)).map(file => ({ file, cat: file.includes('/') ? file.split('/')[0] : '' }));
      for (const [track, gm] of [[null, null], ['fair', 'drift'], ['fair', 'ta'], ['suzuka', 'race'], ['drag', 'drag'], ['offroad', 'drift'], ['offroad', 'race'], ['ddc', 'ta'], ['haruna', 'drift']]) {
        RAD.key = '';
        RAD.cur = null;
        save.opts.radioStation = radioStation;
        mode = track ? 'play' : 'menu';
        G = track ? { track, gm } : null;
        const songs = radStation();
        out.push([without, radioStation, track, gm, RAD.key, songs.map(s => s.file).join()]);
      }
    }
    G = null;
    return out;
  }

  window.__sound = () => {
    const kinds = [{ preset: 'v8sc' }, { preset: 'v6tt', ind: 'turbo', lim: 'soft' }, { preset: 'i4t', ind: 'turbo', lim: 'pops', pops: 1.5 }, { preset: 'v8fp', ind: 'na', lim: 'hard' }, { preset: 'v10', pops: 0, indVol: 2, quiet: true }];
    const names = ['Artist - Title.mp3', '01 - Artist - Title - Live.mp3', 'just_a_name.ogg', '07. Song.wav', 'A%20B - C.mp3'];
    return JSON.parse(JSON.stringify({ drive: DRIVE, engines: kinds.map(engine), loops: loops(), music: music(), stations: stations(), names: names.map(n => [n, radNameFromFile(n)]), odd: [null, { type: 'samples' }, { preset: 'nope', ind: 'sc', pops: 9, lim: 'x' }, { preset: 'i4t', fx: { pop: { b64: 'x' } } }].map(s => sanitizeSound(s)) }));
  };
}
