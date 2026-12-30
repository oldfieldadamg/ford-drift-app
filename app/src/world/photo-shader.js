// Shader parts for the photographed surfaces of photos.js, put together in surface.js.
// A photo is stored as its difference from its own average: 0.5 changes nothing. So the colours of a track stay its own, and far away, where the photo blurs into its average, the ground looks as it always did.
import { LAYERS } from './photos.js';

const at = Object.fromEntries(LAYERS.map((l, i) => [l.name, i.toFixed(1)]));

export const PHOTO_HEAD = `
uniform highp sampler2DArray uPhoto; // how light, how warm, slope to the right, slope downwards
uniform float uSnowFrom, uSnowTo; // east of here lies snow: only in the off-road park
uniform float uPhotos, uTile[${LAYERS.length}];
float slick = 0.0; // mud shines
vec3 bumps = vec3(0.0); // pushes the direction of the surface, in the world
float tile(float layer) { return uTile[int(layer + 0.5)]; }
vec3 colourOf(vec4 seen) { float warm = seen.g * 2.0 - 1.004; return seen.r * 2.0 * vec3(1.0 + warm, 1.0, 1.0 - warm); }
// p: place on the surface, px and py: its change from pixel to pixel, spread: slow noise. Areas of the photo go over into each other along it, so that no repeat shows.
// u and v: directions of the photo's sides in the world. near: how much of the bumps is left at this distance.
vec3 photo(float layer, vec2 p, vec2 px, vec2 py, float spread, vec3 u, vec3 v, float near) {
 float size = tile(layer), part = spread * 6.0, first = floor(part), k = smoothstep(0.4, 0.6, part - first); vec4 seen;
 px *= size * 0.7; py *= size * 0.7; // a little sharper than usual
 if (k < 0.99) seen = textureGrad(uPhoto, vec3(p * size + sin(vec2(3.0, 7.0) * first), layer), px, py);
 if (k > 0.01) { vec4 next = textureGrad(uPhoto, vec3(p * size + sin(vec2(3.0, 7.0) * (first + 1.0)), layer), px, py); seen = k < 0.99 ? mix(seen, next, k) : next; }
 vec2 slope = seen.ba * 2.0 - 1.004;
 bumps += (u * slope.x + v * slope.y) * near;
 return colourOf(seen);
}
// A photo drawn large and turned: patches that still show where the small one has blurred.
vec3 patches(float layer, vec2 p, vec2 px, vec2 py, float larger) {
 mat2 turned = mat2(0.8, 0.6, -0.6, 0.8); float size = tile(layer) / larger;
 return colourOf(textureGrad(uPhoto, vec3(turned * p * size, layer), turned * px * size, turned * py * size));
}
// The same on rocks and cliffs: from above and from the sides, whichever faces the surface.
vec3 photoRound(float layer, vec3 px, vec3 py, vec3 n, float spread, float near) {
 vec3 w = pow(abs(n), vec3(6.0)), seen = vec3(0.0); w = max(w - 0.25 * max(w.x, max(w.y, w.z)), 0.0); w /= w.x + w.y + w.z; // never all three 0, also where the surface faces a corner
 if (w.y > 0.0) seen += w.y * photo(layer, vPlace.xz, px.xz, py.xz, spread, vec3(1.0, 0.0, 0.0), vec3(0.0, 0.0, 1.0), near * w.y);
 if (w.x > 0.0) seen += w.x * photo(layer, vPlace.zy, px.zy, py.zy, spread, vec3(0.0, 0.0, 1.0), vec3(0.0, 1.0, 0.0), near * w.x);
 if (w.z > 0.0) seen += w.z * photo(layer, vPlace.xy, px.xy, py.xy, spread, vec3(1.0, 0.0, 0.0), vec3(0.0, 1.0, 0.0), near * w.z);
 return seen;
}
// What the ground is made of, from its colour: the two that fit best, and how much of the second.
vec3 soilOf(vec3 c, float green, float up) {
 float light = dot(c, vec3(0.3, 0.55, 0.15)), warm = (c.r - c.b) / max(c.r, 0.01), tone = c.g / max(c.r, 0.01), red = smoothstep(0.785, 0.745, tone) * smoothstep(0.4, 0.48, light);
 float grey = 1.0 - smoothstep(0.14, 0.26, warm), pale = smoothstep(0.5, 0.6, light), dark = 1.0 - smoothstep(0.2, 0.3, light), wall = 1.0 - smoothstep(0.62, 0.82, up), rest = 1.0 - green, wet = smoothstep(0.84, 0.76, tone);
 float w[8];
 w[0] = green * (1.0 - dark * 0.8); w[1] = rest * (1.0 - grey) * (1.0 - red) * (1.0 - pale) * (1.0 - dark); w[2] = rest * grey * (1.0 - wall); w[3] = rest * (1.0 - red) * pale * (1.0 - grey);
 w[4] = rest * red * (1.0 - grey); w[5] = dark * (green * 0.8 + rest * (1.0 - grey) * (1.0 - wet)); w[6] = rest * grey * wall; w[7] = dark * rest * (1.0 - grey) * wet;
 int one = 0, two = 1;
 for (int i = 1; i < 8; i++) if (w[i] > w[one]) one = i;
 if (one == 1) two = 0;
 for (int i = 0; i < 8; i++) if (i != one && w[i] > w[two]) two = i;
 return vec3(one, two, w[two] / max(w[one] + w[two], 1e-3));
}
float soilLayer(float k) { return k < 0.5 ? ${at.grass} : k < 1.5 ? ${at.dirt} : k < 2.5 ? ${at.gravel} : k < 3.5 ? ${at.sand} : k < 4.5 ? ${at.sandstone} : k < 5.5 ? ${at.forest} : k < 6.5 ? ${at.rock} : ${at.mud}; }
float patchy(float k) { return k < 0.5 ? 0.7 : k < 1.5 ? 0.5 : k < 2.5 ? 0.35 : k < 3.5 ? 0.12 : k < 6.5 ? 0.7 : 0.25; } // how much the large patches show
`;
/** Inside "if (drawn)", once "at" is known. shown: what the photo makes of the colour, or 1. */
export const PHOTO_LOOK = `
 vec3 shown = vec3(1.0); bool pictured = false;
 if (uPhotos > 0.0 && drawn && !tree && !is(14.0)) {
  pictured = true;
  vec3 up = inverseTransformDirection(normalize(vNormal), viewMatrix); up = up.y < 0.0 && !wall ? -up : up;
  vec2 px = dFdx(at), py = dFdy(at); float near = 1.0 - smoothstep(250.0, 700.0, dist); bool close = dist < 1400.0; // further away the small photo is its own average
  vec3 east = vec3(1.0, 0.0, 0.0), south = vec3(0.0, 0.0, 1.0);
  if (wall && !is(9.0)) {
   vec3 along = normalize(vec3(-side.z, 0.0, side.x)); vec2 down = vec2(1.0, -1.0);
   float layer = is(7.0) ? ${at.concrete} : is(3.0) ? ${at.steel} : base.r > base.b * 1.45 ? ${at.brick} : ${at.plaster};
   shown = photo(layer, at * down, px * down, py * down, 0.0, along, vec3(0.0, -1.0, 0.0), near);
  } else if (is(11.0)) {
   float snow = 0.0;
   if (vPlace.x > uSnowFrom && base.r - base.b < (vPlace.x > uSnowTo ? -0.02 : 0.14) && dot(vTint.rgb, vec3(0.3, 0.55, 0.15)) > 105.0) { // vTint: pale tracks in dark gravel are none; colours between earth and snow become patches with an edge: snow melts in patches, it does not fade
    float light = dot(base, vec3(0.3, 0.55, 0.15)), lies = clamp((light - 0.42) / 0.2, 0.0, 1.0);
    if (lies > 0.0 && lies < 1.0 && dist < 900.0) { lies = smoothstep(0.36, 0.6, lies + 0.9 * (textureGrad(uGrain, at / 31.0, px / 31.0, py / 31.0).b - 0.5) + 0.5 * (wide.r - 0.5)); base = mix(base * min(1.0, 0.36 / light), vec3(0.6, 0.625, 0.665), lies); light = mix(0.36, 0.62, lies); }
    snow = smoothstep(0.52, 0.62, light);
   }
   vec3 soil = laid > 15.5 ? vec3(0.0, 5.0, 0.8 * (1.0 - smoothstep(0.2, 0.3, dot(base, vec3(0.3, 0.55, 0.15))))) : laid > 14.5 ? vec3(2.0, 2.0, 0.0) : soilOf(base, smoothstep(0.0, 0.07, base.g - max(base.r, base.b)), abs(up.y));
   if (close) {
    if (abs(up.y) < 0.8) shown = photoRound(soilLayer(soil.x), dFdx(vPlace), dFdy(vPlace), up, wide.r, near * (1.0 - soil.z));
    else shown = photo(soilLayer(soil.x), at, px, py, wide.r, east, south, near * (1.0 - soil.z));
    if (soil.z > 0.12) shown = mix(shown, photo(soilLayer(soil.y), at, px, py, wide.r, east, south, near * soil.z), soil.z);
   }
   shown *= mix(vec3(1.0), soil.x > 3.5 && soil.x < 4.5 ? patches(${at.sandstone}, vPlace.xz, dFdx(vPlace.xz), dFdy(vPlace.xz), 7.0) : patches(${at.field}, vPlace.xz, dFdx(vPlace.xz), dFdy(vPlace.xz), 0.6), mix(patchy(soil.x), patchy(soil.y), soil.z));
   if (snow > 0.0) shown = mix(shown, close ? photo(${at.plaster}, at, px, py, 0.0, east, south, near) : vec3(1.0), snow);
   if (vPlace.x > uSnowTo) { // the walls of the Rocky Mountains: old lava and ash in layers, with cracks down through them
    float cliff = smoothstep(0.76, 0.6, abs(up.y)) * (1.0 - snow), across = (vPlace.x + 0.8 * vPlace.z) * 0.7; vec3 dx = dFdx(vPlace), dy = dFdy(vPlace); vec2 ax = vec2((dx.x + 0.8 * dx.z) * 0.7, dx.y), ay = vec2((dy.x + 0.8 * dy.z) * 0.7, dy.y), spot = vec2(across, vPlace.y);
    if (cliff > 0.0) {
     vec2 wideBand = vec2(1.0 / 5200.0, 1.0 / 900.0), thinBand = vec2(1.0 / 760.0, 1.0 / 240.0), crack = vec2(1.0 / 330.0, 1.0 / 2100.0);
     float a = textureGrad(uGrain, spot * wideBand, ax * wideBand, ay * wideBand).b, b = textureGrad(uGrain, spot * thinBand + 0.31, ax * thinBand, ay * thinBand).r, c = textureGrad(uGrain, spot * crack + 0.67, ax * crack, ay * crack).r;
     float tone = 1.0 + 1.1 * (a - 0.5) + 0.7 * (b - 0.5); tone *= 1.0 - 0.42 * smoothstep(0.5, 0.74, c);
     shown *= mix(vec3(1.0), clamp(tone, 0.55, 1.4) * mix(vec3(0.8, 0.82, 0.92), vec3(1.0, 0.94, 0.9), smoothstep(0.35, 0.65, a)), cliff);
    }
   }
   slick = soil.x > 6.5 ? 1.0 - soil.z : soil.y > 6.5 ? soil.z : 0.0;
  } else if (is(9.0)) {
   float far = smoothstep(1500.0, 2500.0, dist); // the mountains keep their large pattern
   shown = far < 1.0 ? mix(photoRound(${at.rock}, dFdx(vPlace), dFdy(vPlace), up, 0.0, near), vec3(1.0), far) : vec3(1.0);
   if (far > 0.5) pictured = false;
  } else if (is(12.0) || is(8.0)) shown = (close ? photo(${at.asphalt}, at, px, py, wide.r, east, south, near * (is(8.0) ? 0.5 : 1.0)) : vec3(1.0)) * mix(vec3(1.0), patches(${at.asphalt}, at, px, py, 7.0), 0.6);
  else shown = photo(is(3.0) ? ${at.steel} : ${at.concrete}, at, px, py, 0.0, east, south, near);
  shown = mix(vec3(1.0), shown, uPhotos);
  bumps *= uPhotos;
 }
`;
/** After the direction of the surface is known. */
export const PHOTO_NORMAL = `
if (dot(bumps, bumps) > 0.0) normal = normalize(normal + (viewMatrix * vec4(bumps, 0.0)).xyz);
`;
