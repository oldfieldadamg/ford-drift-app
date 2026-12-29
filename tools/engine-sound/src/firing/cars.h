// The sample's cars. Real: bore, stroke, rod, compression, firing order, red line, and the kinds of parts in the exhaust in their order.
// Estimates: lengths of pipes and boxes, how much a muffler swallows, valve timing. The Mustang's were searched for within plausible limits (fit.mjs) until four pieces
// of a real recording were nearest: 8.6 dB off before, 4.9 after. Its boxes came out narrow: they work as perforated pipes with filling, not as empty chambers. The other two follow it.
// A pipe: length m, diameter m, Hz above which its walls or filling swallow the sound, share that passes, resistance.
constexpr double CAT = 1800 * 2.1 * 0.12 / 2; // Pa s/m at each end: 1800 per m measured cold (KTH, diva2:456766), hot gas is about 2.1 times as thick, 0.12 m long
constexpr double TURBINE = 400; // Pa s/m at each end: a guess, takes about 9 dB off the pulses and holds back about 1 bar at full flow
__attribute__((minsize, noinline)) static std::vector<EngineSpec> cars() { // small code, because it runs once and is part of the start download: 14 KB less, the same sound to the last digit
    std::vector<EngineSpec> list = {};
    EngineSpec m; m.name = "Mustang GT"; // 5.0 Coyote: 92.2 x 92.7 mm, rod 150.7, 11:1, 1-5-4-8-6-3-7-2 (Ford, Gen 2 Coyote Technical Reference)
    m.cyl = layout(even(8), {0, 1, 0, 1, 1, 0, 1, 0}, {0.38, 0.41, 0.48, 0.52, 0.45, 0.42, 0.58, 0.39}); // factory manifolds, their collector included
    m.litres = 4.951; m.boreStroke = 0.995; m.compression = 11; m.rodRatio = 1.63; m.idle = 700; m.redline = 7000; m.inertia = 0.25;
    m.evo = 124; m.evc = 378; m.ivo = 344; m.ivc = 596; m.burnVar = 0.03; m.headerDia = 0.042; // 0.03 gives 1.5 % between burns at full load, as measured (OSTI 1502847)
    m.exhaust = {{0.15, 0.057, 9000, 0.98}, {0.12, 0.110, 6000, 0.97, CAT}, {1.2, 0.057, 7000, 0.97}, {0.42, 0.105, 700, 0.95}, {1.1, 0.057, 7000, 0.97}, {0.40, 0.120, 1800, 0.92}, {0.45, 0.057, 8000, 0.97}};
    m.crossAfter = 3; m.crossMix = 0.3; m.crackle = 0.12; m.steep = 0.9; m.inLevel = 0.22; m.mechLevel = 0.07;
    list.push_back(m);
    EngineSpec a; a.name = "AE86"; // 1.6 4A-GE: 81 x 77 mm, 9.4:1, 1-3-4-2
    a.cyl = layout(even(4), {0}, {0.38, 0.42, 0.40, 0.44});
    a.litres = 1.587; a.boreStroke = 1.05; a.compression = 9.4; a.idle = 850; a.redline = 7600; a.inertia = 0.11;
    a.breath = 1.1; a.evo = 126; a.evc = 376; a.ivo = 346; a.ivc = 594; a.burnVar = 0.03; a.headerDia = 0.036;
    a.exhaust = {{0.35, 0.046, 9000, 0.98}, {0.12, 0.095, 6000, 0.97, CAT}, {1.1, 0.045, 7000, 0.97}, {0.35, 0.085, 700, 0.95}, {1.0, 0.045, 7000, 0.97}, {0.45, 0.100, 1800, 0.92}, {0.30, 0.046, 8000, 0.97}};
    a.crackle = 0.1; a.inLevel = 0.35; a.mechLevel = 0.09;
    const EngineSpec stock = a; // one throttle and a plenum, for comparison: last in the list
    // The 20-valve's intake on this engine: a 45 mm throttle per cylinder (black top; the silver top has 43, corollaae92gts.nl). Lengths are estimates: 0.20 m from valve to plate, 0.11 m of trumpet.
    a.name = "AE86, throttle bodies"; a.plateDia = 0.045; a.runnerLen = 0.20; a.hornLen = 0.11; a.inLevel = 1.7;
    list.push_back(a);
    EngineSpec p; p.name = "911 GT3 RS"; // 4.0 flat six: 102 x 81.5 mm, 13.3:1, 1-6-2-4-3-5; a cat and a side muffler per bank, one middle muffler
    p.cyl = layout(even(6), {0, 1}, {0.40, 0.44, 0.52, 0.42, 0.47, 0.50});
    p.litres = 3.996; p.boreStroke = 1.25; p.compression = 13.3; p.idle = 900; p.redline = 9000; p.inertia = 0.13;
    p.breath = 1.15; p.evo = 122; p.evc = 380; p.ivo = 342; p.ivc = 598; p.burnVar = 0.03; p.headerDia = 0.045;
    p.exhaust = {{0.15, 0.060, 9000, 0.98}, {0.12, 0.120, 6000, 0.97, CAT}, {0.25, 0.060, 8000, 0.97}, {0.35, 0.115, 1200, 0.95}, {0.40, 0.060, 8000, 0.97}, {0.30, 0.125, 2200, 0.94}, {0.15, 0.070, 9000, 0.98}};
    p.crossAfter = 4; p.crossMix = 0.6; p.steep = 1.0; p.crackle = 0.2; p.inLevel = 0.32; p.mechLevel = 0.12;
    p.block = {{1100, 2400, 4300}};
    list.push_back(p);
    EngineSpec d = m; d.name = "Mustang Dark Horse SC"; // supercharged 5.2 cross-plane: 5163 cc, 9.5:1, 12 psi, 7500 rpm (Ford, GT500), 795 hp. Eaton TVS R2650: two rotors of four lobes, 8 pulses a turn
    d.litres = 5.163; d.boreStroke = 1.01; d.compression = 9.5; d.rodRatio = 1.62; d.redline = 7500; d.idle = 750; d.breath = 1.1; d.inertia = 0.27;
    d.evo = 120; d.evc = 382; d.headerDia = 0.045;
    d.exhaust = {{0.15, 0.063, 9000, 0.98}, {0.12, 0.120, 6000, 0.97, CAT}, {1.1, 0.063, 7000, 0.97}, {0.40, 0.112, 900, 0.95}, {1.1, 0.063, 7000, 0.97}, {0.40, 0.125, 2200, 0.93}, {0.45, 0.063, 8000, 0.97}};
    d.blown = Blown::Roots; d.boostBar = 0.83; d.blowerOrder = 8 * 2.4; d.whistle = 1.0; d.crackle = 0.2; d.inLevel = 0.2; // 2.4 turns per turn of the crank: estimate, 18,000 at the red line
    list.push_back(d);
    EngineSpec r; r.name = "Mustang GT3"; // 5.4 Coyote by M-Sport, no turbo, about 550 hp. Bore, stroke, revs and exhaust aren't published: 93 x 99 mm as in the Supercars engine, the rest estimated for a race engine
    r.cyl = layout(even(8), {0, 1, 0, 1, 1, 0, 1, 0}, {0.70, 0.76, 0.72, 0.80, 0.74, 0.70, 0.82, 0.73}); // tubular race headers
    r.litres = 5.4; r.boreStroke = 0.94; r.compression = 13; r.rodRatio = 1.6; r.idle = 1200; r.redline = 8000; r.inertia = 0.16;
    r.breath = 1.25; r.evo = 114; r.evc = 390; r.ivo = 332; r.ivc = 608; r.burnVar = 0.04; r.headerDia = 0.048;
    r.exhaust = {{0.40, 0.070, 11000, 0.98}, {0.10, 0.115, 8000, 0.97, 0.5 * CAT}, {0.45, 0.070, 10000, 0.98}, {0.45, 0.110, 2200, 0.95}, {0.35, 0.076, 10000, 0.98}}; // out of the side, a bank to each
    r.steep = 1.15; r.crackle = 0.35; r.runnerLen = 0.25; r.inLevel = 0.4; r.mechLevel = 0.12;
    list.push_back(r);
    EngineSpec v; v.name = "Ford GT"; // 3.5 EcoBoost: 92.5 x 86.7 mm, 9:1, 1-4-2-5-3-6 (banks take turns), two turbos, 7000 rpm, 647 hp. Boost 1.5 bar: worked back from the power
    v.cyl = layout(even(6), {0, 1}, {0.26, 0.24, 0.30, 0.28, 0.24, 0.27});
    v.litres = 3.497; v.boreStroke = 1.067; v.compression = 9; v.rodRatio = 1.76; v.idle = 850; v.redline = 7000; v.inertia = 0.17;
    v.evo = 126; v.evc = 376; v.burnVar = 0.03; v.headerDia = 0.040;
    v.exhaust = {{0.10, 0.050, 5000, 0.95, TURBINE}, {0.12, 0.110, 6000, 0.97, CAT}, {0.45, 0.070, 8000, 0.97}, {0.40, 0.125, 1300, 0.95}, {0.45, 0.080, 9000, 0.98}};
    v.crossAfter = 3; v.crossMix = 0.5; v.crackle = 0.15; v.inLevel = 0.2; v.mechLevel = 0.10;
    v.blown = Blown::Turbo; v.boostBar = 1.5; v.spool = 0.7; v.shaftHz = 2500; v.whistle = 1; v.bov = Valve::BlowOff; v.bovLevel = 0.25;
    list.push_back(v);
    // 1.6 V6 at 90 degrees, 80 x 53 mm, at most 16:1 and 4.8 bar, one turbo, three crank pins (FIA 2026, articles 5.3 to 5.6): so it fires 90 and 150 degrees apart in turn. 12,000 rpm as in the game.
    EngineSpec f; f.name = "RB22";
    f.cyl = layout({0, 90, 240, 330, 480, 570}, {0, 0, 0, 0, 0, 0}, {0.42, 0.44, 0.43, 0.42, 0.44, 0.43}); // everything through one turbine and one tail pipe
    f.litres = 1.599; f.boreStroke = 1.51; f.compression = 16; f.rodRatio = 2.3; f.idle = 4000; f.redline = 12000; f.inertia = 0.035;
    f.breath = 1.2; f.evo = 118; f.evc = 384; f.ivo = 338; f.ivc = 590; f.burnVar = 0.03; f.burnDur = 46; f.headerDia = 0.036;
    f.exhaust = {{0.12, 0.065, 9000, 0.96, TURBINE}, {0.55, 0.100, 14000, 0.99}, {0.60, 0.110, 14000, 0.99}};
    f.steep = 1.3; f.crackle = 0.25; f.runnerLen = 0.14; f.plenum = 5; f.ductLen = 0.6; f.inLevel = 0.15; f.mechLevel = 0.14; f.block = {{1400, 2900, 5200}};
    f.blown = Blown::Turbo; f.boostBar = 2.6; f.spool = 0.45; f.shaftHz = 2100; f.whistle = 1; f.bov = Valve::BlowOff; f.bovLevel = 0.2;
    list.push_back(f);
    list.push_back(stock);
    EngineSpec g; g.name = "Corvette C8"; // LT2: 103.25 x 92 mm, 11.5:1, 6600 rpm, 1-8-7-2-6-5-4-3, near-equal four-into-one headers, a catalyst of 132 x 140 mm per side, intake runners of 210 mm, 16 l plenum (Mobility Engineering, Hagerty). Rod 6.125 in
    g.cyl = layout(even(8), {0, 1, 0, 1, 1, 0, 1, 0}, {0.40, 0.44, 0.42, 0.46, 0.43, 0.39, 0.41, 0.45});
    g.litres = 6.162; g.boreStroke = 1.122; g.compression = 11.5; g.rodRatio = 1.69; g.idle = 650; g.redline = 6600; g.inertia = 0.26;
    g.evo = 118; g.evc = 382; g.ivo = 344; g.ivc = 598; g.burnVar = 0.03; g.headerDia = 0.045; // the LT2 holds its exhaust valves open 18 degrees longer than the LT1
    g.exhaust = {{0.12, 0.066, 9000, 0.98}, {0.14, 0.132, 6000, 0.97, CAT * 0.14 / 0.12}, {0.55, 0.066, 7000, 0.97}, {0.50, 0.112, 800, 0.95}, {0.35, 0.066, 8000, 0.97}}; // short: the engine sits behind the seats, one muffler for both sides (estimate)
    g.crossAfter = 3; g.crossMix = 0.25; g.steep = 0.95; g.crackle = 0.2; g.runnerLen = 0.30; g.plenum = 16; g.inLevel = 0.28; g.mechLevel = 0.09; // 0.30: runner and port
    list.push_back(g);
    EngineSpec o; o.name = "Ford GT40"; // 302 of the 1968 Gulf cars: 101.6 x 76.2 mm, rod 5.155 in, 1-5-4-2-6-3-7-8, four Weber 48 IDA, no muffler and no catalyst. Compression, valve timing and trumpets: estimates for a race engine of the time
    // The pipes of the two middle cylinders of each bank cross over, so each collector gets a pulse every 180 degrees and the burble of other V8s is gone. All about 36 in long and 1 5/8 in wide (gt40s.com, burnsstainless.com)
    o.cyl = layout(even(8), {0, 1}, {0.88, 0.87, 0.92, 0.98, 0.89, 0.97, 0.93, 0.90});
    o.litres = 4.942; o.boreStroke = 1.333; o.compression = 11; o.rodRatio = 1.718; o.idle = 900; o.redline = 7000; o.inertia = 0.18;
    o.breath = 1.1; o.evo = 110; o.evc = 394; o.ivo = 328; o.ivc = 612; o.burnVar = 0.045; o.headerDia = 0.041;
    o.exhaust = {{0.14, 0.060, 11000, 0.985}, {0.42, 0.075, 12000, 0.99}}; // collector and tail pipe, a pair of its own for each four
    // These and its cabin were searched for within plausible limits until they were nearest to four recordings of real GT40s, measured in bands and engine orders (docs/engine-sound.md): 23.4 before, 8.9 after.
    o.steep = 0.93; o.exNoise = 0.5; o.crackle = 0.4; o.plateDia = 0.048; o.runnerLen = 0.21; o.hornLen = 0.10; o.apart = 0.10; o.inLevel = 1.23; o.mechLevel = 0.28; // cam with solid lifters
    list.push_back(o);
    EngineSpec t; t.name = "911 Turbo S"; // 3.745 flat six: 102 x 76.4 mm, 8.7:1, 7200 rpm, 640 hp at 6750, two turbos with variable vanes, 1.55 bar (Porsche, Car and Driver). 1-6-2-4-3-5, so the banks take turns
    t.cyl = layout(even(6), {0, 1}, {0.32, 0.36, 0.40, 0.33, 0.37, 0.35}); // manifold and the turbo's spiral housing
    t.litres = 3.745; t.boreStroke = 1.335; t.compression = 8.7; t.rodRatio = 1.8; t.idle = 700; t.redline = 7200; t.inertia = 0.15;
    t.evo = 126; t.evc = 376; t.burnVar = 0.05; t.headerDia = 0.042;
    // Lengths, muffler, crossing and noises are fitted to recordings of 911 Turbos (docs/engine-sound.md): Porsche gives none. Little crossing: each bank has its own way to its own pipes, and is heard by itself.
    t.exhaust = {{0.32, 0.052, 5000, 0.95, TURBINE}, {0.12, 0.125, 6000, 0.97, CAT}, {0.20, 0.070, 8000, 0.97}, {0.68, 0.146, 1050, 0.95}, {0.60, 0.080, 9000, 0.98}};
    t.crossAfter = 3; t.crossMix = 0.27; t.steep = 0.89; t.exNoise = 0.8; t.crackle = 0.15; t.inLevel = 0.2; t.mechLevel = 0.20;
    t.block = {{1100, 2400, 4300}};
    t.blown = Blown::Turbo; t.boostBar = 1.55; t.spool = 0.6; t.shaftHz = 2300; t.whistle = 1; t.bov = Valve::BlowOff; t.bovLevel = 0.2;
    list.push_back(t);
    EngineSpec b; b.name = "BMW 525i"; // M50B25 straight six: 84 x 75 mm, rod 135, 10:1, 1-5-3-6-2-4, 6500 rpm, valves open 240 and 228 degrees (engine-specs.net). Two cast manifolds for three cylinders each, one catalyst, two mufflers
    b.cyl = layout(even(6), {0, 1}, {0.34, 0.37, 0.30, 0.36, 0.33, 0.31});
    b.litres = 2.494; b.boreStroke = 1.12; b.compression = 10; b.rodRatio = 1.8; b.idle = 700; b.redline = 6500; b.inertia = 0.17;
    b.evo = 130; b.evc = 370; b.ivo = 348; b.ivc = 590; b.burnVar = 0.03; b.headerDia = 0.036;
    b.exhaust = {{0.70, 0.045, 8000, 0.98}, {0.12, 0.105, 6000, 0.97, CAT}, {0.90, 0.050, 7000, 0.97}, {0.45, 0.100, 900, 0.95}, {1.0, 0.050, 7000, 0.97}, {0.50, 0.130, 1300, 0.92}, {0.25, 0.050, 8000, 0.97}};
    b.crossAfter = 1; b.crossMix = 0.9; b.steep = 0.95; b.crackle = 0.08; b.runnerLen = 0.40; b.plenum = 4; b.inLevel = 0.25; b.mechLevel = 0.09;
    list.push_back(b);
    EngineSpec s; s.name = "Silvia K's"; // SR20DET of 1991: 86 x 86 mm, rod 136.3, 8.5:1, 1-3-4-2, a T25G at 7 psi, 205 PS at 6000 (Wikipedia, nicoclub.com). Red line 7500: the dial of the car in our photos. Everything through one turbine, a front pipe, a catalyst, a long pipe and two mufflers
    s.cyl = layout(even(4), {0}, {0.20, 0.23, 0.22, 0.25}); // short cast manifold
    s.litres = 1.998; s.boreStroke = 1; s.compression = 8.5; s.rodRatio = 1.585; s.idle = 850; s.redline = 7500; s.inertia = 0.14;
    s.evo = 128; s.evc = 372; s.ivo = 348; s.ivc = 588; s.burnVar = 0.035; s.headerDia = 0.036;
    s.exhaust = {{0.55, 0.055, 6000, 0.95, TURBINE}, {0.12, 0.110, 6000, 0.97, CAT}, {1.0, 0.054, 7000, 0.97}, {0.38, 0.095, 900, 0.95}, {1.0, 0.054, 7000, 0.97}, {0.48, 0.130, 1500, 0.92}, {0.25, 0.054, 8000, 0.97}};
    s.steep = 0.95; s.crackle = 0.12; s.runnerLen = 0.30; s.plenum = 3; s.inLevel = 0.25; s.mechLevel = 0.13; // rocker arms: known for its ticking
    s.blown = Blown::Turbo; s.boostBar = 0.5; s.spool = 0.55; s.shaftHz = 2400; s.whistle = 1; s.bov = Valve::BlowOff; s.bovLevel = 0.12; // its valve blows back into the intake, so it is quiet
    list.push_back(s);
    EngineSpec e; e.name = "AE86 BEAMS"; // 3S-GE of the Altezza, "blacktop": 86 x 86 mm, 11.5:1, 1-3-4-2, 7700 rpm, valves open 248 and 236 degrees (projectjdm.org). Rod 138 mm: the 3S-GTE's, taken to be the same
    // Its pipes are Adam's model's: tubular header, front pipe, one catalyst, 1.4 m of pipe under the car, a single muffler behind the axle, a wide tip. Lengths, levels and cabin were then searched for around those sizes
    // until the engine bay microphone was nearest to a recording of a real AE86 with this engine and throttle bodies (docs/engine-sound.md): 5.6 dB off before, 3.8 after. The muffler lets less treble through than that search gave (1350 Hz, before 2500): Adam wanted the tone slightly deeper.
    e.cyl = layout(even(4), {0}, {0.650, 0.662, 0.654, 0.660}); // equal lengths
    e.litres = 1.998; e.boreStroke = 1; e.compression = 11.5; e.rodRatio = 1.605; e.idle = 900; e.redline = 7700; e.inertia = 0.12;
    e.breath = 1.15; e.evo = 130; e.evc = 366; e.ivo = 340; e.ivc = 588; e.burnVar = 0.03; e.headerDia = 0.041;
    e.exhaust = {{0.56, 0.057, 9000, 0.98}, {0.12, 0.100, 6000, 0.97, CAT}, {1.42, 0.057, 8000, 0.975}, {0.40, 0.110, 1350, 0.94}, {0.20, 0.076, 10000, 0.98}};
    e.steep = 1.12; e.crackle = 0.2; e.mechLevel = 0.22;
    e.plateDia = 0.045; e.runnerLen = 0.24; e.hornLen = 0.135; e.inLevel = 1.2; // a throttle and a trumpet for each cylinder, 45 mm as on real ones (cyriousgarageworks.com). Outside the trumpets are as loud as the pipe at full gas; off the gas they are shut
    list.push_back(e);
    return list;
}
// Guesses, relative to the measured car: an old light car and a stripped one let more through, the 911's engine is behind the seats.
static CabinSpec cabinOf(int car) {
    CabinSpec c;
    if (car == 0) { c.tube = 1; c.length = 2.30; c.width = 1.42; }
    if (car == 1 || car == 7) { c.leak = 1.35; c.bay = 1.2; c.length = 2.30; c.width = 1.30; }
    if (car == 1) { c.bare = 1; c.bay = 0.7; } // who fits throttle bodies has taken out the mats
    if (car == 2) { c.leak = 1.5; c.bay = 1.5; c.exhaust = 1.3; c.length = 1.95; c.width = 1.42; }
    // Mustang Dark Horse and GTD. Reviewers of the Dark Horse SC describe a very loud exhaust with valves, so the pipes lead. No intake tube: Ford names none for this engine.
    // The mounts carry nothing but the firing beat. At full strength that one pure note covered the V8's uneven burble, as in the old loops; a quarter is our own choice, by measurement.
    if (car == 3) { c.leak = 1.1; c.exhaust = 1.3; c.bay = 1.2; c.shake = 0.25; c.length = 2.30; c.width = 1.42; }
    if (car == 4) { c.leak = 2.0; c.bare = 0.9; c.bay = 1.6; c.exhaust = 1.8; c.shake = 1.5; c.length = 2.30; c.width = 1.42; } // race car: bare shell, plastic windows, the pipes end below the door
    if (car == 5) { c.leak = 1.5; c.bare = 0.4; c.bay = 1.7; c.exhaust = 1.2; c.shake = 1.2; c.length = 1.70; c.width = 1.40; } // engine right behind the seats
    if (car == 6) { c.open = true; }
    if (car == 8) { c.leak = 1.25; c.bay = 1.5; c.exhaust = 1.15; c.shake = 1.1; c.length = 1.75; c.width = 1.45; } // engine behind a window at the driver's back
    if (car == 9) { c.leak = 12; c.bare = 0.4; c.bay = 0.6; c.exhaust = 3.1; c.shake = 0.22; c.length = 1.45; c.width = 1.40; c.head = 0.55; } // GT40: a race car without mats, plastic windows with vents, carburetors a hand's breadth behind the driver's head. Matched to two laps of Spa filmed from inside: hardly quieter than outside
    if (car == 10) { c.leak = 1.8; c.bay = 2.2; c.exhaust = 1.0; c.length = 1.95; c.width = 1.42; } // 911 Turbo S: about half way from a closed saloon to a recording from the seat, whose windows may have been open
    if (car == 11) { c.length = 2.45; c.width = 1.42; } // 525i: a quiet saloon, all behind a full bulkhead
    if (car == 12) { c.leak = 1.2; c.bay = 1.1; c.length = 2.30; c.width = 1.38; } // Silvia: a light coupe of its time, engine in front (inside 1,430 mm wide, 1,650 mm long up to the bench: 221616.com)
    if (car == 13) { c.leak = 1.3; c.bay = 0.7; c.bare = 0.2; c.length = 2.30; c.width = 1.30; } // AE86 with the BEAMS engine: the hatch's thin glass, but mats and rear seats are in
    // The two trucks borrow an engine from a car, but not its cabin. Engine in front, behind a full bulkhead, pipes far behind the seats.
    if (car == 90) { c.exhaust = 0.8; c.length = 2.70; c.width = 1.69; c.head = 0.38; } // F-150 Raptor R, four doors: shoulder room 66.7 in (Ford); length up to the rear window from the two leg rooms, estimated
    if (car == 91) { c.leak = 1.6; c.exhaust = 0.8; c.length = 2.90; c.width = 1.45; c.head = 0.36; } // Bronco, four doors: removable hard top and frameless windows let more through (80 dBA at full gas, 73 at 70 mph, Car and Driver); open to the tailgate, length estimated
    return c;
}
