// The last step for every colour, as a lab does it for a film: bright places run out softly instead of being cut off, deep shade keeps its detail, greens lose the glow of a screen, and shade is a little cooler than light.
// It is worked out while each surface is drawn, not on the finished picture: a phone would have to fetch that back first (docs/film-look.md).
import { ShaderChunk } from 'three';

/** What the light of the day does to [deep shade, light]. */
export const MOODS = { day: [[0.95, 1, 1.07], [1.03, 1, 0.95]], golden: [[0.93, 0.99, 1.12], [1.05, 1, 0.92]], dusk: [[0.92, 0.99, 1.12], [1.04, 1, 0.95]], night: [[0.94, 1, 1.08], [1.02, 1, 0.97]] };
const NAMES = Object.keys(MOODS), v3 = v => `vec3(${v.map(n => n.toFixed(3)).join(', ')})`;
const pick = end => NAMES.slice(0, -1).map((n, i) => `mood < ${i}.5 ? ${v3(MOODS[n][end])} : `).join('') + v3(MOODS[NAMES.at(-1)][end]);

// toneMappingExposure is the one number that three.js gives to every material: the mood before the point, how much of it all behind.
export const GRADE = `vec3 CustomToneMapping(vec3 color) {
 color = max(color, 0.0);
 float mood = floor(toneMappingExposure), much = (toneMappingExposure - mood) * 2.0;
 if (much <= 0.0) return min(color, 1.0);
 float green = max(color.g - max(color.r, color.b), 0.0), bright = dot(color, vec3(0.2126, 0.7152, 0.0722));
 vec3 c = color + green * vec3(0.03, -0.2, 0.08);
 c = max(mix(vec3(bright), c, 1.06), 0.0) * (1.0 + 0.45 * exp(-bright * 28.0));
 c *= mix(${pick(0)}, ${pick(1)}, bright / (bright + 0.18));
 c = mix(c, 0.6 + 0.4 * (1.0 - exp((0.6 - c) / 0.4)), step(0.6, c));
 return mix(min(color, 1.0), c, much);
}`;
ShaderChunk.tonemapping_pars_fragment = ShaderChunk.tonemapping_pars_fragment.replace(/vec3 CustomToneMapping\(\s*vec3 color\s*\)\s*\{\s*return color;\s*\}/, GRADE); // a pattern, since the build takes the spaces out of this text and not out of three.js's

/** For toneMappingExposure. tod: of the weather, much: 0 to 1. */
export const exposureFor = (tod, much) => Math.max(0, NAMES.indexOf(tod)) + 0.5 * much;
