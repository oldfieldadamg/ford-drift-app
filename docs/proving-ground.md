# Truck Proving Ground (`proving`)

A loop of 640 m with nine obstacles on two straights. All shapes are formulas in `app/src/physics/proving.js`, in metres.

| Obstacle | Size | Where the size comes from |
|---|---|---|
| Hill | 30% up, 40% down, 5 m high | Aberdeen's slopes: 5 to 60%, with 30, 40, 45, 50 and 60% on concrete [1] |
| Steep hill | 60% (31 degrees) up and down, 8 m high | Aberdeen's steepest [1] |
| Side slope | 20, 30 and 40% (22 degrees), down to the right | Aberdeen has 20, 30, 35 and 40% [1] |
| Staggered bumps | 6 in high, 6 ft apart, left and right in turn | Aberdeen's 6-inch washboard has bumps every 6 ft [1]. Left and right in turn is ours |
| Moguls | 10 in, left and right in turn, 7.4 m from one to the next on the same side | Ours. Half of that is about a truck's wheelbase (Raptor R 3.7 m, Bronco 2.95 m), so front and rear axle twist opposite ways |
| Deep moguls | 20 in, the same distance | Ours. More than the wheels can follow (Raptor R: 13.0 in of travel in front, 14.1 in behind [2]), so one lifts |
| Logs | 10 in above the ground, four of five askew by 20 degrees | Ours. The wheels follow the path of a 35 to 37-inch tyre over a round log |
| Rock bed | 4 to 11 in, about one stone a square metre | Ours. Lowest point of the Raptor R: 13.1 in [2], Bronco on 35-inch tyres: 11.5 in [3] |
| Water | 20 in deep, 24 m long, ramps of 7 m (about 13% at the steepest) | Ours. Well under the 33.5 in Ford allows the Bronco. What it does to a truck: `water.md` |
| Sand | the bend after the logs, loose 40 cm deep | Ours. How it gives way: `soft-ground.md` |

The tops and feet of the hills are round (radius 8 m at 60%), because the game does not know when the underside of a car touches the ground. Published limits: Raptor R 33.1 degrees in front, 24.4 in the middle, 24.9 behind [2]; Bronco on 35-inch tyres 43.2, 26.3 and 37.0 [3].

## What it changed in the driving, on every dirt track

- **Weight on a slope.** A slope carries less than the whole weight of a car (cosine). Grip and load go down with it: by a quarter at 60%, by 1% at 10%.
- **Parked.** The brakes hold a parked car on dirt up to a slope of 68%, the friction of dry earth. Before, 45% on every ground, and on steeper ones it crept. A parked car leans and loads its lower wheels as a rolling one does.
- **Brake on the way down.** On dirt steeper than 15%, the press of the brake pedal that stopped the car also holds it. Reverse needs a new press. Before, the car stopped and then climbed back up backwards.
- **Picture.** A wheel that hangs in the air is drawn hanging, not on the ground.

Not physical: dirt grip is about 1 g (`DIRT_GRIP` in `grip.js`), real dry earth about 0.68. A real truck needs most of its grip on the 60% hill; here it has plenty left. `Grip on dirt` at 0.7 (Settings, Developer) is about real.

## Sources

1. US Army, Test Operations Procedure 1-1-011, Vehicle Test Facilities at Aberdeen Proving Ground, 1981: https://apps.dtic.mil/sti/pdfs/ADA103325.pdf
2. Ford, 2024 Raptor and Raptor R technical specifications: https://www.fromtheroad.ford.com/content/dam/fordmediasite/us/en/library/2024/specs/2024-Ford-Raptor-and-Raptor-R-Tech-Specs.pdf
3. Ford, 2022 Bronco technical specifications: https://www.fromtheroad.ford.com/content/dam/fordmediasite/us/en/library/2022/specs/2022-Ford-Bronco-Technical-Specifications.pdf
