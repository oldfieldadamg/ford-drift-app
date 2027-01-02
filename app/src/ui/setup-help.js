// The help behind the "?" of the set-up sliders (setupDefs in physics/chassis.js). Loaded with the TUNING page.
export const SETUP_HELP = {
  psiF: 'Lower: a softer answer to the steering, and more grip for braking. Too low or too high for the load costs grip in bends, so the nose runs wide. Drift cars run 28 to 32 in front',
  psiR: 'Lower: more grip to pull away and to push the car on in a drift. Too low or too high for the load costs grip in bends, so the tail gets loose. Strong drift cars run 6 to 25, slow ones up to 50, so that the tail breaks loose at all',
  camF: 'How far the wheels lean in at the top. The body leans out in a bend and takes the outer tire with it: a negative setting keeps it upright or leans it into the bend, which grips better. Too much, and it falls again. The nose turns in better. Drift cars run \u22124 to \u22127: turned against the slide, the leading wheel then stands flat',
  camR: 'More negative: the tail holds on longer in bends, up to about \u22124. Leaning tires pull away a little worse, so drift cars keep the rear near 0',
  cast: 'How far the steering axis is tipped back. More: turned wheels lean into the bend, which grips better in tight ones, and in a slide the front wheels steer against it harder by themselves. Less: the steering is lighter and follows a slide less. Usual: 4 to 8, drift cars 6 to 9',
  ack: 'How many degrees further the wheel on the inside of the steering turns than the other one, with the steering all the way over (65\u00b0). 0: both alike, which gives the most steering angle. 18 to 24, depending on the car: both roll round the same point in a slow bend. In a slide the inside one is the leading wheel. More: it follows the road and the other one drags, so the car slides a few degrees less for the same steering. Below 0: the other way round. Drift kits have about 0 to 10.',
  sprF: 'Stiffness at the wheel. Stiffer: the car leans less, and more of the load goes to the outer front tire, so the nose runs wide sooner',
  sprR: 'Stiffer: less lean, and the tail lets go sooner. Softer: more grip behind',
  arbF: 'Ties the two front wheels together and only works in bends. The main tool for balance. Stiffer: the nose runs wide. Softer: it turns in better and the tail gets looser',
  arbR: 'The same behind. Stiffer turns a car that runs wide. Too stiff and the tail comes round',
  dmpF: 'Shocks only work while the body moves: when you turn in, brake or lift off, and on hills. In a steady bend they do nothing. Firmer than behind: calmer, the nose turns in a little later. Firmer all round: the body settles sooner and swings less. 100% stops all swinging on the car\u2019s own springs; stiffer springs need more',
  dmpR: 'Firmer than in front: livelier when you turn in, most in cars with the engine behind you. Softer: the body moves more and settles later',
  diff: 'How the two driven wheels are tied together, and how much of that stays when you lift off. 1-way: nothing, so the car turns in freely. 1.5-way: half of the lock, for grip. 2-way: all of it, so the rear wheels stay together when you lift in a slide, as drifters like it. Locked: both wheels always turn together, as Drift starts.',
  lockP: 'How much of the drive the differential can move to the wheel that grips. More: harder out of corners, and full gas swings the tail out. Less: the inner wheel spins. In Drift, anything above about 30% drives like a locked one while you are on the gas',
  lockC: 'More: calm when you lift off, but it turns in less. Less: the nose tucks in when you lift',
  preload: 'Lock that is always there, also between gas and brake. More: steadier, and slower to turn in',
};
