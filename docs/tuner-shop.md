# The tuner shop

GARAGE, SHOP, SETUP and the Workshop show the car in a tuner shop; DRIVE, the start screen and runs show it on its track.

| Part | File |
|---|---|
| The room, its signs and its light | `tools/shop.py` (Blender), writes `app/data/shop.bin`, `shop.json`, `shop-light.webp`, `shop-signs.webp` |
| Drawing it, reflections, the car's light | `app/src/shop/room.js` |
| The lift under the car | `app/src/shop/lift.js`, its button `app/src/ui/lift-button.js` |
| Which pages stand in it, coming and going | `app/src/shopping.js` |
| Where the camera may go | `ROOM` in `shopping.js`, `view(…, room)` in `render/showroom.js` |

## How it is made

- Three more lifts stand around, in the corners before the doors and at the front right, so that one is seen behind the car from most sides.
- One shape, one draw. Metres in the file, 10.17 units to a metre in the game. The car stands at 0, 0 and looks along +X.
- The light is worked out beforehand by Cycles: large faces have it on one picture, small ones in their corners. Only the lift under the car moves, which is lit like the car, so no lamp costs anything in the game.
- The floor mirrors two things: a cube picture of the room, taken once when it is loaded, and the car, drawn upside down into a small picture (640 points at most) for each frame.
- The paint mirrors the same room. `glare` lets it show the lamps brighter than the sky outside.
- The car's shade on the floor is a formula: how much of the light from above the body (length, width, height) and each tyre still let through (`beside()` in `room.js`). Darkest is the floor where a tyre stands on it. Without that the car seems to float (Adam, Dec 27), also with a reflection in the right place. `car.feet` has the tyres.
- It is loaded when the first of its pages is opened. Until then, or without a connection, the car stays on its track.

## Black paint on an iPhone (Dec 27)

Adam's iPhone showed the paint black and grey blocks in the floor. The picture of the room that the car mirrors held points that are no number: a colour fades to 0 across a face, ends a hair below 0 at its edge, and the power of a negative number is no number. The blurred copies of that picture spread one such point over half of all directions, the paint turned black, and so did the car's picture for the floor. The software renderer of our checks hides it: it makes 0 of such a power. Measured here: about one point below 0 in each picture of 512 x 512. Writing such numbers into the reflection by hand gave the picture of the iPhone.

So no shader takes the power of what could be below 0 (`app/test/shader-numbers.test.js` reads them all), and the room's shader throws away what is no number before it is drawn.

## The lift under the car

A double scissor lift, set into the floor: while it is down nothing stands before the car. SHOP raises the car by itself for Suspension and Drivetrain, because those parts sit under it; the button in the corner beside the car does it on every page in the shop, and has the last word until another kind of parts is opened. SETUP leaves the car on the floor, because there one wants to see its ride height.

| | Here | Real one |
|---|---|---|
| Rise of the platforms | until the wheels are 0.3 m off the floor, 0.5 to 0.9 m for the cars of the game | up to 1.79 m (70.5 in): BendPak SP-7XLF, flush mount; low-rise lifts for wheels and brakes stop at 0.61 to 0.64 m (24 and 25 in): P-9000LT, LR-60P |
| Width of a platform, overall width | 0.59 m, 2.1 m (hole in the floor) | 0.554 m, 2.07 to 2.22 m |
| Length of a platform | 1.45 m | 1.59 m; shorter here so that it fits between the wheels of every car of the game |
| Time to go up | 2 to 4 s | 45 to 55 s |

Sources: bendpak.com, SP-7XLF flyer 5175993 and LR-60P 5175728; tiresupplynetwork.com, P-9000LT 5175133. Depth of the hole (32 cm), length of the arms and the ram are our own choice.

- The blocks meet the lowest faces of the car's model above them (`under()`), so every car is held where its own sills are.
- Then the body goes up alone while the springs let the wheels hang, by the travel that `jumps.js` has for this car (`droop` in `springsOf()`), and the tyres get round again. Only then the wheels leave the floor.
- It stops when the wheels just clear the floor (`LIFT.clear`), and the camera's eye never goes below the car's sills: most models are empty underneath, and higher up one saw that (Adam, Dec 27: "doesn't go as high").
- The shade on the floor gets lighter the higher the car is: `body` in `room.js` has the height of sills, roof and tyres.
- It always rides, also when the device is set to reduce motion: a car that jumps up looked broken on Adam's iPhone (Dec 28), and one thing that moves slowly in a picture that stands still is not what that setting is about.

After a change: `node --test app/test/lift.test.js`, `node tools/drive-next.mjs menu --only=visit`.

## Changing it

    pip install bpy pillow
    python3 tools/shop.py --quick      # rough light, 30 s
    python3 tools/shop.py              # the real one, about 8 min
    python3 tools/shop.py --blend=f    # keeps the Blender file, to look around in it

Then `node --test app/test/shopping.test.js`: nothing may stand within 7.2 m of the car between 0.3 and 3.6 m, where the camera goes.

Only lamps with a constant strength (`glow`) are aimed at when the light is gathered. Strength from a picture or an attribute gives speckles.

Signs, posters and labels are our own; no real brands.
