// The three cars of the sample. Bore, stroke, compression, firing order and red line are the real engines'; pipes are estimates.
static std::vector<EngineSpec> cars() {
    std::vector<EngineSpec> list = {};
    EngineSpec m; m.name = "Mustang GT"; // 5.0 Coyote: 92.2 x 92.7 mm, 11:1, 1-5-4-8-6-3-7-2
    m.cyl = layout(even(8), {0, 1, 0, 1, 1, 0, 1, 0}, {0.55, 0.62, 0.70, 0.78, 0.66, 0.60, 0.85, 0.58});
    m.litres = 4.951; m.boreStroke = 0.995; m.compression = 11; m.idle = 700; m.redline = 7500; m.inertia = 0.25;
    m.evo = 118; m.evc = 384; m.ivo = 338; m.ivc = 598; m.burnVar = 0.05; m.headerDia = 0.046;
    m.exhaust = {{1.3, 0.070, 8000, 0.97}, {0.9, 0.068, 7000, 0.97}, {0.50, 0.150, 2600, 0.93}, {0.75, 0.066, 7000, 0.97}};
    m.crossAfter = 0; m.crossMix = 0.45; m.crackle = 0.35; m.steep = 0.9; m.inLevel = 0.30;
    list.push_back(m);
    EngineSpec a; a.name = "AE86"; // 1.6 4A-GE: 81 x 77 mm, 9.4:1, 1-3-4-2
    a.cyl = layout(even(4), {0}, {0.60, 0.64, 0.62, 0.66});
    a.litres = 1.587; a.boreStroke = 1.05; a.compression = 9.4; a.idle = 850; a.redline = 7600; a.inertia = 0.11;
    a.breath = 1.1; a.evo = 124; a.evc = 378; a.ivo = 344; a.ivc = 598; a.headerDia = 0.040;
    a.exhaust = {{1.9, 0.054, 8000, 0.97}, {0.45, 0.150, 3000, 0.93}, {0.40, 0.050, 8000, 0.97}};
    a.crackle = 0.3; a.inLevel = 0.60;
    list.push_back(a);
    EngineSpec p; p.name = "911 GT3 RS"; // 4.0 flat six: 102 x 81.5 mm, 13.3:1, 1-6-2-4-3-5
    p.cyl = layout(even(6), {0, 1}, {0.40, 0.44, 0.52, 0.42, 0.47, 0.50});
    p.litres = 3.996; p.boreStroke = 1.25; p.compression = 13.3; p.idle = 900; p.redline = 9000; p.inertia = 0.13;
    p.breath = 1.15; p.evo = 122; p.evc = 380; p.ivo = 342; p.ivc = 598; p.burnVar = 0.045; p.headerDia = 0.045;
    p.exhaust = {{0.55, 0.060, 9000, 0.97}, {0.32, 0.130, 3600, 0.93}, {0.35, 0.062, 9000, 0.97}};
    p.crossAfter = 1; p.crossMix = 0.6; p.steep = 1.1; p.crackle = 0.4; p.inLevel = 0.45; p.mechLevel = 0.18;
    p.block = {{1100, 2400, 4300}};
    list.push_back(p);
    return list;
}
