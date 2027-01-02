# It's a Car Game

(Until December 2026: Ford Racing Drift App. A fan-made game, not connected with Ford or any other car maker.)

A drift and racing game that runs in your browser, built with three.js (current version: v7.2).

**Play now:** https://oldfieldadamg.github.io/ford-drift-app/. It works on desktop and on phones (touch controls are built in). The version before the rebuild is [still playable](https://oldfieldadamg.github.io/ford-drift-app/Ford_Racing_Drift_App_v4.8.html); that one is a single file you can also download and open from your computer.

## Features

- **Drifting, time attack and racing.** You score drift points on drift courses, mountain roads and your own tracks, run timed laps against your ghost, or race up to 5 AI cars. Difficulty, grid position and the AI's cars are all adjustable.
- **Real tracks.** 12 real circuits at true scale (Suzuka, Spa, Nürburgring, Ebisu, Tsukuba and more). There are also three Japanese mountain passes (touge), Mt. Haruna and both Irohazaka roads, with real elevation, dense forest and guard rails.
- **Track Builder.** Draw a track by hand, trace it from an image or a map, or let auto-trace find the road. You can make loops or A-to-B stages with shortcuts, sculpt hills, place jumps, and choose asphalt, dirt or touge themes. Test drive a track without saving it.
- **Car Workshop.** Import your own cars from 3D models (.glb, .gltf, .obj, .stl). Set their weight, drivetrain (FWD, RWD or AWD), tuning, engine sound and induction, then share them as files or share codes.
- **Online cars.** The cars in this repo's [`cars`](cars/) folder come with the game.
- **Car packs.** Bundle cars (and tracks) into one .zip, for example "Off-Road Car Pack 1". Anyone can install it by dragging the file onto the game, and a newer version replaces the old one.
- **Drag strip and real performance.** A two-lane drag strip with a Christmas tree, reaction times and a timing slip. The lanes are prepped, and a burnout warms the tires for a quicker launch. Cars accelerate like their real-world tests in Drag, Time attack and Race.
- **Tandem drift bot.** Switch on a lead car (your own car in a contrasting color) that drifts the track for you to chase, for x1.5 points while you stay close. If you fall far behind it waits at the start line.
- **Easy drifting.** Drift starts on a drift set-up: angle kit, welded differential and counter-steer help. The drive mode of each car is one switch under GARAGE, Tuning.
- **Tuning and looks.** Real parts with their real prices, all free to fit, and the settings that each one opens on a real car: springs, bars, alignment, differential, pressures, gears. There are also paint, stripes, wheels and tires.
- **Cameras.** Chase, close chase and a cockpit view, and for trucks one that turns around them. The cockpit has a working steering wheel, live gauges, live mirrors and swinging dice, with left- or right-hand drive. Cars whose 3D model has its own interior (like the Ford GT) use it instead: you sit in the model's real driver's seat behind its own dashboard, with its steering wheel turning and clear glass. This is detected by itself for any car you import or add to the cars folder. Formula cars get an open cockpit with the readouts on the steering wheel.
- **Rollovers.** A hard sideways crash, a high-speed slide onto grass or a sideways jump landing can put a car on two wheels or roll it over. Trucks and SUVs tip most easily. Once it settles, it rights itself and you drive on.
- **Living world.** Animated crowds, swaying trees, flags, birds, a TV helicopter, weather (rain, dusk, night) and trackside objects you can knock over.
- **Plays on phones.** Tilt steering by default, with a level horizon (or a thumb stick or arrow buttons). Gas and brake on the right; handbrake and clutch on the left. Install it to your Home Screen to play full screen with no browser bars.
- **Clutch kick.** Hold the clutch (Q, LB or the touch button) with the gas to rev, then let go to break the rear loose. It's the way to get low-power cars sideways.
- **Radio.** Songs placed in this repo's [`music`](music/) folder play in the game like a radio station, with a "now playing" card showing each song's title, artist and cover art. See [music/README.md](music/README.md).
- **Extras.** An original chiptune eurobeat soundtrack, judged zones on Formula Drift courses, off-road trick scoring, local leaderboards, a minimap that follows you on big tracks, and a reset-to-track button.

Saves, ghosts and custom cars are stored in your browser (localStorage / IndexedDB), not in this repo. Older builds are in the commit history, and v2.1 to v2.6 are also tagged.

## Adding cars to the game

Open a 3D model or a car file in the Car Workshop to play with it yourself. For everybody, a car file in [`cars`](cars/) has to be built into the game: `node tools/export-cars.mjs <id>`, a name in `app/src/core/choose.js`, and `npm run build`. v4.8 still loads the folder by itself. See [cars/README.md](cars/README.md).

## Repository layout

| Path | What it is |
|---|---|
| `app/` | The source of the game. `npm run build` makes the two below. |
| `index.html`, `next/` | The built game, which GitHub Pages serves. Not edited by hand. |
| `Ford_Racing_Drift_App_v4.8.html` | The version before the rebuild, still playable. |
| `music/` | Songs for the in-game radio. |
| `cars/` | Car files (`.drcar.json`) and packs (`.zip`). v4.8 loads them by itself; for v5.0 they are built in. |
| `manifest.webmanifest`, `icon-*.png` | Lets phones install the game to the Home Screen and run it full screen. |
| `tools/perf-regression.js`, `PERFORMANCE.md` | Checks the cars' in-game 0-60, 0-100, quarter mile and top speed against published figures. |
| `cars/index.json` | Optional car list, only used when the game is hosted somewhere other than GitHub Pages. |

## Changelog

### v7.2: Real grip, a prepped strip, USAIR and Grange

- **USAIR Motorsports Raceway** (Shawano, Wisconsin), traced in a laser scan: five courses and the skid pad, each both ways, on one card (`docs/usair.md`).
- **Grange Motor Circuit** (Apple Valley, California): the main track, two loops and the skid pad, each both ways (`docs/grange.md`).
- **Drag Strip:** prepped lanes, tires with a temperature, burnouts in the water box, a gas slider with a plain brake pedal on phones, and a rival that is up to 10% slower than its best (`docs/drag-strip.md`).
- **Real grip outside Drift:** corners and stops as in the road tests. One drive mode for asphalt, Grip, in place of Sport / Track, Stock and Drag; only tires and parts change the grip. Lap and stage times on asphalt and the online boards start over.
- **Simpler:** picture quality is Auto, High or Low. Gone are credits, nitrous, made-up sliders, lap clocks in Drift, the HIGH and TOP-DOWN cameras, Drift on nine race circuits (Practice still drifts there), Fairlane, Ridge Run, the MotorLand open pad and the Cartoon car.
- **One GARAGE:** Cars, Paint, Wheels, Parts, Tuning and Driver in one place instead of GARAGE, SHOP and SETUP. Tuning is one list, a missing part is fitted from it, and on a phone held upright the menu slides up (`docs/garage-menu.md`).
- **Ackermann:** both front wheels from above over the slider, which starts at the car's stock value.
- **Stock buttons and lower cars:** every tire and suspension slider goes back to stock with one tap, ride height goes to -50 mm or lower, and parts that lower a car show on it.
- **Wheels:** Work Equip 01, 03 and 40 and SSR Longchamp XR-4, different wheels front and rear, lips in their real finishes with polished ones as mirrors, no wheel smaller than stock, and only sizes that clear brakes and suspension, with spacers where small cars need them. Our own made-up styles are gone, saves that had one get the car's stock wheels (`docs/wheels.md`).
- **Film look:** softer colors (setting Film colors), evening skies that are bright on the sun's side only, uneven road shine, headlights that show in rain and mist, smoke lit by the lamps, spokes that blur at speed (`docs/film-look.md`).
- **Judged zones** only on Formula Drift's courses, Irwindale Speedway and Road Atlanta (in Practice); best drift scores on the other tracks start over (`docs/drift-zones.md`).
- **Two sliders in Drift:** the setting Separate brake slider works in every mode.
- **Ghost on or off:** off in Drift and Tandem unless you turn it on, on the DRIVE page or in the pause menu, also in the middle of a run. The other game types keep theirs, with a switch of its own.
- **Grab with the mouse:** on a computer, rows of tracks and cars scroll when you pull them with the mouse. A click still picks.
- **Other cars:** the cars of opponents, tandem partners and ghosts are made anew, with whole panels, round tires, real windows and lamps in the right places.
- **Close Chase:** on tracks with hills the camera no longer cuts off the back of the car, on computers and on phones held sideways. It rises over a bank and tilts down in place of moving in.
- **American spelling** in everything a player reads, tires above all (`app/test/spelling.test.js`).
- **Differential:** a type (1-way, 1.5-way, 2-way, locked) and two sliders, lock on the gas and preload, in place of three sliders ("Differential: a type and two sliders" in `docs/suspension.md`).
- **Chase your own lap:** KEEP A LAP in the pause menu of Drift keeps a lap, which then leads in Tandem as a real car ("Your own lap as the lead car" in `docs/tandem.md`).
- **Ford GT cabin:** the 2017 Ford GT has a cabin of its own, made from 31 photos of the real car (`docs/ford-gt-cabin.md`).
- **Quieter radio:** eurobeat only on the downhill touge (Mt. Haruna, Irohazaka downhill), jazz-rock and funk everywhere else, no country. While driving, all songs are equally loud, 12 dB below an engine at full gas. Switch: Music in the background, under RADIO and under Settings, Sound.
- **Camera in tight drifts:** the chase cameras stay behind the car and no longer swing to its side at 15 mph.
- **Tighter drifts:** the counter-steer help no longer steers a tight drift open. At 80 and 90% help the AE86 BEAMS holds a circle of 3.1 to 3.5 m instead of 6.2 to 6.7 ("Tight drifts" in `docs/suspension.md`).
- **AE86 BEAMS:** redline at 8,200 rpm.
- **Endless modes:** ground and trails come from a worker, and the ground is in small buffers, for the frame rate in the Rockies (`docs/endless.md`).
- **The F1 car** is out of Drift and tandem. It keeps Race, Time trial, Cruise, Practice and the Drag Strip.
- The banner over the start, the long signs on pit buildings, towers and grandstands, and the flags beside the tracks carry the game's name in place of Ford Racing. The road car on the start page is filmed again, with the new banner, spectators and a driver.

### v7.1: Tandem and the driver

- **MotorLand SP**, the real course from laser heights and aerial photos, now the track that Drift starts on (`docs/motorland.md`).
- **Tandem as lead or as chase car.** The other car is driven only by steering and pedals, on the same physics as the player's (`docs/tandem.md`).
- **Judged drift zones** on the line of real competitions, and Irwindale Speedway at night (`docs/drift-zones.md`, `docs/irwindale.md`).
- **Practice without zones**, score or laps.
- **Angle kit.** One switch for everything that makes a car drift, in any game type (`docs/drift-mode.md`), with Ackermann in degrees; without it each car has its factory Ackermann (`docs/suspension.md`).
- **Slip angles.** Shallow slides can be held in Drift, and outside Drift the balance of each car follows its tire widths and weight (`docs/drift-evidence.md`, `docs/suspension.md`).
- **Quicker loading.** Tracks are built faster, and shaders are made before they are first seen.
- **Other cars without stutter.** Opponents, the tandem car and the drag rival are drawn between two steps of the physics, like the player's car.
- **A driver** in every cockpit and behind the windows, with race seating, shifting, and hands that drive differently in Drift (`docs/driver.md`). GARAGE, Driver has the outfit.
- **A steering wheel that may be let go** in Drift: the front tires turn it by their trail, faster than hands can (`docs/suspension.md`). The game no longer helps to turn the car when it changes sides, and cars resist turning as much as real ones do.
- **Nissan Silvia S13:** steering wheel made again after photos from straight ahead.

### v7.0.1: DDC, all of it

- **DDC.** The whole proving ground around the handling track: crossovers, parking lot, the building in the middle, control tower, bridge, skid pads and oval tracks, traced from the USGS laser scan of 2017 (`docs/ddc.md`). Heights and lap are the same as before.
- **Shortcuts.** A lap there that leaves out part of the course does not count in Time trial and Race, and the minimap shows all the asphalt.
- **Track Builder.** START FROM THE DDC TRACK gives the real lap instead of the old, loosely traced one.
- Online boards stay those of 7.0.

### v7.0: Detroit

- **Michigan Central**, twice: the drift course of 2013 to 2015, and the restored station and park at night with its floodlights (`docs/michigan-central.md`).
- **M1 Concourse.** The circuit from laser points, with garages, Event Center and fuel station (`docs/m1-concourse.md`).
- **Woodward Avenue** from 12 to 14 Mile, in the new game type Cruise: traffic, working lights, no clock and no finish (`docs/woodward.md`).
- **The Burn Yard.** A small lot for tight drifting, with containers, trailers and graffiti (`docs/burn-yard.md`).
- **Things break.** What stands beside the tracks bends, splinters, falls or is shoved, on every track, by weight and strength of the real things (`docs/destructible.md`).
- **Crash damage.** Both Dark Horses, the Ford GT and the F-150 Raptor R bend with a soft body of points and beams, compared with NHTSA's crash tests, and drive like it: bent wheels pull, tires go flat, radiator and engine give up. RECOVER or a new run repairs them; Settings, Driving has cosmetic only and off (`docs/crash.md`).
- **People.** 44 scanned characters (Microsoft Rocketbox, MIT) as fans, marshals, photographers, medics and crew, up to 11,600 at Suzuka (`docs/people.md`).
- **Light.** Buildings, walls, bridges and trees cast shadows, worn asphalt shines in low sun, lamps light cars and walls, cities glow at night (`docs/light.md`). Three new settings under View.
- **Real drift grip.** In Drift each car has the grip of its road test and only its engine's push; the counter-steer help follows the slide at every speed like caster ("Grip in Drift" and "Counter-steer help in Drift" in `docs/suspension.md`).
- **Smoke and skid marks.** Smoke from the heat of each tire (load, width, pressure, engine power), marks as wide as the tire (`docs/smoke.md`, "Marks on the road" in `docs/tyres.md`).
- **Factory set-ups.** Springs, alignment, pressures and weights of every car as published, caster, more camber, pressures from 6 to 60 psi, metric or US units (`docs/suspension.md`, `docs/vehicle-specs.md`).
- **Two Dark Horses.** The Dark Horse SC with its own body, and the regular one with 500 hp and a six-speed (`docs/dark-horse.md`).
- **Braking in gear.** The gearbox shifts down only when the engine can take it.
- Online boards start fresh.

### v6.9: Repairs and clouds

- **Steering.** In Drift it rises evenly from 25 to 60 mph (`docs/driver-aids.md`, `node tools/steering.mjs`), and outside Drift cars turn about as tight at low speed as their makers say.
- **Truck tires** as stiff as Rhyne's formula says, and soft ground that no longer kicks a sliding tire (`docs/tyres.md`, `docs/soft-ground.md`).
- **Racing line.** It no longer counts downforce twice in dips.
- **Slow motion after a run** stays even to its end.
- **Steady view upright.** With the phone upright the close camera keeps one distance instead of moving in and out with the tilt.
- **Off-road park.** No more holes to the sky in the far cliffs of the Rockies.
- **Phone test.** Settings, Developer, or `?phonetest`: one tap measures how smoothly the game runs.
- **Clouds with depth.** They drift, are lit by the sun, and their shade moves over land and cars (`docs/clouds.md`).
- **Mist in low places**, and lighter haze at dusk. Both can be switched off under Settings, View.
- Online boards start fresh.

### v6.8: Rockies, wildlife and lamps

- **Endless Rockies.** Mountains to roam without a finish: trails that part at junctions, mines, passes, lookouts, and caves and tunnels to drive through (`docs/endless.md`).
- **Rocky Mountains in the off-road park.** Four trails on the laser heights of Black Bear Pass above Telluride, with creeks, waterfalls, spruce and aspen (`docs/offroad-park.md`).
- **Wildlife off-road.** Deer, squirrels and red-tailed hawks, each where it lives, in the background and out of the way of every vehicle (`docs/wildlife.md`).
- **Lamps.** Daytime, head, tail, brake, marker and reverse lamps of all 17 cars as on the real ones (`docs/lamps.md`); the AE86 BEAMS coupe's headlights shine down to their lower edge.
- **Scenery further ahead.** Off-road, trees, rocks and logs are drawn further where the camera looks and fade in.
- **Parked trucks in the off-road park.** They can be seen again: since 5.9 they were solid but invisible. The Snow Lab's truck and cabin stand on level ground.
- **Parked trucks in the off-road park.** They can be seen again: since 5.9 they were solid but invisible. The Snow Lab's truck and cabin stand on level ground.
- Online boards start fresh.

### v6.7: On-road and off-road

- **It's a Car Game.** The game has a new name for now. Address, saves, car files and shared tracks stay as they are.
- **Two halves.** The start screen is cut in two: a Ford GT on a race track and a Raptor R with its accessories on a boulder. Tap one to see it in color, again to go in. Each half has its own cars, tracks and pages in its own colors.
- **Fewer game types.** On-road: Drift, Race, Time trial, Practice. Off-road: Race, Free roam, Practice. The Drag Strip is a track in Race, a tandem lead car is an opponent in Drift, and Practice has no clock.
- **Calmer pages.** Lighter type, thinner frames, pictures of the cars on DRIVE.
- **AE86 BEAMS coupe.** A new car: 1987 Trueno coupe, 2.0 L 3S-GE with throttle bodies, six-speed (`docs/ae86-beams.md`).
- **Garage.** Cars come up quicker: shaders are kept from car to car, model and picture are fetched together, and the next two cars of the list ahead.
- **Slow motion after a run.** The camera follows the car smoothly instead of in small steps.
- **Sound.** Music and engine come back after the app was in the background or a call came in; the lobby has nine new smooth jazz songs by Kevin MacLeod (CC BY 4.0, `music/CREDITS.md`) and starts with one that was not among the last ones.
- Online boards start fresh.

### v6.6: Adventure trailer and more for the trucks

- **Adventure trailer.** A square-drop camper that the Bronco and the Raptor R really tow, with weight, ball joint, springs and brakes of the real one (`docs/trailer.md`).
- **Truck accessories.** Snorkels and racks made again beside photos; awning, boxes, cans, jack, shovel, ladder, lamps and flag came on top (`docs/accessories.md`). MAKE CAMP unfolds tent and awning.
- **Mustang GTD, Mach 1 and Bronco.** Made again from their files with far more detail outside and full cabins; size, wheels and driving stay the same (`docs/file-cars.md`).
- **Low range.** The engine gives its published power at high revs, no more, and there is ABS in high range where the crawling model drives (`docs/low-range.md`).
- **Drift.** Counter-steer help no longer adds to the player's own steering in gentle turns between 10 and 40 mph.
- Online boards start fresh.

### v6.5: Endless Dunes and Endless Trail

- **Endless Dunes and Endless Trail.** Ground made ahead of the truck, new for every run, for the Bronco and the Raptor R; distance, average speed, flips and airtime count (`docs/endless.md`).
- **Tree trunks.** Trees near the car had no trunk on any track with grown trees, but still stopped it. They are drawn now, and trees in the off-road park keep their detail about twice as far (`docs/forest.md`).
- **Trails.** Clear edges, two worn wheel tracks and brown mile signs, in the off-road park and on the Endless Trail (`docs/offroad-park.md`).
- **Moving camera.** The slow shots behind the start screen move visibly, and they, the garage, the shop's lift and the shots around a run also move on devices set to reduce motion; a switch under Settings, View, stops the camera in the menus.
- **Drift.** Small steering moves while pulling away turn the car a little instead of into a spin; full steering is as before.
- Online boards start fresh.

### v6.4: Nissan Silvia S13, new tires, truck accessories, and Timber Ridge

- **Nissan Silvia S13.** The K's of 1992 with cabin, dials, gears, performance, engine sound and parts of the real one (`docs/silvia-s13.md`).
- **New tires.** A mud-terrain for the trucks in the SHOP, treads and sidewalls of their own for the RE-71RS and A055 (`docs/tyres.md`).
- **Off-road accessories.** Ten parts for the Bronco and the Raptor R, each one shape that follows the truck, with a winch that works (`docs/accessories.md`).
- **Timber Ridge.** The off-road park grows by 800 m to the east: the Wagon Road through the woods with logs, roots, mud and two trees to squeeze between, Cedar Creek down a stream bed of boulders, Snowline up to a pass, Backside down again, and a Snow Lab with ice, packed snow and 8 to 32 inches of fresh snow. The ground is laser-measured around the Naches Trail in Washington (U.S. Geological Survey, public domain), snow follows tests of the U.S. Army's Cold Regions lab (`docs/offroad-park.md`, `docs/snow.md`).
- **Tire sizes count.** Height, width and weight of a size change gears, grip and acceleration; cars on their own size drive as before (`docs/wheel-sizes.md`).
- Online boards start fresh.

### v6.3: Slow shots before and after a run, and better controls on every device

- **Race start and finish.** Slow shots of the car and the track before a run, its last seconds in slow motion with the result after it (`docs/race-start-and-finish.md`). Settings, View turns them off.
- **GT40 cabin.** Made again after 14 photos of real ones, with fine surfaces, shadows inside and windows that mirror (`docs/gt40.md`).
- **RedCow Racing.** A second livery for the F1 car (`docs/car-look.md`).
- **Controls on every device.** A turned phone waits for the first touch; handbrake and clutch stand beside the pedals with drag and arrow steering, and a mark shows where a drag began; touch controls make room for keys, a mouse or a controller; R has to be held to restart; lists and START work by controller and keys; the song card stays clear of the car; more room for tracks on a phone held sideways; menus grow with the screen (setting "Size of the menus").
- The look of the mountain roads and of the off-road park is loaded with those tracks, which keeps the start download under its limit.
- Online boards start fresh.

### v6.2: Four new cars, a parts shop and real grip on dirt

- **Four new cars.** Ford GT40 (1968, Gulf), Mustang Shelby GT500, Porsche 911 Turbo S and BMW 525i (E34), with cabins, working gauges, gears, performance and parts of the real ones and simulated engines (`docs/gt40.md`, `docs/gt500.md`, `docs/porsche-turbo.md`, `docs/bmw-525i.md`). The F1 car has its livery as a sharp picture.
- **Parts shop.** SHOP has real parts for each car, with source or what is estimated, and shows what each does before you fit it (`docs/parts.md`). Old upgrades in levels are paid back in credits.
- **Setup.** TUNING is SETUP: five simple settings, or every slider that the fitted parts open, with a silent test drive before and after. Free build opens them all and stays off the online boards.
- **Tuner shop.** The car stands in a workshop on GARAGE, SHOP, SETUP and the Workshop, with a lift that raises it (`docs/tuner-shop.md`).
- **Cars in a new light.** Reflections of the real track, shade in the gaps, lamps with lenses, glossier windows, straighter panel gaps (`docs/car-look.md`).
- **Brake and tap.** On phones every button works while another finger holds a pedal or steers.
- **Real grip on dirt.** 0.68 in high range too, for opponents as well, plus the push of earth that piles up in front of a tire sliding sideways (`docs/soft-ground.md`). Lap and stage times on dirt start again; the old ones stay in the save, unused.
- Online boards start fresh.

### v6.1: Real circuits, regional scenery and real wheels

- The 12 real circuits and the Dearborn handling course are built from map, laser and tree-height data: real length, climbs, banking, width, woods, buildings, stands and gravel. Spa climbs 102 m, and the road crosses itself on a bridge at Suzuka. How exact they are: `docs/real-circuits.md`.
- Every region has its own trees, scenery, asphalt, grass and gravel (`docs/trees.md`, `docs/own-scenery.md`).
- Grown trees with shade on every track, sun rays, wet roads that mirror and a sense of speed (`docs/forest.md`, `docs/wet-roads.md`, `docs/speed.md`). On phones the game draws fewer pixels and puts a sharp picture together (`docs/rebuilt-picture.md`).
- Wheels of real makers with their real sizes and offsets, tires with raised letters (`docs/wheels.md`), and real gears and power checked against one list (`docs/vehicle-specs.md`).
- Laps of the real circuits are different now, so times from before are from another road. Online boards start fresh.

### v6.0: Suspension tuning, new readouts and deep mud

- **On-road or off-road.** The game opens with your road car and your truck, filmed in slow camera shots. Press START on either side, or pick another car and track there. Off-road tracks are for trucks and SUVs only now.
- **Tune the suspension.** Springs, roll bars, shocks, camber, tire pressures and the differential have sliders in TUNING and LIVE TUNING. A strip below them shows what each change does.
- **Four tire meters.** Four small tires beside the rev counter grow with the load on them, fill with the grip in use and turn red at the limit. Settings, View turns them off.
- **Turn past the grip.** With full steering the front wheels keep turning, so you feel and hear when the tires run out. Stability control stays out of clean corners, and cars turn in sooner. Online boards start fresh.
- **New readouts.** A rev counter like in a sports car, and your angle and points right at the car. In time attack you see the live gap to your best lap. The map follows the car and zooms out with speed.
- **A clear view.** Pedals and buttons are thin outlines that fill only while you press them. The handbrake has a lever, and the clutch is the left one of three pedals.
- **One slider.** Gas and brake are on one slider now. With the phone upright, one thumb reaches everything: slide from the gas over to the handbrake or the clutch. For two sliders: Settings, Controls, Separate brake slider.
- **Tilt steering.** It reacts sooner and works the same however far you lean the phone back. If you raised Tilt sensitivity, you may want to lower it.
- **Mud.** Deep, sticky mud that packs your tires and pulls at the truck. Three mud tests in the off-road park, from shallow to a deep bog: START ELSEWHERE takes you there.
- **Cars get dirty.** Mud and dust fly off the tires and stick where they land. Water and rain wash them off.
- **Sound from the driver's seat.** In the cockpit view you now hear wind, tires, gravel and mud, and the trucks and the Dark Horse each have a cabin sound of their own. The cartoon car has a flat six.
- **Volk Racing TE37.** New wheels in the garage, in the shapes the real ones have for each size, width and offset. The deep-rim TE37V is a style of its own.
- **Smooth mountain roads.** Mountain roads are smooth now, and only big hits shake the screen.
- **Closer to the car.** On phones Drift starts with Close Chase, and the car fills the new garage. Races start at golden hour; pick another time of day on DRIVE.
- **Counter-steer help.** It only steers now, the same way in every car and truck. The gas on dirt is all yours, so trucks slide more with your foot down.

### v5.9: Real driver aids and real tire sizes

- **Real driver aids.** Road cars now have ABS, traction control and stability control that work wheel by wheel, as in a real car. Outside Drift, lap times are a little slower than before, so the online boards start fresh.
- **Set your own aids.** Under TUNING, Aids: ABS on or off, traction and stability control from 0 to 10, for each car. The AE86 has none, like the real one.
- **See them work.** A lamp shows when an aid steps in, and hard stops leave dashed black lines on the road.
- **Real launches.** Road cars pull away as in published road tests, or a touch quicker. Turn traction control down and you have to tame the wheelspin yourself.
- **Real tire sizes.** GARAGE, Wheels has section width, sidewall ratio, rim diameter and rim width, such as 245/45R17, for front and rear. They change the look, not the driving.
- **Fixes.** Tires no longer sink into the ground, and rims end where the tire does, most of all on the AE86.

### v5.8: Sand dunes, Hell's Gate and real ground

- **Real ground.** Dirt, sand, gravel, mud, grass and roads now look like the real thing, and rocks have real shapes. If your phone gets slow, turn off Photo textures under Settings, View.
- **Silver Sands.** Real sand dunes from Michigan in the off-road park, with climbs, whoops and jumps. Air down first.
- **Hell's Gate.** A narrow fin and the famous V-shaped climb from Moab. Straddle the crack in the middle.
- **Start anywhere in the park.** Pick where to start in the menu, or press START ELSEWHERE while paused.
- **Slide or roll.** Slide sideways too fast in deep sand or mud and your truck can dig in and roll. Watch the sand pile up first. The body leaves its marks in the ground, too.
- **Finer low range.** Gas and brakes in low range are much finer: inch down the steepest hills with your thumb.
- **Smarter gearbox.** The automatic gearbox no longer jumps between gears at full gas. Some cars are quicker for it, most of all the GTD.
- **Frame rate.** Settings, Developer can show the frame rate while you drive.
- **Fixes.** Stability control now calms a slide in Drift and on dirt; it used to make it worse. Dust, spray and dirt no longer show through the car, the Bronco's paint has no dark patches in the sun, and the camera stays out of walls beside it.

### v5.7: An off-road park, new tires and engine sounds

- **Red Fins Trail Park.** Roam a whole off-road park in the Bronco or the Raptor R: base camp, an easy loop through the meadow and a climb over real sandstone fins from Moab.
- **Surface Lab.** In the park, feel eight kinds of ground side by side, and drive through water from 6 inches deep to a pool you float in.
- **New tires.** Real tread on the trucks and the road cars, and sidewalls that squish under load.
- **Tire pressure.** In the Bronco and the Raptor R, let air out for sand, mud and rocks, and pump it back up for the road: press I, RB or PSI.
- **Real engine sounds.** Every car now has its own simulated engine, from the Dark Horse's supercharged V8 to the AE86's open throttles. In the cockpit view you hear it from the driver's seat. If the sound crackles or your phone gets slow, pick the light one: Settings, Sound, Engine sound.
- **Truer low range.** Brakes and corners in low range were 16% stronger than the grip allows. Leave a little more room.
- **Sparks, stones and dust.** Sparks fly when a rolled car slides on asphalt, a truck's belly hits rock or you scrape a concrete barrier. Stones bounce, and the wind blows dust over dry ground.
- **Fixes.** Old ruts no longer turn up as cuts in the ground on dirt tracks. A car on its roof slides to a stop instead of stopping dead.

### v5.6: Rock crawling, real water and soft ground

- **Low range and rock crawling.** The Bronco and the Raptor R can crawl over rocks. Shift into low range below 3 mph with L or LOW, lock the differentials with K or LOCK, and look around the truck with the PAN-AROUND camera. Try it on the new Sandstone Trail.
- **Real water.** The new River Crossing and the Truck Proving Ground have fords that lift, slow and float your truck.
- **Ground that gives way.** On dirt, tires dig real holes and pile up earth, and your truck feels every one. It works on your own dirt tracks too. If your phone gets slow, turn it off in Settings, View.
- **Truck Proving Ground.** A short off-road course for trucks and SUVs, with steep hills, side slopes, moguls, logs and rocks. Brakes now hold a truck on steep dirt.
- **Trucks that turn in.** On dirt, trucks and SUVs keep their front wheels turned into the corner at speed.
- **Clutch kicks.** The engine revs up quickly with the clutch in and lights up the rear tires. Full gas in a drift no longer bogs or cuts out.
- **Set up your seat.** Zoom the cockpit view and raise or lower it, for each car: pause and press ADJUST COCKPIT VIEW.
- **Look inside.** The Raptor R, Dark Horse and Corvette have an interior you can see through the windows.
- **Report a bug.** REPORT A BUG in the pause menu, on the results and under HELP sends us what happened, with a picture of the game.
- **Online boards for Ebisu Minami.** Your drift scores there now count online. All online boards start fresh with this version.
- **A song card that stays out of the way.** The radio shows the song beside the phone controls, not on top of them, and waits until a drag launch is over.

### v5.5: Ebisu Minami, a new AE86 and two interiors

- **Ebisu Minami.** The drift course in Japan, built from laser-scanned heights, so its slopes, camber and famous jump follow the real ground. It has no online boards yet.
- **A new AE86.** A more detailed Sprinter Trueno with its real interior, working mirrors and the green electronic display of 1983. It drives as before.
- **Inside the Raptor R and Dark Horse.** Both have an interior of their own, with the dash, screens and wheel drawn after the real car. Press CAM to get into the driver's seat.
- **Whole lakes.** The lakes on Haruna and Irohazaka are filled to the shore.

### v5.4: Better looks, working gauges and a bug hunt

- **A better looking world.** Clouds and stars, richer sunsets, glossier paint, thicker smoke, and towers that light up the ground at night. The Bronco has real wheels and cleaner bodywork.
- **Working gauges.** Cars with their own interior have dials that move. The Dark Horse, GTD, Mach 1, Ford GT, Bronco and Raptor R show a screen drawn after the real car's.
- **More natural walls.** Brushing a wall or a rail no longer grabs the car. You lose speed by how hard you hit it.
- **Smoother on heavy tracks.** The mountain roads take far less drawing work and load quicker.
- **Clean on every screen.** Text and buttons no longer overlap or hide under the notch, on phones, tablets and computers.
- **Safer progress.** Two open tabs no longer overwrite each other, a damaged save is repaired, and results made without a connection are sent later.
- **Many small fixes.** Opponents get stuck less often, and wheels no longer sink into the ground after a big jump.

### v5.3: Racing line, real grip and a new off-road model
- **Racing line.** Time attack and races show the line to drive, with braking zones that move with your speed, car and weather. Full line, braking zones only, or off, under Settings, Driving.
- **Real cornering grip.** Outside Drift, each car's tires have a limit: published skidpad figures plus 25%, and downforce. Braking shares it with turning. Lap and stage times start again.
- **Off-road.** Four wheels with their own springs, shocks and tires, anti-roll bars, and desert shocks for trucks and SUVs. On dirt outside Drift only the tires turn the car, so power slides and donuts work. Gravity in jumps is real, with lower ramps and bumps to match.
- **Dirt Test Track.** Tabletops, a crest, 8 and 12-inch whoops, a few turns, and a skid pad with cones.
- **Opponents and tandem.** Opponents follow the racing line, keep their lane and plan their passes. The tandem lead car drives smoothly and gives way in a touch.
- **Menus.** Garage and Tuning in short pages, a clearer pause menu, and explanations of settings on a tap.

### v5.2: Drone replay and surface textures

- **Drone replay.** DRONE REPLAY on the results of a Drift or Tandem run shows it again as a chase drone would film it. It replaces the DRONE driving camera.
- **Detailed surfaces.** Patterns on roads, ground, walls, windows and trees, without a download. Can be switched off under Settings, View.

### v5.1: Drive modes, controllers and hills

- **Drive modes follow the race type.** Drift and Tandem start on Drift, Time attack and Race on Sport / Track, Drag run on Drag. The off-road park and dirt tracks start on Off-road or Dirt.
- **Dirt for every car but the F1 car.** The Rally kit is gone and its credits are paid back. Trucks and SUVs also have Off-road. The F1 car only has Sport / Track.
- **Steering.** A slight filter at low speed, 35 degrees of lock outside Drift, and 90% counter-steer help to start with in Drift.
- **Menu.** CAR, TRACK and MODE side by side on DRIVE, a loading screen, and live tuning in a tray that pauses the run.
- **Upgrades come off** and go back on without losing them.
- **Controllers.** On phones the touch controls make room, the screen stays on, and the game pauses if the controller drops out. D-pad shortcuts, vibration, and live tuning by controller.
- **Drift physics.** Sliding drift tires push the car forward, and the body squats and dives.
- **Hills.** Cars lean with hills and ramps instead of sinking into them. The picture no longer stretches when a phone is turned.
- **Crowds.** Animated people in the grandstands and corners, who watch your car and stand up for a good slide.

### v5.0: The game rebuilt
- Rebuilt with three.js: real shadows and reflections, a much smaller download, and the same driving as v4.8. Progress, cars and tracks from v4.8 come along.
- One menu around the car, usable with mouse, thumbs, keys and a gamepad. Tandem is a race type of its own. New drone camera.
- Fresh online boards. v4.8 stays playable at its own address.

### v4.8: Online boards live, mode-first menus, Rally kit, cleaner phone HUD
- Online leaderboards live with claimed driver names, community tracks shared from the Track Builder, and NEXT TRACK / CHANGE CAR / LEADERBOARD on the results screen.
- Mode-first Drive tab (each mode shows only its tracks), phone START bar, rewritten How to Play, Esc returns to the pause menu, Reset all progress in Settings > Game.
- Phones: Clean HUD layout by default (Top, Minimal, Classic in Settings > View), RECOVER replaces RESET, pedal bars sized the same both ways, quicker tilt horizon.
- Real gearbox names and counts, off-road handling changes, Rally kit for road cars on dirt, Ride height and Suspension softness sliders, setup in one place, richer car cards.
- Trucks jump higher; better terrain clipping; experimental mud and water (Badlands and the builder's jump tool); tidier Track Builder.
- Radio: new race and lobby stations, more eurobeat and country, fresh song each run, one RADIO panel (credits in music/CREDITS.md).

### v4.7: Simulation by default, drive modes, phone controls, radio stations
- Drift mode defaults to the Simulation tire model (v4.0 model and Classic still selectable); an over-rotation guard makes slides past ~80 degrees hard to over-do (handbrake still spins).
- Tunes become drive modes (Drift, Off-road, Sport / Track, Drag) with renamable custom tunes, per-slider revert and Revert all, brake bias and AWD torque split.
- Phones: tabbed Settings, landscape pause menu fits, tilt + slider pedals + auto gears by default, 60/40 gas/brake slider with dead zone and curves, separate brake slider outside Drift, camera remembered per mode.
- Radio stations by mode (eurobeat in Drift, country off-road, a race mix elsewhere) with a RADIO pause panel.
- Online leaderboards built in (Firebase, fresh boards each version); hidden until the Firebase project is configured.

### v4.6: Spin-out fixes and Simulation tire model
- Sliding sideways at about 90 degrees no longer stops the car dead (it used to grip fully once forward speed fell below parking speed).
- The rear's grab after a lift gives way to throttle and is gentler; it could stay stuck at about 7 degrees before.
- Speed keeping in slides now applies only at bigger angles (all angles for low-power cars), so held shallow drifts don't creep wide.
- Drift FM radio: songs in the music/ folder play in game with a now-playing card. Fan-project disclaimer added.
- New opt-in Settings > Drift tire model > Simulation: a clean-room four-wheel force model (load transfer, friction circle, smooth grip falloff, rear wheelspin) with a Counter-steer help slider.

### v4.5: Speed in slides, 65° lock, quicker transitions
- Big slip angles scrub less speed (low-Ackermann behavior, Drift mode).
- Drift mode steering lock is 65 degrees.
- Steering hard the other way mid-drift swings the car over faster than its steering settings alone would; off-throttle transitions at low speed are gentler.
- Low-power cars (AE86 and friends) keep the rear tires spinning more easily in Drift mode.
- Tested with a bot on Dearborn Depot: every RWD car except the F1 car drifts both laps, all zones, no spins or off-track.

### v4.4: Transitions and clearer tuning
- **Transitions:** steering to the other side mid-drift swings the car through faster, more so the further sideways it is and the closer the rear wheels are to road speed (lifting = quickest). About 0.5 s from 32 degrees one way to 32 the other, off the gas.
- **Off-throttle line:** when you lift mid-drift, the nose keeps following the curve while the rear grips up, even with countersteer still applied; front tires also hold more of the sideways load.
- **Tuning names:** Counter-steer assist is now **Stability control**. Steering rate is **Steering lock (turn rate)**: how tight the car can turn. Steering response is **Steering response (reaction time)**: how quickly it gets to that rate.
- **Car pace setting removed:** cars always run at full power.
- **Drift thrust:** with real power in slides, the spinning rear tires push the car along up to the engine's power at that speed, so held drifts settle at a realistic speed instead of bleeding off.

### v4.3: Smoother drifting, steering at speed, track tags
- **Softer breakaway:** the rear's grip fades from static to sliding grip over about 0.3 s instead of dropping at once, and sliding grip is closer to static grip.
- **More front grip in Drift:** the front tires turn the car harder and help hold its line while the rear slides.
- **Smoother transitions:** switching from one drift to the other no longer hangs straight between them, and the off-throttle line hold no longer fights a transition.
- **Handbrake barely slows the car;** holding it too long still spins you.
- **The car likes to slide:** a subtle pull keeps drift angle between about 15 and 45 degrees.
- **Speed-sensitive steering:** full lock up to 20 mph, easing linearly to a 10 degree floor at 150 mph.
- **Track tags:** RACE / DRIFT / OFF-ROAD / DRAG pills on every track card, plus Race and Drift filters.
- **MotorLand SP** is now an open asphalt pad with five layouts (full course, outer loop, long west, east infield, open pad).

### v4.2: Off-throttle line, launches, new track, phone pedals and more
- **Lifting mid-drift holds your line:** the push of the spinning rear wheels was holding the car on its curve, so lifting made it run wide. Now the car keeps the curve it was on and scrubs speed instead.
- **Tire smoke:** smoke no longer cuts out at the wheels when there is a lot of it (the newest puffs were the ones not drawn), it comes from the rear axle, the amount no longer depends on frame rate (120 Hz screens made twice as much), and straight-line wheelspin smokes too.
- **What's new popup** once after each update, also in Settings. The version number in the header and tab title comes from one place (APP_VER), with a WHATS_NEW entry per release.
- **Drift tires launch slower:** in Drift mode (and on the Drift tire compound in any mode) the hard tires give at most about 1.1 g of launch traction, so powerful cars spin their tires (with smoke) and miss their published figures: Mustang Dark Horse SC 0-60 in about 4.5 s instead of 2.9 s, Ford GT about 3.9 s instead of 3.0 s. Low-power cars such as the AE86 barely change. In a straight line Drift mode now uses the real acceleration model; once the rear is sliding it keeps the arcade drive so drifts hold their speed. The Drive tab shows each car's 0-60 and 0-100 on drift tires. Settings → Acceleration can put Drift mode back on road tires.
- **Speed-sensitive steering:** in Time attack, Race and Drag, full lock shrinks with speed so the front wheels don't turn massively at 140 mph. Since v4.3 it falls in a straight line from 45 degrees at 20 mph to a 10 degree floor at 150 mph, so fast corners stay makeable (about 13 degrees at 140 mph). Drift mode keeps full lock. Settings → Speed-sensitive steering turns it off.
- **Shinier paint:** clear-coat reflections and sun glints.
- **Drift camera drone** flies alongside you in Drift mode instead of the TV helicopter.
- **Thumb-slider pedals** (Settings > Touch pedals): one proportional gas/brake slider under the right thumb.
- **Manual gears** (Settings > Gears): sequential + / - in Drift, Time attack and Race; with tilt steering the paddles sit beside CLUTCH.
- **New track: MotorLand SP** (0.88 km drift circuit) with the tandem lead car.
- **Scenery:** more detailed asphalt, and the city skyline no longer sprawls far around the big real circuits.

### v4.1: Drift feel, braking, close chase camera and more
- **Lifting mid-drift** grips the rear up and pulls the car along its own line, scrubbing speed, instead of sliding wide. The revs follow the rear wheels: on the limiter while they spin, dropping as they slow to road speed and grip.
- **Handbrake:** a little more angle the moment you pull it. With the gas held, the handbrake works like the clutch: revs build while you hold it, and letting go is a clutch kick.
- **Clutch kicks** hit harder on low-power cars. The CLUTCH KICK popup only shows in Drift mode.
- **Off-road:** much less grip, but the car keeps its momentum instead of stopping dead.
- **Boost is nitrous:** the Nitrous Boost upgrade in the Garage unlocks it (Shift) for time attack, race and drag. No boost in Drift mode. The HUD says BOOST, not TURBO.
- **Drift zones and slip angle** only appear in Drift mode.
- **Rollovers:** cars (not SUVs or trucks) only roll in a crash, and need a harder hit. "2 WHEELS!" when you tip up, "SAVED IT!" when you come back down, "ROLLOVER!" only once the roof touches. Saves and rollovers are counted for achievements later.
- **Real braking distances:** braking was far too strong (60-0 mph in 5 to 24 ft). Every car now stops in its published distance: Mustang Dark Horse SC 70-0 in 142 ft, Ford GT 60-0 in 95 ft, Bronco 60-0 in 149 ft, F1 car 60-0 in 55 ft. Brake pressure builds up over 0.15 s, and grip, downforce and drag all count. Cars without data use a class template. Applies in every mode, AI cars included (see [PERFORMANCE.md](PERFORMANCE.md)).
- **Brake lights on every car:** the built-in Mustang's tail lights now light up when you brake (they never did). The Cartoon Sports Car's red tail bar and the Bronco's lamps and center stop light now glow too.
- **Cockpit:** steering wheels turn the right way; the generic wheel faces you. Porsche 911, Bronco and Ford GT in-car views fixed.
- **Close chase camera** (low, right behind the car) is the new default; C cycles to the others.
- **Scenery:** Ford Racing flags hang beside the pole so they read from both sides; the Go Like Hell signs have more margin round the lettering.
- **Track builder:** stronger Smooth, much gentler Raise and Lower.
- **Dirt tracks:** grade, pitch and roll readout.

### v4.0: Drag strip and real car performance
- **Real acceleration:** every car now has a gearbox, launch traction, aero drag and a power curve, fitted to its published test figures (0-60 mph, quarter mile, top speed; 0-100 mph where published). Before, every car reached 60 mph in under a second. The Mustang Dark Horse SC now runs 0-60 in 2.9 s and the quarter mile in 10.8 s @ 132 mph, like MotorTrend's test (10.8 s @ 131.8 mph).
- **Where it applies:** Drag strip, Time attack and Race (AI cars too). Drift mode keeps its arcade feel. Settings → Acceleration switches it on everywhere or off (the Drag strip is always real).
- **Templates for cars without data:** economy, sports car, supercar, hypercar / F1 and truck / SUV. The game picks one from the car's power-to-weight (or you choose it on the Drive tab) and scales it to the car's own power and weight.
- **Drag strip mode:** pick Drag strip under Mode. 1/8 or 1/4 mile, a Sportsman or Pro tree, reaction time (hold BRAKE + GAS, let go of the brake on the green; go early and it's a red light), an opponent in the other lane (your own car or any car in your garage) and a timing slip: RT, 60 ft, 330 ft, 1/8 mile, 1000 ft, ET and trap speed, 0-60 and 0-100, next to the car's real figures. Best ETs are saved per car.
- **Drag setup:** sticky tires, very little slip and calm, self-centring steering.
- **Manual gears (drag):** shift with E / X (gamepad Y / B, or the SHIFT buttons on a phone). The rev bar turns red at the shift point, and each shift is graded.
- **Performance data on the Drive tab:** published figures next to what the car does in the game. Car files can carry their own figures in a `perf` block (see [cars/README.md](cars/README.md)).
- **Regression check:** `node tools/perf-regression.js` compares every car's published figures with the game's model (see [PERFORMANCE.md](PERFORMANCE.md)).

### v4.0: New cars and in-car view
- **New online cars:** Mustang Mach 1, Mustang GTD, Bronco 4-door and 911 GT3 RS in the website cars folder.
- **Clear windows** on imported cars.
- **Cockpit view** uses the car's own interior when its model has one (Ford GT, Cartoon Sports Car; detected automatically for new cars), with its steering wheel turning and clear glass. Settings > Cockpit interior forces the generic cockpit.

### v4.0: Drift tire model
- **Static and sliding grip:** in Drift mode the rear tires hold more than they slide. Ask too much of them (steering, throttle or handbrake) and the rear lets go at once; when the rear wheels slow back to road speed the tires grip up and snap the car into line.
- **Wheelspin:** rear wheel speed is tracked against road speed. Spinning wheels use up the grip that holds the car sideways, so throttle holds a slide and lifting ends it.
- **Handbrake:** locks the rear wheels and swings the tail out, more the longer you hold it. Hold it too long and the car spins.
- **Drift preset:** minimum tire grip (1.0/10) and no counter-steer assist.
- **Heavier feel:** cars rotate more slowly and roll more. "Weight feel" in Settings (1.0 is the v3.9 feel, default 1.3).
- **Front wheels** show up to 45 degrees of lock.
- **Practice (no timer)** tick box under Mode on the Drive tab.
- **Settings:** "Drift tire model" can switch back to the classic v3.9 model. Time attack and race keep the classic model.
- **Fix:** the START, Restart and Retry buttons skipped some start-of-run steps added since v3.5 (such as applying the Drift preset picked on the Drive tab). They now run them.

### v3.9: Tandem drift bot
- **Tandem drift bot:** tick "Tandem drift bot" under Mode on the Drive tab (Drift mode). A lead car, the same model as yours, drifts the track ahead of you: sideways into every corner, counter-steering, with tire smoke.
- **Tandem bonus:** within about 30 m of it while you're both sideways, drift points are x1.5. The TANDEM box shows the gap and your tandem time.
- **Keeps you together:** it eases off when you drop back and holds a tandem pace (no flat-out straights). If you fall far behind it finishes its lap, pulls over at the start line and waits until you catch up.
- **Tracks:** Fairlane Sweepers, Dearborn Depot, Ridge Run, DDC Handling Track, Tsukuba, Ebisu North, Ebisu West and Lydden Hill for now.
- **Fix:** the Tune picker from v3.8 now shows on the Drive tab straight away (before, it only appeared after you changed something there).

### v3.8: Easy drifting
- **Relaxed car pace:** cars have about 22% less power and a 15% lower top speed (the Mustang goes from 725 hp / 179 mph to about 566 hp / 152 mph). Trucks are unchanged. Settings → Car pace → Full power puts it back.
- **Tune per mode:** the Drive tab has a Tune picker under Mode. Drift mode defaults to the Drift preset, Time attack and Race to My tune (your Tuning Bay setup, kept safe while a preset is in use and restored when you switch back).
- **Drift preset reworked:** drift tires, tire grip 1.6–1.7 on the Tuning Bay slider (about 1.4 on the car card once the drift tires are counted), counter-steer assist 0.3–0.6, a bit more power oversteer and steering. In tests every car slid about twice as easily with no spin-outs.
- **Smoke follows power and speed:** more, bigger and longer-lasting smoke from powerful cars at speed; a light haze from slow, low-power cars.

### v3.7: Phone controls and clutch kick
- **Tilt steering by default on phones,** turning the right way out of the box (tilting used to steer backwards in landscape, so the "Invert tilt steering" box is cleared once). If the phone won't give motion access, the game switches to drag steering and says so.
- **Smoother level view:** the tilt view is filtered so hand shake no longer makes it jitter (about 4.5× smoother in tests).
- **New touch layout:** HAND BRAKE and a new CLUTCH button on the left, bigger GAS and BRAKE on the right. The TURBO button and its meter are gone on phones (Shift still boosts on a keyboard).
- **Clutch kick:** hold the clutch with the gas so the engine revs, then let go: a burst of power and a loose rear for about half a second. Lower-power cars get more out of it. Keys: Q, gamepad LB.
- **Camera:** the default chase view sits a little closer to the car.
- **Shorter track picker:** tracks sit in one row you scroll sideways, with category buttons (Favorites, Circuits, Touge & stages, Off-road, My tracks, Recent) and a GRID button to see them all at once. The selected track's details show under the row. The Drive tab is about a third as long as before.

### v3.6: Phone play
- **No more zooming:** tapping the gas (or any control) quickly on an iPhone no longer zooms into the page.
- **Full screen:** the game can be installed as a web app. On iPhone, tap Share → Add to Home Screen and open it from its icon to play without Safari's tabs; a one-time tip explains this. Android and iPad go full screen when a run starts. The layout now keeps clear of the notch and home bar.
- **Level view for tilt steering:** the picture turns against the phone as you tilt it, so the horizon stays level. RECENTER TILT sets what counts as level; switch it off with "Keep the view level when tilting" in Settings.

### v3.5: Online cars and quality of life
- **Online cars:** cars in the repo's `cars` folder are added to every player's garage on the website. They're only downloaded when new or changed, and removed again if their file is deleted. Never touches cars players imported themselves. CHECK ONLINE CARS button in the Car Workshop, and an on/off switch in Settings.
- **Car previews fixed:** the 3D car previews no longer stretch or squash while you scroll (PC), and look the same in every tab and on phones.
- **Minimap follow mode:** on big tracks and touge the minimap now follows you, zooms out as you speed up, keeps most of the view for the road ahead, and highlights the next stretch of road. Settings: Auto (default), Follow, Whole track, Off.
- **Reset to track:** press F, tap RESET on a phone, or use the pause menu, to put the car back on the road facing the right way.
- **Right-hand drive:** the cockpit puts the wheel on the right for Japanese and British makes (like the AE86). Change it per car with Driver's seat in the Car Workshop.
- **Tidier screen:** the key hints fade after a few seconds, and on a phone held upright the speed box and buttons no longer cover the controls or the score.

### v3.4: Rollovers
- Cars can now roll over. A hard sideways hit (walls, guard rails, other cars), sliding sideways onto grass or dirt at high speed, or landing a jump sideways can lift a car onto two wheels or roll it right over.
- The roll is simulated, not animated. The car tumbles across its wheels, sides and roof under gravity and ground friction, so a faster crash means more rolls. Sometimes it lands back on its wheels.
- Vehicles with a high center of gravity (trucks, SUVs) tip most easily. Low sports cars and formula cars rarely roll. The Center of gravity height tuning slider affects it.
- Once the car settles, it pauses briefly, then rights itself. AI cars roll and recover too.
- Settings: Rollovers On (default), More often, or Off.

### v3.3: Cockpit gauges, mirrors and the open-wheel class
- Working rev counter and speedometer in the cockpit view, with the gear readout and a shift light.
- Live rear-view and door mirrors that show the view behind you, bots included. The door mirrors come into view as your head turns. There's a Settings option to turn them off on slower devices.
- New **Open-wheel / formula** vehicle type, with no dash. Everything is on the steering wheel: shift lights, gear, speed and drift angle. You sit behind the halo with the front tires in view and a pod mirror on each side. Cars with F1, Formula or IndyCar in the name are detected automatically.

### v3.2: Cockpit camera (proof of concept)
- New COCKPIT camera, with a steering wheel that follows your steering and counter-steers, dice on the mirror that swing with the car's movement, and a slight head turn into drifts.

### v3.1: Car packs
- Import and export car packs as .zip files (MAKE A PACK, IMPORT PACK, or drag and drop). Packs can include tracks, a newer version updates an installed pack, and REMOVE PACK deletes a whole pack in one go.

### v3.0: Touge
- Three mountain stages with real elevation: Mt. Haruna and Irohazaka 1 (downhill) and 2 (uphill). They have dense forest, guard rails, concrete walls, chevrons, hairpin galleries and lakes.
- The camera moves in on tight switchbacks, and a Touge theme is available in the Track Builder.

### v2.9: Real circuits and a living world
- 12 real circuits at true scale, from TUMFTM racetrack data and OpenStreetMap.
- Animated crowds, swaying trees, flags, birds, a TV helicopter and crowd noise.
- Almost every trackside object can be moved. Scenery and props never spawn on the road.

### v2.8: Leaderboards and minimap
- A new stock tune for the Mustang Dark Horse SC, three new original eurobeat songs, movable cones, drums, tire stacks and barriers, a minimap (fixed or rotating), and local leaderboards.

### v2.7: Race modes and music
- Race against AI and time attack modes, FWD/RWD/AWD drivetrains, collision physics, "Go Like Hell" signs, and an original chiptune eurobeat soundtrack with volume, mute and the option to play your own files.

### v2.6: Ghosts, weather and sharing
- Ghost car and lap or split times, test drives in the builder, garage search and favorites, and tuning presets per car.
- Auto-saved builder drafts, judged drift zones, off-road trick scoring, weather and time of day, and share codes for tracks and cars.
- Tire wear and temperature as a developer option.

### v2.5: Jumps and hills
- A surface option (asphalt or dirt) in the builder, hand-placed jumps, a heightmap tool to sculpt hills, heavier jump physics (tunable in developer settings), and a hidden car-lift Easter egg in the garage.

### v2.4: Style and off-road
- Racing stripes, wheel styles and sizes, tire compounds, a start banner that faces the driving direction, a bigger skid pad with layouts, and an experimental off-road track.

### v2.3: Tuning in real units
- Power in hp, top speed in mph and grip out of 10. Body roll, with more on SUVs and trucks.
- NA, turbo or supercharger sound options, a rev limiter, a garage lift view and urban scenery.

### v2.2: Better tracks and engine sound
- Editable spline points, multi-route tracks with shortcuts, A-to-B stage tracks, and sample-based engine audio.

### v2.1: Builder and car import
- Image and map import in the Track Builder, 3D model car import with weight and tuning packages to share, and phone touch controls.

## Track data and sound credits

- The real circuits (since 6.1): course, roads, buildings, stands, walls and ground © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, ODbL. Heights, processed for this game: [GSI Tiles](https://maps.gsi.go.jp/development/ichiran.html) of the Geospatial Information Authority of Japan (Suzuka, Tsukuba, Ebisu; 地理院タイルを加工して作成); Service public de Wallonie (SPW), Relief de la Wallonie, Modèle Numérique de Terrain (MNT) 2021-2022 (2024-01-23), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) (Spa); ©GeoBasis-DE / LVermGeoRP 2026, [dl-de/by-2-0](https://www.govdata.de/dl-de/by-2-0), www.lvermgeo.rlp.de [Daten bearbeitet] (Nürburgring); BEV Austria, ALS-DTM, CC BY 4.0 (Red Bull Ring); AHN, CC0 (Zandvoort); USGS 3D Elevation Program (Laguna Seca, Road Atlanta, Dearborn); AWS Terrain Tiles (Brands Hatch, Lydden Hill and the land further away). Tree heights: Meta and World Resources Institute, CC BY 4.0. Details: `docs/real-circuits.md`.
- Woodward Avenue: roads, buildings and traffic lights © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, heights of the buildings also from the [Overture Maps Foundation](https://overturemaps.org), both ODbL; ground from the USGS 3D Elevation Program; trees from Meta and World Resources Institute, CC BY 4.0. Shop names are made up. Details: `docs/woodward.md`.
- Cars in traffic on Woodward Avenue, all CC BY 4.0, made much simpler and recolored for this game: [Ford Explorer](https://sketchfab.com/3d-models/2020-ford-explorer-xlt-ba986f9f9c44426ca7d5e91831b2c98d) by blarg, [Ford F-100](https://sketchfab.com/3d-models/lowpoly-ford-f100-no-textures-8168ee85cf044d7ab0f7b5164da98460) by Barbo, [Ford Crown Victoria](https://sketchfab.com/3d-models/free-ford-crown-victoria-2005-91b2d4d7fe5b4197928c2f0315e24a67) by Velrifea, [Lincoln Town Car](https://sketchfab.com/3d-models/free-2010-lincoln-town-car-9828f80360c644d6981bd6c6cee3fb57) by Velrifea, [Dodge Neon](https://sketchfab.com/3d-models/free-dodge-neon-2005-b8b5d52c8ef34a75a8fed09ae4264477) by Velrifea, [Chevrolet Impala](https://sketchfab.com/3d-models/chevrolet-impala-2009-sedan-old-35a1d4c543174abab8ae05a49612bdd3) by Mac CGI, [Chevrolet S-10](https://sketchfab.com/3d-models/chevy-s10-pickup-1990-clean-f29928031bbe4fe2bb5f09c31dff78f0) by zhe_kan, [Chrysler Town & Country](https://sketchfab.com/3d-models/chrysler-town-country-2005-0ff1d566fc6c473eb1c5407d83085585) by zhe_kan, [Buick Regal](https://sketchfab.com/3d-models/2011-buick-regal-3fe0733dcc3942828d348a10ec05645e) by m3ika, [Hyundai Sonata](https://sketchfab.com/3d-models/2017-hyundai-sonata-hybrid-c435ef02b27140e2a5f800c622bb4c04) by m3ika, [Chrysler 300C](https://sketchfab.com/3d-models/chrysler-300c-srt8-13b19afce8bd4623a7abd591cee41fc0) by Ricy, [Honda Civic](https://sketchfab.com/3d-models/honda-civic-2022-free-download-d5ca29a5d2f341b691118ffb5560b19b) by Ricy, [Honda Accord](https://sketchfab.com/3d-models/honda-accord-2007-fb53b8bc2a74417a8a38967930da12d3) by cassanelliryan, [Honda CR-V](https://sketchfab.com/3d-models/honda-cr-v-4d0751311d76473b81377f5bd2da273b) by karaman.arman, [Toyota Corolla](https://sketchfab.com/3d-models/2014-toyota-corolla-e180-eu-with-interior-36f95efb0585464cae43a25a3b3392e8) by Armored Wave. How: `docs/woodward.md`.
- v4.8's circuits: Suzuka, Spa-Francorchamps, Nürburgring GP, Brands Hatch GP, Zandvoort and Red Bull Ring from the [TUMFTM racetrack-database](https://github.com/TUMFTM/racetrack-database) (LGPL-3.0); Ebisu Kita/Nishi, Tsukuba TC2000, Laguna Seca, Road Atlanta and Lydden Hill © OpenStreetMap contributors, ODbL.
- Touge stages (Mt. Haruna Route 33, Irohazaka 1 and 2): road center lines, lake shorelines © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors (ODbL); terrain heights from [AWS Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) (Mapzen, open data; see its [attribution list](https://github.com/tilezen/joerd/blob/master/docs/attribution.md)).
- Engine sounds: made with [Firing Order](https://github.com/Meenic/firing-order), © Meenic, MIT license, changed for this game (`app/src/audio/firing/LICENSE`).
- Lettering on flags and signs beside the tracks: the fonts Dela Gothic One, Yuji Boku, Reggae One, Anton, Racing Sans One and Rye, SIL Open Font License 1.1
- Letters of the readouts: [Barlow Semi Condensed](https://github.com/jpt/barlow), © The Barlow Project Authors, SIL Open Font License 1.1 (`app/data/fonts/OFL.txt`), cut down to the characters used.
- Photos of ground, roads, rock and walls: [Poly Haven](https://polyhaven.com), public domain (CC0), changed for this game: [Asphalt 04](https://polyhaven.com/a/asphalt_04) by Jenelle van Heerden and Sergej Majboroda, [Leafy Grass](https://polyhaven.com/a/leafy_grass) by Charlotte Baglioni, [Brown Mud Dry](https://polyhaven.com/a/brown_mud_dry) by Rob Tuytel, [Brown Mud 03](https://polyhaven.com/a/brown_mud_03) by Rob Tuytel, [Rocky Trail](https://polyhaven.com/a/rocky_trail) by Amal Kumar, [Dense Sand](https://polyhaven.com/a/dense_sand) by Dimitrios Savva, [Sandstone Cracks](https://polyhaven.com/a/sandstone_cracks) by Rob Tuytel, [Forest Leaves 03](https://polyhaven.com/a/forest_leaves_03) by Rob Tuytel and Dimitrios Savva, [Rock Face 03](https://polyhaven.com/a/rock_face_03) by Dario Barresi and Rico Cilliers, [Concrete Layers 02](https://polyhaven.com/a/concrete_layers_02) by Rob Tuytel, [Corrugated Iron 02](https://polyhaven.com/a/corrugated_iron_02) by Jenelle van Heerden and Sergej Majboroda, [Aerial Grass Rock](https://polyhaven.com/a/aerial_grass_rock) by Rob Tuytel, [Plastered Wall 04](https://polyhaven.com/a/plastered_wall_04) by Rob Tuytel, [Brick Wall 001](https://polyhaven.com/a/brick_wall_001) by Rob Tuytel and Dimitrios Savva; on the real circuits also [Clean Asphalt](https://polyhaven.com/a/clean_asphalt) by Dimitrios Savva, [Asphalt Track](https://polyhaven.com/a/asphalt_track) by Dimitrios Savva, [Asphalt Pit Lane](https://polyhaven.com/a/asphalt_pit_lane) by Dimitrios Savva, [Grass Ground](https://polyhaven.com/a/grass_ground) by Charlotte Baglioni, [Withered Grass](https://polyhaven.com/a/withered_grass) by Charlotte Baglioni, [Floor Pebbles 01](https://polyhaven.com/a/floor_pebbles_01) by Rob Tuytel, [Gravel Floor](https://polyhaven.com/a/gravel_floor) by Jenelle van Heerden and Matterfield, [Concrete Wall 008](https://polyhaven.com/a/concrete_wall_008) by Dario Barresi and Charlotte Baglioni, [Box Profile Metal Sheet](https://polyhaven.com/a/box_profile_metal_sheet) by Amal Kumar.
- The driver's body under the suit: base mesh and shapes of [MakeHuman](https://static.makehumancommunity.org/), public domain (CC0). Suit, gloves, boots, helmet and all designs are our own.
- Trees and bushes of the off-road park and the mountain roads: grown with [EZ-Tree](https://github.com/dgreenheck/ez-tree), © Daniel Greenheck, MIT license (`tools/trees/LICENSE-ez-tree`). Its red rock and sand dunes (Moab, Utah and Silver Lake, Michigan): 1 m heights from the U.S. Geological Survey's 3D Elevation Program.
- People around the tracks: [Microsoft Rocketbox Avatar Library](https://github.com/microsoft/Microsoft-Rocketbox), © 2020 Microsoft, MIT license (`tools/people/LICENSE-rocketbox`), changed for this game. Details in `docs/people.md`.
- Wildlife off-road, all [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) and changed for this game: [Realistic Animated Doe](https://sketchfab.com/3d-models/realistic-animated-doe-3d-model-b6172618aa304473a4cf7b9246c0a218) by WildMesh 3D (William Eduardo Aleixo), [Red-tailed Hawk in Flight](https://sketchfab.com/3d-models/4abcab5af9044a939fb5a55bff9e5000) and [Red-tailed Hawk](https://sketchfab.com/3d-models/a2c4f40d906249fb8be7ea2b041d7699) by Oregon State University Ecampus, [Eastern gray squirrel](https://sketchfab.com/3d-models/eastern-gray-squirrel-111eaa6a9868485bb2ae71a9b409fbb8) by Fayer Wildlife 3D. Details in `docs/wildlife.md`.
- Ebisu Minami: heights from the [GSI Tiles](https://maps.gsi.go.jp/development/ichiran.html) of the Geospatial Information Authority of Japan, processed (地理院タイル（標高タイル（基盤地図情報数値標高モデル））を加工して作成); edges, curbs, walls and buildings traced from its aerial photo of 2015, forest from its seamless photo; course checked with © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors (ODbL).

## Disclaimer

This is a free, non-commercial fan project made for fun. It is not for sale, it cannot be sold and it never will be, and no money is made from it. It is not affiliated with, endorsed by or sponsored by Ford Motor Company or any other carmaker, wheel maker, racing circuit, brand or artist. All car names, logos, badges, 3D models, track layouts, music and other trademarks or material used in the game belong to their respective owners and are used here only for demonstration and personal entertainment.
