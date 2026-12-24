import { CARS, KINDS, engineFor } from './voices.js';
import { createRevs } from '../work/app/src/audio/revs.js';
import { pull, run, tour } from './drive.js';
export async function echoes(ctx, from = './echo/') {
  const out = {};
  for (const name of new Set(Object.values(CARS).map(c => c.echo[0]))) out[name] = await ctx.decodeAudioData(await (await fetch(`${from}${name}.wav`)).arrayBuffer());
  return out;
}
window.render = async (kind, id, which, quality) => {
  const drive = which === 'tour' ? tour(engineFor(id)) : pull()[which], lead = which === 'tour' ? 0 : 0.6, rate = 48000;
  const ctx = new OfflineAudioContext(2, Math.round((drive.seconds + lead) * rate), rate), out = ctx.createGain();
  await ctx.audioWorklet.addModule('./worklet.js'); await ctx.audioWorklet.addModule('./synth-worklet.js');
  out.gain.value = CARS[id].level[kind]; out.connect(ctx.destination);
  const revs = createRevs(); revs.engine = engineFor(id);
  if (lead) for (let i = 0; i < 60; i++) revs.turn(1 / 60, ...drive.at(0), true);
  const voice = await KINDS[kind](ctx, id, out, await echoes(ctx), quality);
  run(revs, drive, voice, CARS[id].red, lead);
  const t = performance.now(), b = await ctx.startRendering(), took = performance.now() - t, skip = Math.round(lead * rate);
  const pcm = new Float32Array((b.length - skip) * 2);
  for (const k of [0, 1]) { const c = b.getChannelData(k); for (let i = skip; i < b.length; i++) pcm[(i - skip) * 2 + k] = c[i]; }
  let s = ''; const bytes = new Uint8Array(pcm.buffer);
  for (let i = 0; i < bytes.length; i += 32768) s += String.fromCharCode(...bytes.subarray(i, i + 32768));
  return { pcm: btoa(s), took, seconds: b.duration };
};
