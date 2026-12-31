// Goes up with every release, with an entry in data/whats-new.json. v4.8's saves say '4.8' at most.
export const VERSION = '7.1';
/** The version without words: '5.0'. */
export const NUMBER = VERSION.split(' ')[0];
/** Where online results go. Each version starts new boards; one with a third number (7.0.1) keeps those of its version, and the database takes no season with three. A preview uses v0.0, so that its results are gone when the version comes out. */
export const SEASON = VERSION === NUMBER ? `v${NUMBER.split('.', 2).join('.')}` : 'v0.0';
/** Boards from before this version that can still be looked at, newest first. Add a version here when the next one comes out. */
export const OLD_SEASONS = ['v7.0', 'v6.9', 'v6.8', 'v6.7', 'v6.6', 'v6.5', 'v6.4', 'v6.3', 'v6.2', 'v6.1', 'v6.0', 'v5.9', 'v5.8', 'v5.7', 'v5.6', 'v5.5', 'v5.4', 'v5.3', 'v5.2', 'v5.1', 'v5.0', 'v4.8', 'v4.7'];
/** What the game is called, for now (Adam, Dec 29, 2026). Its address, saves, car files and track codes keep the names they were made with. */
export const NAME = 'It\u2019s a Car Game';
