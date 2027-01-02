// Rows that go on sideways (tracks, cars, tabs) follow the mouse: press anywhere on one and pull, also on a card. Fingers do that by themselves. A press that does not pull stays a click.
const PULL = 5, FIELDS = 'input, select, textarea'; // px from which on it is a pull; what needs the mouse itself
const REST = 325, SLOW = 0.02, LATE = 80; // ms in which a thrown row loses two thirds of its speed; px a ms at which it stands; ms: what the hand did before that does not count as a throw

/** page: window. Works for every row of the page, also those made later. */
export function grabRows(page) {
  const { document } = page, mark = yes => document.documentElement.classList.toggle('grabbing', yes);
  let held, pulled = false, roll = 0; // pulled: the click that ends this press is not meant; roll: counts up, so that an older throw ends
  const rowAt = e => {
    if (e.target.closest?.(FIELDS)) return undefined;
    for (let b = e.target; b; b = b.parentElement) if (b.scrollWidth > b.clientWidth + 1 && /auto|scroll/.test(page.getComputedStyle(b).overflowX)) return b;
    return undefined;
  };
  const drop = () => { held = undefined; mark(false); };
  function glide(row, speed) {
    const me = ++roll;
    let last, at = row.scrollLeft; // browsers round scrollLeft
    const step = now => {
      if (me !== roll || !row.isConnected) return;
      const dt = last === undefined ? 16 : Math.min(50, now - last);
      last = now;
      row.scrollLeft = at += speed * dt;
      speed *= Math.exp(-dt / REST);
      if (Math.abs(speed) > SLOW && Math.abs(row.scrollLeft - at) < 2) page.requestAnimationFrame(step); // the second: it is at its end
    };
    page.requestAnimationFrame(step);
  }
  const on = (type, f) => document.addEventListener(type, f, { capture: true });
  on('pointerdown', e => {
    roll++;
    pulled = false;
    if (held) drop();
    const row = e.pointerType === 'mouse' && !e.button && rowAt(e);
    if (!row) return;
    const box = row.getBoundingClientRect(), grown = box.width / row.offsetWidth || 1; // the menu is larger on a large screen, see scale.js
    if ((e.clientY - box.top) / grown < row.clientHeight) held = { id: e.pointerId, row, grown, x: e.clientX, from: row.scrollLeft, trail: [] }; // below that is the scroll bar
  });
  on('pointermove', e => {
    if (e.pointerId !== held?.id) return;
    if (!(e.buttons & 1) || !held.row.isConnected) { drop(); return; }
    const moved = e.clientX - held.x;
    if (!pulled && Math.abs(moved) < PULL) return;
    if (!pulled) { pulled = true; mark(true); }
    held.row.scrollLeft = held.from - moved / held.grown;
    held.trail = [...held.trail.filter(p => e.timeStamp - p.t < LATE), { t: e.timeStamp, x: e.clientX }];
  });
  on('pointerup', e => {
    if (e.pointerId !== held?.id) return;
    const { row, grown, trail } = held, late = trail.filter(p => e.timeStamp - p.t < LATE), a = late[0], b = late.at(-1);
    drop();
    if (pulled && b && b.t > a.t && !page.matchMedia('(prefers-reduced-motion: reduce)').matches) glide(row, (a.x - b.x) / (b.t - a.t) / grown);
  });
  on('pointercancel', e => { if (e.pointerId === held?.id) drop(); });
  document.addEventListener('wheel', () => { roll++; }, { capture: true, passive: true });
  on('click', e => { if (pulled && e.detail) { pulled = false; e.preventDefault(); e.stopPropagation(); } }); // detail: 0 when keys or a script press
  for (const type of ['dragstart', 'selectstart']) on(type, e => { if (held) e.preventDefault(); }); // no picture on the mouse, no marked words
}
