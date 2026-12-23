/** Words from or for other players: one line of plain text, `most` characters at the most. No line breaks or signs that turn the direction of writing around, and never half of an emoji, which the server does not accept. */
export function words(v, most) {
  const text = (typeof v === 'string' || typeof v === 'number' ? String(v) : '').slice(0, 4 * most).replace(/[\p{Cc}\p{Zl}\p{Zp}\u200e\u200f\u202a-\u202e\u2066-\u2069]+/gu, ' ').replace(/(\p{M}{3})\p{M}+/gu, '$1');
  return text.slice(0, most).replace(/[\ud800-\udbff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/g, '').trim();
}
