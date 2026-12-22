# Ford Racing Drift App

Browser drifting game, live at https://oldfieldadamg.github.io/ford-drift-app/. GitHub Pages serves this repo, so **a push to `main` is a release**.

There are two games in play:

| | Where | Status |
|---|---|---|
| **Live game** (v4.8) | `index.html`, one 5.9 MB file with its own WebGL2 renderer | What players use. Bug fixes only until the rewrite replaces it |
| **Rewrite** (three.js, modules) | `app/` source, built into `next/` | Slices 1 to 11 done: everything v4.8 has, in-car view and moving scenery included. Only the switch is left, and it needs Adam's go-ahead. Read `docs/rewrite-plan.md` |

**Start of session:** read this file, then `handoff.md`, then only the files your task names. **End of session:** overwrite `handoff.md` (one page at most, never append).

## Reading the live game without wasting tokens

`index.html` has about 820,000 characters of code plus 5.1 MB of embedded car, terrain and image data on a few very long lines.

- Never open the whole file, and never print a line without cutting it: `grep -n 'pattern' index.html | cut -c1-200`, `sed -n '1804,1939p' index.html | cut -c1-300`.
- Never search the repo root. The `Ford_Racing_Drift_App_v*.html` files are 16 release copies, each nearly the same as the game. Name `index.html` in the search.
- `cars/*.json` are 2 to 10 MB each. Read their keys with a script, not the file.
- Section banners: `grep -nE '^/\* (=|-)' index.html | cut -c1-120`.

### Later code overrides earlier code

Each release added a block that wraps older functions: `{const _st=step;step=function(dt){ ... _st.apply(this,arguments) ... }}`. 73 functions are wrapped 135 times. The first definition you find is usually **not** the whole behaviour. Before changing a function, list every layer:

    grep -nE '(function step\(|[;{]step=function)' index.html | cut -c1-140

Most wrapped: `startSession` (11 layers), `step` (10), `refreshMenu` (6), `effParams` (5), `v38Settings` (5).

### Where things are in `index.html`

| Lines (v4.8) | What | Main names |
|---|---|---|
| 14-357 | CSS and HTML | |
| 370-709 | Car, tyre and track data, track generator | `PARAM_DEFS` `TYRES` `TRACK_DEFS` `genTrack` |
| 710-770 | Saves, tuning to physics numbers | `save` `effParams` (result in `P`) |
| 865-1077 | Renderer and its one shader | `VS` `FS` `glMesh` `drawM` |
| 1078-1666 | Car model, scenery, tyre marks, smoke | `buildScene` `MeshB` |
| 1667-1767 | Keyboard, gamepad, touch | `readInput` `buildTouch` |
| 1768-1972 | A run and the base physics step | `startSession` `step`, car state in `G` |
| 1973-2345 | Cameras, main loop, menus, settings | `renderPlay` `frame` `buildSettings` |
| 2346-2896 | Track Builder, map import | `tb*` |
| 2897-3744 | Car Workshop, engine sound | `ws*` `eng*` |
| 3855-4076 | Off-road, jumps, hills | `terrainAt` `elevAt` |
| 4077-5286 | Ghosts, drift zones, collisions, race bots, minimap | `v26*` `v27*` `v28*` |
| 5393-6167 | Touge, car packs, cockpit | `v30*` `v31*` `v32*` `vIn*` |
| 6168-6910 | Rollovers, online cars, phone, drive modes, tandem bot | `v34*` to `v39*` |
| 6911-7555 | Drift tyres, real performance, drag strip | `V40` `v4p*` |
| 7556-8240 | What's New, phone controls, tach, Simulation tyres | `WHATS_NEW` `vtc*` `v46*` `VSIM` |
| 8241-8637 | Radio, drive modes and custom tunes | `rad*` `v47*` |
| 8638-9312 | Online boards, names, community tracks, off-road and Rally kit | `fbl*` `fbn*` `fct*` `v48*` |

## Units and conventions

- Speed x 0.22 = mph. 1 g is about 99.6 units/s². Wheel radius is 3.74 units.
- Physics is flat: `x`, `y`, heading `a`. Height is `z`. On screen, physics `(x, y, z)` is drawn at `(x, z, y)` and the car is turned by `-a`.
- Car models: +X forward, +Y up, +Z right.
- The live loop calls `step(dt/2)` twice per frame with the real frame time, capped at 0.05 s.

## Rewrite commands

    npm ci                             # once per fresh clone
    npm test                           # driving model against the recordings, scenery against the colliders, garage and tuning against v4.8's menu, loop, save, camera, controls, HUD, sound, radio, drift bot, drag times; about a minute
    npm run build                      # app/ into next/; commit next/ with the change
    node tools/drive-next.mjs          # drives next/ in a browser and checks the budgets: skid pad, own cars, phone, gamepad, races, menu, sound, cockpit, 11 cars, 23 tracks, about 12 min
    node tools/drive-next.mjs phone    # only the phone and gamepad checks, 35 s; run after any change to the HUD or controls
    node tools/drive-next.mjs menu     # only the menu on five screen sizes, by mouse, keys and gamepad, 3 min; run after any change to a page
    node tools/drive-next.mjs modes    # only races, tandem and the Drag Strip, 2 min
    node tools/drive-next.mjs cockpit  # only the driver's seat, mirrors and moving scenery, 2 min
    node tools/drive-next.mjs sound    # only sound, music and radio, 1 min
    node tools/drive-next.mjs builder  # only the Track Builder on five screen sizes, by mouse and by thumb, 1 min
    node tools/drive-next.mjs workshop # only the Car Workshop, also with v4.8's cars and in v4.8, 2 min; --only=fits for the screen sizes
    node tools/drive-next.mjs online   # only online boards, names and community tracks, on a made-up server, 1 min; --only=fits for the screen sizes
    node tools/drive-next.mjs spa ford_gt_2017 # only these tracks or cars; --shots=folder saves pictures
    node tools/export-cars.mjs         # 3D models from cars/ and index.html into app/data/models/ and models-small/ (for rivals and ghosts), about 20 s
    node tools/track-cards.mjs         # drawings, tags and lengths of the tracks for the menu; --check compares
    node tools/golden.mjs --check      # the live game still matches the recordings, about 30 s
    node tools/golden.mjs workshop     # records v4.8's Car Workshop again
    node tools/golden.mjs cockpit      # records v4.8's driver's seats and dice again
    node tools/golden.mjs online       # records which online board v4.8 picks for a run
    node tools/online-emulator-test.mjs # the online part on the real database rules, in the Firebase emulator; its first lines say how to start it
    node tools/golden.mjs own tracks   # records v4.8's Track Builder again, 25 s

- `app/data/`, `app/test/golden/` and `app/test/live/` are data. Read their keys with a script.
- `app/src/physics/sim.js` is the driving model's whole interface. `step.js` shows the order of one step.
- Physics keeps the live game's function names, with the wrapper layers merged. Functions that need the run's state take `sim` first (`sim.G`, `sim.P`).
- A new car in `cars/` needs `node tools/export-cars.mjs <id>`, `node tools/golden.mjs <id>` and a name in `app/src/core/choose.js`.
- The menu: `ui/menu.js` is the shell, `ui/drive.js`, `garage.js`, `tuning.js` and `settings.js` are its pages. Their rules are in `physics/garage.js` and `physics/tuning.js`. A new setting is one line in `ui/settings-list.js`.
- Track Builder: `builder/sketch.js` has the rules without a screen, `page.js` the page, `side.js` the controls beside the drawing. `src/building.js` connects it to the game (save, test drive, shared links). The player's tracks in the game: `sim.tracks` (`physics/own-tracks.js`) and `world/solid.js`.
- Car Workshop: `workshop/` reads models and shows the page, `src/crafting.js` connects it to the game. `core/saved-cars.js` only reads v4.8's database; new and changed cars go into `ford_racing_drift_next`.
- Online: `online/` has the rules and pages, `src/connecting.js` connects them to the game. Only the published page talks to the live server; elsewhere there is none, or the one in `localStorage.frd_next_server`. Never let a check reach `googleapis.com`.
- In-car view: `cockpit/`, joined to the game in `stage.js`. It may use 270 draws, everything else 230.
- `main.js` is at 399 of 400 lines: put new things in a file of their own, as `building.js`, `crafting.js` and `connecting.js` do.
- Sound: `app/src/sounds.js` decides what is heard when, `audio/sound.js` makes it. Songs stay in `music/`, never in `next/`.
- Never rebuild `next/` while `drive-next.mjs` runs: it serves those files.
- `track-data.js` has very long lines; cut them.
- `ui/touch.css` mirrors the controls for left-handed players with `inset-inline-start` and `-end`. Do not use `left` and `right` there.
- `?fps` shows the frame rate, `?car=&track=&mode=&sky=&tod=` picks a run and skips the menu (modes: drift, tandem, ta, race, drag).
- `app/src/world/build/` is copied scenery code: same random numbers in the same order as the live game. An extra or missing random call moves everything after it off its colliders.

## Checks

    node tools/perf-regression.js      # acceleration and braking against published figures, about 1 s

Drift bot (needs Playwright): serve the repo with `python3 -m http.server 8765 --bind 127.0.0.1`, then follow `/mnt/project-files/drift-bot/README.md`. Pass bar: every rear-drive car except the F1 car drifts Dearborn Depot with no spins.

Prefer numbers to screenshots. Take a screenshot only to judge how something looks.

## Releasing the live game

1. Bump `APP_VER` and add a `WHATS_NEW` entry with the same version. Adam wants a What's New popup with every update.
2. Copy `index.html` to `Ford_Racing_Drift_App_vX.Y.html` and add a changelog section to `README.md`.
3. Run the checks. Ask Adam before pushing to `main`, unless he has already said to deploy.

A new `APP_VER` starts fresh online leaderboards.

## Don't break

- Player saves: `localStorage` key `ford_racing_drift_v2`, IndexedDB `ford_racing_drift` and `frd_music`, both version 1.
- Car files (`ford-racing-drift-car`, version 1) and shared track codes (`#frd=FRD1:`) that players already have.
- Firestore rules in `firebase/firestore.rules` are live. Test posts go to season `v0.0`, never to a real one.
- Credits for car models, music and OpenStreetMap data, and the fan-project disclaimer.
