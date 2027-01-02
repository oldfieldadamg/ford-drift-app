// One time for the whole room: the host's. A guest asks what time it is there and how long the answer took; half of that is how old it is when it comes. The quickest of the last answers is the most exact.
const KEEPS = 12, JUMP = 0.25;

/** now(): seconds of this device. host: its own time is the room's. */
export function createClock(now, host) {
  let list = [], off = 0, known = host, last;
  return {
    get known() { return known; },
    /** s that a question and its answer are on the way. */
    get trip() { return list.length ? Math.min(...list.map(a => a.trip)) : undefined; },
    /** asked: when the question left here, there: what time it was at the host's. */
    heard(asked, there) {
      const at = now(), trip = at - asked, off1 = there + trip / 2 - at;
      if (!(trip >= 0) || trip > 5) return;
      if (list.length && Math.abs(off1 - list.at(-1).off) > trip / 2 + list.at(-1).trip / 2 + 0.02) list = []; // one of the two devices was asleep: what was true before is not any more
      list = [...list, { trip, off: off1 }].slice(-KEEPS);
    },
    /** The time of the room. It moves over to better answers slowly, so that no car jumps. */
    get time() {
      const t = now();
      if (list.length) {
        const want = list.reduce((a, b) => (b.trip < a.trip ? b : a)).off, dt = Math.min(0.1, t - (last ?? t));
        off = !known || Math.abs(want - off) > JUMP ? want : off + (want - off) * Math.min(1, dt * 1.5);
        known = true;
      }
      last = t;
      return t + off;
    },
  };
}
