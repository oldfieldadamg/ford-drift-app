# Film look: colors, evening skies, road shine, beams and fast wheels

Five of the twelve techniques Adam asked about on January 1, 2027. The other seven were already in the game or not worth their cost on a phone: procedural noise (`world/grain.js`), normal maps (reliefs of the photos), ambient occlusion (`tools/car-shade.mjs`, `tools/trees/shade.js`), soft shadows (`world/still-shade.js`), planar reflection (`world/wet.js` looks reflections up in the picture before instead), light through leaves (`world/crown.js`) and particles.

## Colors (`render/grade.js`, setting "Film colors")

three.js calls `CustomToneMapping` at the end of every material. Ours takes some glow out of the greens, adds 6% color, lifts very deep shade, makes shade a little cooler and light a little warmer (`MOODS`, for each time of day), and lets bright places run out softly above 0.6 instead of cutting them off. How strong each of these is, is our own choice, by eye.

- It is done while each surface is drawn. A pass over the finished picture would look the same, but a phone has to fetch that picture back for it.
- `toneMappingExposure` is the one number three.js gives to all materials. It holds the time of day before the point and the strength behind it, half as large (`exposureFor()`).
- Up to 7.2 no released game had any tone curve: the build takes spaces out of the shader text, so the text to be replaced was never found. `app/test/finer.test.js` and `film.test.js` look for that.
- The tuner shop keeps plain colors, so that a paint looks there as it was chosen.

## Evening skies (`SIDES_OF_SKY` in `world/air.js`, `sides` in `world/weather.js`)

Measured in HDRIs of real skies from Poly Haven (CC0; qwantani, belfast_sunset, kloofendal, spruit_sunrise): with a low sun the horizon below it is orange and 5 to 25 times as bright as the one opposite, which is a dull blue or grey. At midday it is nearly the same all round. Ours was the same all round at every time of day.

Now sky and haze have two colors at golden hour and dusk, away from the sun and towards it, blended by direction. The difference is smaller than in the measured skies, because a screen shows far less than 25 to 1. Under clouds 30% of it is left, in rain nothing.

## Road shine (`uSheen` in `world/surface.js`)

Each kind of surface had one roughness. Now the photo that gives asphalt, paint lines, steel, concrete and rock their color also says where stones are polished and where not, so a low sun breaks up on the road. Wet places keep what `world/wet.js` gives them. How much is our own choice. It reads no further picture.

## Beams (`render/beam.js`)

What the headlights light up in the air, in rain and mist after dark. One draw of a box around the beams, which adds up the light at seven points along the line of sight. The points are spread by the angle seen from the lamp (Kulla and Fajardo, Importance Sampling Techniques for Path Tracing in Participating Media, 2012), so seven are enough. `beamsIn()` says how much: full in rain at night, little on a clear night, next to nothing by day. It fades out when the camera gets into the beams, so the cockpit does not have it. Loaded when it is first needed.

## Smoke in the light of the lamps (`LAMPS` in `render/smoke.js`)

Smoke and spray take the light of the car's own headlights and tail lamps, and of the headlights of one other car, the nearest or the partner in tandem. Smoke sends most light on in the direction it came from, so it is brightest when one looks towards the lamp.

## Fast wheels (`render/spin.js`)

A camera mixes what passes a point while it is open. So a fast wheel is a smooth disc, in each ring the average of its spokes and gaps. `spinFace()` works that disc out once from the shape of the wheel the car wears (96 x 96 places, 12 rings), one wheel at a time a few pictures after the start. From about 21 mph (28 rad/s) it moves forward out of the gaps between the spokes, and at about 55 mph (75 rad/s) it covers them: then a spoke of five reaches the place of the next one in 1/60 s. A lip that looks the same all round is left out, so it keeps its polish. Its materials are the car's own, so no shader is made during the drive. Not on dirt. In tandem the other car has it too; in races the opponents, which are drawn many at a time, do not.

## Cost

On the software renderer of a cloud computer, 640 x 320, against 7.2: Tsukuba in rain at night 3% more time per picture, smoke at night on the skid pad 3%, Ebisu Minami with the colors alone 2.5%; at dusk there a run came out 10% shorter, which shows how much these times vary. Beams and road shine are not measurable on their own. Not measured on a phone.

## After a change

`node --test app/test/film.test.js app/test/finer.test.js app/test/air.test.js app/test/smoke.test.js`, then pictures at dusk, in rain at night, and a car from the side at 80 mph.
