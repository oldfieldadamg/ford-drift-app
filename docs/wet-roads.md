# Wet roads

In rain, asphalt and concrete mirror what stands around them: puddles sharply, with rings of rain drops, damp asphalt smeared out. Setting `puddles` (View, "Reflections on wet roads"), also off without "Detailed surfaces".

## How it works

Nothing is drawn twice. `render/glow.js` `keep()` copies each finished picture and makes a small, blurred version of it. In the next picture every wet pixel (`world/wet.js`) follows its mirrored line of sight for a distance and looks up what was seen there.

- **Distance:** everything is taken to be 41 m away (`FAR`), about right for trees beside a road. The player's car is a box with soft edges, hit where it stands and looked up where it stood one picture earlier (`mirrorCar`); without that its reflection lags behind it at speed.
- **Outside the picture** nothing is known: the edge of the picture is used, very blurred. So a tall tree whose top is cut off is mirrored only up to there.
- **Puddles** lie where two large patterns of the ground agree (`pool` in `world/surface.js`). They are only drawn, no tyre feels them.
- **The angle** counts less than for real water (3.5 in place of 5 in the exponent), because the camera looks down on the road and little would be left.

Strada mirrors the road by drawing the scene a second time from below into a small picture. That also shows what the camera cannot see, but costs draws, which we have few of on the mountain roads.

## What it costs

640 x 360, as a phone gets it, software renderer, middle of the places, rain, milliseconds per picture with and without: Haruna 247 and 239 (3%), Tsukuba 195 and 178 (9%, more road in view). Dry weather: nothing.

After a change: `node --test app/test/wet.test.js`, then look at rain in pictures.
