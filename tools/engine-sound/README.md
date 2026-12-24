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

To build: also clone Meenic/firing-order into `$EXT` and `pip install --target /tmp/zig ziglang`; run `bash build.sh; bash build-firing.sh; node settings.mjs; bash build.sh`.

To build the rest: clone engine-sim and rawcommit-dev/engine-sound-synth into `$EXT` (default `/tmp/ext`), here `mkdir work; cp -r <repo>/app work/; ln -s $EXT/engine-sound-synth/js work/synth; npm i esbuild`, then `bash build.sh`. The recording is named in `src/page.html`; `render.mjs` and `measure.py` expect its pieces in `wav/` (times in `src/drive.js`, `PULLS`). The page goes to `/test-sound/` on main.
