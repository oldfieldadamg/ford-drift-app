# Tyre smoke

Adam, Dec 29, 2026: "the smoke seems make the rear of the car look like it floats, study drifting and how the smoke billows, and get as close as you can". Pictures and films: project files `drift-smoke/`.

## Why the rear looked like it floated

Up to 6.8 a puff was a flat square that faces the camera, 6 to 12 units large, born 2 units above the road and drawn three wheel radii nearer than it was. So half of it was painted over the road in front of and below the tyre: white where the dark line between tyre and road has to be. An eye takes the lowest dark edge for the place where a car stands, and that edge was gone.

## What real smoke does

Watched: a burnout filmed at 1,000 pictures a second, drone chases of Formula Drift, "Drifting" by High Resolution Database (Wikimedia Commons, CC BY 3.0) and about 20 photos from Wikimedia Commons.

- The tyre and the patch it stands on stay visible and dark. Smoke leaves behind the patch, thrown out by the tread and pulled along by the car, and fills the back of the wheel arch.
- Its lower edge is the road, a flat line. It throws a soft shade on it.
- Within a car's length it is as high as the bumper, then as the roof, later one to three cars high. It stays where it was made while the car leaves.
- It comes in gusts, dense near the car, with grey troughs between white domes. As it ages the edges fray, and it hangs for seconds.
- Thin smoke over dark ground is bluish, thick smoke is white: the droplets are smaller than a wave of light and scatter blue most.

## How the game does it

`physics/smoke.js` says how much, where and how it moves, `render/smoke.js` draws it. Dust, spray and splashes use the same drawing with their old movement.

- **How much** follows the speed at which the rubber slides over the road, for each wheel: `slidesOf()`. The rear wheels in Drift; in the other asphalt modes the wheels of `road.js` that rub off enough (`c.feel.rub`). A tyre takes 0.18 s to begin and 0.35 s to stop. On a wet road there is 40% of it.
- **Movement** is a formula of age, not of steps (`smokeAt`): thrown out by the tread, stopped by the air, rising at 0.5 m/s. So a replay shows the same smoke. `recording.js` keeps the start of each puff.
- **A puff is a ball of mist**, not a square. For each point of the picture the shader works out how far the line of sight runs through the ball, and ends that way at the road, with its slope, and at the car. What is left makes it as thick as mist of that depth is (Beer-Lambert). Nothing can be drawn below the road any more.
- **Billows**: a 256 x 256 picture of domes on domes, made in the first seconds of a run (`billows()`, no download), two layers of it sliding over each other.
- **Light**: sun, sky and ground on the domes, shade of the smoke between a puff and the sun, thin edges that light up against the sun, a dark spot on the road under each puff.
- Drawn from far to near. Puffs around the eye are left out.
- At most 520 puffs in the air, with those of the lead car in Tandem (`most`).

## Own choices, not measured

All numbers in `SMOKE` and the sizes in `smokeSize()` were set by eye beside the films. No source gives density or droplet size for a drift. Two are not real: smoke between the camera and the car is thinner (down to 30%), so that Close Chase still sees the car, and it is gone after 1.5 to 4.5 s, while real smoke hangs longer.

v4.8's recordings (`as48`) and dirt keep the old puffs.

## Cost

Software renderer, 960 x 540, one picture in a long slide, with and without smoke: chase 297 and 268 ms (old smoke 293), close chase 307 and 261 (old 325), drone 303 and 261 (old 310). With the camera inside the cloud, which no driving camera is unless you follow the lead car through its smoke: 471 (old 324). Own code 0.4 ms a picture. Not measured on a phone.

## Looking at it

`node tools/smoke-shots.mjs <folder>` takes the same moments of a simulated drift from any build, as pictures, films or times. Its first lines say how.

After a change: `node --test app/test/smoke.test.js app/test/cover.test.js app/test/scrape.test.js app/test/rebuild.test.js app/test/replay-film.test.js app/test/shader-numbers.test.js`, then `tools/smoke-shots.mjs` by day, at night and in rain, and `node tools/drive-next.mjs replay`.
