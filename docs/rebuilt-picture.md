# A sharp picture from fewer pixels

Setting `rebuild` (View, "Sharp picture from fewer pixels"), off until Adam has judged it. `render/rebuild.js` is fetched when it is turned on.

The idea is that of DLSS 2 and AMD's FSR 2, without NVIDIA's trained network, which no browser offers: **temporal upscaling**. Our own code. Strada (MIT) does the same in its own way; we read how it treats cars and sky, nothing was copied.

## How it works

1. The scene is drawn with 60% of the points across and down (`SHARE`), 36% of the pixels, without the graphics card's own edge smoothing (4 samples per pixel otherwise). Each time the whole picture is moved by a part of a pixel, 16 places in turn (`placeInPixel`).
2. A full-size picture gathers them (`GATHER`). For each of its pixels:
   - **Where was this before?** From how far away it is and both cameras. A car moves by itself, so what lies in the box around one of the six nearest cars follows that car (`userData.movers`, from `car.js`, `others.js`, and `life.js` for the camera drone and the helicopter).
   - **Does it still fit?** The old colour is pulled into the range of the nine points around it now. Where a car was and is no more, the old colour is dropped. That is what keeps trails away.
   - Then a little of the new picture is mixed in, more where a new point lies close to the middle of the pixel.
3. `SHOW` puts it on the canvas, slightly sharpened. Glow, wet roads and the driver's cabin come after that, in full size.

Rain, leaves in the air and spinning wheels have no movement of their own here. Only the second point keeps them clean, so they are where a faint trail would show first. Adam saw faint trails in the first version; the camera drone, the car's reflection (`docs/wet-roads.md`) and smoke were the causes. Smoke has no place of its own either, so it marks itself in the alpha of the small picture (`userData.airy` on its mesh, its own blending in `render/effects.js`), and there up to half of each new picture is mixed in.

When a phone is slow all the same, `sharpness.js` lowers the number of pixels drawn (down to 40% across), not the size of the picture. `?fps` then says PIXELS in place of SHARP: the share that is drawn.

## Measured (Dec 26, 2026)

Software renderer, 844 x 390 as a phone, milliseconds per picture, middle of the places:

| | every pixel | rebuilt | the same few pixels, only enlarged |
|---|---|---|---|
| Haruna, 5 places | 319 | 166 | 163 |
| Tsukuba, 4 places | 202 | 112 | 109 |

A phone's chip spreads the work differently and smooths edges nearly for free, so expect less there. Adam on an iPhone 17 Pro, Dec 26, 2026: "FPS is similar but feels smoother with less dips", about 45 for a few seconds in a spin in rain at golden hour. Since then it is on by default on phones (`firstDefaults` in `core/device.js`); a player who has chosen keeps the choice. Change from one picture to the next, standing and at 70 mph: the same as with every pixel, so no flicker of its own.

After a change: `node --test app/test/rebuild.test.js`, `node tools/drive-next.mjs rebuilt`, then look at pictures taken while driving, not standing.
