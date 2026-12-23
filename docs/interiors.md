# Interiors drawn by hand

For cars whose 3D model is empty inside. Nothing is taken from anybody's file: the shapes are written in `app/src/cockpit/interiors/`, after looking at photos. No photo, logo or font from them is in the repo.

- `shell.js` takes the windows, pillars, bonnet and door mirrors from the car's own body, so they are where the real car has them. The inside of the body becomes the lining.
- `raptor.js` (one file per car) has the driver's seat, the dash, the steering wheel, the doors and the mirrors. `kit.js` has the building blocks, `centre-screen.js` the still picture on the middle screen, `index.js` the list of cars.
- The gauges are the ones of `gauge-faces.js`.
- `app/test/interiors.test.js` checks that the driver sees the road, the gauges and all three mirrors.
- The setting "Cockpit interior" still offers the plain cockpit.

| Car | Photos looked at |
|---|---|
| F-150 Raptor R | The Drive's 2024 review: [the wheel from the front](https://www.thedrive.com/wp-content/uploads/2024/05/22/R0005145.jpg?quality=85), [the dash from the right](https://www.thedrive.com/wp-content/uploads/2024/05/22/R0005147.jpg?quality=85) |
