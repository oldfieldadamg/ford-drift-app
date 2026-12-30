# Clouds and mist

Adam, Dec 29, 2026: "Can we work on volumetric clouds and stuff?" Read as: clouds with a body, their shade on the land, and haze that has depth. Settings, View: `clouds` ("Volumetric clouds") and `mist` ("Mist in low places"), both on, both off without "Detailed surfaces".

| File | What |
|---|---|
| `render/clouds.js` | the clouds, loaded after the first picture (`gather()` in `render/renderer.js`); flat ones until then and with the setting off |
| `world/air.js` | shade of the clouds and mist for all materials, how much mist a weather has |
| `skyDome()` in `render/renderer.js` | looks the clouds up |
| `mist()` in `src/stage.js` | where the bottom of the mist is |

## Clouds

A line of sight is walked through the layer of clouds in steps, and from each step 8 more go towards the sun (4 in a closed blanket) (`MARCH`). That is the way of Horizon Zero Dawn (Schneider, [SIGGRAPH 2015](https://www.advances.realtimerendering.com/s2015/The%20Real-time%20Volumetric%20Cloudscapes%20of%20Horizon%20-%20Zero%20Dawn%20-%20ARTR.pdf)): noise that is both soft (Perlin) and made of cells (Worley) gives the shape, finer cells eat curls out of its edge, a map from above says where clouds stand.

- **Light in a step**, exact for its length instead of a guess: `lost = 1 - exp(-density * length)`, as in [Toft, Bowles and Zimmermann 2016](https://arxiv.org/pdf/1609.05344).
- **Direction**: Henyey and Greenstein, `(1 - g²) / (1 + g² - 2 g cos)^1.5`, once forwards and once back. It makes the bright rim towards the sun. Capped at 2.4 (own choice, the screen has no more).
- **Light scattered many times**: three rounds, each weaker, deeper and with less direction. The weights are our own choice, by eye.

**Why it does not cost much:** clouds are 1 km and more away. They are drawn into a picture of the whole sky, 2048 x 512, one piece of 64 x 64 in each frame (two the first time), so all of it in about 4 seconds, and then the new picture fades in over the old one for 1.2 s. In between, the sky moves the picture by what the car and the wind have done (`uMovedA`): exact for clouds at the middle height, close for the others. Right after a change of weather a coarse picture (512 x 128) is drawn at once.

**Shade:** the same clouds, seen from the ground towards the sun, are drawn once for each weather into a picture of 24 km (512 x 512), which repeats without a seam, because all noise repeats a whole number of times in it (`app/test/air.test.js`). Each point of the land takes one look at it, moved with the wind. For the car the picture is read back once (`sunAt()`), and counts in `CAR_SUN`. The sun counts as at least 24 degrees high there, and less shade is drawn in the evening: otherwise a whole track would lie in the shade (own choice).

| Weather | Bottom | Height | Sky covered | |
|---|---|---|---|---|
| clear | 1150 m | 1350 m | about 0.4 | heaps, and ice clouds at 9 km |
| overcast | 900 m | 900 m | nearly all | a blanket with thin places |
| rain | 450 m | 1300 m | all | dark, no shade of its own |

Wind: 7 and 3 m/s. The clouds drift but do not change their shape.

## Mist

Haze whose thickness falls with height like that of the air: `a * exp(-b * height)`. The sum along a line of sight is a formula ([Quilez](https://iquilezles.org/articles/fog/)), so a pixel costs a few lines and one look at the noise that makes it patchy. It comes on top of the fog that grows with distance. The bottom is the low end of the track's ground (without the lowest 4% of it), for endless ground that of the 2.2 km around the truck, followed slowly. Over level ground the layer is about 9 m deep, in hills up to 80 m, so that valleys fill and ridges stand out. The first 50 m stay clear. How much there is in which weather is our own choice (`mistOf()`).

Towards the sun mist glows (`uMistSun`). The sky, the land, trees and cars have it; smoke, spray and water only the old fog.

Also changed: the haze at dusk is lighter, it stood as a dark wall in front of the red sky.

## Cost

Time for a picture on the software renderer (640 x 360, median, before and after; Dec 29). It swings by a few percent from run to run. **Not measured on a phone.**

| Place | Before | After |
|---|---|---|
| Spa, golden | 226 ms | 241 ms (+7%) |
| Zandvoort, clear, the most open view | 188 ms | 203 ms (+8%) |
| Zandvoort, overcast | 181 ms | 207 ms (+14%) |

With both settings off it is the same as before. Memory of the graphics card: about 10 MB more (worked out, not measured).

After a change: `node --test app/test/air.test.js app/test/shader-numbers.test.js`, then look at day, golden, dusk, night, overcast and rain.
