// The page where a player writes a bug report, and what it says afterwards.
import { button, el, fileButton } from '../ui/dom.js';
import { MOST, spoken, tidy } from './post.js';

let written = ''; // what was typed stays when the player goes back for another look

/** Puts text on the clipboard, or into the phone's share menu. Says whether that worked. */
async function hand(text) {
  try { await navigator.clipboard.writeText(text); return 'Copied.'; } catch { /* not allowed here */ }
  try { await navigator.share({ text }); return ''; } catch { return 'This browser does not allow copying.'; }
}

/**
 * pic: a data: address of the run, or ''. other(file): the same from a file. send({ text, pic }) resolves to { code, how, why }, or nothing when there is no server.
 * whole({ text, pic }): the report as text, for copying.
 */
export function reportForm({ pic, other, send, whole }) {
  return new Promise(done => {
    const own = pic, box = el('dialog.ask.report', { 'aria-label': 'Report a bug', tabIndex: -1 });
    let busy = false;
    const area = el('textarea', { maxLength: MOST, rows: 4, 'aria-label': 'What went wrong?', placeholder: 'What happened, and what should have happened?', key: 'report-text' });
    area.value = written;
    area.oninput = () => { written = area.value; wrong.textContent = ''; };
    const wrong = el('p.warn', { role: 'alert' }), shot = el('div.shot'), go = button(send ? 'SEND' : 'COPY REPORT', { key: 'report-send', onclick: () => yes() }, 'main');
    const [choose, input] = fileButton('USE MY SCREENSHOT', { key: 'report-file', accept: 'image/*', take: async ([file]) => {
      try { pic = await other(file); wrong.textContent = pic ? '' : 'That picture could not be read.'; } catch (e) { console.info(e); wrong.textContent = 'That picture could not be read.'; }
      show();
    } });
    const drop = button('', { key: 'report-drop', onclick: () => { pic = pic ? '' : own; show(); } });
    function show() {
      shot.replaceChildren(pic ? el('img', { src: pic, alt: 'The picture that goes with the report' }) : el('p.note', {}, 'No picture goes along.'));
      drop.textContent = pic ? 'NO PICTURE' : 'USE THE GAME\u2019S PICTURE';
      drop.hidden = !pic && !own;
    }
    function after({ code, how, why }, report) {
      const kept = how === 'later', bad = how === 'refused', said = el('p.note', { role: 'status' });
      const copy = async text => { said.textContent = await hand(text); };
      box.replaceChildren(...[
        el('strong', {}, bad ? 'It could not be sent' : kept ? 'Saved for later' : 'Thank you, it is sent'),
        !bad && el('p', {}, kept ? 'There is no connection now. It is sent the next time you play with one. Its code:' : 'Its code, if you want to tell somebody about it:'),
        !bad && el('p.code', {}, spoken(code)),
        bad && el('p', {}, `${why[0].toUpperCase()}${why.slice(1)}. You can copy the report and send it yourself.`),
        said,
        el('div.buttons', {}, bad ? button('COPY REPORT', { key: 'report-copy', onclick: () => copy(whole(report)) }) : button('COPY CODE', { key: 'report-copy', onclick: () => copy(spoken(code)) }), button('DONE', { key: 'report-done', onclick: () => box.close() }, 'main')),
      ].filter(Boolean));
      box.scrollTop = 0;
      box.querySelector('button.main').focus();
    }
    async function yes() {
      const report = { text: tidy(area.value), pic };
      if (busy) return;
      if (!report.text) { wrong.textContent = 'Please write a few words about it first.'; area.focus(); return; }
      if (!send) { wrong.textContent = await hand(whole(report)); return; }
      busy = go.disabled = true;
      go.textContent = 'SENDING\u2026';
      const answer = await send(report);
      if (answer.how !== 'refused') written = '';
      if (box.open) after(answer, report);
    }
    box.append(
      el('strong', {}, 'Report a bug'), area, wrong, shot, el('div.buttons.pics', {}, choose, input, drop),
      el('p.note', {}, `Goes with it: your car, track, mode and settings, the last 20 seconds of driving, errors, and the kind of device and browser. Not your driver name.${send ? ' Whoever has the code of the report can read it.' : ''}`),
      el('div.buttons', {}, button('CANCEL', { key: 'report-cancel', onclick: () => box.close() }), go),
    );
    show();
    box.onclose = () => { box.remove(); done(); };
    document.body.append(box);
    box.showModal();
    box.scrollTop = 0;
    if (window.matchMedia('(pointer: coarse)').matches) box.focus(); else area.focus(); // on a phone the keyboard would cover everything else at once
  });
}
