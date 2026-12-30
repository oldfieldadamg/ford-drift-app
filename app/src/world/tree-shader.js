// How the trees of the off-road park are drawn (render/trees.js): real shapes near the car, one upright picture each further away. Between the two one goes over into the other dot by dot.
// Both read data/trees.webp: twigs in the top row, whole trees below (tools/trees/page.js). NEAR marks the real shapes.
/** Where the pictures start to take over, as a share of how far the real shapes reach. */
const FADE = 0.75;
/** Which trees the camera asks for: those up to this far from the car (units), and further away those ahead of it, up to this cosine of the angle. Used by render/trees.js as well. */
export const ROUND = 130, SIDEWAYS = Math.cos(80 / 57.3);
const AHEAD = Math.cos(72 / 57.3), GROWS = 1.6; // here they are real shapes for certain; how much the bunches grow where only a third is left

export const TREE_HEAD = `
varying vec2 vLeaf; varying float vWood; varying vec3 vPaint; varying float vGrey, vNearness, vHigh, vLaid; // vLaid: snow on it, 1 much
#ifndef GRASS
uniform vec4 uTreesSee; // the camera on the map and where it looks; 0, 0: every side counts the same
#endif
uniform vec2 uTreesTo; // trees and bushes are real shapes up to here
uniform float uTreesNow; // seconds
#ifdef NEAR
attribute vec4 leaf; // where on the picture, shade, wood
attribute vec4 bunch; // the middle of its bunch of leaves, 1 if it grows with distance and 2 if it shrinks; of wood its colour, 0
uniform float uTreesFull; // up to here a tree has all its bunches
attribute vec3 crown; // the egg of leaves, crown.js: its middle, 1 / half its height, 1 / its radius
#else
attribute vec3 egg; // middle, half the height and radius of the crown, as shares of the height
attribute vec4 spot, cell, paint; // x, y, z, height; left, right, top edge of what it shows, width / height; colour, how grey
attribute vec4 bush; // 1 for bushes and grass; how much of the cell the picture takes, from below; units up to which it is seen; when it came, in seconds
#endif
varying vec2 vEgg; varying vec3 vToSun; // real shapes: how much sun comes through the crown. Pictures: place in the egg; towards the sun
float reached(float far, float low) { float to = low > 0.5 ? uTreesTo.y : uTreesTo.x; return clamp((far / to - ${FADE}) / ${1 - FADE}, 0.0, 1.0); } // evenly, so that nothing changes faster in the middle. 0: real shape, 1: picture
#ifndef GRASS
float behind(vec2 foot, float far) { vec2 to = foot - uTreesSee.xy; return dot(uTreesSee.zw, uTreesSee.zw) < 0.5 ? 0.0 : (1.0 - smoothstep(${SIDEWAYS.toFixed(4)}, ${AHEAD.toFixed(4)}, dot(to, uTreesSee.zw) / max(length(to), 0.01))) * smoothstep(${(ROUND * 0.8).toFixed(1)}, ${ROUND.toFixed(1)}, far); }
#endif
`;

export const TREE_MOVE = `#include <begin_vertex>
vFlash = 0.0;
{
#ifdef NEAR
 vec4 mine = getBatchingColor(getIndirectIndex(gl_DrawID)); // three takes the colour from here too
 vec3 foot = batchingMatrix[3].xyz; float tall = length(batchingMatrix[1].xyz), low = step(0.25, fract(mine.a * 2.0)), up = position.y;
 vWood = leaf.w; vLeaf = leaf.w > 0.5 ? vec2(-1.0) : leaf.xy; vPaint = leaf.w > 0.5 ? bunch.rgb * leaf.z : mine.rgb * leaf.z; vGrey = leaf.w > 0.5 ? 0.0 : floor(mine.a * 2.0) * 0.5; vLaid = vGrey > 1.25 ? (vGrey - 1.0) * smoothstep(0.3, 0.75, leaf.z) * (leaf.w > 0.5 ? 0.35 : 1.0) : 0.0;
 vEgg = vec2(throughCrown((position - vec3(0.0, crown.x, 0.0)) * crown.zyz, uSunWay * mat3(batchingMatrix) / tall * crown.zyz)); vToSun = vec3(0.0);
#else
 vec3 foot = spot.xyz; float tall = spot.w, low = bush.x, up = position.y;
 vec2 to = cameraPosition.xz - foot.xz; to /= max(length(to), 0.01);
 float wide = tall * cell.w;
 transformed = foot + vec3(to.y * position.x * wide, up * tall, -to.x * position.x * wide);
 vLeaf = vec2(mix(cell.x, cell.y, position.x + 0.5), cell.z + (1.0 - position.y) * 0.375 * bush.y);
 vPaint = paint.rgb; vGrey = paint.a; vLaid = vGrey > 1.25 ? vGrey - 1.0 : 0.0;
#ifndef GRASS
 vEgg = vec2(position.x * cell.w / egg.z, (up - egg.x) / egg.y); vToSun = vec3(dot(uSunWay, vec3(to.y, 0.0, -to.x)) / egg.z, uSunWay.y / egg.y, dot(uSunWay, vec3(to.x, 0.0, to.y)) / egg.z);
#endif
 objectNormal = normalize(vec3(to.x, 0.55, to.y) + vec3(to.y, 0.0, -to.x) * position.x * 1.6);
 vNormal = normalize(normalMatrix * objectNormal);
#endif
#ifdef GRASS // grows out of the ground where the car comes near
 vNearness = 1.0;
 up *= (1.0 - smoothstep(bush.z * 0.7, bush.z, length(cameraPosition.xz - foot.xz))) * clamp((uTreesNow - bush.w) * 2.0, 0.0, 1.0); transformed.y = foot.y + up * tall;
 vNormal = normalize(normalMatrix * vec3(to.x * 0.3, 1.0, to.y * 0.3)); // lit as the ground
#else
 float far = length(uCar.xz - foot.xz); vNearness = max(reached(far, low), behind(foot.xz, far));
#ifdef NEAR
 if (batchingMatrix[1].y < tall * 0.9999) vNearness = 0.0; // one that was knocked over has no picture
#endif
#ifndef NEAR // far away it grows from its foot, each at a distance of its own: half a tree of dots shows against the sky. What the camera turns to too quickly comes dot by dot
 transformed = foot + (transformed - foot) * clamp((1.0 - far / bush.z) * 4.0, 0.0, 1.0);
 vNearness = min(vNearness, clamp((uTreesNow - bush.w) * 1.4, 0.0, 1.0));
#endif
#ifdef NEAR
 if (bunch.w > 0.5) { float left = clamp(((low > 0.5 ? far * 2.0 : far) / uTreesFull - 0.35) / 0.62, 0.0, 1.0); transformed = bunch.xyz + (transformed - bunch.xyz) * (bunch.w > 1.5 ? 1.0 - left : mix(1.0, ${GROWS}, left)); }
#endif
#endif
 vHigh = low > 0.5 ? 0.15 : up * 0.85;
 float sway = up * up * tall * (low > 0.5 ? 0.03 : 0.011), turn = foot.x * 0.013 + foot.z * 0.007, gust = uTime * 1.3 + turn;
 vec2 by = sway * vec2(sin(gust) * (1.0 + 0.5 * sin(uTime * 0.37 + turn)), 0.6 * cos(uTime * 1.1 + turn * 1.7));
#ifdef NEAR
 by += 0.004 * tall * up * (1.0 - leaf.w) * vec2(sin(uTime * 4.1 + position.x * 60.0 + turn), cos(uTime * 3.7 + position.z * 60.0));
 transformed.xz += (vec3(by.x, 0.0, by.y) * mat3(batchingMatrix)).xz / (tall * tall); // into the tree's own turn and size
#else
 transformed.xz += by;
#endif
#ifndef GRASS // nothing of it is drawn: no work for its pixels
#ifdef NEAR
 if (vNearness >= 1.0) transformed = vec3(0.0);
#else
 if (vNearness <= 0.0) transformed = foot;
#endif
#endif
}`;

export const TREE_LOOK = `
kind = 5.0;
{
 float dist = length(cameraPosition - vPlace), wide = 24.0; // a trunk only gives way where it would hide the car itself, or a crown would hang in the air without it
#ifdef NEAR
 bool wood = vWood > 0.5; if (wood) wide = 9.0;
 if (vNearness > 0.0 && dots() < vNearness) discard;
#else
 if (vNearness < 1.0 && dots() >= vNearness) discard;
#endif
 if (uSeeCar > 0.5) { // nothing stands between the camera and the car
  vec3 to = uCar - cameraPosition; float far = length(to); to /= far; float along = dot(vPlace - cameraPosition, to); vec3 off = vPlace - cameraPosition - to * along;
  if (along > 0.0 && along < far - 22.0 && length(off) < wide && off.y > -7.0 && dots() < 0.82) discard;
 }
#ifdef GRASS
 if (dist < 30.0 && dots() > smoothstep(8.0, 30.0, dist)) discard;
#else
#ifdef NEAR
 float from = wood ? 5.0 : 18.0, to = wood ? 14.0 : 62.0;
#else
 float from = 30.0, to = 95.0;
#endif
 if (dist < to && dots() > smoothstep(from, to, dist)) discard;
#endif
 vec3 base = vPaint;
#ifdef NEAR
 if (vLeaf.x >= 0.0)
#endif
 {
  vec2 t = vLeaf * 1024.0, dx = dFdx(t), dy = dFdy(t); float level = clamp(0.5 * log2(max(dot(dx, dx), dot(dy, dy))), 0.0, 4.0);
  vec4 seen = textureLod(uTrees, vLeaf, level);
  if (seen.a * (1.0 + level * 0.3) < 0.45) discard; // small pictures are thinner: give back what they lost
  base = mix(seen.rgb, vec3(dot(seen.rgb, vec3(0.3, 0.55, 0.15))), vGrey > 1.25 ? 0.0 : vGrey) * vPaint;
#if !defined(NEAR) && !defined(GRASS)
  through = throughCrown(vec3(vEgg.xy, sqrt(max(1.0 - dot(vEgg.xy, vEgg.xy), 0.0)) * 0.9), vToSun);
#endif
 }
#ifdef NEAR
 else base *= 0.62 + 0.76 * textureLod(uGrain, vec2((abs(dFdx(vPlace.x)) > abs(dFdx(vPlace.z)) ? vPlace.x : vPlace.z) / 26.0, vPlace.y / 150.0), max(0.0, log2(dist / 40.0))).g; // furrows along the trunk
 through = vEgg.x;
#endif
 if (vLaid > 0.0) {
  float light = dot(base, vec3(0.3, 0.55, 0.15));
#ifdef NEAR
  float lies = vLaid;
  if (vLeaf.x >= 0.0) lies *= smoothstep(0.42, 0.86, textureLod(uTrees, vLeaf + vec2(0.0, 0.004), 4.0).a + 0.5 * (textureLod(uGrain, vPlace.xz / 40.0, 0.0).r - 0.5)); // it lies along the middle of a bough, and the tips of the needles look out
#else
  float lies = vLaid * smoothstep(0.1, 0.3, light) * smoothstep(-0.02, 0.03, base.g - base.r); // not on the trunk
#endif
  base = mix(base, vec3(0.76, 0.8, 0.86) * (0.66 + 0.8 * light), clamp(lies, 0.0, 0.92));
 }
 diffuseColor.rgb = pow(clamp(base, 0.0, 1.0), vec3(2.2)) * (1.0 - 0.15 * uWet);
}
`;
/** Leaves that have the sun behind them shine. */
export const TREE_GLOW = `
#if NUM_DIR_LIGHTS > 0
outgoingLight = outgoingLight * 1.12 + uSkyLight * 0.005 + directionalLights[0].color * 0.014 * max(sunny - 0.4, 0.0); // the sheen of the leaves, the same from all sides
#ifdef NEAR
if (vLeaf.x >= 0.0)
#endif
{ float into = max(dot(normalize(vPlace - cameraPosition), inverseTransformDirection(directionalLights[0].direction, viewMatrix)), 0.0); outgoingLight += diffuseColor.rgb * vec3(0.95, 1.0, 0.5) * directionalLights[0].color * (0.08 + 0.4 * into * into * into) * sunny; }
#endif
`;
/** Leaves are lit as the ball that they make together, from whichever side one looks. */
export const TREE_NORMAL = `
vec3 normal = normalize(vNormal);
vec3 nonPerturbedNormal = normal;
`;
