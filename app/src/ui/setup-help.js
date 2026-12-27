// The help behind the "?" of the set-up sliders (setupDefs in physics/chassis.js). Loaded with the TUNING page.
export const SETUP_HELP = {
  psiF: 'Lower: a softer answer to the steering, and a little more grip for braking. Too low or too high for the load costs grip in bends, so the nose runs wide',
  psiR: 'Lower: a little more grip to pull away. Too low or too high for the load costs grip in bends, so the tail gets loose',
  camF: 'How far the wheels lean in at the top. The body leans out in a bend and takes the outer tyre with it: a negative setting keeps it upright or leans it into the bend, which grips better. Too much, and it falls again. The nose turns in better',
  camR: 'More negative: the tail holds on longer in bends',
  sprF: 'Stiffness at the wheel. Stiffer: the car leans less, and more of the load goes to the outer front tyre, so the nose runs wide sooner',
  sprR: 'Stiffer: less lean, and the tail lets go sooner. Softer: more grip behind',
  arbF: 'Ties the two front wheels together and only works in bends. The main tool for balance. Stiffer: the nose runs wide. Softer: it turns in better and the tail gets looser',
  arbR: 'The same behind. Stiffer turns a car that runs wide. Too stiff and the tail comes round',
  dmpF: 'Shocks only work while the body moves: when you turn in, brake or lift off, and on hills. In a steady bend they do nothing. Firmer than behind: calmer, the nose turns in a little later. Firmer all round: the body settles sooner and swings less. 100% stops all swinging on the car\u2019s own springs; stiffer springs need more',
  dmpR: 'Firmer than in front: livelier when you turn in, most in cars with the engine behind you. Softer: the body moves more and settles later',
  lockP: 'How much of the drive the differential can move to the wheel that grips. More: harder out of corners, and full gas swings the tail out. Less: the inner wheel spins. 100% is welded: so cars start in Drift, and trucks on dirt, where they lock theirs',
  lockC: 'More: calm when you lift off, but it turns in less. Less: the nose tucks in when you lift',
  preload: 'Lock that is always there, also between gas and brake. More: steadier, and slower to turn in',
};
