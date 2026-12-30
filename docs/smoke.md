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

- **How much** follows the heat of each tread: load, sliding speed, width, pressure and the engine's power, see below. On a wet road there is 40% of it.
- **Movement** is a formula of age, not of steps (`smokeAt`): thrown out by the tread, stopped by the air, rising at 0.5 m/s. So a replay shows the same smoke. `recording.js` keeps the start of each puff.
- **A puff is a ball of mist**, not a square. For each point of the picture the shader works out how far the line of sight runs through the ball, and ends that way at the road, with its slope, and at the car. What is left makes it as thick as mist of that depth is (Beer-Lambert). Nothing can be drawn below the road any more.
- **Billows**: a 256 x 256 picture of domes on domes, made in the first seconds of a run (`billows()`, no download), two layers of it sliding over each other.
- **Light**: sun, sky and ground on the domes, shade of the smoke between a puff and the sun, thin edges that light up against the sun, a dark spot on the road under each puff.
- Drawn from far to near. Puffs around the eye are left out.
- At most 520 puffs in the air, with those of the lead car in Tandem (`most`).

## Width, load and horsepower

Adam, Dec 29, 2026: "Study how smoke varies with section width, tire loading and horsepower and make adjustments". Before, only the sliding speed counted, so every car made the same smoke.

What was found:

- Rubber starts to break down at about 200 °C, and what is above that is what becomes smoke. Studies of aircraft tyres at touchdown work it out as a thick body whose surface is heated by friction ([1](https://doi.org/10.1007/s42405-024-00723-7), [2](https://doi.org/10.1007/s13272-024-00729-7)).
- The tread as a whole is far cooler: 93 to 121 °C in a drift (Tire Technology International, on drift tyres). The 200 °C are only reached in the skin of the patch, for the few milliseconds that it is on the road, on top of the heat of the tread.
- Stanford's drifting car (526 hp) had its rear tyres measured in long drifts: half of the rubbing heats the tyre, the rear pair stores 4.905 kJ and gives off 0.762 kW for each degree, so it takes 6.4 s to warm up, and friction falls by 0.004 for each degree ([arXiv 2407.12989](https://arxiv.org/abs/2407.12989)).
- Tread rubber: 1100 kg/m³, 1560 J/kgK, 0.303 W/mK (a paper on flash temperatures, Loughborough University repository, no. 9224234).
- Drifters say the same from practice: wheel speed and compound count most, narrower tyres and more pressure smoke sooner, power keeps it going.

The equations, for each of the four tyres (`rubbed()`, numbers in `HEAT`):

| | |
|---|---|
| Rubbing | P = μ N v, with μ = 1.07 − 0.004 T. N: load on this wheel, v: speed of the tread over the road. Outside Drift the force that `road.js` found |
| Whole tread | C dT/dt = 0.5 P + 0.01 N w − K (T − 25). C = 2450 J/K and K = 381 W/K for a tread 275 mm wide and 690 mm tall, in proportion to width and height of others. w: speed of the tread around the wheel |
| Contact patch | long = N / (pressure × 0.85 width). A piece of rubber is on the road for t = long / w |
| Skin | ΔT = 2 q √(t / π) / √(k ρ c), with q = 0.5 μ v pressure / 0.7, the heat for each m² of rubber |
| Smoke | P × (T + ΔT − 200) / 200, between 0 and all of P |
| Energy | all four tyres together rub no more than 85% of the engine's power and what the car loses in speed and height (`powered()`) |

What follows from it:

- **Load**: more rubbing in proportion, a longer patch that heats its rubber for longer, and a hotter tread. So the outer rear tyre makes most of the smoke, and heavy cars more than light ones.
- **Width**: the same load on a wider tyre has a shorter patch and more rubber to warm: it starts later and stays cooler. A narrow one smokes sooner. The smoke leaves over the whole width, so a wide tyre makes a broad sheet and a narrow one a thin jet.
- **Horsepower**: only the energy law. Drift helps weak cars to keep their wheels spinning (`dFloor` in `tyres-sim.js`), more than their engines could, and that help makes no smoke.

One tyre of a pair that slides at 13 m/s for 10 s (28 m/s at the tread, 5,000 N, 275 mm, 32 psi, 500 hp; the average of those 10 s), and in the last column a wheelspin of 16.5 m/s:

| Width | smoke, kW | Load | smoke, kW | Power | slides at, m/s | smoke, kW |
|---|---|---|---|---|---|---|
| 195 mm | 11.4 | 2,500 N | 0 | 120 hp | 10.9 | 0 |
| 235 mm | 8.1 | 3,500 N | 0 | 200 hp | 16.5 | 12.6 |
| 275 mm | 5.2 | 5,000 N | 5.2 | 300 hp | 16.5 | 12.9 |
| 315 mm | 2.7 | 6,500 N | 13.0 | 500 hp | 16.5 | 13.0 |
| 355 mm | 0.4 | 8,000 N | 21.5 | 800 hp | 16.5 | 13.1 |

More power than the slide needs changes nothing: a strong car smokes more because it can keep its wheels faster, wear wider tyres and weigh more.

The game's cars in Drift, two laps of Dearborn Depot with the same simulated driver, while they slide by more than 22°. Load: on the outer rear tyre. Smoke: thickness of both rear tyres together, 1 is one tyre's full smoke.

| Car | Power | Rear tyres | Load | Hotter tread, average (most) | Smoke |
|---|---|---|---|---|---|
| AE86 | 118 hp | 195 mm | 4,200 N | 76 (92) °C | 0.7 |
| Silvia S13 | 202 hp | 205 mm | 5,850 N | 88 (102) °C | 1.1 |
| BMW 525i | 189 hp | 205 mm | 7,800 N | 93 (110) °C | 1.4 |
| Mach 1 | 480 hp | 275 mm | 7,900 N | 96 (110) °C | 1.8 |
| Dark Horse SC | 795 hp | 305 mm | 8,450 N | 97 (110) °C | 1.9 |
| Corvette C8 | 495 hp | 305 mm | 8,500 N | 100 (113) °C | 2.0 |
| Mustang GTD | 815 hp | 345 mm | 8,700 N | 94 (106) °C | 2.0 |

The table is from 6.9, where every car held 1.8 g. With the real grip of 7.0 a floored slide on an open pad heats the hotter tread to 93 to 124 °C and smokes as much as before (thickness, before and now, each car in a slide of 35 to 50 degrees: AE86 1.1 and 1.0, BEAMS coupe 0.8 and 1.2, Corvette 2.7 and 2.4, Dark Horse SC 2.8 and 3.0, GTD 3.1 and 3.6). At part gas and at the lower speeds of real grip there is less: the simulated driver of the table, who lifts in most bends, leaves about 40% of it, and the AE86 hardly any.

## Own choices, not measured

All numbers in `SMOKE` and the sizes in `smokeSize()` were set by eye beside the films, also how many kW make smoke of thickness 1 (`full`, `curve`). In `HEAT` these are estimates: 200 °C more until all of the rubbing goes into smoke, the share of rubber in the patch (0.7), 60 °C at the start of a run, 0.12 s under a locked wheel, 85% of the engine's power at the wheels. The temperatures change the smoke only, not the grip. No source gives density or droplet size for a drift. Two are not real: smoke between the camera and the car is thinner (down to 30%), so that Close Chase still sees the car, and it is gone after 1.5 to 4.5 s, while real smoke hangs longer.

v4.8's recordings (`as48`) and dirt keep the old puffs.

## Cost

Software renderer, 960 x 540, one picture in a long slide, with and without smoke: chase 297 and 268 ms (old smoke 293), close chase 307 and 261 (old 325), drone 303 and 261 (old 310). With the camera inside the cloud, which no driving camera is unless you follow the lead car through its smoke: 471 (old 324). Own code 0.4 ms a picture. Not measured on a phone.

With the heat of each tyre (same machine, another day, the GTD, which smokes most, in its longest slide), before and after: chase 376 and 400 ms, close chase 376 and 432, drone 356 and 417. Weaker cars have far fewer puffs than before: an AE86 107 instead of 300 at the same moment.

### Behind another car, through its smoke

The most expensive place: the smoke of two cars fills the picture, 3 layers over all of it from the chase camera and 4 to 6 from close chase. `tools/smoke-shots.mjs ... --mode=tandem --follow=0.9 --cost` measures it (960 x 540, software renderer, in ms: 14 and 22 s into the run):

| | chase, 14 s | close, 14 s | chase, 22 s | close, 22 s |
|---|---|---|---|---|
| Without smoke | 269 | 278 | 337 | 315 |
| Smoke adds, before | 122 | 177 | 131 | 240 |
| Smoke adds, now | 77 | 122 | 86 | 166 |

So the smoke costs about a third less there and a whole picture takes 10 to 14% less time. What does it, most first:

- **Fewer layers of old smoke** (`FEWER`, `handedOver()` in `render/smoke.js`; own choice). Between 12 and 40% of its age a puff either fades (60% of them) or takes over what the fading ones held. What a line of sight meets adds up in the exponent (`1 - exp(-thick)`), so the sum stays the same. It begins at 300 puffs and is complete at 430: a single car (up to about 270) and most of rain keep every puff, because thin smoke showed gaps.
- Eight corners instead of four: a square around a round puff has a sixth more points, all empty.
- What is cheap and hides most comes first in the shader. The car's hull is only asked by puffs that touch it, the small picture of the cars only where cars are in it (`bounds()` in `render/cover.js`). The picture is the same to the last point, and on the software renderer it hardly helps; a graphics card may gain more.

Same moments before and after (same random numbers), average difference of a point out of 255: 1.6 to 2.2 from the driving cameras, 4.4 from the drone, 0.1 for a single car. From one picture of a film to the next as much changes as before, so nothing flickers. Not measured on a phone. Looked at and left: a smaller picture for the smoke alone (phones already draw only 36% of the points, and edges at walls and cars would need a second depth).

## Looking at it

`node tools/smoke-shots.mjs <folder>` takes the same moments of a simulated drift from any build, as pictures, films or times. Its first lines say how.

After a change: `node --test app/test/smoke.test.js app/test/cover.test.js app/test/scrape.test.js app/test/rebuild.test.js app/test/replay-film.test.js app/test/shader-numbers.test.js`, then `tools/smoke-shots.mjs` by day, at night and in rain, and `node tools/drive-next.mjs replay`.
