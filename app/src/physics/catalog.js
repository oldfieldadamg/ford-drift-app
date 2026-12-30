// The parts of the SHOP, for each car. Loaded with the shop, or at the start when the save has parts. Where every figure comes from, and which are estimates: docs/parts.md.
// n: name. g: group. slot: of parts that share one, only one is on the car. usd: US price; est: what is not published but our own estimate, in words. d: what it is.
// hp: more at the crank. kg: more or less, nose: how much of that is in front. final: final drive against the car's own. grip: of the tyres, against those of its road test. air: downforce.
// tread: which tyre of KINDS it is (tyre-kinds.js). loose: its grip on dirt, rolls: its rolling resistance, both against the usual tyre.
// spr, arb: springs and roll bars against the car's own, [front, rear]. arbs: how far the bars can be set. ride: mm. shot: hp of nitrous. diff: a name from DIFFS (chassis.js).
// acc: an off-road accessory (accessories.js, render/accessories/): where its weight sits, how it stands in the wind and what it touches follow from its shape on that truck. needs: the part that it is bolted to. clash: parts that cannot be on beside it. says: what its card says.
// opens: the settings it gives, range: how far they go.
import { equipped, seat, stands } from './accessories.js';
import { v48NoKit } from './cars.js';
import { v4pAutoCls } from './drivetrain.js';
import { beside, dirt, tow } from './trailer.js';
import { askWinch, winchStep } from './winch.js';

export const GROUPS = { engine: 'Engine', drive: 'Drivetrain', body: 'Chassis', tyres: 'Tyres', brakes: 'Brakes', weight: 'Weight', trail: 'Trail', camp: 'Camp' };
const SPRINGS = ['sprF', 'sprR', 'dmpF', 'dmpR', 'ride'], BARS = ['arbF', 'arbR'], CAMBER = ['camF', 'camR'], LOCK = ['lockP', 'lockC', 'preload'];

// Parts that several cars share.
const nitrous = (shot = 100) => ({ n: 'Nitrous kit', g: 'engine', usd: 750, est: 'price', shot, kg: 12, nose: 0, d: `${shot} hp more while you hold it (Shift, or the gamepad), from a 10 lb bottle: about ${Math.round(12500 / shot)} seconds a run. Not in Drift, and there is no button for it on phones.`, src: 'Holley, NOS' });
const battery = { n: 'Lithium battery', g: 'weight', usd: 1100, kg: -13.6, nose: 1, d: 'Weighs 30 lb less than the lead one.', src: 'Antigravity, Steeda' };
const seats = { n: 'Light front seats', g: 'weight', usd: 2000, est: 'price', kg: -11.3, d: 'Fixed-back seats, 20 to 30 lb lighter in all.', src: 'Steeda' };
// How far they go: the drift kits for these cars reach that camber in front and that caster; no maker gives both for every car.
const arms = (rear = true) => ({ n: 'Adjustable arms', g: 'body', usd: rear ? 1400 : 700, est: 'price and range', opens: rear ? ['camF', 'cast', 'camR'] : ['camF', 'cast'], range: { camF: [-8, 1], cast: [0, 12], ...(rear && { camR: [-5, 2] }) }, d: `Lower arms and tension rods with threads and ball joints, as drift cars have them. Opens caster, and camber down to \u22128\u00b0 in front${rear ? ' and \u22125\u00b0 behind' : '. The rear axle is one beam'}.`, src: 'our own estimate, after drift cars\u2019 set-ups' });
const bias = { n: 'Brake bias valve', g: 'brakes', usd: 200, est: 'price', opens: ['bbias'], d: 'A valve in the line to the rear brakes. Opens brake bias.', src: 'our own estimate' };
const mustang = {
  lsd: { n: 'Clutch-type differential', g: 'drive', usd: 1650, diff: 'race', opens: LOCK, d: 'OS Giken Super Lock with 28 plates, for the Torsen. Opens lock on and off the gas, and preload.', src: 'OS Giken FD895-HA' },
  gears: { n: '4.09 final drive', g: 'drive', usd: 500, est: 'price', final: 4.09 / 3.73, d: 'Shorter than the 3.73 the car has: more push in every gear, and each gear ends 9% sooner.', src: 'Ford Performance M-4209-88409A' },
  springs: { n: 'Lowering springs', g: 'body', slot: 'springs', usd: 330, est: 'price', spr: [200 / 194, 800 / 657], ride: -28, d: 'Steeda Ultralite, 200 and 800 lb/in. About 28 mm lower.', src: 'Steeda' },
  coilovers: { n: 'Coilovers', g: 'body', slot: 'springs', usd: 3375, spr: [514 / 194, 800 / 657], ride: -25, opens: SPRINGS, range: { ride: [-15, 10] }, d: '\u00d6hlins Road & Track, 514 and 800 lb/in. Opens springs, shocks and ride height.', src: '\u00d6hlins' },
  bars: { n: 'Adjustable roll bars', g: 'body', usd: 520, arb: [1.58, 1.63], arbs: [[1.58, 2.57], [1.63, 3.08]], opens: BARS, d: 'BMR, front 58 to 157% and rear 63 to 208% stiffer than the car\u2019s own. Opens both bars.', src: 'BMR SB763H' },
  plates: { n: 'Camber plates and arms', g: 'body', usd: 690, est: 'price of the rear arms', opens: CAMBER, range: { camF: [-2.8, -0.3], camR: [-2.8, 0] }, d: 'Steeda plates, \u22120.3 to \u22122.8\u00b0 in front, and arms behind. Opens camber.', src: 'Steeda 555-8174' },
  arms: arms(),
};
const shaft = { n: 'Light driveshaft', g: 'weight', usd: 900, est: 'price', kg: -4.3, d: 'One piece of aluminium for the two of steel: 9 to 10 lb less.', src: 'Steeda' };
const A055 = (more, than) => ({ n: 'Yokohama ADVAN A055', g: 'tyres', slot: 'tyres', tread: 'a055', usd: 1900, est: 'price', grip: 1 + more / 100, d: `Track-day tyres, ${more}% more grip than its ${than}. Only on asphalt outside Drift, where the drive mode brings its own.`, src: 'Tire Rack track test 2025' });
const RE71 = (more, than, est) => ({ n: 'Bridgestone RE-71RS', g: 'tyres', slot: 'tyres', tread: 're71rs', usd: 1300, est: est || 'price', grip: 1 + more / 100, d: `Sticky road tyres, ${more}% more grip than its ${than}. Only on asphalt outside Drift, where the drive mode brings its own.`, src: 'Tire Rack track tests 2024 and 2025' });
// Mud-terrain tyres in the size the truck has. kg: four of them against four all-terrains. Against an all-terrain: on asphalt the lap of a test took 1.3% longer, on dirt 2.9%, and pulling away on dirt took 9% more way
const KM3 = (kg, usd, more) => ({ n: 'BFGoodrich Mud-Terrain', g: 'tyres', slot: 'tyres', tread: 'mud', usd, est: 'price', kg, grip: 0.975, loose: 0.93, rolls: 1.12, d: `T/A KM3, tread 18/32 inch deep. Digs through mud and cleans itself, but holds 7% less on hard dirt and 2.5% less on asphalt. ${more}`, src: 'Tyre Reviews, Tire Rack, tiresize.com' });

const ANY_BARS = { n: 'Adjustable roll bars', g: 'body', usd: 520, arb: [1.5, 1.5], arbs: [[1.5, 2.5], [1.5, 2.5]], opens: BARS, d: 'Front and rear 50 to 150% stiffer. Opens both bars.', src: 'BMR' };

// Bolted onto both trucks. first: what is the truck's own, by part.
const onTrucks = own => {
  const all = {
    winchbar: { n: 'Steel winch bumper', acc: 'front', est: 'weight of the bumper that comes off, 80 lb' },
    winch: { n: 'Winch, 10,000 lb', acc: 'winch', needs: 'winchbar', usd: 2142, kg: 37.6, says: 'Pulls 10,000 lb', d: 'WARN ZEON 10-S with 100 ft of rope. In low range H, X on the gamepad or WINCH on the phone hooks it to a tree or a ground anchor. Strong, and slow: 10 to 40 feet a minute.', src: 'WARN 92815' },
    rearbar: { n: 'Steel rear bumper', acc: 'back' },
    sliders: { n: 'Rock sliders', acc: 'sliders', est: 'weight' },
    skids: { n: 'Skid plates', acc: 'skids' },
    snorkel: { n: 'Snorkel', acc: 'snorkel', kg: 5, says: 'Air from roof height' },
    lightbar: { n: '50-inch light bar', acc: 'bar', usd: 1500, est: 'price, and 3 lb of brackets', kg: 9.8, says: '39,430 lumens', d: 'Baja Designs OnX6+, above the windshield. Lights the ground far ahead in the dark and at dusk.', src: 'Baja Designs' },
    pods: { n: 'Windshield lamps', acc: 'pods', usd: 382, est: 'weight', kg: 1.6, says: '2 x 3,200 lumens', d: 'Two Baja Designs Squadron Sport on brackets at the foot of the windshield. In this game they are for the look: the light bar is the one that lights the trail.', src: 'Baja Designs' },
    flag: { n: 'Dune flag', acc: 'flag', usd: 40, est: 'price and weight', kg: 0.5, says: '10 ft above the ground', d: 'An orange flag on a whip, so that others see you behind a crest. The dunes of Silver Lake let no truck in without one.', src: 'Silver Lake Sand Dunes' },
    rack: { n: 'Rack', acc: 'rack', g: 'camp' },
    tent: { n: 'Rooftop tent', acc: 'tent', g: 'camp', needs: 'rack', usd: 3395, kg: 61.2, d: 'Roofnest Falcon, 135 lb in a shell of 85 by 50 by 6.5 inches. All of it high up: the truck leans and tips sooner. Off-road it opens while you stand: MAKE CAMP in the pause menu, or J.', src: 'Roofnest' },
    awning: { n: '270\u00b0 awning', acc: 'awning', g: 'camp', needs: 'rack', usd: 1800, kg: 18.5, d: 'Alu-Cab Shadow Awn with arms of 2 m: 66 square feet of shade beside and behind the truck. Off-road it opens while you stand: MAKE CAMP in the pause menu, or J.', src: 'Alu-Cab, OK4WD' },
    boxes: { n: 'Two storage boxes', acc: 'boxes', g: 'camp', usd: 140, est: '20 lb of things in each', kg: 25.4, d: 'Front Runner Wolf Pack Pro, 20 inches long, strapped down side by side.', src: 'Front Runner' },
    cans: { n: 'Fuel and water', acc: 'cans', g: 'camp', needs: 'rack', usd: 300, est: 'price and weight of plate and mounts', kg: 21, d: 'Two RotopaX of 2 gallons, 17 by 13.5 by 3 inches: red for gas, blue for water, both full.', src: 'RotopaX, REI' },
    boards: { n: 'Traction boards', acc: 'boards', g: 'camp', needs: 'rack', usd: 330, est: 'price', kg: 6.8, d: 'A pair of MAXTRAX MKII, 45 inches long. Here they only ride along, on the rack or beside the tent.', src: 'MAXTRAX' },
    jack: { n: 'Farm jack', acc: 'jack', g: 'camp', usd: 234, est: 'price and weight of the mount', kg: 16, d: 'Hi-Lift, 48 inches, 28 lb of cast steel. Here it only rides along.', src: 'Hi-Lift, RealTruck' },
    shovel: { n: 'Shovel', acc: 'shovel', g: 'camp', needs: 'rack', usd: 190, est: 'weight, and price of the clamps', kg: 2.7, d: '40 inches with a D grip, like Krazy Beaver\u2019s, in two clamps on the rack.', src: 'Krazy Beaver' },
    trailer: { n: 'Adventure trailer', acc: 'trailer', g: 'camp', usd: 26995, est: 'how its weight is shared out', kg: 0, says: 'Towed on trails', d: 'Kitchen, water, tent, awning: 2,570 lb on your truck\u2019s wheels, with brakes. Comes along on trails and against the clock, not to drifts and races. Pushes downhill, folds in reverse. MAKE CAMP opens it.', src: 'Turtleback Expedition' },
  };
  return Object.fromEntries(Object.keys({ ...all, ...own }).map(id => [id, { g: 'trail', ...all[id], ...own[id] }]));
};

// Both AE86s: the floor, axles and suspension are the same.
const AE86 = {
  lsd: { n: '2-way differential', g: 'drive', usd: 1000, est: 'price', diff: 'race', opens: LOCK, d: 'Clutch type, locks on and off the gas. Opens both, and preload.', src: 'Cusco, Kaaz' },
  final46: { n: '4.56 final drive', g: 'drive', slot: 'final', usd: 400, est: 'price', final: 4.556 / 4.3, d: 'For the 4.3 the car has: each gear ends 6% sooner and pushes 6% harder.', src: 'club4ag' },
  final48: { n: '4.78 final drive', g: 'drive', slot: 'final', usd: 400, est: 'price', final: 4.778 / 4.3, d: 'For the 4.3 the car has: 11% shorter.', src: 'club4ag' },
  springs: { n: 'TRD springs', g: 'body', slot: 'springs', usd: 350, est: 'price', spr: [27.4 / 9.81 / 1.9, 26.5 / 9.81 / 2.2], ride: -25, d: '2.8 and 2.7 kg/mm, for 1.9 and 2.2. An inch lower.', src: 'aeu86.org' },
  coilovers: { n: 'Coilovers', g: 'body', slot: 'springs', usd: 1195, spr: [6 / 1.9, 4.5 / 2.2], ride: -40, opens: SPRINGS, range: { ride: [-35, 15] }, d: 'BC Racing BR, 6 and 4.5 kg/mm. Opens springs, shocks and ride height.', src: 'BC Racing' },
  bars: { n: 'Adjustable roll bars', g: 'body', usd: 620, arb: [(24 / 22) ** 4, (18 / 16) ** 4], arbs: [[(24 / 22) ** 4, 1.75], [(18 / 16) ** 4, 2]], est: 'how far they can be set', opens: BARS, d: 'Whiteline, 24 and 18 mm for the 22 and 16 the car has. Opens both bars.', src: 'Whiteline, club4ag' },
  plates: { n: 'Camber plates', g: 'body', usd: 300, est: 'price', opens: ['camF'], range: { camF: [-4, 0] }, d: 'Opens camber in front. The rear axle is one beam.', src: 'our own estimate' },
  arms: arms(false),
  re71rs: RE71(10, 'ordinary ones', 'price and the 10%: 5.4 of them are measured, against a sports tyre'), bias,
  empty: { n: 'Spare and underseal out', g: 'weight', usd: 50, est: 'price', kg: -37.3, nose: 0.2, d: '17 kg of spare wheel and 20 of sound deadening.', src: 'aeu86.org' },
  doors: { n: 'Fibreglass doors', g: 'weight', usd: 1200, est: 'price', kg: -31.4, d: '5.5 kg each for 21.', src: 'aeu86.org' },
  battery: { ...battery, usd: 300, est: 'price and weight', kg: -9 },
};

const CARS = {
  mustang: {
    pulley: { n: 'Smaller pulley and E85', g: 'engine', usd: 2500, est: 'price, and that this engine gains what a GT500\u2019s does', hp: 181, d: 'Turns the supercharger faster, with larger injectors and a tune. A GT500 with the same 5.2 litre engine went from 674 to 828 hp at the wheels.', src: 'Ford Muscle' },
    exhaust: { n: 'Cat-back exhaust', g: 'engine', usd: 1500, est: 'price', hp: 15, kg: -3.2, nose: 0.1, d: 'A Borla gave a Mustang GT 13 hp more at the wheels.', src: 'MotoIQ' },
    nitrous: nitrous(), ...mustang, a055: A055(2, 'Cup 2 R'), bias, battery, seats, shaft,
  },
  ford_mustang_dark_horse_2024: {
    whipple: { n: 'Whipple supercharger', g: 'engine', usd: 10595, est: 'weight', hp: 310, kg: 68, nose: 1, d: '3.0 litres, from Ford Performance: 810 hp on 91 octane for the 500 it has. 150 lb more over the front wheels.', src: 'Ford Performance M-6066-M8800' },
    exhaust: { n: 'Cat-back exhaust', g: 'engine', usd: 1945, hp: 9, kg: -10.7, nose: 0.1, d: 'AWE Track Edition: 8 hp more at the wheels, 23 lb less than its own.', src: 'AWE' },
    nitrous: nitrous(), ...mustang, a055: A055(2, 'Trofeo RS'), bias,
    rotors: { n: 'Two-piece brake discs', g: 'brakes', usd: 1400, est: 'price', kg: -8.6, nose: 0.6, d: 'With aluminium middles, 19 lb less. The stop itself is up to the tyres.', src: 'Steeda' },
    battery, seats, shaft,
    rear: { n: 'Rear seats out', g: 'weight', usd: 50, est: 'price', kg: -16, nose: 0.2, d: '30 to 40 lb less.', src: 'Steeda' },
    wheels: { n: 'Carbon wheels', g: 'weight', usd: 8995, kg: -9.1, d: 'Ford\u2019s own option, by Carbon Revolution: 20 lb less in all. The look of the wheels stays with GARAGE.', src: 'Ford Authority' },
  },
  ford_mustang_mach1_2021: {
    whipple: { n: 'Whipple supercharger', g: 'engine', usd: 9200, hp: 285, kg: 68, nose: 1, d: '3.0 litres, stage 1: up to 765 hp on 93 octane. 150 lb more over the front wheels.', src: 'Whipple WK-2627' },
    exhaust: { n: 'Cat-back exhaust', g: 'engine', usd: 1500, est: 'price', hp: 15, kg: -3.2, nose: 0.1, d: 'A Borla gave a Mustang GT with this engine 13 hp more at the wheels.', src: 'MotoIQ' },
    nitrous: nitrous(), ...mustang, re71rs: RE71(5, 'Cup 2'), a055: A055(6, 'Cup 2'), bias,
    rotors: { n: 'Two-piece brake discs', g: 'brakes', usd: 1400, est: 'price', kg: -8.6, nose: 0.6, d: 'With aluminium middles, 19 lb less. The stop itself is up to the tyres.', src: 'Steeda' },
    battery, seats, shaft,
    rear: { n: 'Rear seats out', g: 'weight', usd: 50, est: 'price', kg: -16, nose: 0.2, d: '30 to 40 lb less.', src: 'Steeda' },
    wheels: { n: 'Forged wheels', g: 'weight', usd: 2800, est: 'price', kg: -15, d: 'Up to 33 lb less in all. The look of the wheels stays with GARAGE.', src: 'Steeda' },
  },
  ford_mustang_gtd_2025: {
    pulley: { n: 'Smaller pulley and E85', g: 'engine', usd: 2500, est: 'price, and that this engine gains what a GT500\u2019s does', hp: 186, d: 'Turns the supercharger faster, with larger injectors and a tune. A GT500 with the same 5.2 litre engine went from 674 to 828 hp at the wheels.', src: 'Ford Muscle' },
    nitrous: nitrous(), a055: A055(2, 'Cup 2 R'), bias,
    carbon: { n: 'Bare carbon body', g: 'weight', usd: 40000, est: 'price', kg: -5.9, d: 'Clear coat over the carbon, as on the Liquid Carbon: 13 lb of paint less.', src: 'Ford' },
    battery,
  },
  ford_shelby_gt500_2020: {
    pulley: { n: 'Smaller pulley and E85', g: 'engine', slot: 'engine', usd: 2500, est: 'price', hp: 174, d: 'Turns the supercharger faster, with larger injectors and a tune: 828 hp at the wheels for 674, measured on this car.', src: 'Ford Muscle' },
    whipple: { n: 'Whipple, 3.8 litres', g: 'engine', slot: 'engine', usd: 9100, est: 'weight', hp: 275, kg: 10, nose: 1, d: 'For the 2.65 litres the car has. Up to 1,035 hp on 93 octane, with the engine and exhaust left alone.', src: 'Whipple WK-2550' },
    exhaust: { n: 'Cat-back exhaust', g: 'engine', usd: 1500, est: 'price, and that it does here what it does on a Mustang GT', hp: 15, kg: -3.2, nose: 0.1, d: 'A Borla gave a Mustang GT 13 hp more at the wheels.', src: 'MotoIQ' },
    nitrous: nitrous(), lsd: mustang.lsd, gears: mustang.gears,
    coilovers: { ...mustang.coilovers, slot: undefined, spr: [514 / 251, 1], est: 'rear springs: as the car\u2019s own', d: '\u00d6hlins Road & Track, 514 lb/in in front for 251. Opens springs, shocks and ride height.' },
    bars: { ...mustang.bars, est: 'that they differ from its own bars as from a Mustang GT\u2019s' }, plates: mustang.plates, arms: mustang.arms,
    a055: A055(6, 'Cup 2'), bias, battery,
  },
  ford_gt40_1968: {
    boss: { n: 'Boss 363 engine', g: 'engine', usd: 12250, hp: 82, d: 'Ford Performance\u2019s small block of today, with 6.0 litres and 507 hp, for the race engine of 1968.', src: 'Ford Performance M-6007-Z2363FT' },
    final: { n: 'Shorter final drive', g: 'drive', usd: 1500, est: 'price and ratio', final: 1.1, d: 'For tracks without a Mulsanne straight: each gear pushes 10% harder and ends sooner.', src: 'our own estimate' },
    coilovers: { n: 'Stiffer springs', g: 'body', usd: 1800, est: 'price and stiffness', spr: [1.25, 1.25], ride: -10, opens: SPRINGS, range: { ride: [-15, 20] }, d: 'Coil springs over shocks that can be set. Opens springs, shocks and ride height.', src: 'our own estimate' },
    bars: { n: 'Adjustable roll bars', g: 'body', usd: 900, est: 'price and stiffness', arb: [1.2, 1.2], arbs: [[0.8, 2], [0.8, 2]], opens: BARS, d: 'With several holes for the links. Opens both bars.', src: 'our own estimate' },
    battery: { ...battery, est: 'that it saves here what it does on a Mustang' },
  },
  porsche_911_turbo_s_2021: {
    arms: { ...arms(), usd: 700, opens: ['cast'], range: { cast: [0, 12] }, d: 'Tension rods with threads and ball joints. Opens caster: camber can be set as the car comes.' },
    tune: { n: 'Stage 1 tune', g: 'engine', usd: 2000, est: 'price', hp: 78, d: 'COBB measured 693 hp at the wheels for 618, on 93 octane.', src: 'COBB' },
    exhaust: { n: 'Titanium exhaust', g: 'engine', usd: 5324, hp: 22, kg: -7.8, nose: 0, d: 'Akrapovi\u010d Slip-On Race: 22 hp more and 17 lb less behind the engine.', src: 'Akrapovi\u010d, FFP' },
    nitrous: nitrous(),
    springs: { n: 'Height-adjustable springs', g: 'body', usd: 1855, est: 'stiffness: as the car\u2019s own', ride: -12, opens: ['ride'], range: { ride: [-12, 5] }, d: 'KW, 5 to 20 mm lower in front and 10 to 30 behind, with the car\u2019s own shocks. Opens ride height.', src: 'KW' },
    bars: { ...ANY_BARS, est: 'price and stiffness' },
    re71rs: RE71(5, 'P Zero', 'price, and the 5%: measured against a Pilot Sport 4S'), a055: { ...A055(6, 'P Zero'), est: 'price, and the 6%: measured against a Cup 2' }, bias,
    light: { n: 'Lightweight package', g: 'weight', usd: 10000, est: 'price', kg: -30, nose: 0.35, d: 'Porsche\u2019s own: bucket seats, no rear seats, thinner glass, less sound deadening and a lighter exhaust: 30 kg less.', src: 'Porsche' },
  },
  bmw_525i_e34_1990: {
    chip: { n: 'Chip and pulleys', g: 'engine', slot: 'engine', usd: 600, est: 'price; the maker claims up to 31 hp, taken as 20', hp: 20, d: 'A Conforti chip, and smaller pulleys for alternator and water pump.', src: 'Turner Motorsport' },
    m5: { n: 'M5 engine, 3.8 litres', g: 'engine', slot: 'engine', usd: 15000, est: 'price and weight', hp: 151, kg: 45, nose: 1, d: 'The straight six of the E34 M5 with six throttles: 340 hp for 189.', src: 'BMW, by unixnerd.co.uk' },
    exhaust: { n: 'Cat-back exhaust', g: 'engine', usd: 900, est: 'price, and that it does here what it does on a Mustang', hp: 5, kg: -3.2, nose: 0.1, d: '3% more power.', src: 'MotoIQ' },
    nitrous: nitrous(50),
    lsd: { n: 'Limited-slip differential', g: 'drive', usd: 1988, est: 'how it locks', diff: 'race', opens: LOCK, d: 'Two discs, for the open one the car has. Opens lock on and off the gas, and preload.', src: 'Diffsonline, BimmerWorld' },
    final: { n: '4.10 final drive', g: 'drive', usd: 500, est: 'price', final: 4.1 / 3.23, d: 'For the 3.23 the car has: each gear pushes 27% harder and ends sooner.', src: 'our own estimate' },
    springs: { n: 'Sport springs and shocks', g: 'body', slot: 'springs', usd: 1100, spr: [1.4, 1.4], ride: -26, d: 'H&R springs, 40% stiffer, with Bilstein shocks. 33 mm lower in front and 19 behind.', src: 'Turner Motorsport' },
    coilovers: { n: 'Coilovers', g: 'body', slot: 'springs', usd: 1195, est: 'stiffness of the car\u2019s own springs', spr: [3.4, 1.3], ride: -50, opens: SPRINGS, range: { ride: [-25, 15] }, d: 'BC Racing BR, 7 and 6 kg/mm. Opens springs, shocks and ride height.', src: 'BC Racing, Turner Motorsport' },
    bars: { ...ANY_BARS, est: 'price and stiffness' },
    plates: { n: 'Camber plates and arms', g: 'body', usd: 690, est: 'price and range', opens: CAMBER, range: { camF: [-3.5, 0], camR: [-3, -0.5] }, d: 'Opens camber.', src: 'our own estimate' },
    arms: arms(),
    re71rs: RE71(10, 'ordinary ones', 'price and the 10%: 5.4 of them are measured, against a sports tyre'), bias, battery, seats,
  },
  nissan_silvia_s13_1992: {
    pipes: { n: 'Exhaust and downpipe', g: 'engine', usd: 1100, est: 'price, and that it does here what it does on an S15', hp: 24, kg: -3.2, nose: 0.1, d: 'Tanabe\u2019s gave a later Silvia with the same engine 21 hp more at the wheels, most of it from the downpipe.', src: 'DSport' },
    s15: { n: 'S15 turbo and injectors', g: 'engine', slot: 'engine', usd: 1500, est: 'price', hp: 45, d: 'What the Silvia of 1999 has on this engine: 250 PS for 205.', src: 'Nissan' },
    gt28: { n: 'Garrett GT2871R', g: 'engine', slot: 'engine', usd: 4000, est: 'price, and 350 hp out of the 280 to 475 it is rated for', hp: 148, d: 'A larger turbo that bolts on, with injectors, fuel pump and a tune.', src: 'Garrett' },
    nitrous: nitrous(50),
    lsd: { n: '2-way differential', g: 'drive', usd: 1805, est: 'how it locks', diff: 'race', opens: LOCK, d: 'Nismo GT LSD Pro, clutch type for the viscous one. Locks on and off the gas and opens both, with preload.', src: 'Nismo 38420-RSS20-D5' },
    final43: { n: '4.36 final drive', g: 'drive', slot: 'final', usd: 500, est: 'price', final: 4.363 / 4.083, d: 'For the 4.08 the car has: each gear ends 6% sooner and pushes 7% harder.', src: 'thrashgaragenz.com' },
    final46: { n: '4.64 final drive', g: 'drive', slot: 'final', usd: 500, est: 'price', final: 4.636 / 4.083, d: 'For the 4.08 the car has: 14% shorter.', src: 'thrashgaragenz.com' },
    coilovers: { n: 'Coilovers', g: 'body', usd: 1195, est: 'stiffness of the car\u2019s own springs', spr: [3.5, 2], ride: -40, opens: SPRINGS, range: { ride: [-35, 15] }, d: 'BC Racing BR, 8 and 6 kg/mm. Opens springs, shocks and ride height.', src: 'BC Racing, Concept Z Performance' },
    bars: { ...ANY_BARS, usd: 638, est: 'stiffness', d: 'Whiteline, 27 mm in front and 22 behind. Opens both bars.', src: 'Whiteline' },
    plates: { n: 'Camber plates and arms', g: 'body', usd: 690, est: 'price and range', opens: CAMBER, range: { camF: [-4, 0], camR: [-3, 0] }, d: 'Opens camber.', src: 'our own estimate' },
    arms: arms(),
    re71rs: RE71(10, 'ordinary ones', 'price and the 10%: 5.4 of them are measured, against a sports tyre'), bias, battery: { ...battery, usd: 300, est: 'price and weight', kg: -9 }, seats,
  },
  ford_gt_2017: {
    calib: { n: '2020 engine update', g: 'engine', slot: 'engine', usd: 5000, est: 'price', hp: 13, d: 'The 660 hp of the later cars: stronger ignition and larger intercoolers.', src: 'Ford' },
    mk2eng: { n: 'Mk II engine', g: 'engine', slot: 'engine', usd: 25000, est: 'price', hp: 53, d: '700 hp, as in the track-only GT Mk II.', src: 'Ford, RACER' },
    exhaust: { n: 'Titanium exhaust', g: 'engine', usd: 9000, est: 'price', kg: -4.1, nose: 0, d: 'Akrapovi\u010d, 9 lb lighter. No gain in power is claimed.', src: 'Motor Authority' },
    nitrous: nitrous(),
    mk2sus: { n: 'Mk II suspension', g: 'body', usd: 30000, est: 'price and stiffness', kg: -90.7, spr: [1.25, 1.25], ride: -20, opens: SPRINGS, range: { ride: [-10, 15] }, d: 'Fixed height and Multimatic\u2019s five-way shocks: 200 lb go with the hydraulics. Opens springs, shocks and ride height.', src: 'RACER' },
    a055: A055(6, 'Cup 2'), bias,
    carbon: { n: 'Carbon wheels', g: 'weight', usd: 15000, est: 'price', kg: -3.7, d: 'More than 2 lb less a wheel.', src: 'Ford' }, battery,
  },
  chevrolet_corvette_c8: {
    blower1: { n: 'ProCharger, 5 psi', g: 'engine', slot: 'engine', usd: 14998, hp: 170, kg: 45, est: 'weight', nose: 0.1, d: 'A supercharger with intercooler, 170 hp more.', src: 'ProCharger' },
    blower2: { n: 'ProCharger, 7.5 psi', g: 'engine', slot: 'engine', usd: 17500, est: 'price and weight', hp: 230, kg: 45, nose: 0.1, d: 'Stage II: 230 hp more.', src: 'ProCharger' },
    exhaust: { n: 'Titanium exhaust', g: 'engine', usd: 11794, hp: 5, kg: -15.3, nose: 0, d: 'Akrapovi\u010d: 4.6 hp more and 34 lb less behind the engine.', src: 'Akrapovi\u010d' },
    nitrous: nitrous(),
    coilovers: { n: 'Coilovers', g: 'body', usd: 4899, est: 'stiffness: that of a Z06', spr: [1.39, 1.39], ride: -20, opens: SPRINGS, range: { ride: [-15, 15] }, d: 'KW V3. Opens springs, shocks and ride height.', src: 'KW' },
    bars: { n: 'Adjustable roll bars', g: 'body', usd: 790, arb: [1.5, 2], arbs: [[1.5, 2.03], [2, 2.6]], opens: BARS, d: 'aFe, front 50 to 103% and rear 100 to 160% stiffer than the Z51\u2019s. Opens both bars.', src: 'aFe' },
    re71rs: RE71(5, 'Pilot Sport 4S'), a055: A055(6, 'Pilot Sport 4S'), bias,
    carbon: { n: 'Carbon wheels', g: 'weight', usd: 12000, est: 'price', kg: -18.6, d: 'The Z06\u2019s: 41 lb less in all.', src: 'Chevrolet' }, battery, seats,
  },
  porsche_911_gt3rs_992_2023: {
    headers: { n: 'Titanium exhaust', g: 'engine', usd: 12500, est: 'price in dollars (it is \u00a39,368)', hp: 19, kg: -3.8, nose: 0, d: 'Akrapovi\u010d Evolution with headers: 19 hp more.', src: 'Akrapovi\u010d' },
    nitrous: nitrous(),
    manthey: { n: 'Manthey suspension', g: 'body', usd: 20000, est: 'price', spr: [1.3, 1.15], opens: ['ride'], range: { ride: [-15, 10] }, d: 'Springs 30% stiffer in front and 15% behind. Opens ride height.', src: 'Porsche' },
    aero: { n: 'Manthey aero', g: 'body', usd: 35000, est: 'price', air: 1000 / 860, d: 'Over 1,000 kg of downforce at 177 mph, against 860.', src: 'Porsche' },
    a055: A055(2, 'Cup 2 R'), bias,
    weissach: { n: 'Weissach package', g: 'weight', usd: 33520, est: 'price', kg: -14, nose: 0.4, d: 'Magnesium wheels save 8 kg, the carbon roll bar 6.', src: 'Porsche' },
  },
  toyota_ae86_trueno: {
    blacktop: { n: '20-valve 4A-GE', g: 'engine', slot: 'engine', usd: 3500, est: 'price', hp: 45, d: 'The \u201cblacktop\u201d of the AE111 with four throttles: 165 PS for 120.', src: 'Toyota, by Wikipedia' },
    gze: { n: 'Supercharged 4A-GZE', g: 'engine', slot: 'engine', usd: 4500, est: 'price and weight', hp: 50, kg: 25, nose: 1, d: 'The engine of the MR2 and the AE101: 170 PS.', src: 'Toyota, by Wikipedia' },
    nitrous: nitrous(50), ...AE86,
    panels: { n: 'Fibreglass panels', g: 'weight', usd: 1500, est: 'price', kg: -36.5, nose: 0.48, d: 'Bonnet, hatch and both bumpers.', src: 'aeu86.org' },
  },
  toyota_ae86_trueno_coupe_beams: {
    cams: { n: 'TODA street cams', g: 'engine', slot: 'engine', usd: 923, est: 'what they gain: TODA gives no figure', hp: 14, d: 'Open 268 and 264 degrees for 248 and 236, lift 12 and 11 mm. Idles on the car\u2019s own computer.', src: 'TODA, by Battle Garage' },
    race: { n: 'Race cams, header, ECU', g: 'engine', slot: 'engine', usd: 5500, est: 'price', hp: 43, d: 'As on Motegi Racing\u2019s AE86 with this engine: 52 mm throttles, a 4-into-1 header and its own computer, about 250 hp at 8,000 rpm.', src: 'MotoIQ' },
    turbo: { n: 'Garrett turbo, 17 psi', g: 'engine', slot: 'engine', usd: 14000, est: 'price and weight', hp: 222, kg: 30, nose: 1, d: 'As on an Australian AE86 with this engine: TRD internals, the car\u2019s own head and cams, 320 kW.', src: 'HP Academy' },
    nitrous: nitrous(50), ...AE86,
    panels: { n: 'Fibreglass panels', g: 'weight', usd: 1500, est: 'price, and that the trunk lid saves what the hatch does', kg: -36.5, nose: 0.48, d: 'Bonnet, trunk lid and both bumpers.', src: 'aeu86.org' }, seats,
  },
  f150_raptor_r: {
    tune: { n: 'Engine tune', g: 'engine', slot: 'engine', usd: 1500, est: 'price', hp: 122, d: '622 hp at the wheels for 532.', src: 'Palm Beach Dyno' },
    pulley: { n: 'Smaller pulley and tune', g: 'engine', slot: 'engine', usd: 2200, est: 'price', hp: 164, d: 'A 2.7 inch pulley: 653 hp at the wheels for 532.', src: 'Palm Beach Dyno' },
    whipple: { n: 'Whipple supercharger', g: 'engine', slot: 'engine', usd: 9500, est: 'price', hp: 180, d: 'With 3.0 litres, as on Ford Performance\u2019s own truck: over 900 hp.', src: 'Ford Performance' },
    whipple38: { n: 'Whipple, 3.8 litres', g: 'engine', slot: 'engine', usd: 20000, est: 'price', hp: 323, d: 'The 1,043 hp of Hennessey\u2019s VelociRaptoR 1000.', src: 'Hennessey' },
    nitrous: nitrous(),
    mud: KM3(20.7, 2000, 'Four weigh 46 lb more.'),
    lift: { n: 'Lift springs', g: 'body', usd: 798, est: 'stiffness: as the truck\u2019s own', ride: 51, d: 'Eibach: 2.5 inches higher in front, 1.5 behind.', src: 'Eibach' },
    bias, battery, seats,
    ...onTrucks({
      winchbar: { usd: 2495, kg: 31.8, d: 'Bodyguard Freedom: folded plate, about 150 lb, with a grille for the air and lamps in the wings. Higher and shorter than the truck\u2019s own.', src: 'Bodyguard' },
      rearbar: { usd: 1899, est: 'weight of the bumper that comes off, 70 lb', kg: 14, d: 'ADD Bomber, 101 lb of steel and aluminium. It ends higher above the ground.', src: 'Addictive Desert Designs' },
      sliders: { usd: 1400, est: 'price, and 65 lb of running boards that come off', kg: 65.8, d: 'As White Knuckle builds them: a 2 x 3 inch tube along the sill, a round one outside it, about 105 lb a side.', src: 'White Knuckle' },
      skids: { usd: 960, kg: 39.9, d: 'RCI, 10 gauge steel under engine and gearbox: 88 lb, as low as weight can be.', src: 'RCI' },
      snorkel: { usd: 697, est: 'weight, and that the Mishimoto for the Raptor of 2017 to 2020 fits', d: 'On the left, where a Raptor\u2019s air box is. The engine breathes at roof height and not at the wing. Engines do not drown in this game, so here it is for the look.', src: 'Mishimoto' },
      rack: { n: 'Bed rack', usd: 2999, est: 'weight and height', kg: 60, d: 'After ADD\u2019s Lander: a bent tube on each side, plates with long holes for whatever you bolt on, and four bars across, just below the roof. Carries tent, awning, cans and boards.', src: 'Addictive Desert Designs' },
    }),
  },
  ford_bronco_4dr_2022: {
    calib: { n: 'Ford Performance tune', g: 'engine', usd: 850, hp: 25, d: '355 hp for 330, on premium fuel. With Ford\u2019s warranty.', src: 'Ford Performance M-9603-B27' },
    nitrous: nitrous(),
    mud: KM3(-7.6, 1700, 'Four weigh 17 lb less.'),
    lift: { n: 'Lift springs', g: 'body', slot: 'springs', usd: 490, est: 'height and stiffness', ride: 45, d: 'Eibach Pro-Lift.', src: 'Eibach' },
    coilovers: { n: 'Coilovers', g: 'body', slot: 'springs', usd: 5026, est: 'stiffness: as the truck\u2019s own', ride: 54, opens: SPRINGS, range: { ride: [-20, 15] }, d: 'Icon stage 3, 2 to 3 inches higher in front. Opens springs, shocks and ride height.', src: 'Icon' },
    links: { n: 'Quick-release bar links', g: 'body', usd: 180, est: 'price', arbs: [[0, 1], [1, 1]], opens: ['arbF'], d: 'Take the front roll bar off for rough ground, as the Badlands does with a button. Opens the front bar.', src: 'Ford, for the Badlands' },
    bumper: { n: 'Steel bumper and skids off', g: 'weight', clash: ['winchbar', 'skids'], usd: 100, est: 'price', kg: -63.5, nose: 0.7, d: '80 lb of bumper, 60 of steel under the truck.', src: 'Ford' },
    bias, battery, seats,
    ...onTrucks({
      winchbar: { usd: 1850, kg: 41.7, d: 'ARB Summit, 172 lb, with a hoop around the grille and room for a winch. Its lower edge climbs towards the wheels.', src: 'ARB 3480010B' },
      rearbar: { usd: 1300, est: 'weight of the bumper that comes off, 45 lb', kg: 49.9, d: 'ARB, 155 lb, lower in the middle for the spare wheel. It ends higher above the ground.', src: 'ARB 5680010B' },
      sliders: { usd: 1061, kg: 48, d: 'As LOD builds them: a 2 inch tube along the sill and a 1 3/4 inch one outside it that takes the rock, about 53 lb a side.', src: 'LOD Offroad' },
      skids: { usd: 1100, kg: 51.7, d: 'RCI, 3/16 inch steel from the nose to the transfer case: 114 lb, as low as weight can be.', src: 'RCI' },
      snorkel: { usd: 578, est: 'weight', d: 'Mishimoto Borne. The engine breathes at roof height and not at the wing. Engines do not drown in this game, so here it is for the look.', src: 'Mishimoto' },
      rack: { n: 'Roof rack', usd: 2199, kg: 43.3, d: 'Front Runner Slimline II, 54 by 101 inches, 95 lb, 4 inches above the roof. Carries tent, awning, cans and boards.', src: 'Front Runner' },
      cans: { slot: 'window', d: 'Two RotopaX of 2 gallons, 17 by 13.5 by 3 inches, on a plate over the left back window: red for gas, blue for water, both full. The ladder goes in the same place.' },
      ladder: { n: 'Side ladder', acc: 'ladder', g: 'camp', slot: 'window', needs: 'rack', usd: 299, kg: 3.4, d: 'Front Runner\u2019s three steps beside the left back window, up to the rack. The cans go in the same place.', src: 'Front Runner' },
    }),
  },
};
// Cars that the players made, and the cartoon car: the same kinds of parts, with what they do on the cars above.
const like = 'that it does here what it does on the cars it was measured on';
const ANY = {
  blower: { n: 'Supercharger kit', g: 'engine', usd: 9000, est: like, more: 0.34, kg: 50, nose: 0.6, d: '34% more power, as 5 psi give a Corvette.', src: 'ProCharger' },
  exhaust: { n: 'Cat-back exhaust', g: 'engine', usd: 1500, est: like, more: 0.03, kg: -3.2, nose: 0.1, d: '3% more power, as on a Mustang GT.', src: 'MotoIQ' },
  nitrous: nitrous(),
  lsd: { n: 'Clutch-type differential', g: 'drive', usd: 1650, est: like, diff: 'race', opens: LOCK, d: 'Opens lock on and off the gas, and preload.', src: 'OS Giken' },
  final: { n: 'Shorter final drive', g: 'drive', usd: 500, est: like, final: 1.1, d: 'Each gear pushes 10% harder and ends sooner.', src: 'Ford Performance' },
  coilovers: { n: 'Coilovers', g: 'body', usd: 2500, est: like, spr: [1.39, 1.39], ride: -20, opens: SPRINGS, range: { ride: [-20, 20] }, d: 'Opens springs, shocks and ride height.', src: 'KW' },
  bars: { ...ANY_BARS, est: like },
  plates: { n: 'Camber plates and arms', g: 'body', usd: 690, est: like, opens: CAMBER, range: { camF: [-3, 0], camR: [-3, 0] }, d: 'Opens camber.', src: 'Steeda' },
  arms: arms(),
  re71rs: RE71(5, 'usual ones', like), bias, battery, seats,
};
const TRUCK = { blower: ANY.blower, exhaust: ANY.exhaust, mud: { ...KM3(0, 1600, 'Weighs the same.'), est: 'price and weight' }, nitrous: nitrous(), coilovers: { ...ANY.coilovers, spr: undefined, ride: 50 }, bias, battery, seats };

const made = new Map();
/** The parts for a car: { id: part }, each with its price in credits: a fifth of the dollars. */
export function find(car) {
  const list = CARS[car.id] || (v48NoKit(car) ? {} : v4pAutoCls(car) === 'truck' ? TRUCK : ANY);
  if (!made.has(list)) made.set(list, Object.fromEntries(Object.entries(list).map(([id, p]) => [id, { ...p, ...(p.acc && seat(car, p)), price: Math.max(20, Math.round(p.usd / 50) * 10) }])));
  return made.get(list);
}
/** What only trucks with accessories need, for gear in parts.js. */
find.gear = { equipped, stands, askWinch, winchStep, tow, beside, dirt };
