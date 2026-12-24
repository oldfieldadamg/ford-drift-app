# Engine sound trial (Dec 24, 2026)

Not part of the game. It plays three engine sounds with the same revs: today's loops, engine-sim's gas model (`src/physics.js`, a JavaScript version) and engine-sound-synth. Adam has not chosen yet.

- `src/physics.js`: the gas in intake, cylinders and exhaust of engine-sim (MIT, github.com/ange-yaghi/engine-sim, 85f7c3b). The crank turns at the revs the game asks for, so the original's rigid bodies are left out. `src/engines.js` has the real engines' sizes; cams, heads and pipes are guesses near the original's V8.
- `src/voices.js`: how each sound is played. The filters after the physics (100, 760 and 2200 Hz) were set by ear of the numbers below, not from physics.
- Measured against four pieces of a real Mustang GT recording (`measure.py`, mean difference in ten frequency bands): today's sound 8.5 dB, simulated 4.3 dB, engine-sound-synth 2.7 dB. Both new ones were tuned on that same recording.
- Cost, share of one core in a cloud container, Mustang: today 1.4 %, simulated 17 %, engine-sound-synth 26 %. Never measured on a phone; the page has a button for it.
- Found on the way: today's loops (`app/src/audio/loops.js`) are off centre. Their mean is 0.25 to 0.41 on the gas, more than the sound itself (0.17 to 0.24), because every pulse only pushes. It uses up loudness and may thump at gear changes and on the limiter. Not fixed.

To build: clone engine-sim and rawcommit-dev/engine-sound-synth into `$EXT` (default `/tmp/ext`), here `mkdir work; cp -r <repo>/app work/; ln -s $EXT/engine-sound-synth/js work/synth; npm i esbuild`, then `bash build.sh`. The recording is named in `src/page.html`; `render.mjs` and `measure.py` expect its pieces in `wav/` (times in `src/drive.js`, `PULLS`). The page goes to `/test-sound/` on main.
