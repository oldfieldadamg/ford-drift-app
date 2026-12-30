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

## What the driver's cabin hides (Dec 30, 2026)

From the driver's seat the car covers most of the picture: 79% in the GT40, 73% in the Silvia S13, 55% in the Corvette on a phone held upright, 33% in the open F1 car. The cabin is drawn last, over the finished landscape, so all of that was worked out for nothing, and Adam read 30 pictures a second and less in the infield of MotorLand SP.

`render/hidden.js` now draws the cabin twice. First as a plain white shape at half the size, without light or pictures (`asShape()`: glass, holes and invisible parts do not count). The shape is made two points smaller all around (`SHRINK`), so that the small moves of the picture above, its nine looks and a turning head never reach its edge. Where it is white, a wall stands right in front of the camera when the landscape is drawn (`WALL`), and the graphics card skips what is behind it. `GATHER` skips those pixels too, and the streaks of speed (`rush.js`) leave them out.

- Not on wet roads: they look up reflections in the picture before, also of what was behind the roof (`docs/wet-roads.md`).
- The shape's triangles (up to 105,000 in the GT40) are counted apart, `shape` in `renderer.info`: they only say where, and have no light or pictures.
- `renderer.behind = true` draws everything again, to compare. Seven cars standing still, by day, at night and in low sun: the same picture, except that hairline gaps in a cabin let less light through.

The second half of the cost there was the forest: up to 150 pictures of trees behind each other. `order()` in `render/trees.js` sorts them by distance, no longer only by squares of 60 m, so the near ones hide the others before their leaves are worked out. By count that halves the leaves drawn across MotorLand's infield (2.7 to 1.2 screens full) and cuts them to a third at the worst place of Ebisu Minami (6.6 to 2.0).

Both together, software renderer, 402 x 760 at two points a pixel, Silvia S13: 710 to 540 ms and 810 to 550 ms at the two heaviest places, 27% less. Not measured on a phone yet; the phone test has the course from the cockpit as one of its scenes.

After a change: `node --test app/test/hidden.test.js app/test/farther.test.js app/test/rush.test.js`, `node tools/drive-next.mjs cockpit --only=budget`.
