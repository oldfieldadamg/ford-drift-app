# Exhaust bench

Adam, Dec 29, 2026: "Maybe we can re examine the engine sim and have options to change the exhaust by adding length, mufflers, deciding 4 to 2 to 1 or 4 to 1, resonator, etc. and have all the effects that are in the game when the engine is making noise there as well so we can accurately tune sound".

A page of its own, `/test-exhaust/` on `main`. Source: `tools/exhaust-bench/`. Build: `npx vite build --config tools/exhaust-bench/vite.config.js`; only `test-exhaust/` goes to `main`.

## Updating it

Adam, Dec 30, 2026: "pin this sim as a resource and whenever we update it replace the pin". The pin in the project is a small page, `tools/exhaust-bench/pin/index.html`, that opens `/test-exhaust/`. So with every update:

1. Build the bench and put `test-exhaust/` alone on `main`, at the same address. It stays there when old test pages are removed.
2. Change the date, game version and cars in `pin/index.html` and publish it as a new version of https://claude.ai/artifact/Jt9w7SSra2eWMtkdqXgNvc, never as a new page. The pin then shows it by itself.

## What it plays

The game's own code, not a copy: `createSound()` with the simulated engine, turbo or supercharger, limiter, pops, gear changes, the cabin, wind, tires and road. *Drive* runs the game's driving model on the skid pad with the automatic gearbox, *Rev* is a standing car, *Hold* keeps revs and gas where you put them. Without other parts an engine is the game's to the last digit (`test/exhaust.test.js`). Not there: music, crowd, hits and loose ground, which don't belong to the engine.

## Putting a setup on a car

"Copy link to this setup" gives an address such as `#car=...&header=pairs&muf=packed`. The names after `#` are the parts of `app/src/audio/exhaust.js`. Add them to the car in `SIMULATED` (`audio/simulated.js`): `exhaust: { header: 'pairs', muf: 'packed' }`. Nothing else changes; then check `even` in `MOTORS` if the car became much louder.

## How it works

- `audio/exhaust.js` turns parts with sizes into pipes, `refit()` in `tools/engine-sound/src/firing/glue.cpp` hangs them on the running engine, which is silent for a tenth of a second. The simulation (`patch-firing.py`) got 4 into 2 into 1 headers and a closed pipe on the side. It is 8 KB larger, fetched with the first tap as before.
- Pulses run through every pipe both ways (one-dimensional pressure waves). Where the width jumps from S1 to S2, a share (S1 - S2) / (S1 + S2) comes back. That is all that headers, joints, boxes and tips do here; nothing is a filter laid over the sound, except the treble that walls and packing take.
- J-pipe: a closed pipe swallows the note with four times its length as wave: f = c / (4 L), c = 530 m/s in the simulation's warm gas, so 120 Hz needs 1.1 m (44 in).
- A wall takes more treble the longer and the narrower the pipe is; packing, the longer the box.

| Part | What it is here | Where from |
|---|---|---|
| Car's own | as in `cars.h` | `docs/engine-sound.md` |
| High-flow catalyst | half the resistance | estimate: half as many cells |
| Resonator, straight-through muffler | wider pipe with packing, treble gone above 1.1 and 1.6 kHz | estimates near the fitted Mustang's |
| Chambered muffler | two empty rooms with a narrow way between them | shape real, sizes estimated |
| Three-pass muffler | two packed rooms and a long narrow pipe | shape real, sizes estimated |
| H-pipe, X-pipe | 35% and 85% of the two pressures even out | estimate |
| Pairs of a four | even 1+4 and 2+3, uneven 1+2 and 3+4 | firing order 1-3-4-2 |
| 180 degree headers | every second cylinder to fire goes to the other side | as on the GT40 |

## What each part does

Full gas, mean of 35 to 92% of the redline, from outside. Loudness as a microphone would show it (the game evens it out to 45% of that); tone is the A-weighted middle of the pitches.

| | AE86 BEAMS | Mustang 5.0 | BMW 525i |
|---|---|---|---|
| 4-2-1, even pairs | +4 dB, +24% | +2 dB, 0% |  |
| 4-2-1, uneven pairs | 0 dB, +10% | 0 dB, -4% |  |
| 4 into 2, uneven pairs | -1 dB, -21% |  |  |
| 180 degree headers |  | +2 dB, +3% |  |
| first pipes 30 cm longer | +5 dB, +19% | -1 dB, -2% | +2 dB, 0% |
| no catalyst | +10 dB, +53% | +12 dB, +15% | +13 dB, +53% |
| high-flow catalyst | +1 dB, +13% | +5 dB, +3% | +3 dB, +11% |
| pipe 76 mm wide | +3 dB, +5% | +5 dB, +1% | +8 dB, -6% |
| no resonator |  | +8 dB, +32% | +13 dB, +25% |
| straight-through resonator | -1 dB, -11% | +2 dB, +6% | +1 dB, +1% |
| no muffler | +5 dB, +37% | +2 dB, -4% | +9 dB, -8% |
| straight-through muffler, 70 x 20 cm | -1 dB, +10% | -7 dB, +8% | -4 dB, +20% |
| chambered muffler | 0 dB, -11% | -5 dB, -10% | -1 dB, -25% |
| three-pass muffler | -1 dB, +14% | -10 dB, -7% | -5 dB, +3% |
| tip 110 mm wide | 0 dB, -8% | +1 dB, -14% | +2 dB, -28% |
| no catalyst, resonator or muffler | +14 dB, +87% | +20 dB, +108% | +23 dB, +143% |

- The order agrees with [a car that was rebuilt five times](https://www.thedrive.com/news/owner-fabs-five-different-exhaust-setups-for-his-car-so-you-can-hear-the-change) (a four): two pipes with cylinders 1-2 and 3-4 sound deeper, and pairs 1-4 and 2-3 take the uneven beat away. There an X was clearly higher than an H; here it is only a little (2% on the BEAMS engine, 5% on the BMW).
- No single part was compared with a recording, and nobody has judged one by ear. Longer pipes move resonances: some revs get deeper, others brighter.
- The power of the engine doesn't change with the exhaust.

## Next

The same parts could be sold in the game's SHOP: `exhaust` already goes from the car to the simulation. What is missing is the line from `physics/parts.js` to `simulated()`, prices, and power figures with a source.

After a change: `node --test app/test/exhaust.test.js app/test/simulated.test.js`.
