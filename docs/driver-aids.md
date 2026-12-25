# ABS, traction control and stability control

For road cars and trucks on asphalt, in time attack, races and on the Drag Strip. Drift, dirt and low range do not use it. Asked for by Adam on Dec 25: "main focus is for road vehicles systems to help launches, wheel spin and handling". Code: `app/src/physics/road.js`, tests: `app/test/road.test.js`. Background: `ABS-TCS-ESC-research.md`.

## What changed

Before, a car on asphalt had one grip limit for everything, so no wheel could spin or lock, and such systems had nothing to do. Now each wheel has its own speed, load, brake and tyre. A tyre pushes or brakes hardest at 10% slip and grips sideways best at 7 degrees; when it slides it keeps 80%. The three systems only change brake pressure and engine torque. Nothing pushes or turns the car any more.

| System | Watches | Does |
|---|---|---|
| ABS | slip of each braked wheel | lets the pressure go at 1.3 times the best slip, waits until the wheel turns again, builds the pressure up again, about 2 to 3 times a second in front. Behind, both wheels get what the weaker one can take |
| Traction control | slip of the driven wheels | cuts the engine to what the tyres pass on, and brakes a wheel that spins alone |
| Stability control | the turn the driver asks for against the turn the car makes, and the slide | tail out: brakes the outer wheels, first the front one, and eases the gas. Running wide: less gas, and the inner rear brake |

Also new: a limited-slip differential, a coupling between front and rear with all-wheel drive, weight moving between the wheels, engine inertia. Rain now also makes launches and stops longer.

## Switches

- Settings > Driving: `abs` (on, off) and `tcs` (on, sport, off).
- Tuning > Grip: "Stability control", 0 is off.
- On the screen: ABS, TC and ESC, orange while they work, struck out when off. On a phone the start lights of the Drag Strip take their place.

## Figures

| | Source | In the game |
|---|---|---|
| Launch grip | worked back from the published 0-60 and quarter mile times (`drivetrain.js`) | Drag Strip within 5% of them, as before |
| Braking grip | published stops from 60 or 70 mph (`brakes.js`) | with ABS the Mustang needs 85 ft on its Sport tyres, before 82; without ABS about 100 |
| Cornering grip | published skid pad figures x 1.25, Adam's choice (`grip.js`) | held on a circle within 6% |
| ABS rhythm | 2 to 4 times a second in front (Day and Roberts) | 2 to 3 |
| ABS off | - | stops 12 to 18% longer |
| Traction control off | - | strong rear-drive cars need 0.35 to 0.8 s longer to 60 mph with the gas held down |

A simulated driver who follows the racing line needs 1 to 5% longer for a lap than before, because tyres need a moment to build up force and braking shares grip with turning. Opponents still use the simple limit (`speeds()` in `race.js`). On Hard their first lap is 0.2 to 2% quicker than that driver's.

## Our own choices, not measured

- The shape of the tyre curve (10% slip, 7 degrees, 80% left) is one for all cars. Real tyres differ.
- The rear tyres have up to 20% more sideways grip than the front ones, as wider tyres would; "Power oversteer" takes some of it away.
- The numbers in `AIDS`: how early and how strongly each system answers. Makers do not publish theirs.
- The driver's hands: full steering asks for 1.1 times the limit, and the wheels are turned until the tyres have the slip for it. Counter-steer help acts only when the rear tyres slide.
- The Corvette's launch asks for very sticky rear tyres (1.75 times the grip of its published stop), so it hardly spins its wheels with everything off.
