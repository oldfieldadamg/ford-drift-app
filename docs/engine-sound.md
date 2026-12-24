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
| Dark Horse SC, GTD, Raptor R | 5.2 V8, supercharged | 7500, 7500, 7000 |
| Mach 1 | 5.0 V8 | 7500 |
| Ford GT, Bronco | 3.5 EcoBoost V6 (the Bronco's 2.7 is of the same kind, not built) | 7000, 5800 |
| Corvette | 6.2 V8 (LT2) | 6500 |
| 911 GT3 RS | 4.0 flat six | 9000 |
| AE86 | 1.6 with throttle bodies | 7600 |
| RB22 | 1.6 V6 turbo of the 2026 rules | 12000 |
| Cartoon Sports Car | the AE86's 1.6 with a closed intake; no real car, our pick | 7000 |

The redlines are the ones of `physics/drivetrain.js`. Sound and rev counters used the loops' before (7500 for the Raptor R, 6900 for the RB22).

## When the loops play instead

- Settings, Sound, Engine sound: "Light: the earlier sounds" (`opts.motor` = `loops`), also during a run.
- By itself, for the rest of the visit, if the browser cannot run it, the file does not load, or the simulation takes more than 70% of the time three half seconds in a row. The last case shows a message. Picking "Simulated engine" again tries again.
- Players' own cars, always: they have the engine from the Workshop.

## Cost

Measured on a cloud computer, never on a phone. Milliseconds of processor time per second of sound, in Chromium: loops 11, simulation 90 (RB22) to 127 (Dark Horse). It runs on the sound thread, not on the one that draws. Opponents make no sound, so a race costs the same: 7 to 12% live, alone and with seven opponents.

Download: 125 KB with the first tap, nothing before (start download 2,996,555 of 3,000,000 bytes).

Loudness: `AS_LOUD` makes it as loud as the loops on average over the cars, about -19 LUFS on a drive through the gears.

## After a change

- To the simulation: `bash build-firing.sh; node settings.mjs` in `tools/engine-sound/`, copy `site/firing.wasm` to `app/src/audio/firing/` and the numbers of `settings.json` to `MOTORS`.
- `node --test app/test/simulated.test.js app/test/sound.test.js`, then `node tools/drive-next.mjs sound`.

## Known

- Only the 5.0 was compared with a real recording (5.1 dB off on average; the loops 8.5). Nobody but Adam has listened to the engines, and he heard them on the sample page, not in the game.
- In Time Attack on the skid pad, at full gas in a straight line, the automatic gearbox of the RB22, the GTD and the Cartoon Sports Car jumps between two gears many times a second (100 to 160 changes in 16 seconds, in a test that holds the car in place). The sound ignores it; the gearbox is not changed.
