# The driver

A race driver with a closed helmet, a three-layer suit, gloves and boots. Seen in three places: the player's own arms and legs from the cockpit, the driver behind the windows from outside, and standing beside the car in the garage, under GARAGE, Driver, where the outfit is chosen (Adam, Dec 29: "one that's VERY good. With an outfit you can change the colors on for driver customization [...] excellent looking helmet, arms and fingers for cockpit view").

## Where things are

| File | What |
|---|---|
| `app/src/driver/door.js` | the way in: `wear()` puts on an outfit, `createPassenger()` seats the driver of the player's car, `createStanding()` the one in the shop. Everything else is fetched by it after the first picture |
| `look.js` | designs, visors, colors, the first outfit, and `outfit()`, which cleans a saved one (`save.outfit`; `save.driver` is the player's name) |
| `figure.js` | the driver as things to draw, in three views: `seat`, `car`, `stand` |
| `body.js` | the skeleton: turning joints, reaching with an arm or leg, bending fingers |
| `grip.js` | finds the rim of a steering wheel from its shape (`findRim`), and how a hand closes around a rim of that thickness |
| `hands.js` | both hands on the wheel: they go with it, take a new hold one after the other, and let it run through when it spins faster than hands can follow |
| `feet.js` | how high the floor of this car is under each heel |
| `materials.js` | cloth, lacquer and visor, on top of the cars' own materials, so that light, shade and mist are the same |
| `ui/wardrobe.js` | the garage's page; the camera for it is `person()` in `render/showroom.js` |
| `tools/driver/` | makes the shapes and pictures in Blender, from formulas and simulations. No photos, no other game's files |

## How it is made

- **Body:** MakeHuman's base mesh and targets, both CC0; `tools/driver/body.py` says where to get them. A fit person of 1.75 m, drawn 2% larger. The bones have the names of 3ds Max's Biped without "Bip01", so that other people in the game can wear the same things.
- **Suit:** cut from the skin, sewn a little too large and let fall on the driver by Blender's cloth simulation, once seated and once standing. Folds, seams, the stretch panels under the arms and the cuffs are baked into a relief.
- **Gloves:** the hand of the body, thickened, with outer seams along the fingers, gathers at the wrist and grip print in the palm, worked out on 440,000 points and baked onto 5,000 triangles. The grip on six rim thicknesses from 22 to 48 mm is worked out beforehand (`pose.py`).
- **Helmet:** a closed circuit helmet of our own shape with a head behind the visor. Its paint is ten pictures of our own.
- **Colors:** the gloves are light to start with, because dark ones cannot be seen in a dark cabin. A paint picture only says how much of the second, the third and the fixed black there is at a dot. The shader mixes the three chosen colors in, so any color works and nothing has to be downloaded again. Its edges stay sharp from close by.
- No real maker's name or logo is on anything. The chevron is ours.

What we looked at: photos of FIA suits, gloves and helmets for where seams, stretch panels, straps and vents are, and the drivers of Gran Turismo 7, Forza Motorsport and Assetto Corsa. In the cockpit those games show gloves with their seams, a hold at a quarter to three, and hands that cross over.

## In a car

- `cockpit.js` reads the rim off the wheel of whatever car it shows, so a player's own car gets hands too. The lower the wheel stands in the view, the higher the hands hold it, so that they can be seen. Then the body moves up to 20 cm forward or back until the arms are bent. If an arm is still too short, the shoulder comes forward.
- A hand goes with the wheel as far as the arm reaches, at most 112 degrees, then lets go and takes it again in a third of a second. Never both at once. On a long way it passes in front of the spokes and not around the rim, or the arm would go through the door.
- The thumb lies along the side of the rim that faces the driver and follows its curve (`arc()` in `pose.py`).
- The boots stand on the floor of the car: a ray straight down through the cabin.
- From outside, eyes, rim and roof come from `app/data/driver/seats.json`, which `node tools/driver/seats.mjs` reads out of the cockpits. **A new car, or a change to a cabin, needs a run of it.** The F1 car's place is measured by hand there (`PLACES`), leaning back 26 degrees. Only cars with windows one can look through show a driver, and none of a player's own.
- Rivals, ghosts and the tandem car have no driver yet.

## Cost

| | Triangles | Draws | Download |
|---|---|---|---|
| From the seat | 16,700, plus 5,800 for shadows | 6 | 1.6 MB when the cockpit is first looked out of (phones 1 MB) |
| From outside | 8,000 to 10,000 | 8 | 0.65 MB after the first picture |
| In the garage | 34,000 | 10 | 1.4 MB when the page is first opened |

The start download grows by 7 KB. The GT40 on Haruna in a race takes 535,000 of 540,000 triangles from its cockpit; the player's gloves throw no shadow for that reason. Not measured on a phone.

## After a change

    node --test app/test/driver.test.js
    node tools/drive-next.mjs cockpit --car=ford_gt40_1968 --jobs=1
    node tools/drive-next.mjs menu --only=visit

To make the shapes again: the first lines of `tools/driver/make.py`. A new design for the suit is a function in `suit.py`, one for the helmet in `helmet_paint.py`, plus a line in `look.js` and a small drawing in `ui/wardrobe.js`.
