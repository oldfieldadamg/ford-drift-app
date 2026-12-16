# Ford Racing Drift App

A drift and racing game that runs in your browser, built with WebGL2 in one HTML file (current version: v3.4).

**Play now:** https://oldfieldadamg.github.io/ford-drift-app/. It works on desktop and on phones (touch controls are built in). You can also download `index.html` and open it straight from your computer.

## Features

- **Drifting, time attack and racing.** You score drift points on any track, run timed laps against your ghost, or race up to 5 AI cars. Difficulty, grid position and the AI's cars are all adjustable.
- **Real tracks.** 12 real circuits at true scale (Suzuka, Spa, Nürburgring, Ebisu, Tsukuba and more). There are also three Japanese mountain passes (touge), Mt. Haruna and both Irohazaka roads, with real elevation, dense forest and guard rails.
- **Track Builder.** Draw a track by hand, trace it from an image or a map, or let auto-trace find the road. You can make loops or A-to-B stages with shortcuts, sculpt hills, place jumps, and choose asphalt, dirt or touge themes. Test drive a track without saving it.
- **Car Workshop.** Import your own cars from 3D models (.glb, .gltf, .obj, .stl). Set their weight, drivetrain (FWD, RWD or AWD), tuning, engine sound and induction, then share them as files or share codes.
- **Car packs.** Bundle cars (and tracks) into one .zip, for example "Off-Road Car Pack 1". Anyone can install it by dragging the file onto the game, and a newer version replaces the old one.
- **Tuning and looks.** Power in hp, top speed in mph, grip, suspension and more, with saved presets per car. There are also paint, racing stripes, wheels and tyre compounds.
- **Cameras.** Chase, high, top-down and a cockpit view. The cockpit has a working steering wheel, live gauges, live mirrors and swinging dice. Formula cars get an open cockpit with the readouts on the steering wheel.
- **Rollovers.** A hard sideways crash, a high-speed slide onto grass or a sideways jump landing can put a car on two wheels or roll it over. Trucks and SUVs tip most easily. Once it settles, it rights itself and you drive on.
- **Living world.** Animated crowds, swaying trees, flags, birds, a TV helicopter, weather (rain, dusk, night) and trackside objects you can knock over.
- **Extras.** An original chiptune eurobeat soundtrack (or your own music files), judged drift zones, off-road trick scoring, local leaderboards and a minimap.

Saves, ghosts and custom cars are stored in your browser (localStorage / IndexedDB), not in this repo. Older builds are in the commit history, and v2.1 to v2.6 are also tagged.

## Changelog

### v3.4: Rollovers
- Cars can now roll over. A hard sideways hit (walls, guard rails, other cars), sliding sideways onto grass or dirt at high speed, or landing a jump sideways can lift a car onto two wheels or roll it right over.
- The roll is simulated, not animated. The car tumbles across its wheels, sides and roof under gravity and ground friction, so a faster crash means more rolls. Sometimes it lands back on its wheels.
- Vehicles with a high centre of gravity (trucks, SUVs) tip most easily. Low sports cars and formula cars rarely roll. The Centre of gravity height tuning slider affects it.
- Once the car settles, it pauses briefly, then rights itself. AI cars roll and recover too.
- Settings: Rollovers On (default), More often, or Off.

### v3.3: Cockpit gauges, mirrors and the open-wheel class
- Working rev counter and speedometer in the cockpit view, with the gear readout and a shift light.
- Live rear-view and door mirrors that show the view behind you, bots included. The door mirrors come into view as your head turns. There's a Settings option to turn them off on slower devices.
- New **Open-wheel / formula** vehicle type, with no dash. Everything is on the steering wheel: shift lights, gear, speed and drift angle. You sit behind the halo with the front tyres in view and a pod mirror on each side. Cars with F1, Formula or IndyCar in the name are detected automatically.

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
- A new stock tune for the Mustang Dark Horse SC, three new original eurobeat songs, movable cones, drums, tyre stacks and barriers, a minimap (fixed or rotating), and local leaderboards.

### v2.7: Race modes and music
- Race against AI and time attack modes, FWD/RWD/AWD drivetrains, collision physics, "Go Like Hell" signs, and an original chiptune eurobeat soundtrack with volume, mute and the option to play your own files.

### v2.6: Ghosts, weather and sharing
- Ghost car and lap or split times, test drives in the builder, garage search and favourites, and tuning presets per car.
- Auto-saved builder drafts, judged drift zones, off-road trick scoring, weather and time of day, and share codes for tracks and cars.
- Tyre wear and temperature as a developer option.

### v2.5: Jumps and hills
- A surface option (asphalt or dirt) in the builder, hand-placed jumps, a heightmap tool to sculpt hills, heavier jump physics (tunable in developer settings), and a hidden car-lift Easter egg in the garage.

### v2.4: Style and off-road
- Racing stripes, wheel styles and sizes, tyre compounds, a start banner that faces the driving direction, a bigger skid pad with layouts, and an experimental off-road track.

### v2.3: Tuning in real units
- Power in hp, top speed in mph and grip out of 10. Body roll, with more on SUVs and trucks.
- NA, turbo or supercharger sound options, a rev limiter, a garage lift view and urban scenery.

### v2.2: Better tracks and engine sound
- Editable spline points, multi-route tracks with shortcuts, A-to-B stage tracks, and sample-based engine audio.

### v2.1: Builder and car import
- Image and map import in the Track Builder, 3D model car import with weight and tuning packages to share, and phone touch controls.

## Track data credits

- Suzuka, Spa-Francorchamps, Nürburgring GP, Brands Hatch GP, Zandvoort and Red Bull Ring: centre lines and track widths from the [TUMFTM racetrack-database](https://github.com/TUMFTM/racetrack-database) (LGPL-3.0).
- Ebisu Kita/Nishi, Tsukuba TC2000, Laguna Seca, Road Atlanta and Lydden Hill: raceway geometry © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, available under the ODbL.
- Touge stages (Mt. Haruna Route 33, Irohazaka 1 and 2): road centre lines, lake shorelines © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors (ODbL); terrain heights from [AWS Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) (Mapzen, open data; see its [attribution list](https://github.com/tilezen/joerd/blob/master/docs/attribution.md)).
