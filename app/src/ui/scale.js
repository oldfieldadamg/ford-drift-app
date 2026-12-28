// Menus grow with the screen, as the readouts do (fit() in hud.js), so that a large monitor does not show them as tiny as a laptop. Phones stay as they are: menu.css has a layout of its own for them.
const clamp = (v, least, most) => Math.min(most, Math.max(least, v));

/** width, height: of the window. touch: fingers are the main way in. size: the player's setting. Never so large that a page has less room than on a small laptop. */
export function menuScale({ width, height, touch = false, size = 1 }) {
  const small = Math.min(width, height), room = Math.min(width / (width > height ? 900 : 600), height / 560);
  if (small < 600) return 1;
  return clamp(clamp(small / (touch ? 680 : 860), 1, touch ? 1.25 : 1.8) * size, 1, Math.max(1, room));
}

/** size(): the setting. Returns a function to call when it changes. */
export function createScale(size, page = window) {
  const root = page.document.documentElement, coarse = page.matchMedia('(pointer: coarse)');
  const fit = () => {
    const by = menuScale({ width: page.innerWidth, height: page.innerHeight, touch: coarse.matches, size: size() });
    root.classList.toggle('larger', by > 1);
    root.style.setProperty('--ui', by.toFixed(3));
  };
  page.addEventListener('resize', fit);
  fit();
  return fit;
}
