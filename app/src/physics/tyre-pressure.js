// What air does in a tyre: how stiff it is, how far it gives under a load, and what less of it is good for on soft ground and rock. Figures and sources in docs/tyres.md.
const KPA = 6.895, G = 9.81;

/** Pressures the driver of a truck can choose, psi. Ford's label: 38 for the Raptor R; owners of a Bronco on 35-inch tyres read 39 on theirs. 20 and 12: what people let out for trails and for sand. */
export const PRESSURES = [38, 20, 12];
export const CHANGES = 13; // psi a second. In truth it takes minutes, and nobody wants to wait for that

/**
 * Stiffness of a radial tyre standing on level ground, N/m, by Rhyne's formula. A 275/65R18 measured at 42 to 10 psi agrees within a tenth of an inch.
 * size: { width: of the section, side: height of the sidewall, rim: its diameter }, metres. psi: over the air outside.
 */
export function stiffness({ width, side, rim }, psi) {
  const aspect = Math.min(85, 100 * side / width);
  return (0.00028 * psi * KPA * Math.sqrt((1.03 - 0.004 * aspect) * width * 1000 * (rim + 2 * side) * 1000) + 3.45) * G * 1000;
}
/** How far it gives under a load in N, metres. */
export const gives = (size, psi, load) => load / stiffness(size, psi);

/** Rolling resistance against that at the pressure on the label: SAE J2452 fits tyres with about the power -0.4 of the pressure. */
export const rolls = psi => (PRESSURES[0] / psi) ** 0.4;

/**
 * How much firmer soft ground is for a tyre with less air. The U.S. Army's wheel tests (WES: Freitag, Turnage) found that a wheel does the same in weaker sand
 * if it gives that much more, and in clay if it gives more by the square: their "mobility numbers" are strength of the ground x size / load x give, or its root.
 * flat: that power, 1 in sand, 0.5 in clay (SOILS in soil.js).
 */
export const firmer = (size, psi, flat) => (stiffness(size, PRESSURES[0]) / stiffness(size, psi)) ** flat;
