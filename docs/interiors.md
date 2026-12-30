# Interiors drawn by hand

For cars whose 3D model is empty inside. Nothing is taken from anybody's file: the shapes are written in `app/src/cockpit/interiors/`, after looking at photos. No photo, logo or font from them is in the repo.

- `shell.js` takes the windows, pillars, bonnet and door mirrors from the car's own body, so they are where the real car has them. The inside of the body becomes the lining.
- `raptor.js` and `dark-horse.js` (one file per car) have the driver's seat, the dash, the steering wheel, the doors and the mirrors. `kit.js` has the building blocks, `centre-screen.js` the still picture on the middle screen, `index.js` the list of cars.
- The gauges are the ones of `gauge-faces.js`.
- `outside.js` is what can be seen through the windows from outside: the same dash and wheel, with seats, door linings, floor and back wall. It also does this for the Corvette C8, with a plain dash. The exterior of all three is the model they always had.
- `app/test/interiors.test.js` checks that the driver sees the road, the gauges and all three mirrors.
- The setting "Cockpit interior" still offers the plain cockpit.

| Car | Photos looked at |
|---|---|
| F-150 Raptor R | The Drive's 2024 review: [the wheel from the front](https://www.thedrive.com/wp-content/uploads/2024/05/22/R0005145.jpg?quality=85), [the dash from the right](https://www.thedrive.com/wp-content/uploads/2024/05/22/R0005147.jpg?quality=85) |
| Mustang Dark Horse | CarExpert's 2024 gallery: [the dash](https://images.carexpert.com.au/resize/960/-/cms/v1/media/2023-02-2024-ford-mustang-dark-horse-8.jpg), [the trim in front of the passenger](https://images.carexpert.com.au/resize/960/-/cms/v1/media/2023-02-2024-ford-mustang-dark-horse-2.jpg), [seats and door](https://images.carexpert.com.au/resize/960/-/cms/v1/media/2023-02-2024-ford-mustang-dark-horse-5.jpg); Motor1: [the shifter](https://cdn.motor1.com/images/mgl/lEmy41/s3/2024-ford-mustang-dark-horse.jpg) |
| Mustang Dark Horse SC | Ford's photos of the Track Pack car, [seats and console](https://www.fromtheroad.ford.com/us/en/articles/2026/new-mustang-dark-horse-sc); what differs from the regular one is in `docs/dark-horse.md` |
