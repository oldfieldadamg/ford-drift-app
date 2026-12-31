// The handbrakes a driver pulls: the levers that lie in the cabins' own models, only in cars whose real one has such a lever. In all others, with a switch, a pedal or a handle under the dash, both hands stay on the wheel ("The handbrake", docs/driver.md).
import { Quaternion, Vector3 } from 'three';

/** Read off the models, in the car's units (x forward, y up, z right). hinge: where the lever turns, tip: the end with the button. r: how thick the grip is. wide: how far from its middle the lever reaches at the hinge and at the grip, for the points of the model that go with it. */
export const BRAKES = {
  bmw_525i_e34_1990: { hinge: [-0.3, 5.05, -0.56], tip: [2.95, 4.86, -0.57], r: 0.165, wide: [0.31, 0.23] },
  nissan_silvia_s13_1992: { hinge: [-1.1, 4.5, 0.78], tip: [2, 5, 0.82], r: 0.15, wide: [0.24, 0.24] },
  toyota_ae86_trueno: { hinge: [-1.5, 4.2, -0.28], tip: [1.87, 4.35, -0.28], r: 0.155, wide: [0.24, 0.24] },
  toyota_ae86_trueno_coupe_beams: { hinge: [-1.25, 4.5, 0.28], tip: [1.96, 4.72, 0.28], r: 0.15, wide: [0.24, 0.24] },
  ford_mustang_dark_horse_2024: { hinge: [-1.1, 5.68, -0.9], tip: [0.42, 6.36, -0.9], r: 0.14, wide: [0.24, 0.24], pull: 0.42 }, // pulled by hand as any other, though a computer works the brakes
};
const PULL = 0.34, HAND = 0.6; // how far a lever comes up (radians), and how far behind the tip the middle of the hand is, so that the thumb reaches the button
const Z = new Vector3(0, 0, 1);

/** The spec for looseLever() in levers.js: which points of the cabin go with the lever. */
export const looseBrake = ({ hinge, tip, wide }) => ({ knob: tip, foot: hinge, from: 0, to: 0.6, boot: wide[0], rod: wide[1], above: 0.1 });

/** Returns { at: the middle of its grip now, up: along it, to the button, r, turn, pivot, to(pull): 0 to 1 }. */
export function createHandbrake({ hinge, tip, r, pull: most = PULL }) {
  const pivot = new Vector3(...hinge), axis = new Vector3(...tip).sub(pivot), long = axis.length() - HAND, turn = new Quaternion();
  axis.normalize();
  const bar = {
    at: new Vector3(), up: new Vector3(), r, turn, pivot,
    to(pull) {
      turn.setFromAxisAngle(Z, pull * most);
      bar.up.copy(axis).applyQuaternion(turn); bar.at.copy(pivot).addScaledVector(bar.up, long);
    },
  };
  bar.to(0);
  return bar;
}
