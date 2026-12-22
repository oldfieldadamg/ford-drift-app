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
- The switch comes early: after slice 5, once Adam is happy with driving, tracks, cars and phone controls. v4.8 stays playable at its own address, and slices 6 to 11 ship as updates to the new game.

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
  src/core/      loop.js  save.js  load.js  choose.js (what to drive, from the page address)
                 car-file.js (reads .drcar.json)  model.js (packed 3D models)  saved-cars.js (cars from v4.8's storage, read only)
  src/input/     keyboard.js  +gamepad.js  +touch.js
  src/physics/   sim.js (the interface)  state.js  session.js  step.js  settings.js  events.js  cars.js  presets.js
                 tyres.js  tyres-sim.js  weather.js  drivetrain.js  gearbox.js  brakes.js  collide.js  props.js  rollover.js
                 score.js  track.js  track-gen.js  pad.js  terrain.js  touge.js  car-data.js  track-data.js  util.js
  src/modes/     race.js  drag.js  tandem.js
  src/render/    renderer.js  camera.js  pose.js  car.js  car-mesh.js  wheels.js  materials.js  effects.js  rain.js  +cockpit.js
  src/world/     track.js (a track on screen)  objects.js (what can be knocked over)  surface.js (asphalt, grass, wet)  signs.js  themes.js  weather.js
  src/world/build/  scene.js (the interface)  road.js  stands.js  nature.js  urban.js  pads.js  roadside.js  touge.js  features.js  detail.js
                 mesh.js  capture.js  chunks.js   (scenery as plain numbers, no three.js)
  src/audio/     +engine.js  +radio.js  +music.js
  src/ui/        hud.js  picker.js (until the menu exists)  +menu.js  +garage.js  +tuning.js  +settings.js  +whatsnew.js
  +src/builder/  +src/workshop/  +src/online/
  data/          cars/  tracks/  colliders/  models/  images/  (JSON and binary, never pasted into code)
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
| 5 | HUD, gamepad, phone controls, cameras | 75k | Adam has driven it on his phone and is happy. **Then the switch:** with his go-ahead, the new game becomes the main page and v4.8 moves to its own address |
| 6 | Modes: zones, laps, ghosts, race bots, drag, tandem | 100k | The drift bot passes, and drag times match `tools/perf-regression.js` |
| 7 | Menus, garage, tuning, settings, What's New | 85k | Every v4.8 setting is there or dropped with Adam's agreement |
| 8 | Engine sound, music, radio | 50k | Stations follow the game mode as they do today |
| 9 | Track Builder and Car Workshop | 115k | Tracks and cars saved in v4.8 open correctly |
| 10 | Online boards, driver names, community tracks | 48k | The rules test passes, and nothing is posted to a live season |
| 11 | In-car view, crowds and scenery life | 45k | Adam approves, and nothing he wants from v4.8 is missing |

Slices 6 to 10 can run in separate threads after the switch, except that 10 needs 9's track format. Each owns its own folder.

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
- **For the switch (slice 5):** the first visit to `/next/` copies the live save, and later progress in v4.8 is not copied again. Decide then whether a newer live save should win.

---

## What slice 3 found

- The scenery is a copy of the live game's code, not a new drawing. It uses the same random numbers in the same order, so everything stands where the collider files say. `world.test.js` checks all 23 tracks. **Adding or removing one random call in `world/build/` moves everything after it**, and the test will fail.
- A scenery vertex is 12 numbers: position, normal, colour, uv, material. Material numbers are explained in `world/surface.js`; +20 marks a spectator, +40 a tree, +60 a flag. Their movement is slice 11.
- Slice 1's collider files missed the trees beside the mountain roads. They are now in `trunks` in the three touge files, and the car hits them as in the live game.
- Very large ground triangles hid the road on the Drag Strip, so the ground is now 400 tiles in one draw. Keep big flat areas tiled.
- `drive-next.mjs` looks at 24 places per track from the chase camera. The mountain roads are close to the limits: Irohazaka downhill 228 of 230 draws, Haruna 508,000 of 520,000 triangles. The busiest circuit (Suzuka) has 124 draws and 423,000 triangles. A more detailed car or bots there need savings first.
- Building Haruna's scenery takes 2 to 3 s in Node, so a phone will show "Loading" for longer.
- The player's own weather and Rally kits are never changed by the page address. On the Off-Road Park the Mustang gets a kit for that run only.
- The Drag Strip's start lights do not count down yet (slice 6). Time attack runs with `?mode=ta`, but has no lap display (slice 5).

---

## What slice 4 found

- `node tools/export-cars.mjs [id]` writes the 3D models, `node tools/golden.mjs <id>` the settings. A new file in `cars/` needs both, plus a name in `CARS` in `core/choose.js`. Until the switch, the live game still loads `cars/` itself.
- Models are simplified at export to 80,000 triangles for the body and 6,000 a wheel, moving no surface more than about 1 cm. The heaviest is now the AE86 with 119,000 (it had 489,000); most others are near 104,000. Windows and lamps are left alone, because on them a missing point shows as a hole.
- Some models have points without a direction, which three.js draws as black patches. `model.js` fills them in.
- Garage wheels are one draw per material for all four wheels.
- A car from the player's own v4.8 storage is not simplified, so an imported 250,000-triangle car can break the budget. Slice 9 could simplify on import.
- `saved-cars.js` never creates the live game's database: an empty one without its table would break v4.8.
- Changing car also rebuilds the track, so on Haruna it takes seconds. Slice 7's garage should pick the car before the track loads.
- Not drawn yet: the exhaust flames on boost (`G.flame` in `drawCarModel`), the round blob under the car (real shadows replace it).

---

## Slice 5 tasks: HUD, gamepad, phone controls, cameras

Result: `/next/` can be played on a phone and with a gamepad. Adam tries it, and with his go-ahead it becomes the main page.

Live code to read: `readInput` (lines 1694-1709, layers at 6286, 6572, 7518, 7770), `buildTouch` (1711-1766, layers at 6419, 6478, 7755, 7889), pedal bars `vtc*` (7690-7778), HUD html (336-343), `updateHUD` and layers, HUD layouts (7887-7955), tach `v44Tach` (8034-8057), `CAMS` (1777), `v42Drone` (5332-5392), tilt horizon `v36Level` (6517-6531). Check for later layers with the grep in `CLAUDE.md`.

### Task 1: One input from many sources

- [ ] `input/input.js` merges keyboard, gamepad and touch into the object `sim.step` takes, with the live game's order: keys give full pedal, gamepad steering wins above a dead zone of 0.12, pedals take the larger value.
- [ ] The rules from the `readInput` layers that are not in `physics/` yet: compare with `step.js` first, so none is applied twice (handbrake on the gas means clutch in; clutch in means no throttle; no input while rolled over). Unit tests in Node. Commit.
- [ ] `input/gamepad.js`: axis 0, triggers 7 and 6, buttons as in line 1704, plus gear buttons from `v4pPad` (7333). Commit.

### Task 2: Phone controls

- [ ] `input/touch.js`: tilt, thumb stick or buttons to steer (`opts.steerMode`), the combined 60/40 pedal bar in Drift, two separate bars elsewhere (`vtcTwo`), HAND BRAKE and CLUTCH, PAUSE, CAM, RECENTRE TILT, RECOVER. Port `vtcMap` as a plain function with a test.
- [ ] iPhone tilt needs `DeviceMotionEvent.requestPermission()` from a tap; full screen and Add to Home Screen as in `v36GoFull` and `v36Tip`.
- [ ] Test with Playwright's phone emulation, upright and sideways, at 390 x 844 and 844 x 390: nothing overlaps, and two thumbs work at once. Commit.

### Task 3: HUD

- [ ] Score, chain, multiplier and grace bar, time, speed, gear, slip angle, bar tach with redline, boost bar. The four layouts in `opts.hudStyle` (clean is the default). Lap display for Time attack. Commit.
- [ ] A results screen after `finish`, with RETRY. The full one is slice 6 and 7. Commit.

### Task 4: Cameras

- [ ] HIGH, TOP-DOWN and the drone view, one saved choice per mode (`vtcCamKey`). COCKPIT is slice 11: skip it when cycling, and use CLOSE CHASE if it is the saved choice. Commit.

### Task 5: Speed on real devices

- [ ] Lower the pixel ratio when frames take too long, and raise it again when they do not. Show the frame rate with `?fps`. Adam's phone is the first real measurement; Haruna is the worst case. Commit.
- [ ] Exhaust flames on boost. Commit.

### Task 6: Hand over and switch

- [ ] Pictures of the phone layouts. Extend `drive-next.mjs`: a touch drive and a (faked) gamepad drive on the skid pad.
- [ ] Ask Adam to drive it on his phone. **Do not switch without his go-ahead.** Before the switch, decide whether newer progress in the live save should win (see "What slices 1 and 2 found"), keep v4.8 at its own address, and keep `cars/` where v4.8 looks for it.
- [ ] Write slice 6's tasks here, delete slice 5's, overwrite `handoff.md`, update `CLAUDE.md`, open a pull request.
