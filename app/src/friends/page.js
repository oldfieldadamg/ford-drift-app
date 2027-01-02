// The page for opening a room, joining one or trying it out alone, and the lobby of the room. It only asks and shows; what happens then is in index.js.
import { button, el } from '../ui/dom.js';
import { portrait } from '../ui/portrait.js';
import './friends.css';

const WHERE = { lobby: 'In the lobby', garage: 'In the garage', loads: 'Loading', drives: 'On the track' };

/**
 * m: { name, car, cars: [[group, [[id, name]]]], code: from a link, online: there is a server, can: this browser can connect, open(w), join(code, w, say), alone(count, w), share(link), link(code), closed(),
 * for the lobby: room: see index.js, carsFor(track): [[id, name]], carFor(track, car): the car to take there, tracks: [[group, [[id, name]]]], places: [[id, name]] of the park, voice: from voice.js, skies, times: { id: name }, start(change), rule(change), drive(), car(id), garage(), leave() }, where w = { name, car } and change = { track, place, weather }.
 */
export function friendsPage(m) {
  const option = (value, text, now) => el('option', { value, selected: value === now }, text), groups = (list, now) => list.map(([label, of]) => el('optgroup', { label }, of.map(([id, text]) => option(id, text, now))));
  const nameOf = (list, id) => list.flatMap(([, of]) => of).find(([k]) => k === id)?.[1];
  const box = el('dialog.ask.friends', { 'aria-label': 'Drive with friends' }), said = el('p.warn', { role: 'alert' });
  let busy = false, draw; // draw: what of the lobby changes by itself
  const name = el('input', { type: 'text', maxLength: 16, autocomplete: 'off', value: m.name, 'aria-label': 'Your name' }), car = el('select', { 'aria-label': 'Your car' }, groups(m.cars, m.car)), me = () => ({ name: name.value.trim() || 'Player', car: car.value });
  const code = el('input', { type: 'text', maxLength: 80, autocomplete: 'off', placeholder: 'Code or link', value: m.code || '', 'aria-label': 'Code or link of the room' });
  const title = text => el('strong', { tabIndex: -1, autofocus: true }, text), warn = text => { said.textContent = text; };
  /** One thing at a time; what goes wrong is said on the page. */
  const run = f => async () => { if (busy) return; busy = true; warn(''); for (const b of box.querySelectorAll('button')) b.disabled = !b.classList.contains('stop'); try { await f(); } catch (e) { if (!e.why) console.error(e); if (box.open) { first(); warn(e.why ? e.message : 'That did not work. Try again.'); } } busy = false; };
  const pick = (label, list, value, onchange) => { const s = el('select', { 'aria-label': label }, Array.isArray(list[0]?.[1]) ? groups(list, value) : list.map(([id, text]) => option(id, text, value))); s.onchange = () => onchange(s.value); return s; };

  function first() {
    draw = undefined;
    const who = el('div', {}, el('label', {}, 'Your name', name), el('label', {}, 'Your car', car)), enter = run(async () => { const at = el('p', { role: 'status' }, 'Looking for the room'); wait(at); await m.join(code.value, me(), text => { at.textContent = text; }); lobby(); });
    const off = !m.online ? 'Rooms only work on the game\u2019s own page.' : !m.can ? 'This browser cannot connect to other players.' : '';
    code.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); enter(); } };
    const join = [el('div.row', {}, code, button('JOIN', { onclick: enter, disabled: !!off }, m.code ? 'main' : ''))], open = button('OPEN A ROOM', { onclick: run(async () => { await m.open(me()); lobby(); }), disabled: !!off }, m.code ? '' : 'main');
    box.replaceChildren(title(m.code ? 'Your friend is waiting' : 'Drive with friends'), el('p', {}, 'A test for up to four players, each on their own device: drift together, or roam off-road with trucks.'), who, said, ...(off ? [el('p', {}, off)] : m.code ? [...join] : [open, el('h3', {}, 'OR JOIN A FRIEND'), ...join]),
      ...(m.code ? [] : [el('h3', {}, 'OR TRY IT ALONE'), el('p', {}, 'With made-up friends whose messages take the same way.'), el('div.row.even', {}, [1, 2, 3].map(n => button(`${n} ${n > 1 ? 'FRIENDS' : 'FRIEND'}`, { onclick: run(async () => { await m.alone(n, me()); page.close(); }) })))]),
      el('div.buttons', {}, button('BACK', { onclick: () => box.close() })));
  }
  function wait(status) { box.replaceChildren(title('Joining'), status, el('p', {}, 'The host\u2019s page has to be open and in front, or it cannot answer.'), el('div.buttons', {}, button('CANCEL', { onclick: () => { m.leave(); box.close(); } }, 'stop'))); }

  /** The room: who is there, in which car, and where they will drive. Everybody waits here until the host starts. During a run the same page is opened from the pause menu. */
  function lobby() {
    const r = m.room;
    if (!r) { first(); return; }
    busy = false;
    const link = m.link(r.code), copy = button('COPY LINK', { async onclick() { try { await navigator.clipboard.writeText(link); copy.textContent = 'COPIED'; } catch { warn(link); } } });
    const list = el('ul'), want = { track: r.track, place: r.place, sky: r.sky, tod: r.tod, car: r.car }, where = el('p.where'), go = button('', {}, 'main');
    const change = () => ({ track: want.track, place: want.place, weather: { sky: want.sky, tod: want.tod } }), moved = () => ['track', 'place', 'sky', 'tod'].some(k => want[k] !== m.room[k]);
    const set = k => v => { want[k] = v; if (k === 'track') want.car = m.carFor(v, want.car); if (!m.room.runs) m.rule(change()); draw(); }; // once they drive, another track only counts with DRIVE
    const mine = pick('Your car', m.carsFor(want.track), r.car, v => { want.car = v; if (!m.room.on) m.car(v); draw(); });
    const starts = el('label', {}, 'Start', pick('Start', m.places, want.place, set('place')));
    const mic = button('', { onclick: () => { warn(''); m.voice.toggle(); } }, 'wide');
    const place = r.host ? [el('label', {}, 'Track', pick('Track', m.tracks, want.track, set('track'))), starts, el('div.row.even', {}, pick('Sky', Object.entries(m.skies), want.sky, set('sky')), pick('Time of day', Object.entries(m.times), want.tod, set('tod')))] : [where];
    box.replaceChildren(title(r.alone ? 'Made-up friends' : r.host ? 'Your room' : `${r.hostName}\u2019s room`),
      ...(r.alone ? [] : [el('div.code', {}, r.code), el('div.row.even', {}, navigator.share && button('SHARE LINK', { onclick: () => m.share(link) }), copy)]), said, list,
      el('label', {}, 'Your car', mine), el('div.row.even', {}, button('GARAGE', { onclick: () => m.garage() }), !r.alone && m.voice.can && mic), ...place,
      el('div.buttons', {}, button('LEAVE ROOM', { onclick: () => { m.leave(); box.close(); } }), go));
    draw = () => {
      const now = m.room;
      if (!now) return;
      if (!now.host && !now.on && want.track !== now.track) want.track = now.track;
      if (!now.on && !now.runs) want.car = now.car; // the host has picked a track that needs another one
      const cars = m.carsFor(want.track), key = cars.map(([id]) => id).join();
      if (mine.dataset.cars !== key) { mine.dataset.cars = key; mine.replaceChildren(...cars.map(([id, text]) => option(id, text, want.car))); }
      mine.value = want.car;
      starts.hidden = want.track !== 'park';
      mic.textContent = `MICROPHONE: ${m.voice.on ? 'ON' : m.voice.asking ? 'ASKING' : 'OFF'}`;
      list.replaceChildren(...now.players.map(p => el('li', {}, portrait(p.car), el('div', {}, el(p.mic ? 'b.talks' : 'b', {}, p.name, p.n === now.me && ' (you)', p.n === 0 && !now.alone && ', host'), el('span', { style: `--car:${/^#[0-9a-f]{6}$/i.test(p.paint) ? p.paint : '#888'}` }, nameOf(m.cars, p.car) || p.car)), el('small', {}, WHERE[p.at]))));
      where.textContent = `${now.hostName} picks the track: ${nameOf(m.tracks, now.track)}${now.track === 'park' ? ` from ${m.places.find(([id]) => id === now.place)?.[1]}` : ''}, ${m.times[now.tod].toLowerCase()}, ${m.skies[now.sky].toLowerCase()}`;
      const other = now.on && want.car !== r.car, waits = !now.host && !now.runs;
      go.textContent = waits ? `WAITING FOR ${now.hostName.toUpperCase()}` : now.runs ? (now.on && !other && !moved() ? 'BACK' : 'DRIVE') : 'START DRIVING';
      go.disabled = waits;
      go.onclick = () => { m.car(want.car); if (now.host && (!now.runs || moved())) { box.close(); m.start(change()); } else if (now.on && !other) box.close(); else { box.close(); m.drive(); } };
    };
    draw();
  }

  const page = {
    get open() { return box.open; }, warn,
    update() { draw?.(); },
    /** inside: the lobby, else the way in. */
    show(inside) { if (inside) lobby(); else first(); if (!box.open) { document.body.append(box); box.showModal(); } },
    close() { if (box.open) box.close(); },
  };
  box.addEventListener('cancel', e => { if (m.room && !m.room.on) e.preventDefault(); }); // Esc does not throw anybody out of the lobby
  box.onclose = () => { box.remove(); m.closed(); };
  return page;
}
