// Plays the sound of a crash beside its film. Two threads make it: the one with the film finds what makes a noise and when, the other turns that into sound, a few seconds at a time.
const SR = 32000, FIRST = 1.6, PIECE = 4, OVER = 0.05, begins = n => n ? FIRST + (n - 1) * PIECE : 0; // s of sound in the first piece, which has to be there soon, and in the others, and by how much two of them overlap
/** films: the worker that has the films. */
export function createSound(films) {
  const maker = new Worker(new URL('./sound-worker.js', import.meta.url), { type: 'module' }), line = new MessageChannel(); films.postMessage({ scores: line.port1 }, [line.port1]); maker.postMessage({ scores: line.port2 }, [line.port2]);
  let ctx = null, of = null, long = 0, run = null, job = 0, last = { clock: -1, at: 0 }; const asked = new Map(), made = new Map();
  maker.onmessage = ({ data }) => { asked.get(data.job)?.(data.sound ? data : null); asked.delete(data.job); };
  /** A piece: number n of the sound that begins at t of the film. Those asked for last are kept. */
  const piece = (t, rate, where, n) => { const from = t / rate + begins(n), to = t / rate + begins(n + 1), key = [of, rate, where, from.toFixed(3)].join(); let p = made.get(key); if (!p) { p = new Promise(done => { asked.set(++job, done); maker.postMessage({ job, of, rate, where, cut: [from * rate, (to + OVER) * rate] }); }); } made.delete(key); made.set(key, p); while (made.size > 8) made.delete(made.keys().next().value); return p; };
  const next = r => {
    const n = r.n++; if (r.t / r.rate + begins(n) > long / r.rate + 2.6) return; const own = begins(n + 1) - begins(n);
    piece(r.t, r.rate, r.where, n).then(got => { if (run !== r || !got) return;
      const { sound: [L, R] } = got, buffer = ctx.createBuffer(2, L.length, SR); buffer.copyToChannel(L, 0); buffer.copyToChannel(R, 1); const node = ctx.createBufferSource(), loud = ctx.createGain(), when = r.at + begins(n), now = ctx.currentTime + 0.01, late = Math.max(0, now - when), over = L.length / SR; if (late < over - 0.05) {
        node.buffer = buffer; node.connect(loud).connect(r.out); const start = when + late, rise = n && !late ? OVER : 0.008; loud.gain.setValueAtTime(0, start); loud.gain.linearRampToValueAtTime(1, start + rise); if (over > own) { loud.gain.setValueAtTime(1, Math.max(start + rise, when + own)); loud.gain.linearRampToValueAtTime(0, when + own + OVER); } node.start(start, late); r.nodes.push(node); }
      next(r); });
  };
  return {
    /** Must be called by a tap: phones only then allow sound. */
    wake() { try { ctx ??= new (window.AudioContext || window.webkitAudioContext)({ sampleRate: SR }); if (ctx.state !== 'running') ctx.resume().catch(() => { /* the next tap */ }); } catch { /* no sound on this device */ } },
    /** What is heard from now on: the film, its glass and pieces (of debris()), and the ride of the dummy or null. */
    set(film, ride, key) {
      this.stop(); of = `${key}`; long = film.long; const bits = Object.values(film.bits).filter(b => b?.path).map(({ path, step, from, box }) => ({ path, step, from, box })), { shards, knocks } = film.debris;
      films.postMessage({ score: of, key: film.key, pieces: { bits, knocks, shards: shards.map(({ s, clear, arcs, rest }) => ({ s, clear, arcs, rest })) }, ride: ride && { fired: ride.fired, hits: ride.hits } });
    },
    none() { this.stop(); of = null; },
    /** Has the first piece made ahead. Resolves when it is there. */
    prepare(t, rate, where) { return of ? piece(t, rate, where, 0) : Promise.resolve(); },
    /** From t of the film, at a rate, heard from the hall or from the cabin. */
    play(t, rate, where) { this.stop(0.25); if (!ctx || !of || t > long) return; const out = ctx.createGain(); out.connect(ctx.destination); last = { clock: -1, at: 0 }; run = { t, rate, where, at: ctx.currentTime + 0.02, n: 0, nodes: [], out }; next(run); },
    /** fade: s in which what is still heard dies away. */
    stop(fade = 0.04) { const r = run; run = null; if (!r) return; const now = ctx.currentTime; r.out.gain.setValueAtTime(1, now); r.out.gain.linearRampToValueAtTime(0, now + fade); for (const n of r.nodes) try { n.stop(now + fade + 0.01); } catch { /* it had ended */ } },
    get where() { return run?.where; },
    /** The time of the film that is heard now, or null: nothing is played, or the sound system stands still. */
    clock() { if (!run || ctx.state !== 'running') return null; const now = ctx.currentTime, real = performance.now(); if (now !== last.clock) last = { clock: now, at: real }; else if (real - last.at > 150) return null; return run.t + (now - (ctx.outputLatency || 0) - run.at) * run.rate; },
  };
}
