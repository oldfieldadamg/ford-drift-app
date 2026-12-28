# Engine sound

Since Dec 24, 2026 every car of the game has a simulated engine. Adam: "Roll it all in, it's tested and a definite improvement."

## How it works

- The simulation is [Firing Order](https://github.com/Meenic/firing-order) by Meenic (MIT, `app/src/audio/firing/LICENSE`), changed and compiled to WebAssembly in `tools/engine-sound/`. Its README has the engines' figures, sources, estimates and measurements.
- `audio/simulated.js` (no browser, tested): which car has which engine, the gear changes, and when a device is too slow. `audio/simulate.js` starts it, `audio/firing/worklet.js` runs it on the browser's sound thread. `audio/revs.js` still works out the revs, as for the loops.
- The game gives revs, gas and missing sparks. Turbo, supercharger, limiter and crackles come out of the simulation, so the loops' noises for them are off (`pick()` in `sound.js`).
- In the cockpit view it is heard from the driver's seat, in the drone replay from outside.
- Gear changes (`createShifts`): a dual clutch or the F1 gearbox leaves out sparks for some 50 ms, an automatic takes back 40% of the gas, the AE86's driver lifts. Our own choice: only after a gear that was held for half a second.
- While paused or in the menu it does not run.

| Car | Engine | Redline |
|---|---|---|
| Dark Horse SC, GTD, Shelby GT500, Raptor R | 5.2 V8, supercharged | 7500, 7500, 7500, 7000 |
| Mach 1 | 5.0 V8 | 7500 |
| Ford GT, Bronco | 3.5 EcoBoost V6 (the Bronco's 2.7 is of the same kind, not built) | 7000, 5800 |
| Ford GT40 | 4.9 V8 (302) with four Webers and crossover pipes, no mufflers | 7000 |
| Corvette | 6.2 V8 (LT2) | 6500 |
| 911 GT3 RS | 4.0 flat six | 9000 |
| 911 Turbo S | 3.7 flat six, two turbos | 7200 |
| BMW 525i | 2.5 straight six | 6500 |
| Cartoon Sports Car | the same flat six: Adam sees it as a small 911 | 7000 |
| AE86 | 1.6 with throttle bodies | 7600 |
| RB22 | 1.6 V6 turbo of the 2026 rules | 12000 |

The redlines are the ones of `physics/drivetrain.js`. Sound and rev counters used the loops' before (7500 for the Raptor R, 6900 for the RB22).

## In the driver's seat

Checked on Dec 26, 2026, after Adam asked whether the sound inside is right for every vehicle. Up to 5.8 only the engine knew about the cabin; the Raptor R had the Dark Horse's and the Bronco the Ford GT's, with the engine behind the seats.

- Engine: `cabin.h` in `tools/engine-sound/`. The cabin goes with the engine, except for a vehicle with `cabin` in `SIMULATED` (the two trucks: 90 and 91 in `cabinOf()` of `cars.h`). `seat` there makes it as loud as the others.
- Dark Horse and GTD, changed on Dec 26 (ET) because Adam still heard "the old sound" in the Dark Horse although the simulation was playing. The engine mounts (`shake`) carry only the firing beat, one pure note, and at full strength it covered the exhaust: at 4500 rpm and full gas it was 79% of the sound in the seat against 17% outside, and 90% in the old loops. Now the mounts have a quarter, the pipes 1.3 times (reviewers call the car [very](https://www.theautopian.com/the-795-hp-ford-mustang-dark-horse-sc-is-the-diabolical-reincarnation-of-the-shelby-gt500-but-it-wasnt-the-power-that-surprised-me/) [loud](https://motor1.com/reviews/809912/ford-mustang-dark-horse-sc-review/)), and the intake tube borrowed from the Mustang GT is gone: 34%. How strong the mounts are is our own choice; no measurement was found. The Mach 1 still has 89%, the Raptor R 86%.
- Sounds from outside (squeal, hits, splashes, knocks, crowd, the loops of own cars): one filter, `wall` dB off the treble in `audio/cabin.js`. Measured on a car with closed windows: 24 dB at 500 Hz, 38 at 1 kHz, 44 at 2 kHz (Acoustics 2012 Fremantle, paper 52). The engine gets about 25 dB back in the seat, because a player turns it up, so 17 to 22 dB are left. Squeal is made twice as loud before that, since the tyres are nearer: our own choice.
- Only in the seat: wind, tyre rumble, chips against the floor, and the rush of sand, mud and water (`cabinNoise()` says how loud, `audio/surround.js` plays them, all from one buffer of noise).

| Figure | Where from |
|---|---|
| Bronco 73 dB(A) at 70 mph, 80 at full gas | [Car and Driver](https://autos.yahoo.com/2021-ford-bronco-wildtrak-tested-203700888.html) |
| 911 GT3 Touring 79 at 70 mph | [Car and Driver](https://www.aol.com/articles/fortunate-sones-were-changing-way-140000619.html) |
| F-150 64 to 66 at 70 mph | [Car and Driver](https://www.aol.com/bentley-bentayga-honda-odyssey-among-130000200.html), [Tomball Ford](https://www.ford-trucks.com/?p=125846) |
| All other cars, and full gas except in the Bronco | estimates between those |
| Wind grows with the 4th to 6th power of speed (60 dB for ten times the speed) and rules above 60 mph | [Oettle, Durham](https://etheses.durham.ac.uk/id/eprint/7731/1/OettleThesisFinal.pdf) |
| Tyres 33 dB for ten times the speed | the usual figure for tyre noise, not looked up |
| How much louder each ground is, and its pitch | our own choice, `GROUNDS` |

The simulation turns a quiet engine up, as a recorder does (10 dB become 4.5). The noises go through the same (`RECORDER`), or an idling engine would drown the wind at 70 mph; then 3 dB less, for the taste. The setting "Tyre and road volume" is for all of them.

Not there yet: from outside there is still no sound of wind, road, gravel or mud, only squeal, hits and splashes. Nobody has listened to the new noises; levels and tone were measured.

## The GT40, compared with real ones

Adam asked for a check against reference clips, inside and out. Four videos were played without sound in a browser while an analyser wrote down levels (ten bands, and the peaks that belong to the engine's orders); nothing of them was saved or is in the repo:

- inside: [qualifying at Spa](https://www.youtube.com/watch?v=adh-d1ZpWeY) (Robbert Alblas), 60 to 81 s, and [another car at Spa](https://www.youtube.com/watch?v=xkFGspFjVuI) (CarToni), 71 to 85 s;
- outside: [a Gulf GT40 Mk I, start and revs](https://www.youtube.com/watch?v=v_hEzlMYVqY) (NM2255), idle at 28 to 32 s, and [start, revs and passes](https://www.youtube.com/watch?v=KgvlC1kTNiw) (JoshGT).

What they show: from the seat the strongest note is order 2.5 (the revs times 2.5: 264 Hz at 6,340 rpm), then the firing beat, order 4, then 1, 1.5, 3, 3.5 and 5.5. The exhaust can't make those, because the crossover pipes feed each collector every 180 degrees. Two rows of trumpets, one for each bank, do, if they are heard apart (`apart` in `cars.h`). Treble is only some 5 dB weaker than outside: there is hardly a cabin.

Then 14 figures that nobody publishes (pipe and trumpet lengths, levels, how much the cabin lets through) were searched for within plausible limits, 240 tries:

| Mean difference | Before | Now |
|---|---|---|
| Inside, bands, full gas, 5,200 to 6,200 rpm | 11.5 dB | about 2 dB |
| Inside, engine orders | 8.5 dB | about 3.5 dB |
| Outside, bands, full gas, 3,800 to 6,000 rpm | 3.7 dB | about 3 dB |
| Outside, idle | 3.2 dB | about 2.5 dB |

The recordings have wind, tires and their microphones in them, so closer would mean nothing. "Before" is the same engine with estimates. Published and used: 101.6 x 76.2 mm, rod 5.155 in, firing order 1-5-4-2-6-3-7-8, pipes of about 36 x 1 5/8 in ([GT40s.com](https://www.gt40s.com/threads/primary-pipe-length-formula.12418), [Burns Stainless](https://burnsstainless.com/blogs/articles-1/bundle-of-snakes-180-degree-headers-1)). Its idle air is set by hand, seven times what the simulation found: otherwise it would be 10 dB quieter than the other cars standing still.

## The 911 Turbo S and the BMW 525i

Both are built from published dimensions, like the GT40, but **not compared with recordings yet**: that needs clips from the internet, and Adam has not said yes to loading them. `node tools/drive-sound.mjs` and `app/test/simulated.test.js` check that they run, how loud they are and that the right notes are there, not that they sound like the real cars.

- 911 Turbo S (992): 3,745 cc, 102 x 76.4 mm, 8.7 to 1, firing order 1-6-2-4-3-5, two turbos of three cylinders each. Lengths of the pipes and size of the mufflers are estimates.
- BMW 525i (E34, M50B25): 2,494 cc, 84 x 75 mm, 10 to 1, firing order 1-5-3-6-2-4, one pipe behind each three cylinders that meet in the muffler. The car in the photos is a US 1990 one with the older engine of 12 valves (M20B25, same size and stroke); ours has the 24 valves of the model's year outside the US. Lengths of the pipes are estimates.

## When the loops play instead

- Settings, Sound, Engine sound: "Light: the earlier sounds" (`opts.motor` = `loops`), also during a run.
- By itself, until the next run and after the second time for the rest of the visit, if the browser cannot run it, the file does not load, or the simulation takes more than 70% of the time six half seconds in a row (three up to 5.8, for the whole visit at once). The last case shows a message. Picking "Simulated engine" again tries again.
- Players' own cars, always: they have the engine from the Workshop.

## Cost

Measured on a cloud computer, never on a phone. Milliseconds of processor time per second of sound, in Chromium: loops 11, simulation 90 (RB22) to 127 (Dark Horse). It runs on the sound thread, not on the one that draws. Opponents make no sound, so a race costs the same: 7 to 12% live, alone and with seven opponents.

Download: 125 KB with the first tap, nothing before (start download 2,996,555 of 3,000,000 bytes).

Loudness: `AS_LOUD` makes it as loud as the loops on average over the cars, about -19 LUFS on a drive through the gears.

## After a change

- To the simulation: `bash build-firing.sh; node settings.mjs` in `tools/engine-sound/`, copy `site/firing.wasm` to `app/src/audio/firing/` and the numbers of `settings.json` to `MOTORS`.
- `node --test app/test/simulated.test.js app/test/sound.test.js app/test/cabin.test.js`, then `node tools/drive-next.mjs sound`.

## Known

- Only the 5.0 (5.1 dB off on average; the loops 8.5) and the GT40's were compared with real recordings; the 911 Turbo S and the BMW 525i were not. Nobody but Adam has listened to the engines, and he heard them on the sample page, not in the game.
- In Time Attack on the skid pad, at full gas in a straight line, the automatic gearbox of the RB22, the GTD and the Cartoon Sports Car jumps between two gears many times a second (100 to 160 changes in 16 seconds, in a test that holds the car in place). The sound ignores it; the gearbox is not changed.
