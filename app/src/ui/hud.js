// Puts the readouts on the screen: the sports car cluster. The four layouts for phones are in hud.css, the drawings in cluster.js.
import letters from '../../data/fonts/hud.woff2?url';
import { createGap } from '../modes/ghost.js';
import { MOST, dial, nearestSpot, slide } from './cluster.js';
import { createMinimap } from './minimap.js';
import { createTyreMeters, tyresNow } from './tyre-meters.js';
import { hasBoost, incline, lowRange, readouts, revs } from './readouts.js';

const LAYOUTS = ['clean', 'top', 'min', 'classic'];
const HEAT = { cold: '#7fb7ff', good: '#7fe08a', hot: '#ff6b4a' };
const CONTROLS = '#touch :is(.tb, .tbar, button)', OTHERS = '#hud > .hp:not(#hSlip, #hChain, #hTyres), #hMap, #hTree'; // what the readouts beside the car keep away from
const CHAIN = /^(BANKED|CHAIN LOST|CLUTCH KICK)/, KNOWN = ['DRIFT SCORE', 'RACE', 'TIME TRIAL', 'PRACTICE', 'TIME']; // news that stands beside the car, and labels that say nothing new
export const layoutOf = opts => (LAYOUTS.includes(opts.hudStyle) ? opts.hudStyle : 'clean');

export function createHud(root) {
  const el = Object.fromEntries([...root.querySelectorAll('[data-hud]')].map(e => [e.dataset.hud, e]));
  el.dial = root.querySelector('#hDial');
  const hud = root.querySelector('#hud'), gap = createGap(), draw = (name, { box, svg }) => { el[name].setAttribute('viewBox', box.join(' ')); el[name].innerHTML = svg; return el[name].querySelector('[data-live]'); };
  const fill = (path, share) => { path.style.strokeDasharray = `${Math.max(0, Math.min(1, share)).toFixed(3)} 2`; };
  let zoneMarks = '';
  /** One mark for each zone of a judged run: a bar, a short bar for a box to touch, a point for an inner clip. It fills as the car fills the zone. */
  function zones(list) {
    const kinds = list.map(z => z.kind).join('');
    if (kinds !== zoneMarks) { zoneMarks = kinds; el.zone.replaceChildren(...list.map(z => Object.assign(document.createElement('i'), { className: z.kind }))); el.zone.setAttribute('aria-label', 'Zones of this judged run'); }
    list.forEach((z, k) => { const mark = el.zone.children[k], got = String(z.got); if (mark.dataset.got !== got) { mark.dataset.got = got; mark.style.setProperty('--got', got); } });
  }
  const text = (name, value) => { if (el[name].textContent !== value) el[name].textContent = value; };
  const width = (name, share) => { el[name].style.width = `${(share * 100).toFixed(1)}%`; };
  const lights = Object.fromEntries([...el.tree.querySelectorAll('[data-light]')].map(e => [e.dataset.light, [...e.children]])), lamps = [...el.aids.children], meters = createTyreMeters(el.meters), map = createMinimap(el.map);
  const ring = draw('slide', slide()), spots = {};
  let max, needle, fresh, redline = 7000, shown, noteEnds, news, now, area, zoom = 1, looks = 0, way, radius, font, place, checks = 0;

  /** Rectangles on the screen in the units of the readouts, which are larger on a large screen. */
  const boxes = what => [...root.querySelectorAll(what)].filter(e => e.checkVisibility()).map(e => e.getBoundingClientRect()).map(r => ({ left: (r.left - area.x) / zoom, right: (r.right - area.x) / zoom, top: (r.top - area.y) / zoom, bottom: (r.bottom - area.y) / zoom }));
  /** Size and kind of the readouts for this screen: round where there is room, flat between the controls of a phone. */
  function fit() {
    if (!now) return;
    const { opts, touch } = now, small = Math.min(innerWidth, innerHeight), phone = touch && small < 600, thumbs = touch && !root.classList.contains('padon');
    const round = !touch || (thumbs ? !phone && ['clean', 'min'].includes(layoutOf(opts)) : true);
    zoom = (thumbs && phone ? 1 : opts.hudSize || 1) * (phone ? 1 : Math.max(1, Math.min(touch ? 1.25 : 1.8, small / (touch ? 680 : 860))));
    root.classList.toggle('hud-round', round);
    hud.style.setProperty('--zoom', zoom);
    const size = !round ? 75 : phone ? 88 : 105, face = dial(redline, size, !round);
    hud.style.setProperty('--r', `${size}px`);
    ({ max } = face);
    needle = draw('tach', face);
    el.tach.style.width = `${face.box[2]}px`;
    const box = el.dial.style, under = el.aids.style, r = hud.getBoundingClientRect();
    area = { x: r.left, y: r.top, left: 0, top: 0, right: r.width / zoom, bottom: r.height / zoom };
    box.inset = under.inset = '';
    if (round && thumbs) { // on a tablet it stands beside the pedals, wherever those are
      const spot = nearestSpot({ width: el.dial.offsetWidth, height: el.dial.offsetHeight + 43 }, area, boxes(CONTROLS), { x: root.querySelector('#touch.swap') ? 12 : area.right, y: area.bottom });
      if (spot) { box.inset = `${spot.y}px auto auto ${spot.x}px`; under.inset = `${spot.y + el.dial.offsetHeight}px auto auto ${spot.x}px`; }
    }
    spots.slip = spots.chainrow = way = place = undefined;
    looks = checks = 0;
  }
  /** The tyre meters stand beside the rev counter and its lamps, or as near to them as there is room. They only move when something comes up where they are. */
  function settle() {
    const taken = boxes(`${CONTROLS}, .looking .thint, ${OTHERS}`), size = { width: el.meters.clientWidth, height: el.meters.clientHeight }, [d] = boxes('#hDial');
    if (!d || !size.width) return;
    if (place && !taken.some(t => place.x < t.right && place.x + size.width > t.left && place.y < t.bottom && place.y + size.height > t.top)) return;
    place = nearestSpot(size, area, taken, root.classList.contains('hud-round') ? { x: d.left - size.width - 12, y: d.bottom - size.height } : { x: d.right + 4, y: d.top });
    el.meters.style.visibility = place ? '' : 'hidden';
    if (place) el.meters.style.transform = `translate(${place.x.toFixed(1)}px, ${place.y.toFixed(1)}px)`;
  }
  window.addEventListener('resize', fit);
  el.toast.addEventListener('animationend', () => el.toast.classList.remove('show'));

  return {
    toast({ text: words, color, big }) {
      if (now && !el.slip.hidden && !big) {
        if (/^x\d+ MULT/.test(words)) return; // it stands beside the car
        if (CHAIN.test(words)) { news = { words: words.split(' - ')[0], color, until: performance.now() + (words === 'CLUTCH KICK' ? 700 : 1500) }; return; }
      }
      const t = el.toast;
      t.textContent = words === 'RESET' || words === 'RESET TO TRACK' ? 'RECOVERED' : words;
      t.style.color = color || '#fff';
      t.classList.toggle('big', !!big);
      t.classList.remove('show');
      void t.offsetWidth; // starts the animation again
      t.classList.add('show');
      looks = 0; // the chain makes room for it at once
    },
    note({ text: words, color, secs }) {
      el.note.textContent = words;
      el.note.style.color = color || '#fff';
      el.note.classList.add('show');
      looks = 0;
      clearTimeout(noteEnds);
      noteEnds = setTimeout(() => el.note.classList.remove('show'), (secs || 2) * 1000);
    },
    /** A new run, or new settings. red: the engine's redline. touch: phone controls are on. track: sim.track. */
    start({ red, opts, touch, track }) {
      fresh = true;
      now = { opts, touch };
      map.start(track, { mode: layoutOf(opts) === 'min' && touch ? 'off' : opts.minimap, small: touch });
      redline = red;
      shown = news = undefined;
      for (const l of LAYOUTS) root.classList.toggle(`hud-${l}`, l === layoutOf(opts));
      root.classList.toggle('touchui', touch);
      root.classList.toggle('nohelp', opts.help === false);
      root.classList.toggle('roam', !!track.park && !!touch);
      fit();
    },
    /** others: { dots, ghost } for the minimap. view: the camera's heading. engine: its revs as a share of the redline. dials: the driver sees a rev counter in the car. aids: which driver aids are on. */
    update(state, { track, save, maxSpeed, others, view, engine, dials, aids, shot }, dt) {
      root.classList.toggle('dials', !!dials);
      const r = readouts(state, track, aids), top = r.mode || { label: 'DRIFT SCORE', big: r.score?.total || '' }, plain = t => (KNOWN.includes(t) ? '' : t);
      el.top.hidden = !r.mode && !r.score;
      text('label', plain(top.label));
      text('big', top.big);
      text('small', r.mode?.small || '');
      if (news && performance.now() > news.until) news = undefined;
      el.chainrow.hidden = !news && !r.score?.chain;
      el.gracebar.hidden = !!news;
      el.chain.style.color = news?.color || '';
      text('chain', news ? news.words : r.score?.chain || '');
      text('mult', news || !r.score || r.score.mult === 'x1' ? '' : r.score.mult);
      if (r.score) width('grace', r.score.grace);
      el.time.hidden = r.clock == null;
      text('clocklabel', plain(r.clockLabel));
      text('clock', r.clock || '');
      const ahead = r.score ? null : gap(state);
      text('gap', ahead == null ? '' : `${ahead < 0 ? '-' : '+'}${Math.abs(ahead).toFixed(2)}`);
      el.gap.classList.toggle('behind', ahead > 0);
      text('laps', r.laps);
      text('speed', r.speed);
      text('gear', r.gear);
      el.aids.hidden = !r.aids;
      r.aids?.forEach((a, i) => { if (lamps[i].className !== a.state) lamps[i].className = a.state; });
      el.slip.hidden = !r.angle;
      if (r.angle) {
        text('angle', r.angle.text);
        fill(ring, parseInt(r.angle.text, 10) / MOST);
        el.slip.classList.toggle('drifting', r.angle.drifting);
        el.slip.classList.toggle('calm', !r.angle.drifting && parseInt(r.angle.text, 10) < 5);
      }
      el.tree.hidden = !r.tree;
      if (r.tree) {
        for (const [name, pair] of Object.entries(r.tree.lights)) pair.forEach((on, i) => lights[name][i].classList.toggle('on', on));
        text('hint', r.tree.hint);
        el.hint.hidden = !r.tree.hint;
      }
      el.tandem.hidden = !r.tandem;
      if (r.tandem) { text('tandemtitle', r.tandem.title); text('tandemdetail', r.tandem.detail); el.tandem.classList.toggle('on', r.tandem.on); }
      const hill = incline(state, track, fresh ? undefined : dt);
      fresh = false;
      el.incline.hidden = !hill;
      if (hill) { text('gradelabel', hill.label); text('grade', hill.big); text('percent', hill.percent); text('roll', hill.detail); el.incline.classList.toggle('warn', hill.warn); }
      const low = hill && lowRange(state);
      el.low.hidden = el.lowkeys.hidden = el.lowpad.hidden = !low;
      if (low) { text('range', low.range); text('diffs', low.diffs); text('psi', low.psi); }
      map.draw(state, { view, roam: track.endless?.roam && (save.roam?.seed === track.endless.seed ? save.roam : state.roamed), ...others });
      const tyres = now?.opts.meters !== false && !(layoutOf(now?.opts || {}) === 'min' && now?.touch) && tyresNow(state);
      el.meters.toggleAttribute('hidden', !tyres); // a drawing has no property for it
      if (tyres) meters(tyres, dt);
      el.zone.hidden = !r.zone;
      if (r.zone) zones(r.zone);
      el.tyres.hidden = !r.tyres;
      if (r.tyres) { text('tyres', r.tyres.text); el.tyres.style.color = HEAT[r.tyres.heat]; }
      el.boostrow.hidden = !hasBoost(state, shot);
      width('boost', state.boost / 100);
      shown = revs(state, redline, maxSpeed, shown, dt, engine);
      fill(needle, shown / max);
      if (tyres && area && checks++ % 20 === 0) settle();
      needle.style.stroke = shown >= redline * 0.97 ? '#ff4a4a' : shown >= redline * 0.88 ? '#ffc83d' : '';
    },
    /** After each picture: slip angle and chain stand at the car. car: from stage.spot(), null from the driver's seat. */
    follow(car, dt) {
      font ||= document.fonts.add(new FontFace('HUD', `url(${letters})`, { style: 'italic', weight: '100 900' })); // after the first picture, so that it holds nothing up
      if (el.slip.hidden || !area) return;
      if (el.chainrow.hidden) spots.chainrow = undefined;
      if (looks++ % 6 === 0 || !spots.chainrow && !el.chainrow.hidden) { // where there is room now
        const x = car ? (car.x - area.x) / zoom : area.right / 2, y = car ? (car.y - area.y) / zoom : area.bottom * 0.12, full = Math.max(52, Math.min(0.24 * Math.min(area.right, area.bottom), (car?.unit || 0) * 42 / zoom)), roof = Math.min(y, ((car?.top ?? Infinity) - area.y) / zoom); // the camera may be so close that the car is higher than the ring
        el.slip.classList.toggle('plain', !car);
        const taken = boxes(`${CONTROLS}, .looking .thint, ${OTHERS}, #hTyres`), size = e => ({ width: e.offsetWidth, height: e.offsetHeight }), line = el.angle.offsetHeight;
        /** The ring behind the car, or smaller, or in front of it: the first that has room at its place. */
        const ways = [[1], [0.8], [0.7], [1, true], [0.8, true]].map(([k, front]) => { const r = full * k, high = r * 0.62 + line; return { r, front, width: r * 2.28, height: high, at: { x: x - r * 1.14, y: front ? Math.min(y - r * 0.32 - high, roof - line - 6) : y + r * 0.12 } }; });
        const off = w => { const p = nearestSpot(w, area, taken, w.at, 16); return p ? Math.hypot(p.x - w.at.x, p.y - w.at.y) : Infinity; };
        if (!car) way = undefined; else if (way == null || off(ways[way]) > 12) way = Math.max(0, ways.findIndex(w => off(w) < 4));
        const w = ways[way] || { ...size(el.slip), at: { x: x - 20, y } }, spot = nearestSpot(w, area, taken, w.at);
        if (w.r && !(Math.abs(radius - w.r) < w.r * 0.04)) { radius = w.r; el.slide.style.width = `${w.width}px`; }
        el.slip.classList.toggle('front', !!w.front);
        spots.slip = Object.assign(spots.slip || {}, { want: spot });
        if (spot) taken.push({ left: spot.x, top: spot.y, right: spot.x + w.width, bottom: spot.y + w.height });
        if (car) taken.push({ left: x - full * 0.6, right: x + full * 0.6, top: Math.min(y - full * 0.7, roof), bottom: y + full * 0.7 });
        taken.push(...boxes('#toast, #note'));
        const b = size(el.chainrow);
        if (b.width) spots.chainrow = Object.assign(spots.chainrow || {}, { want: nearestSpot(b, area, taken, car ? { x: x + full * 0.9, y: Math.min(y - full, roof) - b.height / 2 } : { x: x + w.width - 8, y: y - 3 }) });
      }
      const k = 1 - Math.exp(-(dt || 1) * 9);
      for (const [name, s] of Object.entries(spots)) {
        if (!s) continue;
        el[name].style.visibility = s.want ? '' : 'hidden';
        if (!s.want) continue;
        s.x = s.x == null ? s.want.x : s.x + (s.want.x - s.x) * k;
        s.y = s.y == null ? s.want.y : s.y + (s.want.y - s.y) * k;
        el[name].style.transform = `translate(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px)`;
      }
    },
  };
}
