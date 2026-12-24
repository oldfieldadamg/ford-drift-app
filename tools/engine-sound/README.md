# Engine sound trial (Dec 24, 2026)

Not part of the game. It plays four engine sounds with the same revs: today's loops, engine-sim's gas model (`src/physics.js`, a JavaScript version), engine-sound-synth and, since the second round, Firing Order. Adam has not chosen yet.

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
- `node-render.mjs` renders without a browser. `src/firing/first.wasm` and `first.json` are the version Adam heard in round two.

To build: also clone Meenic/firing-order into `$EXT` and `pip install --target /tmp/zig ziglang`; run `bash build.sh; bash build-firing.sh; node settings.mjs; bash build.sh`.

To build the rest: clone engine-sim and rawcommit-dev/engine-sound-synth into `$EXT` (default `/tmp/ext`), here `mkdir work; cp -r <repo>/app work/; ln -s $EXT/engine-sound-synth/js work/synth; npm i esbuild`, then `bash build.sh`. The recording is named in `src/page.html`; `render.mjs` and `measure.py` expect its pieces in `wav/` (times in `src/drive.js`, `PULLS`). The page goes to `/test-sound/` on main.
