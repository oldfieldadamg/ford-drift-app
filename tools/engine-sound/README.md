# Engine sound: the simulation and its trial page (Dec 24, 2026)

The Firing Order engines are in the game (`docs/engine-sound.md`); the rest here is the trial that led to them. The page plays four engine sounds with the same revs: today's loops, engine-sim's gas model (`src/physics.js`, a JavaScript version), engine-sound-synth and, since the second round, Firing Order. Adam chose Firing Order ("much better" after the third round).

- `src/physics.js`: the gas in intake, cylinders and exhaust of engine-sim (MIT, github.com/ange-yaghi/engine-sim, 85f7c3b). The crank turns at the revs the game asks for, so the original's rigid bodies are left out. `src/engines.js` has the real engines' sizes; cams, heads and pipes are guesses near the original's V8.
- `src/voices.js`: how each sound is played. The filters after engine-sim's physics are set by the numbers below, not from physics.
- Measured against four pieces of a real Mustang GT recording (`measure.py`, mean difference in ten frequency bands): today's sound 8.5 dB, simulated 4.3 dB, engine-sound-synth 2.7 dB. Both new ones were tuned on that same recording.
- Cost, share of one core in a cloud container, Mustang: today 1.4 %, simulated 17 %, engine-sound-synth 26 %. Never measured on a phone; the page has a button for it.
- Found on the way: today's loops (`app/src/audio/loops.js`) are off centre. Their mean is 0.25 to 0.41 on the gas, more than the sound itself (0.17 to 0.24), because every pulse only pushes. It uses up loudness and may thump at gear changes and on the limiter. Not fixed.

Second round, after Adam's first listening (both new sounds better than today's, but a whine in the synthesizer and a tube echo in engine-sim):

- The whine was the synthesizer's gearbox (pure tones at 550 to 850 Hz and 2.7 kHz) and its accessories (a steady 146 Hz hum and chain noise). Both parts are off (`bare` in `src/voices.js`).
- The tube was engine-sim's exhaust echo, which takes 75 ms to fade by 20 dB, and a resonance of +6 to +11 dB at 760 Hz that this trial had added. The echo is now cut to 25 ms (`shorter`) and the resonance is a plain treble lift. That costs closeness to the recording: 4.6 dB instead of 4.3.
- Firing Order (MIT, github.com/Meenic/firing-order, e135537) runs as WebAssembly: `build-firing.sh` cuts the simulation out of its one source file, `src/firing/glue.cpp` lets the game set the revs, `cars.h` has the three engines (sizes are real, pipes are guesses), `settings.mjs` works out levels and idle once. 99 KB. Its tone is far brighter than the recording (8.5 dB off, 10 to 25 dB more above 1.5 kHz): it is not tuned to it. On the limiter it pops instead of stuttering. It also has a cabin and an engine bay microphone (`mic`), not on the page.
- Cost in the same run, 911, one cloud core: Firing Order 12 %, engine-sim 18 %, engine-sound-synth 33 %, today 2 %.
- keir.is/revving (by @probabletrain) names no license and no source, so its code is not usable without asking.

Third round (Adam: Firing Order sounds best, but "a little raw"; wants a cabin version):

- What goes into Firing Order (`src/firing/cars.h`): bore, stroke, rod, compression, firing order and red line are the real engines'. Valve timing, pipe lengths and muffler sizes are estimates. The game gives revs, gas and the limiter.
- What made it raw, found by changing one input at a time: the hiss at the tail pipe, some 25 dB louder at full flow than the usual formula for air ducts gives, and an exhaust with long headers, no catalysts and one open chamber. Engine noise, intake and the spread between burns made hardly any difference.
- `patch-firing.py` changes the simulation: hiss by the formula 10 + 50 lg(speed) + 10 lg(area), with the gas cooled on its way; far sound only from changes of the flow; flow resistance of a catalyst (1800 Pa s/m² per m measured cold, KTH diva2:456766).
- The Mustang's exhaust sizes were searched for (`fit.py`, `fit.mjs`, 112 tries within plausible limits) against the same recording: 8.6 dB off before, 5.1 with the rounded sizes used, treble now within some 10 dB instead of 25. AE86 and 911 follow it and were compared with nothing.
- `src/firing/cabin.h`: exhaust, engine bay and intake through the body, by a measured car (24 dB lost at 500 Hz, 38 at 1 kHz, 44 at 2 kHz, windows closed; Acoustics 2012 Fremantle, paper 52), the engine's shaking through its mounts (as loud as the air path near 500 Hz: Honda R&D Technical Review 18-1), three room modes (Whear 1994), the Mustang's intake sound tube (Ford). Guesses: below 500 Hz, how much leakier the AE86 and the 911 are, the 911's engine behind the seats. No recording from inside a car was compared.
- `node-render.mjs` renders without a browser.

Fourth round (Adam: also the EcoBoost V6, the RB22, the GT3's 5.4 race V8, the Dark Horse SC's supercharged 5.2, and throttle bodies on the AE86). The Mustang GT and the 911 are as before.

- `cars.h` says for each engine what is published and what is estimated. Published: sizes, compression and red line of the Ford GT's 3.5 and the 5.2 (GT500 figures); the RB22's 80 x 53 mm, 90 degrees and three crank pins (FIA 2026, article 5.3), so it fires 90 and 150 degrees apart. Of the Mustang GT3's 5.4 only size, maker and power are published. No game car is that racing car; the 5.4 waits for one.
- Meant for the other cars: 5.2 for GTD and Raptor R, 5.0 for the Mach 1, the EcoBoost for the Bronco. The Corvette's LT2 (sizes, headers, catalyst and intake runners published; muffler and pipes estimated) came last. Adam (Dec 24): "Excellent" to the four engines, "Do the corvette and stop there". Then, the same day: "Roll it all in".
- Turbo and supercharger (`patch-firing.py`): the turbo whistles at its shaft speed (at most 2,100 to 2,500 Hz), the supercharger at 8 pulses per turn of its rotors (Eaton: four lobes; 2.4 times crank speed is worked back from its 18,000 rpm limit) and wavers with the crank. Both are quiet: outside the exhaust covers them, in the cabin the supercharger stands some 14 dB out of the rest at the red line.
- Throttle bodies: a 45 mm plate and a short trumpet per cylinder (4A-GE 20-valve black top; lengths are estimates), open to the air, no plenum. Worked out from pressure and pipe area, the open trumpets are some 10 dB louder than the exhaust with its mufflers; the bonnet takes part of that away (guess). The growl comes from each trumpet having its own way to the listener: summed up in one point they give almost a pure tone.
- No open recording of a 4A-GE on throttle bodies was found, nor of the other new engines. freesound.org is blocked here; its one 4A-GE pack is recorded at the exhaust and doesn't say where all of it is from. So none of the new engines were compared with a recording.
- `orders.mjs` splits a sound by engine order: `node orders.mjs site/firing.wasm <car> in|ex|all <mic> <rpm> <gas>`.

GT40 (Dec 28): number 9 in `cars.h`, matched to four recordings, see `docs/engine-sound.md`. The trucks' cabins are 90 and 91 since then. `pip install ziglang` 0.17.1 and commit e135537 give the same file byte for byte.

AE86 BEAMS (Dec 29): number 13, its engine bay microphone (`mic` 1) matched to one recording of such a car, then made slightly deeper by its muffler, see `docs/engine-sound.md`. `mic` 3 is the game's driver's seat, 0 is outside.

To build the simulation: clone Meenic/firing-order into `$EXT` and `pip install --target /tmp/zig ziglang`; run `bash build.sh; bash build-firing.sh; node settings.mjs; bash build.sh`.

To build the rest: clone engine-sim and rawcommit-dev/engine-sound-synth into `$EXT` (default `/tmp/ext`), here `mkdir work; cp -r <repo>/app work/; ln -s $EXT/engine-sound-synth/js work/synth; npm i esbuild`, then `bash build.sh`. The recording is named in `src/page.html`; `render.mjs` and `measure.py` expect its pieces in `wav/` (times in `src/drive.js`, `PULLS`). The page goes to `/test-sound/` on main.
