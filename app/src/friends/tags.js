// Names over the friends' cars, with how old their messages are when they come.
import { el } from '../ui/dom.js';
import './friends.css';

const FAR = 2500, ROOF = 26; // units: no name on cars that far away; how high over the road it floats

export function createTags(root) {
  const box = el('div.friendtags', { 'aria-hidden': 'true' }), made = new Map();
  const own = el('span.mic', { hidden: true }, 'MIC ON');
  box.append(own);
  root.append(box);
  return {
    /** mic: is our own microphone on? list: [{ n, name, paint, mic, ms, x, y, z, gone }]. spot(x, y, z): where that is on the screen, { x, y }, or nothing behind the camera. at: the player's pose. */
    update(list, spot, at, mic = false) {
      own.hidden = !mic;
      for (const n of made.keys()) if (!list.some(f => f.n === n)) { made.get(n).tag.remove(); made.delete(n); }
      for (const f of list) {
        const far = Math.hypot(f.x - at.x, f.y - at.y), p = f.gone || far > FAR ? undefined : spot(f.x, f.z + ROOF, f.y);
        if (!made.has(f.n)) { const name = el('b'), ms = el('span'), tag = el('div', {}, name, ms); made.set(f.n, { tag, name, ms }); box.append(tag); }
        const { tag, name, ms } = made.get(f.n), age = f.ms === undefined ? '' : ` ${Math.round(f.ms / 5) * 5} ms`;
        tag.hidden = !p;
        if (!p) continue;
        if (name.textContent !== f.name) { name.textContent = f.name; name.style.setProperty('--car', f.paint); }
        tag.classList.toggle('talks', !!f.mic);
        if (ms.textContent !== age) ms.textContent = age;
        tag.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) translate(-50%, -100%)`;
      }
    },
    set visible(on) { box.hidden = !on; },
  };
}
