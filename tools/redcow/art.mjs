// The drawings of the F1 car's second livery, RedCow Racing: a cow and the team's name, as SVG text. Our own drawings, a joke on the first livery.
const RED = '#e61a22', WHITE = '#e5e3e6', PINK = '#f4a9a4', DARK = '#8f1016', INK = '#17181c', GOLD = '#e5a800';

// The cow faces right in a field of 1000 x 480. Its head is drawn upright and then lowered.
const SHAPE = {
  farhind: 'M300 215C262 262 232 290 188 302C160 310 128 322 104 344L84 366L58 350C72 320 96 300 126 286C168 266 196 236 212 190Z',
  farfore: 'M690 296C734 306 776 316 808 342C826 356 842 372 858 382L842 408C814 402 792 390 772 374C742 356 700 352 662 344Z',
  body: 'M236 126C268 106 312 108 356 112C420 118 470 108 526 94C580 80 640 74 690 92C726 104 760 128 784 152L792 250C776 290 748 318 716 332C696 344 668 352 640 346C584 340 520 338 460 322L404 306C380 296 344 290 316 296C292 318 262 336 226 346C196 354 172 366 152 388L132 410L104 396C114 364 136 340 168 322C202 304 218 282 222 250C214 204 214 152 236 126Z',
  fore: 'M600 296C640 286 682 296 706 318C728 336 738 356 734 374C728 396 704 402 682 404L644 418C624 420 606 412 610 394L620 376C642 378 664 374 684 366C660 356 630 352 600 344Z',
  tail: 'M250 130C222 92 186 72 158 88C136 102 134 130 108 136C90 138 72 126 48 126C54 150 78 168 106 168C140 168 156 140 170 120C184 102 206 118 230 150Z',
  udder: 'M312 288C306 324 322 352 350 358L352 380Q360 386 368 380L372 361L392 359L396 377Q404 382 411 375L412 351C434 340 446 322 440 304Z',
  head: 'M744 132C764 118 796 120 818 136C840 154 852 184 868 212C882 234 902 254 916 274C930 298 920 332 892 340C868 346 846 338 826 324C800 312 770 300 752 272C732 244 726 160 744 132Z',
  horn: 'M776 130C760 104 768 74 796 62C792 84 800 104 822 120C812 136 792 140 776 130Z',
  horn2: 'M816 134C812 106 828 84 856 80C846 98 848 118 860 136C850 152 828 150 816 134Z',
  ear: 'M772 160C742 138 700 140 668 170C692 198 736 206 774 188Z',
};
const path = (d, at) => `<path d="${d}" ${Object.entries(at).map(([k, v]) => `${k}="${v}"`).join(' ')}/>`, shape = (k, at) => path(SHAPE[k], at);
const line = (d, width, colour = WHITE) => path(d, { fill: 'none', stroke: colour, 'stroke-width': width, 'stroke-linecap': 'round' }), cut = d => path(d, { fill: 'none', stroke: WHITE, 'stroke-width': 9 });
const edged = (k, fill = RED) => shape(k, { fill, stroke: WHITE, 'stroke-width': 10, 'stroke-linejoin': 'round' });
let clips = 0;

/** The cow. rim: width of the white edge around it. */
export function cow(rim = 30) {
  const lowered = s => `<g transform="rotate(9 740 200)">${s}</g>`, all = names => names.split(' ').map(k => shape(k, {})).join(''), [a, b] = [`cow${clips++}`, `cow${clips++}`];
  return `<g fill="${WHITE}" stroke="${WHITE}" stroke-width="${rim}" stroke-linejoin="round">${all('tail farhind farfore udder body fore')}${lowered(all('horn horn2 head ear'))}</g>
${shape('tail', { fill: RED })}${shape('farhind', { fill: RED })}${shape('farfore', { fill: RED })}${cut('M80 322L110 350')}${cut('M836 354L816 402')}
${shape('udder', { fill: PINK })}${line('M318 300C318 330 334 348 352 352', 6, '#fbd3cf')}${edged('body')}
<clipPath id="${a}">${shape('body', {})}</clipPath><g clip-path="url(#${a})" fill="${WHITE}" stroke="${WHITE}" stroke-width="0">
<path d="M318 90C292 140 300 180 340 194C372 204 392 186 420 194C452 202 478 178 470 146C464 126 456 116 446 90Z"/><path d="M512 226C488 248 504 284 538 290C572 298 606 282 600 250C594 226 566 232 550 222C536 214 524 216 512 226Z"/>
<path d="M584 60C574 112 600 136 632 138C662 140 684 122 684 60Z"/><path d="M205 196C246 202 268 226 258 252C250 268 234 274 210 266Z"/></g>
${cut('M124 358L160 384')}${line('M314 296C332 268 336 240 324 214', 10)}${edged('fore')}${path('M590 292L650 288L650 343L590 341Z', { fill: RED })}${line('M640 236C658 252 662 272 652 290', 10)}${cut('M646 372L658 414')}
${line('M716 100C694 170 694 250 722 326', 16, GOLD)}<path d="M704 318L742 310L760 362C742 376 716 378 698 370Z" fill="${GOLD}" stroke="${WHITE}" stroke-width="7" stroke-linejoin="round"/><circle cx="730" cy="379" r="9" fill="${GOLD}" stroke="${WHITE}" stroke-width="4"/>
${lowered(`${edged('head')}<clipPath id="${b}">${shape('head', {})}</clipPath><g clip-path="url(#${b})"><path d="M808 100C814 150 846 186 880 240L960 220L860 90Z" fill="${WHITE}"/><path d="M850 262C872 246 900 246 930 262L950 360L820 350C824 306 832 276 850 262Z" fill="${PINK}"/></g>
<path d="M888 276C898 270 908 278 908 288C898 294 888 288 888 276Z" fill="${DARK}"/>${line('M842 322C862 326 882 324 898 314', 7, DARK)}
<path d="M800 210C812 198 830 202 840 218C828 228 808 226 800 210Z" fill="${WHITE}"/><circle cx="824" cy="214" r="9" fill="${INK}"/>${line('M795 208C806 192 832 192 846 216M800 198L788 187M813 192L807 178', 6.5, INK)}
${['horn', 'horn2'].map(k => shape(k, { fill: WHITE, stroke: RED, 'stroke-width': 6, 'stroke-linejoin': 'round' })).join('')}${edged('ear')}<path d="M752 172C730 160 710 160 690 172C708 186 732 190 752 182Z" fill="${PINK}"/>`)}`;
}

/** Two cows that charge at each other in front of the sun, in a field of 2000 x 640. */
export const cows = rim => `<circle cx="1000" cy="300" r="300" fill="#e5bd00"/><g transform="translate(20 110)">${cow(rim)}</g><g transform="translate(1980 110) scale(-1 1)">${cow(rim)}</g>`;

// The letters: 100 high with their stems, 60 without, 17 thick, y up. Each is a list of [x, y] outlines.
const T = 17, turn = (cx, cy, r, from, to) => Array.from({ length: 41 }, (_, i) => { const a = (from + (to - from) * i / 40) * Math.PI / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
const ring = (cx, cy, r, from = 0, to = 360) => [...turn(cx, cy, r, from, to), ...turn(cx, cy, r - T, to, from)], box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const LETTERS = {
  R: { w: 64, s: [box(0, 0, T, 95), [[T, 95], ...turn(32, 67, 28, 90, -90), [T, 39], [T, 39 + T], ...turn(32, 67, 28 - T, -90, 90), [T, 95 - T]], [[22, 41], [42, 41], [64, 0], [43, 0]]] },
  e: { w: 61, s: [ring(30.5, 30, 31, 0, 318), box(8, 24, 53.4, 12.5)] },
  d: { w: 66, s: [ring(30.5, 30, 31), box(66 - T, 0, T, 100)] },
  C: { w: 74, s: [ring(48.5, 47.5, 48.5, 52, 308)] },
  o: { w: 63, s: [ring(31.5, 30, 31.5)] },
  w: { w: 92, s: [[[0, 60], [19, 60], [30.5, 25], [41, 60], [51, 60], [61.5, 25], [73, 60], [92, 60], [70, 0], [55, 0], [46, 29], [37, 0], [22, 0]]] },
};

/** A word in a box of w x h: as high as fits, squeezed at most to 0.8. y: of what fills the height (100 with stems, 95 without). */
export function word(text, w, h, rim = 8) {
  let x = rim;
  const outlines = [...text].flatMap(c => { const { w: wide, s } = LETTERS[c], at = x; x += wide + 5; return s.map(o => o.map(([a, b]) => [at + a, b])); });
  const wide = x - 5 + rim, high = 100 + 2 * rim, k = Math.min(h / high, w / wide / 0.8), kx = Math.min(k, w / wide), y = 100 + rim;
  const d = outlines.map(o => `M${o.map(([a, b]) => `${a.toFixed(2)} ${(y - b).toFixed(2)}`).join('L')}Z`), draw = at => d.map(p => path(p, at)).join('');
  return `<g transform="translate(${((w - wide * kx) / 2).toFixed(2)} ${((h - high * k) / 2).toFixed(2)}) scale(${kx.toFixed(4)} ${k.toFixed(4)})">${draw({ fill: WHITE, stroke: WHITE, 'stroke-width': 2 * rim, 'stroke-miterlimit': 3 })}${draw({ fill: RED, 'fill-rule': 'nonzero' })}</g>`;
}

/** The can, in a field of 200 x 540: milk instead of the other drink. */
export const can = () => `<defs><linearGradient id="silver"><stop offset="0" stop-color="#8b95a3"/><stop offset=".25" stop-color="#f3f5f8"/><stop offset=".6" stop-color="#cfd5dd"/><stop offset="1" stop-color="#7f8997"/></linearGradient><linearGradient id="blue"><stop offset="0" stop-color="#0c1c56"/><stop offset=".3" stop-color="#2f4fae"/><stop offset="1" stop-color="#0b1a50"/></linearGradient><clipPath id="can"><path d="M14 22L186 22L199 44L199 508L184 534L16 534L1 508L1 44Z"/></clipPath></defs>
<g clip-path="url(#can)"><path d="M0 0H200V540H0Z" fill="url(#silver)"/><path d="M0 40H148L100 270H0Z" fill="url(#blue)"/><path d="M100 270H200V500H52Z" fill="url(#blue)"/></g><path d="M12 22H188" stroke="#dfe4ea" stroke-width="8"/>
<g transform="translate(6 172)">${word('RedCow', 188, 62, 5)}</g><g transform="translate(32 240) scale(.068)">${cows(44)}</g><text x="100" y="318" font-family="Liberation Sans, Arial, sans-serif" font-weight="700" font-size="21" letter-spacing="1" text-anchor="middle" fill="${RED}">FRESH MILK</text>`;
export { WHITE };
