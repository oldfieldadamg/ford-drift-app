// Bytes as text, for the car files and the share codes.
export function toBase64(bytes) {
  let text = '';
  for (let i = 0; i < bytes.length; i += 0x8000) text += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(text);
}
/** Throws when the text is not base64. */
export const fromBase64 = text => Uint8Array.from(atob(text), c => c.charCodeAt(0));
