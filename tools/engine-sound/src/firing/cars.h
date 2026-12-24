// The sample's three cars. Real: bore, stroke, rod, compression, firing order, red line, and the kinds of parts in the exhaust in their order.
// Estimates: lengths of pipes and boxes, how much a muffler swallows, valve timing. The Mustang's were searched for within plausible limits (fit.mjs) until four pieces
// of a real recording were nearest: 8.6 dB off before, 4.9 after. Its boxes came out narrow: they work as perforated pipes with filling, not as empty chambers. The other two follow it.
// A pipe: length m, diameter m, Hz above which its walls or filling swallow the sound, share that passes, resistance.
constexpr double CAT = 1800 * 2.1 * 0.12 / 2; // Pa s/m at each end: 1800 per m measured cold (KTH, diva2:456766), hot gas is about 2.1 times as thick, 0.12 m long
static std::vector<EngineSpec> cars() {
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
    list.push_back(a);
    EngineSpec p; p.name = "911 GT3 RS"; // 4.0 flat six: 102 x 81.5 mm, 13.3:1, 1-6-2-4-3-5; a cat and a side muffler per bank, one middle muffler
    p.cyl = layout(even(6), {0, 1}, {0.40, 0.44, 0.52, 0.42, 0.47, 0.50});
    p.litres = 3.996; p.boreStroke = 1.25; p.compression = 13.3; p.idle = 900; p.redline = 9000; p.inertia = 0.13;
    p.breath = 1.15; p.evo = 122; p.evc = 380; p.ivo = 342; p.ivc = 598; p.burnVar = 0.03; p.headerDia = 0.045;
    p.exhaust = {{0.15, 0.060, 9000, 0.98}, {0.12, 0.120, 6000, 0.97, CAT}, {0.25, 0.060, 8000, 0.97}, {0.35, 0.115, 1200, 0.95}, {0.40, 0.060, 8000, 0.97}, {0.30, 0.125, 2200, 0.94}, {0.15, 0.070, 9000, 0.98}};
    p.crossAfter = 4; p.crossMix = 0.6; p.steep = 1.0; p.crackle = 0.2; p.inLevel = 0.32; p.mechLevel = 0.12;
    p.block = {{1100, 2400, 4300}};
    list.push_back(p);
    return list;
}
// Guesses, relative to the measured car: an old light car and a stripped one let more through, the 911's engine is behind the seats.
static CabinSpec cabinOf(int car) {
    CabinSpec c;
    if (car == 0) { c.tube = 1; c.length = 2.30; c.width = 1.42; }
    if (car == 1) { c.leak = 1.35; c.bay = 1.2; c.length = 2.30; c.width = 1.30; }
    if (car == 2) { c.leak = 1.5; c.bay = 1.5; c.exhaust = 1.3; c.length = 1.95; c.width = 1.42; }
    return c;
}
