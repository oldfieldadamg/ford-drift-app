# Online leaderboards: Firebase setup

The game talks to Firebase directly over its REST API (no SDK, nothing to build).
Until `FBL_CFG` in `index.html` is filled in, the online features stay hidden and the game works exactly as before.

## What you set up (about 10 minutes, free Spark plan)

1. Go to https://console.firebase.google.com and **Create a project** (e.g. `ford-drift-app`). Google Analytics is not needed.
2. **Build > Authentication > Get started > Sign-in method > Anonymous > Enable > Save.**
   Each device gets an invisible anonymous id, so a player can only ever write their own entry.
3. **Build > Firestore Database > Create database.** Pick a location near you (e.g. `nam5` or `us-east1`), start in **production mode**.
4. Firestore **Rules** tab: replace everything with the contents of `firebase/firestore.rules` and press **Publish**.
5. **Project settings (gear) > General > Your apps > Web (`</>`)**. Register an app (any nickname, no Hosting).
   Copy `apiKey` and `projectId` from the config it shows and send them over, or paste them into `FBL_CFG` in `index.html`:
   ```js
   const FBL_CFG={apiKey:'AIza...',projectId:'ford-drift-app'};
   ```
6. Recommended: lock the key to your site. Google Cloud console > APIs & Services > Credentials > the "Browser key (auto created by Firebase)" >
   Application restrictions: **Websites**, add `https://oldfieldadamg.github.io/*` (and `http://localhost/*` if you test locally).
7. Optional: Google Cloud console > Billing > Budgets is not needed on the free Spark plan (it just stops serving at the daily limits:
   50,000 reads and 20,000 writes a day).

## Driver names and community tracks (v4.8)

- `names/{lower-case name}` `{uid, name}`: a player claims a driver name the first time they use it online (first come, first served).
  Scores and shared tracks are only accepted under a name the writer has claimed.
- `tracks/{uid}_{localId}`: the Community tracks listing (name, author, type, theme, surface, tags, stars, length, a small outline for the icon).
- `trackData/{uid}_{localId}`: the track file itself (up to 800 KB), kept separate so the list stays light.
- Only the owner can change or delete their track. Delete anyone's track in the console if needed.

## Bug reports

- `reports/{code}`: what a player wrote (up to 1,000 characters), facts about the run and the device, the last 20 seconds of driving, and a picture (up to 300 KB).
- Anybody may add one. The app cannot list them, change them or delete them. Whoever has the code, ten random signs, can open that one: `node tools/bug-report.mjs <code>`.
- All of them: console > Firestore > `reports`. Delete old ones there; the free plan stores 1 GB in all.

## Is the apiKey safe to publish?

Yes. A Firebase web apiKey only identifies the project; every Firebase web app ships it in its page.
What protects the data is `firestore.rules`:

- anyone can read the boards;
- a player can only create or update the entry whose id is their own anonymous id (one entry per player per board, so nobody can flood a board);
- only the fields `name` (1-16 chars), `car` (40), `v` (time or score), `x` (60-char note) and a server timestamp are accepted;
- a result must be possible: each track has a shortest lap or stage time (`fastest()`), a drift run has a most points for its length (`maxPoints()`),
  and only boards that the game has can be written;
- only the boards of v4.8 and of version 5.9 and later can be written (`openSeason()`), and those of older versions are closed. The rules do not have to
  change for a release. Once in a while, raise the first version in `openSeason()` and publish the rules again, to close the versions since;
- a shared track's file can only be stored together with its entry in the list;
- an update must beat that player's previous result;
- nobody can delete from the app.

A determined cheater can still post a fake time that is possible (true of any client-side game). There is also no limit on how many names or tracks one player takes. If one shows up,
delete it in Firebase console > Firestore > `seasons/<version>/boards/<board>/scores/<id>`.

## How the boards are laid out

`seasons/{season}/boards/{board}/scores/{uid}`

- **season** is `v` + `APP_VER` (e.g. `v4.7`). Every release starts fresh boards automatically, because physics changes make old times unfair.
  Old seasons are never deleted: the ONLINE BOARDS window has a season picker, and names on an old season show the version, e.g. `Adam (v4.7)`.
- **board** examples: `drift~fair~120` (2 min drift run on Fairlane), `drift~haruna~stage`, `ta~depot~3` (3-lap time attack),
  `lap~depot` (best single lap), `race~fair~5`, `drag~1320` (quarter mile ET), `drag~660` (eighth mile).
- Player-built tracks are not posted online. Drift runs post only when the timer runs out (or a stage is finished), not when you quit early or in Practice.

## Testing locally with the emulator

```
npm i -g firebase-tools@13   # v14+ needs Java 25
cd firebase && firebase emulators:start --only auth,firestore --project demo-fda
```
Then in the browser console on the game page:
`localStorage.fblCfg=JSON.stringify({apiKey:'x',projectId:'demo-fda',emu:'127.0.0.1'})` and reload.
`localStorage.removeItem('fblCfg')` goes back to the real config.
