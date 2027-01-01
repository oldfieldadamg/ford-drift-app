// What the rounds of the test add up to. Plain numbers, without a page.
export const ROUNDS = ['webgl', 'webgpu', 'fallback', 'webgpu', 'webgl']; // mirrored, so that a phone that gets warm slows both down alike
export const CASES = { game: 'As our game draws', pixels: 'Every pixel of the screen', objects: 'Ground in 1,100 objects' };
const SAME = 0.1; // less than this cannot be told from chance

const mean = l => l.reduce((a, b) => a + b, 0) / l.length;

/** rounds: [{ with, rows: { case: { ms, script } } }]. Returns { case: { webgl, webgpu, fallback: ms for a picture, script: { ... }, apart: the largest difference between two rounds of the same kind, as a share, gain: 0.3 if WebGPU draws 30% more pictures } }. */
export function sumUp(rounds) {
  const out = {};
  for (const name of Object.keys(CASES)) {
    const row = { script: {}, apart: 0 };
    for (const kind of new Set(ROUNDS)) {
      const got = rounds.filter(r => r.with === kind && r.rows?.[name]).map(r => r.rows[name]);
      if (!got.length) continue;
      const ms = got.map(g => g.ms);
      row[kind] = mean(ms); row.script[kind] = mean(got.map(g => g.script)); row.apart = Math.max(row.apart, Math.max(...ms) / Math.min(...ms) - 1);
    }
    if (row.webgl && row.webgpu) row.gain = row.webgl / row.webgpu - 1;
    out[name] = row;
  }
  return out;
}

export const inWords = gain => (Math.abs(gain) < SAME ? 'about the same' : gain > 0 ? `${Math.round(gain * 100)}% faster` : `${Math.round((1 / (1 + gain) - 1) * 100)}% slower`); // slower: so much more time for a picture

export function verdict({ game }) {
  if (game?.gain === undefined) return 'WebGPU could not be measured here.';
  const shaky = game.apart > 0.25 ? ' The rounds differ a lot, so run it once more.' : '';
  return `${Math.abs(game.gain) < SAME ? 'Both draw our kind of scene about equally fast.' : `WebGPU draws our kind of scene ${inWords(game.gain)}.`}${shaky}`;
}
