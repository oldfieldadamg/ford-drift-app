// The prints inside the AE86 coupe with the BEAMS: heater panel, radio, clock, and the file's own pictures of its seat cloth and floor mats with their relief. One picture, colours above, relief below.
export const SIZE = [2048, 1024];
/** Where each print lies, in pixels of the upper half. */
export const AT = { heater: [0, 8, 1024, 224], radio: [1032, 8, 768, 216], clock: [1032, 232, 256, 84], mats: [0, 256, 256, 256], dark: [264, 256, 256, 256], light: [528, 256, 256, 256] };

/** Runs in the browser. */
async function draw({ W, H, AT, given }) {
  const c = new OffscreenCanvas(W, H), x = c.getContext('2d'), INK = '#cfd2cf', GREEN = '#35d873', SANS = '"Helvetica Neue", Arial, "Liberation Sans", sans-serif';
  const open = b => createImageBitmap(new Blob([Uint8Array.from(atob(b), k => k.charCodeAt(0))]), { colorSpaceConversion: 'none' });
  x.imageSmoothingQuality = 'high'; x.lineCap = x.lineJoin = 'round';
  x.fillStyle = '#0c0d0e'; x.fillRect(0, 0, W, H / 2); x.fillStyle = 'rgb(128,128,255)'; x.fillRect(0, H / 2, W, H / 2);
  for (const [name, { colour, relief, light }] of Object.entries(given)) {
    const [a, b, w, h] = AT[name];
    x.filter = `brightness(${light})`; x.drawImage(await open(colour), a, b, w, h); x.filter = 'none';
    if (relief) x.drawImage(await open(relief), a, b + H / 2, w, h);
  }
  const at = (name, f) => { const [a, b, w, h] = AT[name]; x.save(); x.beginPath(); x.rect(a, b, w, h); x.clip(); x.translate(a, b); f(w, h); x.restore(); };
  const line = (list, wide = 3, ink = INK) => { x.beginPath(); list.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p))); x.strokeStyle = ink; x.lineWidth = wide; x.stroke(); };
  const words = (t, a, b, size, ink = INK, wide = 1, align = 'center') => { x.save(); x.translate(a, b); x.scale(wide, 1); x.font = `600 ${size}px ${SANS}`; x.textAlign = align; x.textBaseline = 'middle'; x.fillStyle = ink; x.fillText(t, 0, 0); x.restore(); };
  /** Where the air goes: someone in a seat, with an arrow to the face or the feet, and the windscreen. */
  const sitting = (a, b, face, feet) => { x.beginPath(); x.arc(a, b - 11, 4.4, 0, 7); x.fillStyle = INK; x.fill(); line([[a - 1, b - 3], [a + 2, b + 8], [a + 12, b + 8], [a + 17, b + 15]], 4); if (face) line([[a + 24, b - 9], [a + 10, b - 9], [a + 14, b - 13]], 2.4); if (feet) line([[a + 25, b + 2], [a + 25, b + 14], [a + 20, b + 14]], 2.4); };
  const screen = (a, b) => { x.beginPath(); x.moveTo(a - 15, b - 9); x.quadraticCurveTo(a, b - 17, a + 15, b - 9); x.lineTo(a + 11, b + 5); x.quadraticCurveTo(a, b, a - 11, b + 5); x.closePath(); x.strokeStyle = INK; x.lineWidth = 2.6; x.stroke(); for (const d of [-6, 0, 6]) line([[a + d, b + 13], [a + d - 2, b + 7], [a + d + 2, b + 1], [a + d, b - 4]], 2); };
  const car = (a, b, loop) => { line([[a - 22, b + 6], [a - 20, b], [a - 11, b - 2], [a - 4, b - 11], [a + 10, b - 11], [a + 16, b - 2], [a + 23, b], [a + 23, b + 6], [a - 22, b + 6]], 2.4); if (loop) line([[a - 3, b + 1], [a + 8, b + 1], [a + 8, b - 5], [a, b - 5]], 2); else line([[a - 28, b - 8], [a - 14, b - 8]], 2); };
  at('heater', (w, h) => {
    const f = x.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#07080a'); f.addColorStop(0.5, '#0d0f10'); f.addColorStop(1, '#060708'); x.fillStyle = f; x.fillRect(0, 0, w, h);
    for (const [y, a, b] of [[48, 118, 520], [48, 610, 850], [178, 118, 520], [178, 610, 790]]) { x.fillStyle = '#000'; x.beginPath(); x.roundRect(a, y - 7, b - a, 14, 7); x.fill(); line([[a + 6, y + 7], [b - 6, y + 7]], 1.4, '#25282a'); }
    [[140, 1, 0], [238, 1, 1], [336, 0, 1]].forEach(([a, face, feet]) => sitting(a, 86, face, feet)); sitting(420, 86, 0, 1); screen(462, 84); screen(520, 86);
    for (const [a, b] of [[178, 222], [276, 320], [374, 404]]) line([[a, 90], [b, 90]], 2.4);
    car(636, 88, true); car(830, 88, false); line([[676, 90], [716, 90]], 2.4); line([[728, 90], [734, 90]], 3); line([[746, 90], [786, 90]], 2.4);
    words('AUTOMATIC AIR CONDITIONER', 512, 117, 19, GREEN, 1.25);
    line([[118, 138], [118, 152]], 3); [['20', 156], ['25', 322], ['30', 488]].forEach(([t, a]) => words(t, a, 145, 21, INK, 1.2)); for (let i = 0; i < 5; i++) for (const a of [198, 364]) line([[a + i * 21, 138], [a + i * 21, 152]], 2.4);
    words('OFF', 626, 145, 19, INK, 1.1); words('AUTO', 690, 145, 19, GREEN, 1.1); line([[738, 138], [738, 152]], 3); words('HI', 776, 145, 19, INK, 1.1);
    words('A/C', 925, 118, 17, INK, 1.1); x.fillStyle = GREEN; x.fillRect(961, 113, 16, 8);
  });
  at('radio', (w, h) => {
    x.fillStyle = '#0d0e0f'; x.fillRect(0, 0, w, h); x.strokeStyle = '#26292b'; x.lineWidth = 3; x.strokeRect(5, 5, w - 10, h - 10);
    x.fillStyle = '#040506'; x.fillRect(168, 18, 430, 94); x.strokeStyle = '#1d2022'; x.strokeRect(168, 18, 430, 94);
    ['88', '92', '96', '100', '104', '108'].forEach((t, i) => words(t, 212 + i * 62, 43, 17, INK)); ['53', '60', '70', '90', '120', '160'].forEach((t, i) => words(t, 212 + i * 62, 88, 17, INK)); line([[194, 65], [540, 65]], 2.4); for (let i = 0; i < 26; i++) line([[200 + i * 13, 58], [200 + i * 13, i % 5 ? 63 : 72]], 1.8); line([[372, 26], [372, 104]], 4, '#e2523a');
    words('FM', 570, 43, 15); words('AM', 570, 88, 15); x.fillStyle = GREEN; x.fillRect(560, 56, 22, 13);
    words('ST', 128, 40, 15, INK); x.fillStyle = GREEN; x.fillRect(112, 54, 32, 12); words('LOUD', 128, 88, 14); words('MTL', 128, 112, 14, '#d9a03a');
    words('VOL', 630, 30, 14); words('TUNE', 700, 30, 14); [1, 2, 3, 4, 5].forEach(i => words(String(i), 162 + i * 71, 190, 15));
  });
  at('clock', (w, h) => { x.fillStyle = '#020403'; x.fillRect(0, 0, w, h); words('10:24', w / 2, h / 2 + 3, 58, GREEN, 1.15); });
  const blob = await c.convertToBlob({ type: 'image/webp', quality: 0.9 }), bytes = new Uint8Array(await blob.arrayBuffer());
  let s = ''; for (let k = 0; k < bytes.length; k += 32768) s += String.fromCharCode(...bytes.subarray(k, k + 32768));
  return btoa(s);
}
/** file: from readGlb(). */
export async function prints(page, file) {
  const b64 = i => (i === undefined ? undefined : Buffer.from(file.picture(i)).toString('base64')), of = (name, light = 1) => { const m = file.materials.find(k => k.name === name); return { colour: b64(m.pbrMetallicRoughness.baseColorTexture.index), relief: b64(m.normalTexture?.index), light }; };
  return Buffer.from(await page.evaluate(draw, { W: SIZE[0], H: SIZE[1], AT, given: { mats: of('Floor Mats'), dark: of('Seat Cloth Dark'), light: of('Seat Cloth Light') } }), 'base64');
}
