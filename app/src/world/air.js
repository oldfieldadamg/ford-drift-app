// What the clouds and the mist do to everything under them: shade that drifts over the land, and haze that lies in low places. The clouds themselves are worked out in render/clouds.js, which is loaded after the first picture; until then, and with the settings off, nothing here changes anything.
import { Vector3, Vector4 } from 'three';

export const METRE = 10.17, WIDE = 24000 * METRE; // units; WIDE: until the clouds repeat, in units

/** The same objects for all materials.
 * uCloudShade: how much of the sun gets through the clouds, seen from the ground at height 0. uCloudAt: [where the clouds have drifted to, x and z, 0 to 1; how much their shade counts; nothing].
 * uCloudLean: how far the shade moves for each unit of height, towards the sun, x and z.
 * uHazeAway, uHazeToward: colour of the haze opposite the sun and below it, when it is low. uSunSide: [way to the sun, x and z; how much of that, 0 by day].
 * uMist: [how thick at the bottom, for each unit of the way; how quickly it thins out with height; height of the bottom; time]. uMistSun: the light that it scatters towards the eye when one looks at the sun. */
export const AIR = { uCloudShade: { value: null }, uCloudAt: { value: new Vector4() }, uCloudLean: { value: new Vector3() }, uMist: { value: new Vector4(0, 0.01, 0, 0) }, uMistSun: { value: new Vector3() }, uHazeAway: { value: new Vector3() }, uHazeToward: { value: new Vector3() }, uSunSide: { value: new Vector3(1, 0, 0) } };

/** A low sun lights only its own side of the sky: in photos of real evenings the horizon under it is orange and 5 to 25 times as bright as the one behind us, which is a dull blue (docs/film-look.md). way: from the eye. */
export const SIDES_OF_SKY = `float sunSide(vec3 way) { float to = 0.5 + 0.5 * dot(way.xz, uSunSide.xy) / max(length(way.xz), 0.001); return to * to; }
vec3 hazeAt(vec3 way, vec3 plain) { return uSunSide.z > 0.0 ? mix(plain, mix(uHazeAway, uHazeToward, sunSide(way)), uSunSide.z) : plain; }`;

export const AIR_HEAD = `
uniform sampler2D uCloudShade; uniform vec4 uCloudAt, uMist; uniform vec3 uCloudLean, uMistSun, uHazeAway, uHazeToward, uSunSide;
${SIDES_OF_SKY}
/** The sun that the clouds let through, 0 to 1. */
float underClouds(vec3 place) {
 return uCloudAt.z > 0.0 ? mix(1.0, texture2D(uCloudShade, (place.xz - uCloudLean.xz * place.y) * ${(1 / WIDE).toExponential(6)} + uCloudAt.xy).r, uCloudAt.z) : 1.0;
}
/** How much of the light from here is lost in the mist on its way to the eye: as an exponent. Its thickness falls with height like that of the air, so the sum along the way is a formula (iquilezles.org/articles/fog). */
float mistOver(vec3 place) {
 if (uMist.x <= 0.0) return 0.0;
 vec3 way = place - cameraPosition; float low = max(cameraPosition.y - uMist.z, 0.0), high = max(place.y - uMist.z, 0.0), k = (high - low) * uMist.y;
 float sum = exp(-low * uMist.y) * (abs(k) < 0.001 ? 1.0 : (1.0 - exp(-k)) / k) * length(way);
 return uMist.x * max(sum - 500.0, 0.0); // the next 50 m stay clear: one has to see the road
}
`;

/** Instead of three.js's fog, for the cars: AIR_HEAD goes before main(). */
export const AIR_FOG = `#ifdef USE_FOG
{
 vec3 way = (vec4(-vViewPosition, 0.0) * viewMatrix).xyz, haze = hazeAt(way, fogColor);
 float mist = mistOver(cameraPosition + way);
 #if NUM_DIR_LIGHTS > 0
 haze += uMistSun * pow(max(dot(-normalize(vViewPosition), directionalLights[0].direction), 0.0), 5.0);
 #endif
 gl_FragColor.rgb = mix(gl_FragColor.rgb, haze, 1.0 - exp(-fogDensity * fogDensity * vFogDepth * vFogDepth - mist));
}
#endif`;

/** Heights of the ground of a track, units: { low, high }, without the few lowest and highest places. height: (x, y) => units. around: [x, y, half the width] of the square that counts. */
export function reliefOf(height, [x, y, half]) {
  const all = [];
  for (let i = 0; i < 24; i++) for (let j = 0; j < 24; j++) all.push(height(x + half * ((i + 0.5) / 12 - 1), y + half * ((j + 0.5) / 12 - 1)));
  all.sort((a, b) => a - b);
  return { low: all[23], high: all[all.length - 24] };
}

const soft = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
/** How mist lies on a track. low, high: heights of its ground, units. weather: { sky, tod }. Returns [thickness, thinning, bottom] for uMist. */
export function mistOf({ low, high }, { sky, tod }) {
  const much = { day: { clear: 0.1, overcast: 0.5, rain: 0.9 }, golden: { clear: 0.6, overcast: 0.7, rain: 1 }, dusk: { clear: 0.9, overcast: 0.9, rain: 1 }, night: { clear: 0.8, overcast: 0.8, rain: 1 } }[tod]?.[sky] ?? 0;
  const relief = (high - low) / METRE, hilly = soft(15, 90, relief), deep = (9 + Math.min(70, relief * 0.3) * hilly) * METRE; // height over which it thins out to a third: a layer over a field, or a valley filled with it
  return [much * (1 - 0.5 * hilly) * 0.003 / METRE, 1 / deep, low];
}
/** How much of the headlights one sees in the air itself, 0 to 1. power: of the lamps, thick: of the mist, uMist.x. By day next to nothing, in clear air nothing. */
export const beamsIn = (power, thick, rain) => Math.max(0, (power - 0.4) / 0.6) * Math.min(1, thick * METRE * 130 + (rain ? 0.6 : 0));
