// Phone controls: thumbs on the screen, or the phone turned like a wheel. The looks are in ui/touch.css.
import { clamp } from '../physics/util.js';
import { STILL } from './input.js';
import { barShape, pedalAt, pedalLayout, stickAt } from './pedals.js';

const ICONS = {
  pause: '<rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none"/><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none"/>',
  camera: '<rect x="3" y="7" width="12" height="10" rx="2"/><path d="M15 11l6-3v8l-6-3z"/>',
  centre: '<circle cx="12" cy="12" r="8"/><path d="M3 12h18"/><path d="M12 9v6"/>',
  reset: '<path d="M5 12a7 7 0 1 0 2.2-5.1"/><path d="M5 3v5h5"/>',
  gas: '<path d="M9.2 2.5h5.6a1.8 1.8 0 0 1 1.8 2l-.9 15.2a1.8 1.8 0 0 1-1.8 1.8h-3.8a1.8 1.8 0 0 1-1.8-1.8L7.4 4.5a1.8 1.8 0 0 1 1.8-2z"/><path d="M10.2 7h3.6M10.4 10.4h3.2M10.5 13.8h3M10.7 17.2h2.6"/>',
  brake: '<path d="M4.6 5.5h14.8a1.6 1.6 0 0 1 1.6 1.8l-1.2 9.8a1.6 1.6 0 0 1-1.6 1.4H5.8a1.6 1.6 0 0 1-1.6-1.4L3 7.3a1.6 1.6 0 0 1 1.6-1.8z"/><path d="M7.2 9.2h9.6M7.5 12h9M7.8 14.8h8.4"/>',
  hand: '<g fill="currentColor" stroke="none"><g class="lever"><g transform="translate(6.2 18.2) rotate(-44) scale(.97)"><path d="M0-1.5H7V1.3H0z"/><path d="M7-1.9 17.3-2.4a1.3 1.3 0 0 1 1.4 1.2l.2 2.6a1.2 1.2 0 0 1-1.3 1.3q-1.3-1.1-2.5.1-1.3-1.1-2.5.1-1.3-1.1-2.5.1L7.4 2.5a.7.7 0 0 1-.7-.6L6.4-1.2a.6.6 0 0 1 .6-.7z"/><rect x="19.2" y="-1.3" width="1.5" height="2.3" rx=".6"/></g></g><path d="M4.6 17.2h4.3l2.2 2h8.2l1.7 2.8H2.2z"/></g>', // lever with finger grip and button, on its bracket
  clutch: '<rect class="pressed" x="1.5" y="8" width="7" height="8.5" rx="1.6" fill="currentColor"/><g stroke-width="1.6" opacity=".8"><rect x="11" y="8" width="5" height="8.5" rx="1.5"/><rect x="18.6" y="4" width="4" height="15" rx="1.5"/></g>',
  left: '<path d="M15 4l-8 8 8 8"/>',
  right: '<path d="M9 4l8 8-8 8"/>',
};
const icon = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[k]}</svg>`;
const NAMES = { pause: 'PAUSE', camera: 'CAM', centre: 'RECENTRE TILT', reset: 'RECOVER', gas: 'Gas', brake: 'Brake', hand: 'Handbrake', clutch: 'Clutch', left: 'Left', right: 'Right' };
const NARROW = 390; // screens narrower than this get smaller controls, so they still fit side by side

function make(className, parent, html = '') {
  const e = document.createElement('div');
  e.className = className;
  e.innerHTML = html;
  parent.append(e);
  return e;
}

/**
 * Follows the thumbs on one part of the screen. on: { down, move, up }, each called with the pointer event.
 * camera(event): the turning camera takes this finger, because it is half of a pinch. Returns { all: let go of everything, give: hand over a finger }.
 */
function follow(zone, { down, move, up }, many, camera) {
  const held = new Map();
  const end = e => { if (held.delete(e.pointerId)) up(e.pointerId); };
  zone.addEventListener('pointerdown', e => {
    e.preventDefault();
    if (held.size && !many || camera(e)) return;
    held.set(e.pointerId, e);
    try { zone.setPointerCapture(e.pointerId); } catch { /* already gone */ }
    down(e);
  });
  zone.addEventListener('pointermove', e => { if (held.has(e.pointerId)) { e.preventDefault(); move(e); } });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) zone.addEventListener(t, end);
  zone.addEventListener('contextmenu', e => e.preventDefault());
  for (const t of ['touchstart', 'touchmove', 'touchend']) zone.addEventListener(t, e => { if (e.cancelable) e.preventDefault(); }, { passive: false }); // iPhones decide on double-tap zoom from these
  const drop = id => { held.delete(id); up(id); };
  return { all() { for (const id of [...held.keys()]) drop(id); }, give(fits) { const e = [...held.values()].find(fits); if (e) drop(e.pointerId); return e; } };
}

/**
 * root: an empty element over the whole screen. tilt: from tilt.js. onPress(name): pause, camera, centre, reset, up or down (gears), range, locker, pressure, winch or camp.
 * Call build() when a run starts, or when the settings or the size of the screen change.
 */
export function createTouch(root, tilt, onPress) {
  let on = false, opts = {}, steerMode, held = {}, letGo = [], lit = {}, looking = false;
  const cameras = [], camera = e => cameras.some(takes => takes(e));
  const nothing = () => ({ left: 0, right: 0, stick: 0, gas: 0, brake: 0, hand: 0, clutch: 0 });

  /** Buttons that thumbs can slide between. Returns { lend }: a thumb from the pedals may press them too. hands: such buttons beside these; meanwhile the pedal stays pressed. */
  function buttons(zone, keys, hands) {
    const at = new Map(), all = keys.map(key => { const b = make(`tb ${key}`, zone, icon(key)); b.setAttribute('aria-label', NAMES[key]); return Object.assign(b, { key }); });
    const nearest = ({ clientX: x, clientY: y }) => {
      let best = null, least = Infinity;
      for (const b of all) {
        const r = b.getBoundingClientRect(), d = Math.hypot(x - (r.left + r.right) / 2, y - (r.top + r.bottom) / 2);
        if (d < least && x >= r.left - 12 && x <= r.right + 12 && y >= r.top - 12 && y <= r.bottom + 12) { least = d; best = b.key; }
      }
      return best;
    };
    const show = () => { const down = new Set(at.values()); for (const b of all) { held[b.key] = +down.has(b.key); b.classList.toggle('on', down.has(b.key)); } };
    const put = e => {
      const key = nearest(e);
      if (hands?.lend(!key && e)) return;
      at.set(e.pointerId, key);
      show();
    };
    letGo.push(follow(zone, { down: put, move: put, up: id => { hands?.lend(); at.delete(id); show(); } }, true, e => camera(e)));
    return { lend(e) { const key = e && nearest(e); if (key) at.set('bar', key); else at.delete('bar'); show(); return !!key; } };
  }

  /** Drag to steer: thumb down anywhere, then left and right. A faint track at the bottom says where; while the thumb steers it stands above it and shows how far. */
  function stick(zone, size) {
    const base = make('tstick', zone, '<i></i>'), knob = base.firstChild, reach = 62 * size, ABOVE = 64; // a thumb hides what is under it
    let from = 0;
    const move = e => {
      const dx = clamp(e.clientX - from, -reach, reach);
      knob.style.translate = `${dx}px 0`;
      held.stick = stickAt(dx / reach);
    };
    letGo.push(follow(zone, {
      down(e) {
        const r = zone.getBoundingClientRect();
        from = e.clientX;
        base.style.left = `${clamp(e.clientX - r.left, reach + 14, Math.max(reach + 14, r.width - reach - 14))}px`;
        base.style.top = `${Math.max(14, e.clientY - r.top - ABOVE)}px`;
        base.classList.add('on');
        move(e);
      },
      move,
      up() { held.stick = 0; base.classList.remove('on'); base.style.left = base.style.top = knob.style.translate = ''; },
    }, false, e => camera(e)));
  }

  /** kind: gas, brake or both. hands: the buttons that lie beside the bar when one thumb does it all. On them the pedal stays as it was. */
  function bar(zone, kind, hands) {
    const box = make(`tbar ${kind}`, zone, `${kind === 'both' ? `${icon('gas')}${icon('brake')}<i class="line"></i>` : icon(kind)}<b></b><i class="dot"></i>`), fill = box.querySelector('b'), dot = box.querySelector('.dot');
    const { line, gasFrom, brakeFrom } = barShape(opts), pc = v => `${(v * 100).toFixed(1)}%`;
    box.style.setProperty('--line', pc(line));
    const show = (at, p) => {
      if (kind !== 'brake') held.gas = p.gas;
      if (kind !== 'gas') held.brake = p.brake;
      box.classList.toggle('g', p.gas > 0);
      box.classList.toggle('b', p.brake > 0);
      dot.style.top = pc(at);
      dot.hidden = !p.on;
      const [top, bottom] = kind !== 'both' ? [Math.max(0.06, at), 0.92] : p.gas > 0 ? [at, gasFrom] : [brakeFrom, at];
      Object.assign(fill.style, { top: pc(top), bottom: pc(1 - bottom) });
      fill.hidden = !(p.gas > 0 || p.brake > 0);
    };
    const move = e => {
      const r = box.getBoundingClientRect(), at = clamp((e.clientY - r.top) / Math.max(1, r.height), 0, 1);
      if (hands?.lend((e.clientX < r.left || e.clientX > r.right) && e)) return;
      show(at, { ...pedalAt(at, kind, opts), on: true });
    };
    const up = () => { hands?.lend(); show(0.5, { gas: 0, brake: 0 }); };
    letGo.push(follow(zone, { down: move, move, up }, false, e => camera(e)));
    up();
  }

  function release() { for (const f of letGo) f.all(); held = nothing(); }

  return {
    get on() { return on; },
    release,
    /** show: phone controls are wanted. mode: drift, ta, race or drag. clutch: this car can use it here. manual: gears are changed by hand. low: a truck with a low range. winch: it has one. camp: it has a tent or an awning. */
    build({ show, opts: o, mode, clutch = true, manual = false, low = false, winch = false, camp = false }) {
      release();
      letGo = [];
      lit = {};
      looking = false;
      root.replaceChildren();
      on = show;
      root.hidden = !show;
      if (!show) return;
      opts = o;
      steerMode = ['tilt', 'buttons'].includes(opts.steerMode) ? opts.steerMode : 'stick';
      const pedals = pedalLayout(opts, mode), size = Math.min(clamp(opts.tsize || 1, 0.6, 1.6), Math.min(window.innerWidth, window.innerHeight) / NARROW * 1.02);
      root.className = `${opts.swap ? 'swap ' : ''}steer-${steerMode} pedals-${pedals === 'strip' ? 'two' : pedals}`;
      root.style.setProperty('--ts', size);

      if (steerMode !== 'tilt') {
        const zone = make('tzone steering', root);
        if (steerMode === 'buttons') buttons(zone, ['left', 'right']);
        else { make('thint', zone, 'DRAG<br>TO STEER'); stick(zone, size); }
      }
      const beside = [...(mode === 'drag' ? [] : ['hand']), ...(clutch ? ['clutch'] : [])], hands = beside.length ? buttons(make('tzone hands', root), beside) : null; // on the Drag Strip the brake holds the car
      const one = pedals === 'one', lent = one || steerMode !== 'tilt' ? hands : null; // a thumb that steers can't pull the handbrake, so then it stands beside the pedals
      if (pedals === 'buttons') buttons(make('tzone pedals', root), ['gas', 'brake'], lent);
      else bar(make('tzone pedals', root), one ? 'both' : 'gas', lent);
      if (pedals === 'two') bar(make('tzone left-foot', root), 'brake');
      if (pedals === 'strip') buttons(make('tzone left-foot plain', root), ['brake']);
      if (manual) press(make('gears', root), [['up', '+', 'Gear up'], ['down', '&minus;', 'Gear down']], 'pointerdown');
      const small = ['pause', 'camera', ...(steerMode === 'tilt' ? ['centre'] : []), 'reset'];
      const top = make('ttop', root);
      press(top, small.map(k => [k, `${icon(k)}<span>${NAMES[k]}</span>`, NAMES[k]]), 'click');
      if (low) press(make('ranges', top), [['range', 'LOW', 'Low range'], ['locker', 'LOCK', 'Lock the differentials'], ['pressure', '38 PSI', 'Air in the tires'], ...(winch ? [['winch', 'WINCH', 'Winch']] : camp ? [['camp', 'CAMP', 'Make camp']] : [])], 'click');

      function press(box, list, type) {
        for (const [name, html, label] of list) {
          const b = document.createElement('button');
          Object.assign(b, { type: 'button', innerHTML: html });
          b.dataset.do = name;
          b.setAttribute('aria-label', label);
          b.addEventListener(type, e => { e.preventDefault(); b.blur(); onPress(name); });
          box.append(b);
        }
      }
    },
    /** What the buttons for range, lockers and tyres say: { name: [on, word] }. */
    light(which) {
      for (const [name, [now, word]] of Object.entries(which)) {
        const b = lit[name] !== word && root.querySelector(`[data-do=${name}]`);
        if (b) { lit[name] = b.textContent = word; b.classList.toggle('on', now); b.setAttribute('aria-pressed', now); }
      }
    },
    /** The camera that turns around the truck is in use: pedals and steering take no more room than they show, so the rest of the screen is for looking. */
    look(now) { if (on && now !== looking) root.classList.toggle('looking', looking = now); },
    /** A pinch may begin on a pedal. takes(event): the camera takes this finger. give(fits): hands over a finger that is down already. */
    share(takes) { cameras.push(takes); },
    give(fits) { for (const f of letGo) { const e = f.give(fits); if (e) return e; } return null; },
    read() {
      if (!on) return STILL;
      const turn = held.right - held.left;
      return { steer: turn || (steerMode === 'tilt' ? tilt.steer(opts) : held.stick), throttle: held.gas, brake: held.brake, hand: !!held.hand, clutch: !!held.clutch, ...(!turn && steerMode === 'tilt' && { hands: true }) };
    },
  };
}
