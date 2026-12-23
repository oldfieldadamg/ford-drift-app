// Pictures for bug reports: small enough for the database, large enough to see what is wrong.
const MOST = 290000, LONGEST = 1100; // characters of the address, pixels; firebase/firestore.rules takes 300,000

/** from: a canvas or a picture. Returns a data: address of a JPEG, or '' when it cannot be made. */
export function shrink(from, make = () => document.createElement('canvas')) {
  const { width, height } = from;
  if (!width || !height) return '';
  for (const [side, quality] of [[LONGEST, 0.75], [LONGEST, 0.5], [800, 0.5], [500, 0.4]]) {
    const by = Math.min(1, side / Math.max(width, height)), c = make();
    c.width = Math.max(1, Math.round(width * by));
    c.height = Math.max(1, Math.round(height * by));
    c.getContext('2d').drawImage(from, 0, 0, c.width, c.height);
    const url = c.toDataURL('image/jpeg', quality);
    if (url.startsWith('data:image/jpeg;base64,') && url.length <= MOST) return url;
  }
  return '';
}

/** A screenshot from the player's device. Drawn again, so nothing that the file says besides the picture (such as the place) goes along. */
export async function fromFile(file) {
  const picture = await createImageBitmap(file);
  try { return shrink(picture); } finally { picture.close(); }
}
