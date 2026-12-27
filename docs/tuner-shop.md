# The tuner shop

GARAGE, SHOP, SETUP and the Workshop show the car in a tuner shop; DRIVE, the start screen and runs show it on its track.

| Part | File |
|---|---|
| The room, its signs and its light | `tools/shop.py` (Blender), writes `app/data/shop.bin`, `shop.json`, `shop-light.webp`, `shop-signs.webp` |
| Drawing it, reflections, the car's light | `app/src/shop/room.js` |
| Which pages stand in it, coming and going | `app/src/shopping.js` |
| Where the camera may go | `ROOM` in `shopping.js`, `view(…, room)` in `render/showroom.js` |

## How it is made

- Three lifts, in the corners before the doors and at the front right, so that one is seen behind the car from most sides.
- One shape, one draw. Metres in the file, 10.17 units to a metre in the game. The car stands at 0, 0 and looks along +X.
- The light is worked out beforehand by Cycles: large faces have it on one picture, small ones in their corners. Nothing in the room moves, so no lamp costs anything in the game.
- The floor mirrors two things: a cube picture of the room, taken once when it is loaded, and the car, drawn upside down into a small picture (640 points at most) for each frame.
- The paint mirrors the same room. `glare` lets it show the lamps brighter than the sky outside.
- The car's shade on the floor is a formula: how much of the light from above the body (length, width, height) and each tyre still let through (`beside()` in `room.js`). Darkest is the floor where a tyre stands on it. Without that the car seems to float (Adam, Dec 27), also with a reflection in the right place. `car.feet` has the tyres.
- It is loaded when the first of its pages is opened. Until then, or without a connection, the car stays on its track.

## Changing it

    pip install bpy pillow
    python3 tools/shop.py --quick      # rough light, 30 s
    python3 tools/shop.py              # the real one, about 8 min
    python3 tools/shop.py --blend=f    # keeps the Blender file, to look around in it

Then `node --test app/test/shopping.test.js`: nothing may stand within 7.2 m of the car between 0.3 and 3.6 m, where the camera goes.

Only lamps with a constant strength (`glow`) are aimed at when the light is gathered. Strength from a picture or an attribute gives speckles.

Signs, posters and labels are our own; no real brands.
