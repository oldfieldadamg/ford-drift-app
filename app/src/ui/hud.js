// Plain text for now: speed, gear, slide angle and messages. The real HUD is slice 5.
const MPH = 0.22;

export function createHud(root) {
  const el = name => root.querySelector(`[data-hud="${name}"]`);
  const speed = el('speed'), gear = el('gear'), angle = el('angle'), score = el('score'), toast = el('toast'), note = el('note'), shade = el('shade');
  const set = (node, text) => { if (node.textContent !== text) node.textContent = text; };
  const timers = new Map();
  const flash = (node, { text, color }, seconds) => {
    clearTimeout(timers.get(node));
    node.style.color = color || '#fff';
    set(node, text);
    timers.set(node, setTimeout(() => set(node, ''), seconds * 1000));
  };
  return {
    toast: m => flash(toast, m, 1.4),
    note: m => flash(note, m, m.secs || 1.5),
    /** Covers the game with a message, or uncovers it. */
    cover(title, detail = '') {
      shade.hidden = !title;
      set(shade.querySelector('strong'), title || '');
      set(shade.querySelector('span'), detail);
    },
    update(state) {
      set(speed, String(Math.round(state.sp * MPH)));
      set(gear, state.gear < 1 ? 'R' : String(state.gear));
      set(angle, `${Math.round(Math.min(state.slip, 180))}°`);
      set(score, Math.floor(state.score + state.chain).toLocaleString() + (state.chain > 0 ? `  x${state.mult}` : ''));
    },
  };
}
