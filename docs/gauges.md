# The Fords' and the AE86's gauges

(Loaded when the first of these cars is seen from its seat; `hasScreen()` in `gauge-places.js` lists them.) `app/src/cockpit/gauge-faces.js` draws the screen behind the wheel of seven Fords by hand, after photos of the real ones (looked at Dec 23, 2026). No photo, font or logo is copied into this repo; links only. Only revs, speed and gear are live. Fuel, temperatures, pressures, mileage and trip figures are part of the picture.

| Car | What is drawn | Photo |
|---|---|---|
| Mustang Dark Horse | 2024 Mustang, Track screen | [CJ Pony Parts](https://www.cjponyparts.com/media/images/resource-center/articles/body/5_s650-mustang-digital-dash-overview-drive-modes-track-drag.jpg) |
| Mustang GTD | Track screen, press picture | [Carscoops](https://www.carscoops.com/wp-content/uploads/2024/06/Mustang-GTD_Performance-cluster_01.jpg) |
| Mustang Mach 1 | 2018 to 2023 Mustang, Sport screen | [CJ Pony Parts](https://www.cjponyparts.com/media/images/resource-center/articles/body/mustang-lcd-cluster-display-2.jpg) |
| Ford GT40 | six round dials, drawn on the model's own faces: rev counter, water, oil pressure, oil temperature, fuel, amperes | `docs/gt40.md` |
| Shelby GT500 | the Mach 1's screen, redline at 7,500 | as above |
| Ford GT | Sport screen, press picture | [Carscoops](https://www.carscoops.com/wp-content/uploads/2017/01/a3b40032-ford-gt-instrumet-panel-detailed-1.jpg) |
| Bronco | needle for the speed beside the 8-inch screen | [Bronco6G](https://cdn.bronco6g.com/attachments/25/25813-10dfc4b2d7f1189cb82ff059b6a904d1.webp) |
| F-150 Raptor R | 2023 Raptor R in Baja mode; the row of revs is from the 2024 F-150 | [The Drive](https://www.thedrive.com/wp-content/uploads/2023/05/26/2023FordF150RaptorR-0051.jpg), [F150gen14](https://cdn.f150gen14.com/attachments/112/112838-4829f52517511de4e066dacc86f6e327.webp) |
| Porsche 911 Turbo S (`gauge-porsche.js`) | a real rev counter in the middle, two curved screens beside it: speed, assistance, car data, range and temperature | press photos of the 992 on [newsroom.porsche.com](https://newsroom.porsche.com) |
| BMW 525i (`gauge-bmw.js`) | the four dials for the USA, places measured in pixels: 150 mph, 7,000 rpm with the MPG scale below it, fuel, coolant, the row with display and service lights | photo 13 of [this 1990 car](https://www.grautogallery.com/vehicles/12101/1990-bmw-525i) |
| AE86 BEAMS coupe (`gauge-beams.js`) | round dials: 9,000 rpm with red from 8,200 (the model's: 8,000 and 7,500), 130 mph, fuel, water, oil, a row of lamps | the cluster of Adam's model, see `docs/ae86-beams.md` |
| Nissan Silvia S13 (`gauge-silvia.js`) | the analog dials of the Japanese car, places measured in pixels: fuel, 180 km/h, 9,000 rpm with red from 7,500, coolant, odometers, clock, warning lights | [this 1992 car](https://www.japaneseclassics.com/vehicle/1992-nissan-silvia-yellowish-silver-s13/) |
| AE86 Sprinter Trueno | the "electronic display" of 1983, green lamps on black | the dash printed on Martin Trafas's model (CC BY 4.0), see `tools/ae86.mjs` |

Different from the real cars: numbers are larger, so that they can be read in the game; the gear is always shown large; the Mach 1's speedometer goes to 180 instead of the 160 in the photo; at the redline the gear turns red, as a sign to shift. On the AE86's display the gear is ours: the real one does not show it. The BMW's shows no gear either, as in the real car.
