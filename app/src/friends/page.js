// The page for opening a room, joining one or trying it out alone. It only asks and shows; what happens then is in index.js.
import { button, el } from '../ui/dom.js';
import './friends.css';

/**
 * m: { name, car, cars: [[id, name]], code: from a link, online: there is a server, can: this browser can connect, open(w), join(code, w, say), alone(count, w), share(link), link(code), players(): [{ name, car, us, here }], drive(), cancel() }, where w = { name, car }.
 */
export function friendsPage(m) {
  const box = el('dialog.ask.friends', { 'aria-label': 'Drive with friends' }), said = el('p.warn', { role: 'alert' });
  let busy = false, list, leaves = true;
  const name = el('input', { type: 'text', maxLength: 16, autocomplete: 'off', value: m.name, 'aria-label': 'Your name' }), car = el('select', { 'aria-label': 'Your car' }, m.cars.map(([id, text]) => el('option', { value: id, selected: id === m.car }, text))), me = () => ({ name: name.value.trim() || 'Player', car: car.value });
  const code = el('input', { type: 'text', maxLength: 80, autocomplete: 'off', placeholder: 'Code or link', value: m.code || '', 'aria-label': 'Code or link of the room' });
  const title = text => el('strong', { tabIndex: -1, autofocus: true }, text), warn = text => { said.textContent = text; };
  /** One thing at a time; what goes wrong is said on the page. */
  const run = f => async () => { if (busy) return; busy = true; warn(''); for (const b of box.querySelectorAll('button')) b.disabled = !b.classList.contains('stop'); try { await f(); } catch (e) { if (!e.why) console.error(e); if (box.open) { first(); warn(e.why ? e.message : 'That did not work. Try again.'); } } busy = false; };

  function first() {
    list = undefined;
    const who = el('div', {}, el('label', {}, 'Your name', name), el('label', {}, 'Your car', car)), enter = run(async () => { const at = el('p', { role: 'status' }, 'Looking for the room'); wait(at); await m.join(code.value, me(), text => { at.textContent = text; }); finish(); });
    const off = !m.online ? 'Rooms only work on the game\u2019s own page.' : !m.can ? 'This browser cannot connect to other players.' : '';
    code.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); enter(); } };
    const join = [el('div.row', {}, code, button('JOIN', { onclick: enter, disabled: !!off }, m.code ? 'main' : ''))], open = button('OPEN A ROOM', { onclick: run(async () => { await m.open(me()); opened(); }), disabled: !!off }, m.code ? '' : 'main');
    box.replaceChildren(title(m.code ? 'Your friend is waiting' : 'Drive with friends'), el('p', {}, 'A test for up to four players: tandem at MotorLand SP, each on their own device.'), who, said, ...(off ? [el('p', {}, off)] : m.code ? [...join] : [open, el('h3', {}, 'OR JOIN A FRIEND'), ...join]),
      ...(m.code ? [] : [el('h3', {}, 'OR TRY IT ALONE'), el('p', {}, 'With made-up friends whose messages take the same way.'), el('div.row.even', {}, [1, 2, 3].map(n => button(`${n} ${n > 1 ? 'FRIENDS' : 'FRIEND'}`, { onclick: run(async () => { await m.alone(n, me()); finish(); }) })))]),
      el('div.buttons', {}, button('BACK', { onclick: () => box.close() })));
  }
  function wait(status) { box.replaceChildren(title('Joining'), status, el('p', {}, 'The host\u2019s page has to be open and in front, or it cannot answer.'), el('div.buttons', {}, button('CANCEL', { onclick: () => { m.cancel(); box.close(); } }, 'stop'))); }
  /** The room: how others get in, and who is there. starts: false when the run is going on already. */
  function opened(starts = true) {
    const link = m.link(m.room()), copy = button('COPY LINK', { async onclick() { try { await navigator.clipboard.writeText(link); copy.textContent = 'COPIED'; } catch { warn(link); } } });
    list = el('ul');
    box.replaceChildren(title('Your room'), el('p', {}, 'Send the link to your friends. Keep this page open and in front until they are in.'), el('div.code', {}, m.room()), el('div.row.even', {}, navigator.share && button('SHARE LINK', { onclick: () => m.share(link) }, 'main'), copy), said, list,
      el('div.buttons', {}, starts && button('CLOSE ROOM', { onclick: () => { m.cancel(); box.close(); } }), button(starts ? 'START DRIVING' : 'BACK', { onclick: () => (starts ? run(async () => { await m.drive(); finish(); })() : finish()) }, 'main')));
    leaves = starts;
    page.update();
  }
  function finish() { leaves = false; if (box.open) box.close(); }

  const page = {
    get open() { return box.open; }, warn,
    update() { list?.replaceChildren(...m.players().map(p => el('li', {}, p.name, el('span', {}, p.car)))); },
    show(room) { first(); if (room) opened(false); document.body.append(box); box.showModal(); },
    close: finish,
  };
  box.addEventListener('cancel', () => { if (leaves && m.room()) m.cancel(); });
  box.onclose = () => { box.remove(); m.closed(); };
  return page;
}
