// How the menu moves: pages come in from the side, the menu of an upright phone slides up from the bottom edge, and a row of a list opens downwards. With reduced motion pages fade instead;
// the menu still slides up, a short way that the eye can follow (Adam, Jan 1, whose iPhone has it on).
const SOFT = 'cubic-bezier(.2, .8, .2, 1)', MS = 340, calm = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : {};
const moves = (e, from, ms = MS) => e.animate?.([from, {}], { duration: ms, easing: SOFT });

/** The page of the menu comes up from the bottom edge: all of it (the garage on a phone), or the last bit of the way. */
export const rise = (page, all) => moves(page, all ? { transform: 'translateY(100%)' } : { transform: 'translateY(56px)', opacity: 0 });
/** A page beside the car comes in where it stands. */
export const enter = page => moves(page, { opacity: 0, transform: calm.matches ? 'none' : 'translateX(-18px)' }, 260);

/** Before the page is drawn again: remembers its list. Then across(way) moves the new one in and the old one out. way: 1 to the right, -1 to the left. */
export function leaving(page) {
  const old = page.querySelector('.lane'), box = old && { left: old.offsetLeft, top: old.offsetTop, width: old.offsetWidth, height: old.offsetHeight }, y = old?.scrollTop, x = old?.scrollLeft;
  return way => {
    const lane = page.querySelector('.lane');
    if (!lane) return;
    const aside = by => (calm.matches ? 'none' : `translateX(${by * 30}%)`);
    moves(lane, { opacity: 0, transform: aside(way) });
    if (!old || old === lane || !box.height || calm.matches) return;
    old.inert = true;
    old.classList.add('gone');
    for (const e of old.querySelectorAll('[data-key]')) delete e.dataset.key; // the new page has the same
    old.style.cssText = `left:${box.left}px;top:${box.top}px;width:${box.width}px;height:${box.height}px`;
    page.append(old);
    [old.scrollTop, old.scrollLeft] = [y, x];
    const out = old.animate?.([{ opacity: 1 }, { opacity: 0, transform: aside(-way) }], { duration: MS, easing: SOFT });
    if (out) out.onfinish = out.oncancel = () => old.remove(); else old.remove();
  };
}

const scrolls = e => { const lane = e.closest('.lane'); return lane && getComputedStyle(lane).overflowY === 'auto' ? lane : e.closest('.page'); };
/** Before a list is drawn again because of a button in it: remembers where that is. unfold(key, open): what has this key then stands where the button was, and what opened below it grows into sight. */
export function hold(button) {
  const box = button.closest('#menu, #live'), was = button.getBoundingClientRect().top;
  return {
    box,
    unfold(key, open) {
      const e = box?.querySelector(`[data-key="${key}"]`);
      if (!e) return;
      const list = scrolls(e), grown = list.getBoundingClientRect().height / list.offsetHeight || 1, set = e.closest('.set, .field') || e, more = set.querySelector('.more');
      list.scrollTop += (e.getBoundingClientRect().top - was) / grown;
      if (!box.contains(document.activeElement) || document.activeElement === document.body) e.focus({ preventScroll: true }); // the button that was pressed is gone
      if (!open) return;
      if (more && !calm.matches) { const grow = more.animate?.([{ height: '0px' }, { height: `${more.offsetHeight}px` }], { duration: 260, easing: SOFT }); more.style.overflow = 'hidden'; if (grow) grow.onfinish = grow.oncancel = () => { more.style.overflow = ''; }; else more.style.overflow = ''; }
      const end = performance.now() + 300;
      const follow = () => {
        if (!set.isConnected) return;
        const a = set.getBoundingClientRect(), b = list.getBoundingClientRect(), tested = list.querySelector('.tested'), low = b.bottom - (tested ? tested.offsetHeight * grown : 16 * grown);
        if (a.bottom > low) list.scrollTop += Math.min(a.bottom - low, a.top - b.top) / grown;
        if (performance.now() < end) requestAnimationFrame(follow);
      };
      follow();
    },
  };
}
