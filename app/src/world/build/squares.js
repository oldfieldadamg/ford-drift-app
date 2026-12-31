// Yes and no, many of them, in a text: six in a letter.
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

/** list: 0 and 1. */
export function packBits(list) {
  let text = '';
  for (let i = 0; i < list.length; i += 6) { let v = 0; for (let q = 0; q < 6; q++) v = v * 2 + (list[i + q] || 0); text += LETTERS[v]; }
  return text;
}

/** Returns next(): the next one of them. At the end of the text it says no. */
export function readBits(text) {
  const value = new Uint8Array(128); for (let k = 0; k < 64; k++) value[LETTERS.charCodeAt(k)] = k;
  let at = 0, left = 0, v = 0;
  return () => { if (!left) { v = at < text.length ? value[text.charCodeAt(at++)] : 0; left = 6; } return (v >> --left & 1) === 1; };
}
