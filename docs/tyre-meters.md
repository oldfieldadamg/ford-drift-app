# Tyre load meters

Four tyres from above, beside the rev counter (`app/src/ui/tyre-meters.js`, `#hTyres`). Asked for by Adam on Dec 27, 2026: "Revise tire load widget to be 4 meters for the tires in their respective places, turning red when a tire reaches its load limits. Benchmark other games with this sort of telemetry." They took the place of the small yellow front axle and of the four squares of low range. Setting: `meters` (View).

## What they show

- **Size: load.** Against a quarter of the car's weight: 0.55 + 0.45 times that, up to twice the load.
- **Fill: share of the grip in use**, from the curve that drives the car (`curve()` in `road.js`): 1 - (1 - s)^2 up to the best slip, s = 1. In low range the force asked against the most the ground gives (`h.uses` in `crawler.js`).
- **Yellow** from 85%. **Red** from 99%, which is 90% of the best slip, or sliding: the tyre has no more to give at the load it carries. That is its grip limit, not the load printed on its side wall, which the game does not know. Red stays for 0.15 s, or it would flicker with ABS.
- **Dashed**: under 4% of a standing wheel's load, the wheel is off the ground.
- The front tyres turn with the steering, twice as far as the real ones, to be seen at this size. So "turned and pushing" still shows, which Adam asked for on the same day.

Tyres of v4.8's simple model have no four loads: then there are no meters. On phones they look for a free place (`settle()` in `hud.js`).

## Other games

| Game | Load | Limit |
|---|---|---|
| [Forza Motorsport 4](https://segmentnext.com/forza-motorsport-4-tuning-guide-and-car-upgrades/) | red circle for each tyre, grows with load, gone in the air | a line for the grip asked; longer than the circle: sliding |
| [Gran Turismo 5](https://www.gtplanet.net/forum/threads/tire-load-indicator-how-does-it-work.226634/) (players quoting the manual) | four circles from above, grey: most grip | white: grip in use. Red flash when the suspension bottoms out |
| [Assetto Corsa, Live Telemetry](https://www.overtake.gg/downloads/live-telemetry.31666/) | circle that grows evenly with load | |
| [Assetto Corsa, Slip Monitor](https://www.overtake.gg/downloads/slip-monitor.85014/) | bar, standing load in the middle | by slip: blue, green at the peak, yellow, red |
| [Assetto Corsa, TrainingWheels](https://www.overtake.gg/threads/trainingwheels.272584) | | yellow: pushing, red: lost |
| [BeamNG, Vitamin A](https://www.modland.net/beamng.drive-mods/other/vitamin-a-tire-contact-monitor.html) | ring, green at standing load to red at full load | |
| [Live for Speed](https://en.lfsmanual.net/wiki/Keys) | F9: loads and temperatures | F: forces as arrows |

Size for load is from Forza and Live Telemetry, filling from Gran Turismo, red for "no more" from most of the others. Our own choice: the 85 and 99%, how far a tyre grows, and no green, because Adam wants the screen quiet.

After a change: `node --test app/test/tyre-meters.test.js app/test/cluster.test.js`, `node tools/drive-next.mjs phone`.
