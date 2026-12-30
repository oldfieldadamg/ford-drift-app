// The sound of a crash, made from the film: noise as loud as the metal is loaded, ringing sheet metal, bursting glass. No recordings.
const SR = 32000;
export function createSound() {
  let ctx = null, buffer = null, source = null, made = null;
  const make = film => {
    const { told, breaks } = film, long = Math.min(film.long, 5) + 1.2, n = Math.round(long * SR), out = new Float32Array(n), tr = told.trace, at = v => Math.max(0, Math.min(n - 1, Math.round(v * SR)));
    let s = 91; const rnd = () => (s = s * 48271 % 2147483647) / 2147483647 * 2 - 1;
    // crushing: noise in three bands that follow the load
    let a = 0, b = 0, c = 0, d = 0, env = 0; for (let i = 0; i < n; i++) { const k = Math.min(tr.t.length - 1, Math.floor(i / SR * 1000)), g = Math.min(60, Math.hypot(tr.x[k], tr.y[k] * 0.5, tr.z[k])); env += (Math.max(0, g - 1.5) - env) * (g > env ? 0.02 : 0.0009); const w = rnd(); a += (w - a) * 0.018; b += (w - b) * 0.12; c += (w - c) * 0.45; d = b - a; out[i] += (a * 7 + d * 1.1 + (c - b) * 0.35 * (0.6 + 0.4 * Math.sign(rnd()))) * (env / 40) ** 0.8 * 0.85; }
    const ring = (t, f, len, loud) => { const from = at(t), m = Math.min(n - from, Math.round(len * SR)), w = 2 * Math.PI * f / SR; for (let i = 0; i < m; i++) out[from + i] += Math.sin(w * i + 0.4 * Math.sin(w * 0.37 * i)) * Math.exp(-i / SR / len * 6) * loud; };
    for (const m of film.marks.filter((_, i) => i % 7 === 0)) { const l = Math.min(1, m.N / 9000) * 0.05; if (m.tyre) continue; ring(m.t, 180 + (rnd() + 1) * 420, 0.1, l); ring(m.t, 900 + (rnd() + 1) * 1500, 0.05, l * 0.5); }
    for (const k of breaks) { if (k.kind === 'glass' || k.kind === 'crack' || k.kind === 'lens') { const many = k.kind === 'glass' ? 260 : 50; for (let i = 0; i < many; i++) { const q = Math.abs(rnd()); ring(k.t + q * q * (k.kind === 'glass' ? 0.9 : 0.25), 2600 + (rnd() + 1) * 4200, 0.02 + Math.abs(rnd()) * 0.05, 0.035 * (1 - q * 0.7)); } } else ring(k.t, 320 + (rnd() + 1) * 500, 0.12, 0.08); }
    let most = 0.3; for (const v of out) most = Math.max(most, Math.abs(v)); for (let i = 0; i < n; i++) out[i] = Math.tanh(out[i] / most * 1.9) * 0.8;
    return out;
  };
  return {
    /** Must be called by a tap: phones only then allow sound. */
    wake() { ctx ??= new (window.AudioContext || window.webkitAudioContext)({ sampleRate: SR }); if (ctx.state !== 'running') ctx.resume(); },
    set film(f) { made = f; buffer = null; },
    play(t, rate) { this.stop(); if (!ctx || !made || rate < 0.04) return; if (!buffer) { const data = make(made); buffer = ctx.createBuffer(1, data.length, SR); buffer.copyToChannel(data, 0); } if (t > buffer.duration - 0.05) return; source = ctx.createBufferSource(); source.buffer = buffer; source.playbackRate.value = rate; const g = ctx.createGain(); g.gain.value = rate < 0.5 ? 1 : 0.8; source.connect(g).connect(ctx.destination); source.start(ctx.currentTime + Math.max(0, -t) / rate, Math.max(0, t)); },
    stop() { try { source?.stop(); } catch { /* it had ended */ } source = null; },
  };
}
