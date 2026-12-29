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
| Silvia S13 K's | 2.0 four, one turbo (SR20DET) | 7500 |
| Cartoon Sports Car | the same flat six: Adam sees it as a small 911 | 7000 |
| AE86 | 1.6 with throttle bodies | 7600 |
| AE86 BEAMS coupe | 2.0 four with throttle bodies (3S-GE) | 7700 |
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

Both are built from published dimensions, like the GT40. On Dec 28 they were compared with eight recordings from [Wikimedia Commons](https://commons.wikimedia.org/wiki/Category:Sounds_of_automobiles), all CC BY 3.0, measured in the browser with Adam's OK; nothing of them is in the game or in this repo.

- 911 Turbo S (992): 3,745 cc, 102 x 76.4 mm, 8.7 to 1, firing order 1-6-2-4-3-5, two turbos of three cylinders each. Porsche gives no lengths of the pipes and no size of the mufflers: ours are fitted to the recordings.
- BMW 525i (E34, M50B25): 2,494 cc, 84 x 75 mm, 10 to 1, firing order 1-5-3-6-2-4, one pipe behind each three cylinders that meet in the muffler. The car in the photos is a US 1990 one with the older engine of 12 valves (M20B25, same size and stroke); ours has the 24 valves of the model's year outside the US. Lengths of the pipes are estimates.

| Recording (YouTube id, uploader) | Used for |
|---|---|
| 911 Turbo of the 992 series with a Kline exhaust (8tknvHMRiLQ, Kline Innovation) | outside, 4,650 to 6,250 rpm |
| 911 Turbo of the 991 series (4lUxNn0D9Nw, FiExhaust) | fast idle, 1,370 rpm |
| 911 GT2 RS (NPElshjsic4, CTF Cars) | idle, 790 rpm, and 5,700 rpm |
| 911 Turbo, by the sound filmed from inside (BbTQIazxGaQ, Adam Coats) | from the seat, 1,950 to 6,350 rpm |
| BMW M Coupé, a straight six too (XwL8KdiaN1I, Team HQ Autosport Racing) | idle, 1,010 to 1,290 rpm |
| BMW E30, engine not named (KIcw74dVbcY, Pieter Van Nevel) | looked at, not used: it may be a four |
| BMW E46 (lIaGAT4slbs, BMW 324TD), BMW 730i E38 (Sf45y8sJEWs) | not used: probably a diesel, and a V8 |

Mean difference of the 911 in dB, in ten bands from 38 to 6,000 Hz, and in the strength of its notes (multiples of half the crank speed):

| | Bands before | now | Notes before | now |
|---|---|---|---|---|
| Outside, on the gas, 4,650 to 6,250 rpm | 7.9 | 5.0 | 7.7 | 5.1 |
| Outside, idle and fast idle | 4.2 | 4.4 | 9.3 | 8.7 |
| From the seat, 1,950 to 6,350 rpm | 10.8 | 7.9 | 6.5 | 6.8 |

It was one clean note, the firing beat, where the real ones are fuller between 260 and 950 Hz. What changed: longer ways to the turbos and pipes, larger muffler, less crossing between the two banks, a little more engine noise, and a cabin that lets more mid tones in (`cars.h`). What is left:

- At idle the real ones have strong uneven notes (4.5, 7.5 and 10.5 times the crank speed), as if one bank were heard alone, probably because the microphone stood at one tailpipe. Ours is heard from the middle.
- From the seat ours is still darker by about 10 dB above 1 kHz. A cabin as bright as the recording would let through far more than was measured on closed cars; its windows may have been open. The value is about half way, our own choice.
- No recording is a stock Turbo S of the 992 series, and the Kline exhaust is louder and freer than Porsche's.
- BMW, idle: firing beat and its double lie within 4 dB of the M Coupé's, and so do the two lowest bands, which carry nearly all of the sound. Above 170 Hz ours is 0 to 6 dB off its passage at 1,010 rpm but 13 to 18 dB brighter than the one at 1,090, so the clip itself varies more than we differ. Nothing was changed. On the gas there was no recording of a straight six to compare with, and none from its seat.

## The Silvia S13 (SR20DET)

Number 12 in `cars.h`: 1,998 cc, 86 x 86 mm, rod 136.3 mm, 8.5 to 1, firing order 1-3-4-2, a T25G at 7 psi ([Wikipedia](https://en.wikipedia.org/wiki/Nissan_SR20DET), [NICOclub](https://forums.nicoclub.com/rwd-sr-faq-version-2-0-t306956.html)). Valve timing, pipes and muffler are estimates.

Compared on Dec 28 with two videos, played without sound in a browser while an analyser wrote down levels; nothing of them was saved. Mean difference in ten bands from 38 to 6,000 Hz:

| Recording (YouTube id) | Used for | Difference |
|---|---|---|
| [Silvia K's with a Veilside exhaust](https://www.youtube.com/watch?v=UVja8N5aVwQ) | outside: idle, 2,990 and 3,870 rpm | 6.4 dB |
| [180SX, modified, from the driver's seat](https://www.youtube.com/watch?v=TF5Jc9XOBPA) | from the seat: 2,990 to 5,700 rpm on the gas | 9.1 dB |

- From the seat at 2,990 rpm the notes fit: twice, four and six times the crank speed stand at 0, -6 and -9 dB, in the recordings at 0, -8 to -10 and -8 to -10. At 3,500 to 3,900 ours is one cleaner note than the real one.
- From the seat ours is darker above 1.3 kHz by 9 to 19 dB. The recordings have wind and tires in them, which the game adds by itself (`cabin.js`).
- Six other sizes of pipes, manifold and cabin were tried; none came closer on both, so the estimates stayed.
- No recording is of a stock exhaust. Nobody has judged it by ear.

## The AE86 BEAMS coupe (3S-GE)

Number 13 in `cars.h`. Adam, Dec 29: "It's a 2.0L 3SGE beams blacktop dual vvti, so ir needs the appropriate sound from the simulator + ITB noise layered". Published: 1,998 cc, 86 x 86 mm, 11.5 to 1, 7,700 rpm, valves open 248 and 236 degrees ([projectjdm](https://projectjdm.org/blog/engine-3s-ge-beams-deep-dive)), 45 mm throttles on such cars ([Cyrious Garageworks](https://www.cyriousgarageworks.com/swapped-beams-3sge-ae86/2/)). The rod is the 3S-GTE's 138 mm, taken to be the same. Pipes: from Adam's model.

The throttle bodies are simulated, not laid over it as a recording: a throttle and an open trumpet for each cylinder, whose noise comes from the same valves and pistons as the exhaust's. They go quiet when the foot comes off, as real ones do.

Compared on Dec 29 with ["AE86 3sge Beams with ITB's"](https://www.youtube.com/watch?v=x4nMKegOitA) (The Trueno Drive), played without sound in a browser while an analyser wrote down levels; nothing of it was saved. Five pulls on the gas between 3,660 and 6,200 rpm, mean difference in nine bands, ours at the simulation's engine bay microphone (`mic` 1):

| | 3,660 | 4,050 | 4,050 | 5,010 | 5,520 rpm | Mean |
|---|---|---|---|---|---|---|
| first estimates | 8.8 | 6.0 | 6.5 | 2.1 | 4.7 | 5.6 dB |
| as it is now | 7.2 | 3.5 | 4.4 | 1.5 | 2.5 | 3.8 dB |

- Sizes of pipes, trumpets and cabin were searched for within plausible limits. The nearest had the trumpets about 4 dB quieter (3.5 dB off); they were made louder again, because Adam wants to hear them.
- The recording is from inside a car with little trim; there was none from outside, and none of idle. The game's driver's seat (`mic` 3) was not part of the comparison, as first written here: it is about 12 dB off the recording, because a closed, trimmed cabin takes away most of the treble.
- Adam, Dec 29, after driving it: "Beams car sounds fine though it's tone needs to be just slightly deeper". The muffler now takes away more treble (`lossHz` 1350 instead of 2500; the other road cars' last mufflers have 800 to 2200). At a given engine speed the note itself cannot change, only what lies above it. Centre of the sound outside, weighted as the ear hears it, before and after:

| | idle | 1,800 to 2,650 | to 3,500 | to 4,350 | to 5,200 | to 6,050 | to 6,900 | to 7,750 rpm |
|---|---|---|---|---|---|---|---|---|
| before | 339 | 377 | 492 | 515 | 761 | 807 | 719 | 818 Hz |
| now | 253 | 326 | 439 | 457 | 664 | 689 | 689 | 720 Hz |

- That is 11% lower on average on the gas; the lows below 250 Hz stay, 2 to 4 kHz lose 2.5 dB. In the seat it was at 215 Hz already and stays there. Longer trumpets, header or pipes only move the resonances: some engine speeds get deeper, others brighter.

## When the loops play instead

- Settings, Sound, Engine sound: "Light: the earlier sounds" (`opts.motor` = `loops`), also during a run.
- By itself, until the next run and after the second time for the rest of the visit, if the browser cannot run it, the file does not load, or the simulation takes more than 70% of the time six half seconds in a row (three up to 5.8, for the whole visit at once). The last case shows a message. Picking "Simulated engine" again tries again.
- Players' own cars, always: they have the engine from the Workshop.

## Other exhausts

Every engine can wear other headers, pipes and mufflers since Dec 29: `docs/exhaust-bench.md`.

## Cost

Measured on a cloud computer, never on a phone. Milliseconds of processor time per second of sound, in Chromium: loops 11, simulation 90 (RB22) to 127 (Dark Horse). It runs on the sound thread, not on the one that draws. Opponents make no sound, so a race costs the same: 7 to 12% live, alone and with seven opponents.

Download: 125 KB with the first tap, nothing before (start download 2,996,555 of 3,000,000 bytes).

Loudness: `AS_LOUD` makes it as loud as the loops on average over the cars, about -19 LUFS on a drive through the gears.

## After a change

- To the simulation: `bash build-firing.sh; node settings.mjs` in `tools/engine-sound/`, copy `site/firing.wasm` to `app/src/audio/firing/` and the numbers of `settings.json` to `MOTORS`.
- `node --test app/test/simulated.test.js app/test/sound.test.js app/test/cabin.test.js`, then `node tools/drive-next.mjs sound`.

## Known

- Compared with real recordings: the 5.0 (5.1 dB off on average; the loops 8.5), the GT40's, the 911 Turbo S's, the Silvia's, the AE86 BEAMS coupe's and, only at idle, the BMW 525i's. Nobody but Adam has listened to the engines, and he heard them on the sample page, not in the game.
- In Time Attack on the skid pad, at full gas in a straight line, the automatic gearbox of the RB22, the GTD and the Cartoon Sports Car jumps between two gears many times a second (100 to 160 changes in 16 seconds, in a test that holds the car in place). The sound ignores it; the gearbox is not changed.
