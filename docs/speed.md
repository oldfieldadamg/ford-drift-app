# The sense of speed

Setting `rush` (View, "Sense of speed"), on by default. Off by itself when the device asks for less motion, and in the drone replay. `render/rush.js` has the rules and the shader, the last draw of `render/glow.js` lays it on.

## How it works

A film camera is open for a moment, and what moves in that time is smeared along its way. So each point of the finished picture asks: how far did I move?

1. The place of the point is taken from a simple model of the world: a level plane at the height of the car, and beside the road a wall (half the road and 3.5 m away, `beside` in `stage.js`). No depth picture is needed.
2. That place slides past at the car's true speed and direction, for 1/75 second at 150 mph. Projected again, that gives the way of the point in the picture. Far ahead it is next to nothing, at the edges it is long. In a slide the streaks follow the slide, not the nose of the car.
3. Seven looks along this way in a copy of the picture are averaged. Ways of less than 0.5% of the height do not count (`0.005`), longer than 7.5% they do not get.
4. On the ground beside the car light and dark lines are added, which pass at the car's true speed, so that smooth asphalt and sand streak too.

Nothing below 45 mph (`FROM`), full at 150 (`FULL`). The cars travel with the camera, so they stay sharp: the six nearest are left out by the frame around each in the picture (`userData.movers`, the same boxes that `rebuild.js` uses). In the cockpit it is laid on before the cabin is drawn.

Our own choices, not measured: 1/75 second (a film camera has 1/48, action cameras less), the distance of the wall, the strength of the lines.

## What it costs

One copy of the picture that glow and wet roads make anyway, and up to seven looks for the points at the sides. On the software renderer, 1280 x 720 pixels, five places on Haruna and Tsukuba: about 365 ms a picture without it and 410 ms with it, 12% more. Below 45 mph it costs nothing. Not measured on a phone.

After a change: `node --test app/test/rush.test.js`, then pictures at 60, 90 and 150 mph with the chase, close and cockpit cameras.
