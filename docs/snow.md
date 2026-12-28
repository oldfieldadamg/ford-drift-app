# Snow

Timber Ridge in the off-road park has snow above about 260 ft over the camp. Packed snow and ice on Snowline and Backside, up to 16 in of fresh snow where nobody plowed, and the Snow Lab with six lanes side by side: ice, packed snow, 8, 16, 24 and 32 in.

| File | What |
|---|---|
| `app/src/physics/snow.js` | the formulas: pull, sinking in, what holds a wheel back, the belly on the snow. Numbers in and out only |
| `app/src/physics/tyre-snow.js` | what each tire does on snow, against the all-terrain |
| `app/src/physics/soil.js` | `snow`, `packed`, `ice` in `SOILS`; ruts, lumps and spray |
| `app/src/physics/east.js` | where it lies: `STRETCHES`, `driftAt`, `LANES` of the Snow Lab |
| `app/src/world/build/ridge.js`, `world/photo-shader.js`, `world/tree-shader.js` | how it looks on the ground, with patches of bare earth, and along the boughs |

## Numbers

All-terrain tire, share of the load on it:

| | 38 psi | 20 psi | 12 psi |
|---|---|---|---|
| Packed snow | 0.27 | 0.28 | 0.28 |
| Fresh snow, 3 in or more pressed down | 0.32 | 0.36 | 0.39 |
| Ice | 0.09 | 0.09 | 0.09 |
| Share of fresh snow that the tire presses down | 0.58 | 0.52 | 0.40 |

- **Pull**: the fits of the U.S. Army's Cold Regions Research and Engineering Laboratory to tests with trucks, with the pressure p on the ground in kPa: 0.851 p^0.823 in undisturbed snow, 0.321 p^0.97 on packed snow (Report 90-13, [ADA232866](https://apps.dtic.mil/sti/citations/ADA232866)). Their Humvee measured 0.34 to 0.41 in fresh snow, 0.29 packed.
- **Sinking in and resistance**: the same report. A tire presses snow to 500 to 650 kg/m3, depending on its pressure; the resistance goes with the arc of the tire in the snow, its width and the snow's density. Less air means a longer print, less sinking in, less to push away and more pull: that is why 12 psi gets through 32 in and 38 psi does not (`app/test/snow.test.js`).
- **Ice**: 0.093, from an all-terrain tire that stopped from 20 km/h in 17 to 18 m (tyrereviews.com, "HT vs AT vs MT vs Winter Tyres on Snow"). The Army's fit, 0.127 p^1.06, gives more, on rougher ice.
- **Tires**: braking distances of that same test. A mud-terrain has 0.87 of the all-terrain's grip on packed snow. Summer tires have about half of a winter tire's (GO! Mobilitätsmagazin, 2025).
- **Density**: fresh snow 180 kg/m3 (a day or two old), a road packed hard 560; both within what the Army tested.

## Our own choice

- 15% more pull in deep snow for a tread as deep and open again as the all-terrain's (`digsIn`). Drivers report that mud-terrains do better in deep snow; nobody measured it that we found.
- The belly slides on snow with a friction of 0.1. Summer tires on ice: the same share as on snow.
- Wong's numbers for the soil `snow` (kc to holds) are from memory and only count for the push from the side.
- Traction does not fall with speed, the sun does not melt anything, and there are no snow chains.
- Spray is grayer than snow in the sun: white puffs on top of each other glowed.
- Sounds: by ear.
