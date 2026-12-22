// Small helpers that make the menu's elements. key: a name that stays the same when a page is drawn again, so that the focus can stay where it is.

/** el('button.main', { onclick, key: 'start' }, 'START'): anything in children that is null, undefined or false is left out. */
export function el(what, props = {}, ...children) {
  const [tag, ...classes] = what.split('.'), e = document.createElement(tag);
  if (classes.length) e.className = classes.join(' ');
  if (tag === 'button') e.type = 'button';
  for (const [k, v] of Object.entries(props)) {
    if (v == null) continue;
    if (k === 'key') e.dataset.key = v;
    else if (k.startsWith('aria-') || k === 'role' || k === 'for') e.setAttribute(k, v);
    else if (k === 'style') e.style.cssText = v;
    else e[k] = v;
  }
  e.append(...children.flat().filter(c => c != null && c !== false));
  return e;
}

const row = (label, value, help, ...control) => el('div.field', {}, el('div.top', {}, el('b', {}, label), value), ...control, help && el('p', {}, help));

/** options: { value: text }, or [[value, text]] when the order or the type of the values matters. */
export function choice({ label, help, key, options, value, disabled = false, onchange }) {
  const list = Array.isArray(options) ? options : Object.entries(options);
  const s = el('select', { key, disabled, 'aria-label': label }, list.map(([v, text]) => el('option', { value: v, selected: v === value }, text)));
  s.onchange = () => onchange(list[s.selectedIndex][0]);
  return row(label, null, help, s);
}

/** show(value): the value as text. oninput(value) while it moves, onchange(value) when it is let go. extra: goes beside the value. */
export function slider({ label, help, key, min, max, step, value, show, oninput, onchange, extra }) {
  const text = el('span.value', {}, show(value)), i = el('input', { type: 'range', key, min, max, step, 'aria-label': label });
  i.value = value;
  i.setAttribute('aria-valuetext', show(value));
  i.oninput = () => { text.textContent = show(+i.value); i.setAttribute('aria-valuetext', show(+i.value)); oninput?.(+i.value); };
  i.onchange = () => onchange?.(+i.value);
  return row(label, el('span.values', {}, extra, text), help, i);
}

export function check({ label, help, key, value, onchange }) {
  const i = el('input', { type: 'checkbox', key, checked: !!value });
  i.onchange = () => onchange(i.checked);
  return el('div.field', {}, el('label.check', {}, i, el('b', {}, label)), help && el('p', {}, help));
}

export const button = (text, props = {}, kind = '') => el(`button${kind && `.${kind}`}`, props, text);

/** A button that opens the device's file picker. take(files) */
export function fileButton(text, { key, accept, multiple = false, take }, kind) {
  const input = el('input', { type: 'file', accept, multiple, hidden: true });
  input.onchange = () => { const files = [...input.files]; input.value = ''; if (files.length) take(files); };
  return [button(text, { key, onclick: () => input.click() }, kind), input];
}

/** Round colour buttons. list: [[name, '#rrggbb', extra css]]. */
export function swatches({ list, value, key, onpick }) {
  return el('div.swatches', {}, list.map(([name, hex, css]) => el('button.swatch', { key: `${key}-${name}`, title: name, 'aria-label': name, 'aria-pressed': hex === value, style: `background:${hex};${css || ''}`, onclick: () => onpick(hex, name) })));
}

/** A search box that keeps its text. */
export const search = (label, key, value, oninput) => { const i = el('input', { type: 'search', placeholder: label, key, 'aria-label': label, autocomplete: 'off' }); i.value = value; i.oninput = () => oninput(i.value); return i; };
