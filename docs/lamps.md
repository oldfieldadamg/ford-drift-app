# The lamps of the cars

Adam, Dec 29: "Double check light patterns on all vehicles for running lights and brake lights - pay attention to raptor because of the grill lights as well."

## How it works

- What shines is a part of its own in each car's file: `lamps` (`lamps_pop` on the lids of pop-up headlights, `lampsfar` for the simple shape of the small copies). It lies 3 mm in front of the lens. The material number of its points is its **job** (`app/src/core/lamp-jobs.js`).
- `lampLevels()` there says how bright each job is. A job that is off is not drawn, and one sees the unlit lens of the model.
- The player's car: `kinds.lamps` in `render/materials.js`. Opponents: `render/others.js`, the same jobs on the small copies. Parked cars have all lamps off.
- The lights are on at night, at dusk, in low evening sun and in rain (`lampPower()` in `world/weather.js`). By day they are off, tail lamps too, as on American cars with daytime running lights.
- Accessories, trailers and the player's own cars have the simple lamps from before (LIGHT and TAIL).

| Job | Shines |
|---|---|
| BEAM | with the lights |
| TAIL | dim with the lights, bright on braking |
| STOP | only on braking (third brake light, lamps of the 911) |
| DAY | always, dimmer with the lights on |
| MARK | with the lights, no change on braking (side markers, parking lights) |
| BACK | in reverse |
| DUAL | white by day, amber with the lights (the C of the Raptor R) |
| RAIN | F1 car: with the lights, blinks while the car slows down |

LID and POD are no lamps: in the small copies they are the painted lid and the dark housing of pop-up headlights as they stand when raised, and come and go with the lights.

A lens on a lid faces the ground while it is shut, so `tools/lamps.mjs` works out its front in the raised position. Without that, part of the light lay behind the glass (Adam, Dec 29: "funny clipping or issues with the headlight lower section"). While a lid is shut, `render/car.js` does not draw its lens: it showed as a white strip above the bumper.

Which lamp of which car has which job, and its light: `tools/lamps/cars.mjs`. `node tools/lamps.mjs [id]` puts them into the files (6 s for all cars, `--list` shows what each line finds); `tools/car-shade.mjs` calls it by itself. Then `python3 tools/squeeze.py <id>`. Pictures: `node tools/lamp-shots.mjs <folder> --next=test-lamps <id>`. A car takes at most 1,200 triangles for its lamps, a small copy 700, its simple shape 160.

A new car needs an entry in `cars.mjs`. `app/test/lamps.test.js` fails without one.

## What was wrong

- By day no car had any light at the front, and opponents had their headlights on in the sun.
- Raptor R: grille, fender and roof lamps never came on.
- Third brake lights, reflectors and side markers acted as tail lamps on the Bronco, Mach 1, GTD, GT500, Ford GT and both 911s.
- Dark Horse, Mach 1 and GT3 RS had no headlights at night.
- Turn signals glowed all the time on the Silvia, GT500, GT40, BMW and both AE86s. The AE86's reverse lamp was red. The F1 car had a brake light.

## How the real cars do it

- **Raptor R (2024 on).** By day only the C of the headlights, white ([owners](https://www.fordraptorforum.com/threads/91948/)). With the lights the C turns amber, and so do the three lamps in the grille and those in the fenders; the two projectors are white ([photos](https://fordauthority.com/2023/10/2024-ford-f-150-raptor-r-live-photo-gallery/), [film](https://www.youtube.com/watch?v=wQk8N5qstq0)). Trucks over 80 inches (2.03 m) wide need such marker lights: three in the middle, front and back, and one at each side ([49 CFR 571.108](https://www.ecfr.gov/current/title-49/section-571.108)). Behind the cab three red ones with the lights, and the brake light between them ([owners](https://www.fordraptorforum.com/threads/107076/)).
- **Bronco.** Ring and bar by day; two LED lamps inside with the lights; brake light on the tailgate above the spare wheel.
- **Dark Horse, GTD.** Three bars by day, a projector under each with the lights. The Dark Horse SC's bars are amber, as in all of Ford's photos of it, and shaped with its body (`tools/dark-horse/lamp.mjs`). **Mach 1, GT500.** Three slanted bars, one projector, amber lamp in the bumper.
- **Ford GT.** LED outline by day, two lamps inside. **Corvette C8.** The hockey stick by day.
- **911 (992).** Four points by day. The strip across the back is a tail light only: on braking the lamps below it and the third brake light come on.
- **BMW E34.** Tail and brake light are two chambers of the same lamp.
- **GT40, Silvia, AE86s, cartoon car.** No daytime light. One red lamp for both, brighter on braking.
- **F1 2026.** No brake light. The rear light is on in rain and flashes while the car harvests energy ([formula1.com](https://www.formula1.com), "What do the new lights on F1 cars mean?"). Here it blinks while braking, which is when most is harvested.

## Our own choices

- 3 blinks a second on the F1 car; the brightness of every job (what looks right beside the paint, not candela).
- GT3 RS: the red strips in the bumper stay dark, as reflectors. Turbo S: fender lamps amber, as sold in America. GTD: daytime light white.
- Silvia: outer lamps are the low beam, corner lamps amber parking lights. AE86: corner lamps as markers. BEAMS coupe: the clear part of the bumper lamp is the parking light.
- Turn signals and high beam are not in the game.
- Bent panels (crash damage) do not take the lamps along: they are a mesh of their own.

After a change: `node --test app/test/lamps.test.js app/test/render.test.js app/test/car-shade.test.js`, then pictures by day, at night and braking.
