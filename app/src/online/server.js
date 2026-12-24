// Which server the online boards, driver names and community tracks are on. The key is not a secret: firebase/firestore.rules decide who may write what.
const LIVE = { page: 'oldfieldadamg.github.io', apiKey: 'AIzaSyCqV1wwRz-cTX8fZXGiBiBoVdmctJcMtRY', projectId: 'ford-drift-app' };
const AT = 'frd_next_server'; // in localStorage: { apiKey, projectId, auth, token, store } of a test server

/** Only the published page talks to the live server. Everywhere else (a copy, a test, npm run dev) there is none, or the test server named in localStorage. */
export function serverFor(page, storage, home = LIVE.page) {
  if (page.hostname === home) {
    const { apiKey, projectId } = LIVE;
    return { apiKey, projectId, auth: 'https://identitytoolkit.googleapis.com/v1', token: 'https://securetoken.googleapis.com/v1', store: 'https://firestore.googleapis.com/v1' };
  }
  try { return JSON.parse(storage.getItem(AT)) || undefined; } catch { return undefined; }
}
/** Bug reports also go out from the test version, which has no boards: that is where most bugs are found. Written apart, so that app/vite.config.js does not change it. */
const HOME = ['oldfieldadamg', 'github', 'io'].join('.');
export const reportServer = (page, storage) => serverFor(page, storage, HOME);
/** The addresses of the emulators that firebase-tools starts. */
export const emulator = (projectId, host = '127.0.0.1') => ({ apiKey: 'x', projectId, auth: `http://${host}:9099/identitytoolkit.googleapis.com/v1`, token: `http://${host}:9099/securetoken.googleapis.com/v1`, store: `http://${host}:8080/v1` });
