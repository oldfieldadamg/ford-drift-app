// Times as text, as the live game writes them.
const time = digits => t => { const s = Math.max(0, +t || 0), m = Math.floor(s / 60), rest = (s - m * 60).toFixed(digits); return `${m}:${rest.padStart(digits + 3, '0')}`; };
export const lapTime = time(2);
export const stageTime = time(1);
/** Time left, whole seconds. */
export const clock = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
