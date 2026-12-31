# Start page, the two halves, colours

Adam, Dec 29, 2026: "style and simplify it to on road or off-road, once they choose they're brought to the selection page", "a horizontal split, with hero cars as imagery - say the ford GT in on road and raptor r for off road, when you select the top one the slice gets bigger and becomes colored", "on road stays blue, off road goes for brown and earth tones". Everything else here is our own choice.

## Start page

`ui/home.js`, `ui/home.css`. On-road above, off-road below, with a slanted cut; side by side on a phone held sideways, where two slices of 190 px would be too low. `--cut` (a registered property, so that it can glide) says where the cut is: 62% for the half that is picked. The first tap picks a half, which grows and gets its colours, the second opens its DRIVE page. A mouse picks by moving over it, keys and gamepad by focus; START on a gamepad drives at once. Help and Settings are the two symbols at the top right.

Browsers send a made-up mouse event after the page changes under the pointer: a half is only picked by a mouse that really moved.

## Films of the cars

Two cars on two tracks at once would be two scenes for the graphics card and about 10 MB, so both are films of our own game: H.264, 13.6 s without an end, 1.5 MB each, tall for upright screens (810 x 1134) and wide (1440 x 648), each with a still picture (0.15 to 0.2 MB). They are fetched after the first picture and only the shape that fits, so the start download stays the same. A run that starts from an address never fetches them. While the start page covers the screen the 3D scene behind it is not drawn.

If a film cannot play (iPhone in low power mode, data saver), the still picture moves slowly by CSS. Reduce Motion stops neither, because Adam missed these moves on the iPhone (Dec 28); the setting "Moving camera in the menus" does.

To film them again after a new look of car or track, with a build in `<site>`:

    npx vite build --config tools/hero/vite.config.mjs --outDir <site> --emptyOutDir  # the game with the hooks the camera needs, not for players
    node tools/hero/film.mjs <site> <frames> on tall 0      # shots 0 and 1, for on and off, tall and wide: 8 films, 2 to 4 min each here
    sh tools/hero/encode.sh <frames> on tall                # joins shots 0 and 1, needs ffmpeg

`tools/hero/shots.mjs` has cars, places and camera moves, `boulders.mjs` the rock under the Raptor R, `scout.mjs` takes stills of possible places and prints the load on each wheel (`hubs`: right front, left front, right rear, left rear, in N).

The Raptor R has its right front wheel up on a rock and the other three on the ground (Adam, Dec 29: a wheel in the air "looks incompetent"). The rock is 0.4 m high; at 0.68 m the right rear wheel carried nothing and hung. No loose rock stands where it hides a tyre from the camera. The film was taken in Dec 2026, when the Sandstone Trail was a track of its own; the script now goes to the same spot of the trail in the off-road park.

## Game types

`core/sides.js`. What the player picks and what the driving model gets:

| Half | Game type | Tracks | `mode` |
|---|---|---|---|
| On-road | Drift | all paved ones with a lap or a stage | `drift`, with a lead car `tandem` |
| | Race | circuits, stages and the Drag Strip | `race`, `drag` |
| | Time trial | all paved ones with a lap or a stage | `ta` |
| | Practice | Skid Pad, MotorLand pad, DDC and all circuits | `drift` or `ta`, `practice` |
| Off-road | Race | Badlands, own dirt tracks | `race`; without opponents `ta` |
| | Free roam | the off-road park (with River Crossing and the Sandstone Trail), Endless Dunes, Trail and Rockies | `ta` |
| | Practice | Dirt Test Track, Truck Proving Ground, Badlands | `ta` or `drift`, `practice` |

Practice has no clock and no last lap and posts nothing online. Boards keep their names, so the database rules did not change. What is gone: a timed drift score on dirt (drifting on dirt is practice now), and trucks in the lists of the road (`?car=f150_raptor_r&track=depot` still works).

A save from before 6.7 is brought over once (`newTypes()`): "no time limit" and "no last lap" become practice, and a truck left on the road makes room for the last road car.

## Colours and lines behind the pages

`ui/theme.css` has all colours of the interface as variables; `:root` is blue, `:root.off` brown, sand and rust. Rims, text and the filled buttons keep a contrast of 4.5 on both (`node tools/drive-next.mjs screens` measures it). Behind the pages lie outlines of our own circuits, or height lines as on a hiking map: `tools/flair.py` makes both.
