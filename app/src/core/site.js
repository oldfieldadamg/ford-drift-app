/** The folder of the website, for the page address: the game is its main page, and also in next/, where the preview was, or in test/ or test-<name>/ for a test version. */
export const siteFolder = pathname => pathname.replace(/[^/]*$/, '').replace(/(next|test(-[a-z]+)?)\/$/, '');
/** The last version before the rewrite, still playable. */
export const OLD_GAME = 'Ford_Racing_Drift_App_v4.8.html';
