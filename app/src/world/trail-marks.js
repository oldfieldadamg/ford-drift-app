// What makes a trail look like one from close by: an edge where the forest floor or grass ends, packed earth inside it, and the two shallow tracks of all who drove there before, with a low ridge between them.
// Each point of the ground says how far it is from the middle of its trail, in the number that trees use for swaying (phase): 64 is the middle, 12 more is a metre to the right, 0 is no trail. The rest is worked out for each pixel, so it costs no triangles. The tracks are only drawn, 9 cm deep: what the tyres dig themselves is in physics/soil.js.
const HERE = 1.6, EDGE = 2.6; // metres: so far from the middle a place keeps its true distance; there the edge is drawn, however wide the trail is

/** The number for a point y metres to the right of the middle of a trail that is 2 * half wide: 1 to 127. */
export function trailMark(y, half) {
  const d = Math.abs(y), v = d <= HERE ? d : d <= half ? HERE + (d - HERE) / (half - HERE) * (EDGE - HERE) : EDGE + d - half;
  return Math.max(1, Math.min(127, Math.round(64 + Math.sign(y) * v * 12)));
}

/** Inside "if (drawn)", before the photos. vTrail: the number above. */
export const TRAIL_LOOK = `
 vec3 trailBumps = vec3(0.0);
 if (drawn && is(11.0) && vTrail > 0.5 && dist < 2200.0) {
  float v = (vTrail - 64.0) / 12.0; vec2 dv = vec2(dFdx(v), dFdy(v)), ex = dFdx(vPlace.xz), ey = dFdy(vPlace.xz); float area = ex.x * ey.y - ex.y * ey.x;
  vec2 to = abs(area) > 1e-9 ? vec2(dv.x * ey.y - dv.y * ex.y, dv.y * ex.x - dv.x * ey.x) / area : vec2(0.0); float steep = length(to) * 10.17; // to the right, across the trail
  float real = 1.0 - smoothstep(1.45, 1.9, steep); // where trails meet or end the number jumps
  if (abs(v) < 4.4 && real > 0.0) {
   vec4 rough = texture2D(uGrain, vPlace.xz / 47.0); float w = abs(dv.x) + abs(dv.y), fine1 = real * (1.0 - smoothstep(0.22, 0.6, w)), light = dot(base, vec3(0.3, 0.55, 0.15));
   float u = v + 0.5 * (wide.r - 0.5), off = abs(v) + 0.75 * (rough.r - 0.5) + 0.25 * (rough.g - 0.5), soft = 0.1 + w, inside = real * (1.0 - smoothstep(-soft, soft, off - ${EDGE.toFixed(1)})), beside = real * (1.0 - inside) * (1.0 - smoothstep(0.1, 1.1, off - ${EDGE.toFixed(1)}));
   float white = smoothstep(0.45, 0.55, light) * smoothstep(0.7, 0.82, base.b / max(base.g, 0.01)), wet = 1.0 - smoothstep(0.13, 0.2, light);
   float a = (abs(u) - 0.86) / 0.24, track = exp(-a * a), ridge = exp(-u * u / 0.16);
   vec3 packed = light * vec3(1.27, 0.98, 0.7), own = base * 1.06; float green = smoothstep(0.77, 0.9, base.g / max(base.r, 0.01)) * (1.0 - smoothstep(0.62, 0.78, base.b / max(base.g, 0.01)));
   vec3 earth = mix(own, packed * 1.08, green);
   earth *= 1.0 - ((0.4 - 0.18 * smoothstep(0.32, 0.6, light)) * track - 0.07) * fine1; // damp, and less sky down there
   earth = mix(earth, mix(base, light * vec3(0.98, 1.06, 0.6), 0.6), 0.6 * ridge * green * fine1 * smoothstep(0.35, 0.6, rough.b)); // grass on the ridge between the tracks
   base = mix(base, mix(earth, base * (1.0 - 0.17 * track * fine1), max(white, wet)), inside);
   base = mix(base, mix(base, light * vec3(0.9, 1.05, 0.56), 0.65 * green) * 0.86, beside * (1.0 - max(white, wet)) * (1.0 - smoothstep(0.35, 0.5, light))); // what grows along it gets the most light and water
   float down = -0.09 * track * -2.0 * a / 0.24 * sign(u) - 0.05 * ridge * 2.0 * u / 0.16, bank = exp(-(off - 2.65) * (off - 2.65) / 0.05) * 0.22 * sign(v); // how steep the ground is there, across
   if (steep > 0.01) trailBumps = -vec3(to.x, 0.0, to.y) / length(to) * (down + bank) * fine1 * (1.0 - wet);
  }
 }
`;
