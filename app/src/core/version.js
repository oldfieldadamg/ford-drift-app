// Goes up with every release, with an entry in data/whats-new.json. v4.8's saves say '4.8' at most.
export const VERSION = '7.2';
/** The version without words: '5.0'. */
export const NUMBER = VERSION.split(' ')[0];
/** Whose online boards results go on. New ones start only when a release changes lap times or points, not with every version (Adam, Dec 31): then this becomes the number of that release. */
export const BOARDS = '7.2';
/** Where online results go. A preview uses v0.0, so that its results are gone when the version comes out. */
export const SEASON = VERSION === NUMBER ? `v${BOARDS}` : 'v0.0';
/** What the game is called, for now (Adam, Dec 29, 2026). Its address, saves, car files and track codes keep the names they were made with. */
export const NAME = 'It\u2019s a Car Game';
