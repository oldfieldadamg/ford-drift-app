# Three.js Rewrite Implementation Plan

> **For agentic workers:** Do one slice per session. REQUIRED SUB-SKILL: superpowers:executing-plans. The next slice is written out as tasks. At the end of each slice, write the next slice's tasks into this file in the same form, using what you learned.

**Goal:** Rebuild the game as small three.js modules that drive exactly like v4.8, while the live game keeps running.

**Architecture:** Source lives in `app/` and builds into `next/`, which Pages serves beside the live game. The driving model is copied out of `index.html` by script and checked number for number against the live game. The renderer, tracks and menus are rebuilt around it, one slice at a time.

**Tech stack:** three.js, Vite, plain JavaScript modules, Node's built-in test runner, Playwright (tests only).

**Spec:** the audit below.

## What the audit found (v4.8, commit f0aa9ba)

| Measured | Result | What it means |
|---|---|---|
| Size of `index.html` | 5.9 MB, of which 5.1 MB is embedded data on 11 long lines | About 820,000 characters is real code, very roughly 275,000 tokens. No session can afford to read it all |
| Structure | 960 shared names; 73 functions wrapped 135 times | Retyping by hand would lose behaviour hidden in the layers |
| Old releases in the repo root | 16 near copies | Every unscoped search returns each hit up to 17 times |
| Driving model | About 180,000 characters with its data tables; one step takes 0.1 ms or less | Small enough to move as one unit |
| Repeatability | Same inputs give identical results on two runs (Drift, Time attack, off-road) | Exact comparison is a valid test |
| **Trial copy of the driving model** | Copied by script and run without a browser: **zero difference** from the live game over 10 s in Drift and 10 s in Time attack | The riskiest part can be done by script, for few tokens |
| Drawing load per frame | 160-230 draws and 245,000-520,000 triangles on normal tracks; 1.07 million on the Haruna touge | Budgets for the new renderer |
| three.js download | 133 KB compressed. The live page is 2.4 MB compressed | The new game can load much faster once cars and terrain are separate files |

The trial used the built-in Mustang on Dearborn Depot and the Fairlane test track with trackside collisions off. Collisions were the known gap, because the live game works out what you can hit while it draws the scenery; slice 1 closed it.

### Changes to the framework first suggested

| First idea | Now | Why |
|---|---|---|
| Renderer first, then physics | Physics first | It is proven, and the first thing you see will already drive correctly |
| `?new=1` on the live page | A separate address, `/next/` | Needs no change to the live file |
| Source in `src/` at the root | `app/` | Vite needs its own `index.html`, and the root one is the live game |
| Port the code by hand | Copy by script, then split into small files | Cheaper, and nothing gets lost |

Modules are what save tokens. Three.js itself buys better looks (shadows, reflections, standard materials) and less home-made renderer code: the renderer is only about 4% of the code.

## Decisions (Adam, Dec 21, 2026)

- The live game gets bug fixes only until the switch. New features, achievements included, wait for the new game.
- The switch comes last, after slice 11. (First decided for after slice 5; on Dec 21 at 11:41 PM Adam asked to complete the three.js version and launch.) v4.8 stays playable at its own address. Slices are merged once their checks pass.

## Global constraints

- `index.html` is not edited by rewrite work. Fixes to the live game are separate changes.
- `app/src/physics/` never imports three.js or touches the page. It must run in Node.
- Every hand-written file stays under 400 lines.
- No wrapping of functions from other files. Change the function where it lives.
- three.js and Vite are pinned to exact versions in `package.json`. The audit used three 0.188.0 and Vite 8.4.5.
- `/next/` shares browser storage with the live game. It reads `ford_racing_drift_v2` but writes only `ford_racing_drift_next`, also after the switch, so v4.8 keeps working, and opens both IndexedDB stores at version 1, because raising the version would lock players out of the live game.
- `/next/` posts nothing to live leaderboards or community tracks until slice 10 is done. Test season: `v0.0`.
- Only one thread at a time runs the build and commits `next/`, so threads don't conflict over built files.

## Module map

```
app/                      (files marked + do not exist yet)
  index.html
  src/main.js             puts it together
  src/stage.js            everything that is drawn for one run: track, car, smoke, rain, light
  src/test-hooks.js       window.game for the browser checks, only with #test
  src/rivals.js           the other cars and the ghost: loads, moves and draws them
  src/core/      loop.js  save.js  load.js  choose.js (what to drive, from the page address)  results.js (end of a run, records, credits)
                 device.js (phone or not, first defaults)  fullscreen.js  format.js (times as text)  version.js (goes up with each release)
                 car-file.js (reads .drcar.json)  model.js (packed 3D models)  saved-cars.js (cars from v4.8's storage, read only)
                 simple-model.js (small copies of the models)  ghosts.js (best runs in storage)
  src/input/     input.js (adds the others up)  keyboard.js  gamepad.js  touch.js  pedals.js  tilt.js
  src/physics/   sim.js (the interface)  state.js  session.js  step.js  settings.js  events.js  cars.js  presets.js
                 tyres.js  tyres-sim.js  weather.js  drivetrain.js  gearbox.js  brakes.js  collide.js  props.js  rollover.js
                 garage.js, tuning.js (what the menu shows and changes, without a screen)
                 score.js  track.js  track-gen.js  pad.js  terrain.js  touge.js  car-data.js  track-data.js  util.js
  src/modes/     race.js  drag.js  tandem.js  ghost.js (where the ghost is now)
  src/render/    renderer.js  camera.js  pose.js  car.js  car-mesh.js  wheels.js  materials.js  effects.js  flames.js  rain.js
                 sharpness.js (fewer pixels when slow)  others.js (a field of cars in one draw)  showroom.js (camera round the car in the menu)  +cockpit.js
  src/world/     track.js (a track on screen)  objects.js (what can be knocked over)  surface.js (asphalt, grass, wet)  signs.js  themes.js  weather.js
  src/world/build/  scene.js (the interface)  road.js  stands.js  nature.js  urban.js  pads.js  roadside.js  touge.js  features.js  detail.js
                 mesh.js  capture.js  chunks.js   (scenery as plain numbers, no three.js)
  src/audio/     +engine.js  +radio.js  +music.js
  src/ui/        hud.js  readouts.js (what the HUD says, as text)  panel.js (loading, pause, results)  minimap.js
                 menu.js (the shell: pages, START bar; also the live tuning drawer)  drive.js  garage.js  tuning.js  settings.js (the pages)
                 settings-list.js (every setting as one table)  dom.js (small element helpers)  ask.js (questions)  focus.js (arrow keys and gamepad)
                 hud.css  touch.css  panel.css  menu.css
  +src/builder/  +src/workshop/  +src/online/
  data/          cars/  tracks/  colliders/  models/  models-small/  images/  track-cards.json  whats-new.json  how-to-play.html  (JSON and binary, never pasted into code)
  test/          golden/  *.test.js
next/            built output, never edited by hand
```

Physics tells the rest of the game what happened through `physics/events.js` ("tyre mark", "banked", "hit something"). It never calls the screen or sound directly.

## Slices

Sizes are characters of today's code, to show where the work is. They are rounded and overlap a little.

| # | Slice | Today's size | Done when |
|---|---|---|---|
| 1 | Setup and driving model (**done Dec 22**) | 180k | The tests match the live game to 6 decimals, collisions included |
| 2 | First drive: three.js, one car, flat pad, chase camera, keyboard; driving model split into files (**done Dec 22**) | 45k | You can drive the Mustang at `/next/`, and the slice 1 tests still pass |
| 3 | Tracks: circuits, elevation, touge, off-road, weather (**done Dec 22**) | 100k | All 23 built-in tracks load within the drawing budgets above |
| 4 | Cars: online cars, packs, paint, wheels, glass, brake lights (**done Dec 22**) | 45k | All 11 cars load and match side-by-side pictures |
| 5 | HUD, gamepad, phone controls, cameras (**done Dec 22**) | 75k | Two thumbs, tilt and a gamepad drive it, and no phone layout overlaps. Not tried on a real phone yet |
| 6 | Modes: zones, laps, ghosts, race bots, drag, tandem (**done Dec 22**) | 100k | The drift bot passes, and drag times match `tools/perf-regression.js` |
| 7 | Menus, garage, tuning, settings, What's New (**done Dec 22**) | 85k | Every v4.8 setting is there or dropped with Adam's agreement |
| 8 | Engine sound, music, radio | 50k | Stations follow the game mode as they do today |
| 9 | Track Builder and Car Workshop | 115k | Tracks and cars saved in v4.8 open correctly |
| 10 | Online boards, driver names, community tracks | 48k | The rules test passes, and nothing is posted to a live season |
| 11 | In-car view, crowds and scenery life | 45k | Adam approves, and nothing he wants from v4.8 is missing |
| 12 | The switch | | The new game is the main page and v4.8 has its own address. Steps at the end of this file |

Slices 6 to 10 could run in separate threads, except that 10 needs 9's track format. Each owns its own folder.

## Keeping token use low

1. One slice per session, in a fresh thread. Start from `CLAUDE.md`, `handoff.md` and the slice's section here.
2. Move code with the script, not by reading and retyping it. Read only what the tests say is wrong.
3. Tests print one line per check. Screenshots only for looks, one per question.
4. Large data goes in files that sessions never open.
5. End each session by overwriting `handoff.md`.

A handoff file and a fresh session do help, because a long session carries its whole history into every later step. Small modules help more, because each session then needs a few files rather than one huge one.

## Review focus

Likely trouble that no copied code will reveal on its own. Each has a test in the slice shown.

1. **Uneven frame times.** The live game steps by real frame time, so 60 Hz and 120 Hz phones differ. Measured in slice 1: the same inputs end up 14 units (1.4 m) apart after 5 s of driving, and up to 106 m apart over 20 s of slides and hits. The new loop uses one fixed step on every screen (done, `loop.test.js`).
2. **An existing player opens `/next/`.** Their live save must be byte-for-byte unchanged afterwards (done, `save.test.js`).
3. **A car with odd or missing data**, such as no `perf` block. Expect class defaults, never a frozen car (done, `cars.test.js`).
4. **A long touge road on a phone.** Over a million triangles today; roads far away are now simplified: Haruna draws 484,000 at most with the Mustang (done, `drive-next.mjs`). Not yet seen on a real phone.
5. **A tab left in the background.** Expect the car not to jump when you return (done, `loop.test.js`).

---

## What slices 1 and 2 found

- The driving model matches the live game in all 10 recordings, positions to 6 decimals, plus score, tyre marks, messages and hits. Regenerate or check them with `node tools/golden.mjs [--check] [name ...]` (about 30 s). Recordings start with the 3 s countdown.
- Splitting it changed nothing: 80 more runs (race, drag, tandem, rain, manual gears, rollovers) were identical to the unsplit copy. That comparison was between two copies, so slice 6 still has to compare those modes with the live game.
- Function names are the live game's, so a fix there is easy to find here. Functions that need the run's state take `sim` first: `sim.G` is the live game's `G`, `sim.P` its `P`.
- If the live game's driving gets a fix: make the same change in `app/src/physics/`, then `npm run golden && npm test`.
- What you can hit is in `app/data/colliders/`, recorded while the live game builds its scenery. New scenery must stand where those shapes are.
- `createSim` also takes `tracks`, `cars` (data stays out of the code) and `random` (repeatable tests).
- Playwright is pinned to 1.63.0, not the newest, because it matches the browser already installed in the cloud sessions.
- The Mustang's model file is gzipped and unpacked by the page, because GitHub Pages may not compress binary files. Models are in `app/data/models/`, not `cars/`, because every file in `cars/` is loaded as a car's settings.
- The car alone is about 141,000 triangles, and 217,000 are drawn on the pad with a full set of tyre marks and smoke. A big circuit may use 520,000 in all, so scenery gets about 300,000. More than one detailed car on screen (slice 6) needs a simpler distant copy.
- **For the switch:** the first visit to `/next/` copies the live save, and later progress in v4.8 is not copied again. Decide then whether a newer live save should win.

---

## What slice 3 found

- The scenery is a copy of the live game's code, not a new drawing. It uses the same random numbers in the same order, so everything stands where the collider files say. `world.test.js` checks all 23 tracks. **Adding or removing one random call in `world/build/` moves everything after it**, and the test will fail.
- A scenery vertex is 12 numbers: position, normal, colour, uv, material. Material numbers are explained in `world/surface.js`; +20 marks a spectator, +40 a tree, +60 a flag. Their movement is slice 11.
- Slice 1's collider files missed the trees beside the mountain roads. They are now in `trunks` in the three touge files, and the car hits them as in the live game.
- Very large ground triangles hid the road on the Drag Strip, so the ground is now 400 tiles in one draw. Keep big flat areas tiled.
- `drive-next.mjs` looks at 24 places per track from the chase camera. The mountain roads are close to the limits: Irohazaka downhill 228 of 230 draws, Haruna 508,000 of 520,000 triangles. The busiest circuit (Suzuka) has 124 draws and 423,000 triangles. A more detailed car or bots there need savings first.
- Building Haruna's scenery takes 2 to 3 s in Node, so a phone will show "Loading" for longer.
- The player's own weather and Rally kits are never changed by the page address. On the Off-Road Park the Mustang gets a kit for that run only.
- The Drag Strip's start lights do not count down yet (slice 6). 

---

## What slice 4 found

- `node tools/export-cars.mjs [id]` writes the 3D models, `node tools/golden.mjs <id>` the settings. A new file in `cars/` needs both, plus a name in `CARS` in `core/choose.js`. Until the switch, the live game still loads `cars/` itself.
- Models are simplified at export to 80,000 triangles for the body and 6,000 a wheel, moving no surface more than about 1 cm. The heaviest is now the AE86 with 119,000 (it had 489,000); most others are near 104,000. Windows and lamps are left alone, because on them a missing point shows as a hole.
- Some models have points without a direction, which three.js draws as black patches. `model.js` fills them in.
- Garage wheels are one draw per material for all four wheels.
- A car from the player's own v4.8 storage is not simplified, so an imported 250,000-triangle car can break the budget. Slice 9 could simplify on import.
- `saved-cars.js` never creates the live game's database: an empty one without its table would break v4.8.
- Changing car also rebuilds the track, so on Haruna it takes seconds.
- Not drawn: the round blob under the car (real shadows replace it).

---

## What slice 5 found

- All the rules in the `readInput` layers were already in `physics/step.js`, except one: on the Drag Strip with a single pedal bar, HAND BRAKE holds the car while staging (`stagingInput`).
- `drive-next.mjs phone` runs only the phone and gamepad checks (35 s): 384 combinations of layout, steering, pedals, hand and gears, upright and sideways, and looks for anything on top of anything else. Run it after any change to the HUD or the controls. `--all` lists every overlap. New readouts such as the minimap belong in its list of boxes. The live game's own layouts do overlap in places, so some positions differ on purpose.
- A phone waits for START, because full screen and the iPhone's motion sensor may only be asked for from a tap. Sound will need the same tap (slice 8).
- If a phone gives no motion readings for 2.5 s, the thumb steers. Unlike v4.8 this is not saved, so tilt is tried again next time.
- Phones get v4.8's first-time defaults (`firstDefaults` in `core/device.js`): tilt, pedal bar, automatic gears.
- The picture gets less sharp when frames take over 22 ms and sharper again when there is room. If fewer pixels do not help (a phone saving power runs at 30), it goes back. `?fps` shows the numbers.
- New: DRONE is a camera that swings to the outside of a slide. v4.8 only has a drone you can see flying (`v42Drone`); that belongs to slice 11. COCKPIT is skipped, and is CLOSE CHASE if it is the saved choice. All cameras stay inside the drawing budgets on the five heaviest tracks.
- New on a gamepad: START pauses, BACK changes the camera, A presses the main button of a panel.
- Phones have no boost button, as in v4.8, so nitrous does nothing there.

---

## What slice 6 found

- Race, drag, tandem, rain and manual gears match v4.8: 13 recordings with `modes: true`, which also hold the other cars and the text of the results screen. The rain note was the only real difference, and is fixed.
- v4.8's bots get their skill from the clock (`Date.now()`), so the recorder seeds the clock during `startSession`.
- Node and Chromium round `Math.sin` and the like differently in the last digit. After some collisions a race then ends elsewhere, so `sim.test.js` replays the races in Chromium.
- `modes.test.js` has the drift bot and the Drag Strip times. Eight cars drift Dearborn Depot with no spins. The Corvette and the 911 run wide and miss one zone of eight, as in v4.8.
- Other cars: `rivals.js` loads and moves them. A single one (drag, tandem) is a full `createCar`. A field is one `BatchedMesh` (`render/others.js`) of small copies from `data/models-small/`: the 3 nearest in some detail (2 on roads with hills), the rest and all shadows from a copy of about 2,000 triangles. Near ones leave out stripes and custom wheels.
- `core/simple-model.js` makes the small copies, in `export-cars.mjs` and in the browser for a player's own car. It first drops doubled panels and everything that cannot be seen from outside. Without that, the Bronco came out full of dark holes.
- Limits: 520,000 triangles and 230 draws, but 540,000 for a race with 7 others on the three mountain roads (Haruna needs 536,000; v4.8 draws over a million there). A wide phone sees a little more: up to 240 draws at the start of Haruna.
- Ghosts: `core/ghosts.js` reads v4.8's (`frd_g|`) and its own (`frd_next_g|`), and writes only its own.
- `drive-next.mjs` with `modes` runs races, tandem and the Drag Strip (2 min). Its phone check now also covers the minimap, start lights, tandem and slope boxes: 768 layouts.
- Race options are in `save.gm`: `bots`, `diff`, `rLaps`, `taLaps`, `grid`, `botCars` (`mine`, `mixed`), `dDist`, `dGear`, `dTree`, `dOpp`, `tandem`.

---

## What slice 7 found

- Without a car, track or race type in the address the game opens in the menu: the car stands on the skid pad, and nothing is loaded for the track until START. With one, it goes straight into the run, as before. What the address picks is never saved (`lent` in `main.js`).
- Changing car in the menu no longer rebuilds a track. Changing weather only changes the light.
- `physics/garage.js` and `physics/tuning.js` hold all the rules, with no screen. `garage.test.js` compares them with v4.8's menu for 11 cars and 4 kinds of save (`app/test/live/menu.json`, made by `node tools/golden.mjs menu`).
- `ui/settings-list.js` is the one table of settings. Its `LATER` list says which slice brings the others, and `menu.test.js` fails if v4.8 has a setting that is in neither. **When a slice adds one, move it from `LATER` to `SETTINGS`.**
- All of v4.8's settings are kept. Proposed to drop (Adam has not answered yet): "Cars from the website", because the cars now ship with the game.
- A paused run waits while the player is in the menu, and RESUME goes back as long as car, track, race type and weather are the same. Drift zones and track objects need a new track, so RESTART builds it again after a change.
- Tuning during a run now also changes power and weight at once; in v4.8 those waited for the next run.
- With drift zones switched off, their flags are no longer solid. Before, that setting crashed the new game.
- `tools/track-cards.mjs` makes the track drawings, tags and lengths; run it with `--check` after a change to a track.
- The arrow keys and the D-pad go to the nearest control (`ui/focus.js`). A new page needs nothing for that. Give controls a `key`, so that the focus survives a redraw.
- Class names in `menu.css` are global: `.row` and `.bar` belong to the HUD.
- `drive-next.mjs menu` looks at 75 screens on five sizes and goes through the menu by mouse, keys and gamepad (`tools/drive-menu.mjs`).
- Not carried over: the car lift button in v4.8's 3D view (slice 11 if Adam misses it).

---

## Slice 8 tasks: engine sound, music, radio

Result: every car sounds like it does in v4.8, tyres, hits and shifts can be heard, and the radio plays the station that fits. No sound code in the physics: it already says what happened (`sound`, `hit` events). No wrapping. The browser may only start sound after a tap or key.

Live code to read, always the last layer first:

| Part | Lines in `index.html` |
|---|---|
| Engine kinds, sound settings of a car, `initAudio`, mixing, limiter, pops, turbo | 3440-3670 (`updateAudio` layers: 3633, 6603) |
| Own sounds in car files | 3671-3744 |
| Built-in music, made live from notes | 4865-5031 |
| Crowds and ambience | 5322-5392 |
| Radio: song lists, tags, stations, card | 8241-8470 |
| Radio panel in the pause menu | 8471-8637 |

### Task 1: Engine and tyres

- [ ] `audio/engine.js`: one `createSound()` that is given the state after each frame (revs, load, gear, slip, boost) and the `sound` and `hit` events. Copy the numbers of `engMix` and `engStep` into plain functions and test them against recordings from v4.8. The revs on the dial come from the same model (5848). Commit.
- [ ] Tyre squeal, wind, hits, shifts, limiter, turbo, pops, nitrous. Cars of the player's own with their own samples. Silent while paused, in the menu and in a hidden tab. Commit.
- [ ] The Garage can play the engine (v4.8's preview). Commit.

### Task 2: Music and radio

- [ ] `audio/music.js`: the built-in songs, notes as data in `app/data/`. `audio/radio.js`: stations from `music/drift`, `race`, `offroad`, `lobby`, with names from the tags or the file names, "now playing", next song, the player's own file (IndexedDB `frd_music`, version 1). `/next/` must find `music/` one folder up. Keep `music/CREDITS.md` reachable. Commit.
- [ ] Which station plays follows the race type as in v4.8 (`radModeCat`). A test checks it for each race type and dirt tracks. Commit.
- [ ] Radio panel in the pause panel; keys B (music), N (next song), M (mute). Commit.

### Task 3: Settings

- [ ] Move the names under `LATER[8]` in `ui/settings-list.js` to a new "Sound" tab. Crowds and ambience: the sound now, the moving crowds in slice 11. Commit.

### Task 4: Hand over

- [ ] `drive-next.mjs`: sound starts after the first tap, nothing plays while paused, no errors when a song is missing or the network is off. All the usual checks.
- [ ] Update How to Play and What's New. Write slice 9's tasks here (Track Builder and Car Workshop), delete slice 8's, overwrite `handoff.md`, update `CLAUDE.md`, open a pull request.

---

## Last: the switch (after slice 11)

- [ ] Ask Adam to drive it on his phone and computer. **Do not switch without his go-ahead.**
- [ ] Decide whether newer progress in the live save should win. The first visit to `/next/` copies the v4.8 save, and progress made in v4.8 after that visit is not copied again. Slice 5 already writes records and credits to the new save, so the two can both be ahead of each other.
- [ ] The new game becomes the main page, built to the root or redirected to. Keep v4.8 at its own address, and keep `cars/` where v4.8 looks for it.
- [ ] The Home Screen icon, `manifest.webmanifest`, shared track links (`#frd=FRD1:`) and `noindex` in `app/index.html`.
- [ ] A What's New entry, `README.md`, `CLAUDE.md`.
