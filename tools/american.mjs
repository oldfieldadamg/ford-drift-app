// The car files in cars/ and what v4.8 says are partly in British spelling; players read American (app/test/spelling.test.js).
const WORDS = [[/tyre/g, 'tire'], [/Tyre/g, 'Tire'], [/colour/g, 'color'], [/ptimised/g, 'ptimized'], [/\btarmac\b/g, 'asphalt']];
const american = text => WORDS.reduce((t, [from, to]) => t.replace(from, to), text);
/** The settings of a car with its description and credit in American spelling. */
export const americanCar = car => ({ ...car, ...Object.fromEntries(['desc', 'credit'].filter(k => typeof car[k] === 'string').map(k => [k, american(car[k])])) });
