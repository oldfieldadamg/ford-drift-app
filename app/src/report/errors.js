// Remembers what went wrong since the page was opened, for a bug report. Nothing is sent by itself.
const MOST = 12, LONG = 600;

const textOf = v => {
  if (v instanceof Error) return v.stack?.includes(v.message) ? v.stack : `${v}\n${v.stack || ''}`; // Safari leaves the message out of the stack
  if (typeof v === 'string') return v;
  try { return JSON.stringify(v) ?? String(v); } catch { return String(v); }
};

/** page: window. log: console, whose errors and warnings are written down on their way through. now(): milliseconds since the start. */
export function watchErrors(page, log = page.console, now = () => page.performance.now()) {
  const list = [];
  function note(...what) {
    const text = what.map(textOf).join(' ').slice(0, LONG), last = list.at(-1);
    if (last?.text === text) { last.times++; return; } // one bad frame after another
    list.push({ at: Math.round(now() / 1000), text, times: 1 });
    if (list.length > MOST) list.splice(1, 1); // the first one is often the cause of the others
  }
  page.addEventListener('error', e => note(e.error || e.message || `could not load ${e.target?.src || e.target?.href || 'a file'}`), true);
  page.addEventListener('unhandledrejection', e => note(e.reason));
  for (const kind of ['error', 'warn']) {
    const say = log[kind];
    log[kind] = (...what) => { note(...what); say.apply(log, what); };
  }
  return { list };
}
