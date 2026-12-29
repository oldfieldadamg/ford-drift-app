"""Changes to Firing Order's simulation: flow resistance at a pipe joint (the narrow channels of a catalytic converter), the engine's shaking as a signal, a microphone 3 for our own cabin, a throttle for every cylinder, and tamer turbos and superchargers."""
import sys
p = sys.argv[1]; s = open(p).read()
def swap(a, b):
    global s
    assert s.count(a) == 1, a
    s = s.replace(a, b)
swap("struct PipeSpec { double len, dia, lossHz, gain; };", "struct PipeSpec { double len, dia, lossHz, gain; double resist = 0; }; // resist: Pa s/m the gas meets on its way in and again on its way out")
swap("    double g = 1;                   // broadband loss", "    double g = 1;                   // broadband loss\n    double R = 0;                   // resistance at each end")
swap("cEx * 0.95, rhoEx, p.lossHz, p.gain, spec.steep);", "cEx * 0.95, rhoEx, p.lossHz, p.gain, spec.steep);\n                bk.pipes.back().R = p.resist / bk.pipes.back().S;")
swap("""                    const double pj = b.pj + mix * (avg - b.pj);
                    const double nextIn = pj - q.outB;
                    p.send(b.fIn, pj - p.outF);""", """                    const double pj = b.pj + mix * (avg - b.pj), R = p.R + q.R;
                    double before = pj, after = pj;
                    if (R > 0) { const double U = 2 * (p.outF - q.outB) / (p.Z + q.Z + R); before = 2 * p.outF - p.Z * U; after = 2 * q.outB + q.Z * U; }
                    const double nextIn = after - q.outB;
                    p.send(b.fIn, before - p.outF);""")
swap("        stepCrank(torque);\n", "        stepCrank(torque);\n        shake = torque / peakTorque;\n")
swap("    double road = 0;  ", "    double shake = 0;            // the crank torque as it is now, which the mounts pass on to the body\n    double road = 0;  ")
swap("hist[4][pos] = e.road;", "hist[4][pos] = m == 3 ? e.shake : e.road;")
swap("            else if (m == 1) {", "            else if (m == 3) { cabin.run(s, L, R); wet = 0; }\n            else if (m == 1) {")
swap("class Studio {\npublic:\n", "class Studio {\npublic:\n    Cabin cabin;\n")
swap("enum class Mic {", '#include "cabin.h"\n\nenum class Mic {')
# Tail pipe: far away one hears how fast the flow changes, so no bass comes from the 12 % that the open end swallows.
swap("const double back = -b.tip.lp(p.outF) * 0.88;\n                    double rad = p.outF + back;", "const double slow = b.tip.lp(p.outF), back = -slow * 0.88;\n                    double rad = p.outF - slow;")
# Hiss of the flow: sound power 10 + 50 lg(mean speed) + 10 lg(area) dB, as in ducts (engineeringtoolbox.com, noise generated in air ducts), and it swells with every pulse. Its tone falls with height as VDI 2081 has it. On its way to the tail pipe the gas has cooled from 850 to some 650 K and is that much slower (0.76). The original's was some 25 dB louder at full flow.
swap("rad += nz * flow * 0.022 * spec.exNoise;", "const double u = 0.76 * flow / 230; b.blow += 2 * PI * 8 * DT * (u - b.blow); rad += nz * 10.5 * u * std::sqrt(1e-11 * 230 * b.blow) * b.blow * spec.exNoise;")
swap("        double pj = 0, fIn = 0;", "        double pj = 0, fIn = 0, blow = 0;                             // blow: mean speed in the tail pipe, m/s")
swap("bk.n1.set(3200); bk.n2.set(260);", "bk.n1.set(900); bk.n2.set(60);")
# A throttle of its own for every cylinder: valve, runner, plate, short trumpet, open air. The plate is a narrow place whose pressure drop grows with the square of the flow (no plenum in between).
swap("    double ductLen = 0.45;\n", "    double ductLen = 0.45;\n    double plateDia = 0, hornLen = 0.1;          // a throttle per cylinder: bore and length from plate to mouth, metres. 0: one throttle and a plenum\n    double apart = 0;                            // V8 with a row of trumpets for each bank: how much farther the far row is from the driver, metres\n")
swap("        Pipe   runner;\n", "        Pipe   runner, horn;\n        OnePole mouth, rush;                               // open end of the trumpet; turbulence behind the plate\n        Delay  bay; double near = 1, way = 0;              // from this trumpet to the listener: nearer ones are louder and earlier\n")
swap("            const double Sr = 0.28 * pistonA * spec.breath;\n", """            const double Sr = spec.plateDia > 0 ? PI * spec.plateDia * spec.plateDia / 4 : 0.28 * pistonA * spec.breath;
            if (spec.plateDia > 0) {
                c.horn.init(spec.hornLen * (1 + 0.01 * rng.bi()), Sr, cIn, rhoIn, 9000, 1.0, 1);
                c.mouth.set(0.18 * cIn / (spec.plateDia / 2)); c.rush.set(3500);
                // Trumpets stand 9 cm apart in the order 1 2 3 4 but breathe 1 3 4 2. Under a bonnet each has its own way out, so they don't add up to one smooth tone.
                const int place = std::array<int, 4>{{0, 2, 3, 1}}[i % 4];
                c.bay.init(0.01 * SR); c.near = 1.3 - 0.2 * place; c.way = place * 0.09 / 343 * SR;
                if (spec.apart > 0) { // V8 that fires 1-5-4-2-6-3-7-8 (1 to 4 right, 5 to 8 left, from the front). Under a flat lid each row breathes out to its own side, and the driver sits on one: heard apart, the two banks bring back the uneven beat
                    const int row = std::array<int, 8>{{0, 1, 0, 0, 1, 0, 1, 1}}[i % 8], at = std::array<int, 8>{{0, 0, 3, 1, 1, 2, 2, 3}}[i % 8];
                    c.near = row ? 0.15 : 1.85; c.way = (at * 0.11 + row * spec.apart) / 343 * SR;
                }
            }
""")
swap("        const double plen = pPlenum - PATM;\n        const double inF", "        if (spec.plateDia > 0) { ownThrottle(c, Up); return; }\n        const double plen = pPlenum - PATM;\n        const double inF")
swap("    // ---- two-stroke: ports plus crankcase pumping", """    double trumpets = 0;
    void ownThrottle(Cylinder& c, double Up) {
        Pipe &r = c.runner, &h = c.horn;
        h.arrive(1.0);
        const double A = 0.85 * h.S * std::min(1.0, 0.0004 + idleAir + std::pow(thr, 1.7)); // 0.85: plate and shaft stay in the way
        const double D = 2 * (r.outF - h.outB), Z = r.Z + h.Z, k = 1.19 / (2 * A * A);
        const double U = (D < 0 ? -1 : 1) * std::min(340 * A, (std::sqrt(Z * Z + 4 * k * std::fabs(D)) - Z) / (2 * k)); // at most the speed of sound
        // Rush of air behind the plate: the same formula as at the tail pipe, 10 + 50 lg(speed) + 10 lg(area) dB, with the speed in the gap. 4.8 undoes the filter's own loss. The faster the air in the gap, the less of it gets back out against the stream; at the speed of sound none.
        const double v = std::fabs(U) / A, hiss = 4.8 * c.rush.lp(rng.bi()) * std::sqrt(1e-11 * 410 * v * A / h.S) * v * v;
        const double slow = c.mouth.lp(h.outF);
        c.bay.write(h.outF - slow); // straight, and off the inner wing 0.7 m further, which the far trumpets are nearer to
        trumpets += c.near * c.bay.read(1 + c.way) + 0.5 * (2 - c.near) * c.bay.read(1 + 0.7 / 343 * SR - c.way);
        // Air rushing in is slower than still air by its own speed (Bernoulli), and that is lost for the echo: loud pulses ring less.
        const double q = 0.5 * 1.19 / (h.S * h.S); // Pa per (m3/s)^2
        const double u = slow < 0 ? (std::sqrt(h.Z * h.Z - 8 * q * slow) - h.Z) / (2 * q) : -2 * slow * h.Y;
        pPlenum += 2e-4 * (PATM + 2 * r.outF - r.Z * U - pPlenum); // what a gauge on the manifold would show
        r.send(r.outB + r.Z * Up, r.outF - r.Z * U + 0.5 * hiss);
        h.send(h.outB + h.Z * U + hiss * (1 - v / 340), 0.98 * (slow + h.Z * u));
    }

    // ---- two-stroke: ports plus crankcase pumping""")
swap("        duct.arrive(1.0);\n", "        if (spec.plateDia > 0) { in = trumpets; trumpets = 0; return; }\n        duct.arrive(1.0);\n")
swap("cIn, rhoIn, 6500, 1.0, 0);   // no", "cIn, rhoIn, 6500, 1.0, spec.plateDia > 0 ? 1 : 0);   // no")
# The valve's lift is a bell, but past about a quarter of the valve's width more lift lets no more air through: the area has a flat top.
swap("const double Aiv = Ain * opening(a, spec.ivo, spec.ivc);", "double Aiv = opening(a, spec.ivo, spec.ivc); if (spec.plateDia > 0) Aiv = std::tanh(2.2 * Aiv) / std::tanh(2.2); Aiv *= Ain;")
# Turbo: the whistle is the shaft's own speed (blades are above hearing). A factory valve blows back into the intake pipe, not into the open.
swap("spool = 1.0, whistle = 1.0;", "spool = 1.0, whistle = 1.0, shaftHz = 2400, bovLevel = 1, blowerOrder = 12.9;")
swap("const double rps = (250 + 2150 * turbo) / std::sqrt(spec.spool);", "const double rps = spec.shaftHz * (0.1 + 0.9 * turbo);")
swap("(1 - std::exp(-t * 220)) * 0.95;", "(1 - std::exp(-t * 220)) * 0.95 * spec.bovLevel;")
# Supercharger: pulses per turn of the crank from the real rotors, its speed swings with the crank's shaking and its loudness with what the plenum does, so it isn't an organ pipe.
swap("phBlower += omega / (2 * PI) * 2.15 * 6 * (1 + 0.004 * wob) * DT;", "belt += 2 * PI * 25 * DT * (shake - belt); air += 2 * PI * 30 * DT * (pPlenum - air);\n            phBlower += omega / (2 * PI) * spec.blowerOrder * (1 + 0.004 * wob + 0.012 * belt) * DT;")
swap("    double wob = 0;\n", "    double wob = 0, belt = 0, air = PATM;\n")
swap("(std::sin(p) + 0.55 * std::sin(2 * p + 0.7) + 0.32 * std::sin(3 * p + 1.9) + 0.15 * std::sin(4 * p)) * lvl * 0.13 * spec.whistle;", "(std::sin(p) + 0.25 * std::sin(2 * p + 0.7) + 0.08 * std::sin(3 * p + 1.9)) * lvl * clampd(1 + 6 * (pPlenum - air) / PATM, 0.2, 2) * 0.13 * spec.whistle + whLp.lp(rng.bi()) * lvl * 0.05 * spec.whistle;")
# Another exhaust on the same engine (exhaust parts, app/src/audio/exhaust.js): 4 into 2 into 1 headers, a pipe that is closed at its end and hangs on the side (J-pipe), and refit(), which hangs a new exhaust on the running engine. An engine without them sounds as before to the last digit.
swap("    double steep = 1.0;                          // exhaust rasp\n", "    int    pairs = 0; double pairLen = 0.4, pairDia = 0.048; // 4 into 2 into 1: 1 joins the cylinders that fire farthest apart, 2 those that fire close together, which makes the beat uneven\n    int    sideAfter = -1; double sideLen = 1, sideDia = 0.05;   // a closed pipe on the side after this exhaust section: swallows the note whose wave is four times as long\n    double steep = 1.0;                          // exhaust rasp\n")
swap("        std::vector<int>  heads;\n        OnePole tip,", "        std::vector<int>  heads;\n        struct Pair { Pipe pipe; int a, b; double pj; };\n        std::vector<Pair> pairs;                                      // empty: all headers go straight into the collector\n        Pipe side;\n        OnePole tip,")
swap("        CylSpec s{};\n", "        CylSpec s{}; double slack = 1;                     // slack: how far this header is off its length\n")
swap("headers[h].pipe.init(c.s.headerLen * (1 + 0.004 * rng.bi()),", "headers[h].pipe.init(c.s.headerLen * (c.slack = 1 + 0.004 * rng.bi()),")
swap("p.arrive(gasSpeed);\n\n        double torque", "p.arrive(gasSpeed);\n        for (auto& b : banks) { for (auto& p : b.pairs) p.pipe.arrive(gasSpeed); if (spec.sideAfter >= 0) b.side.arrive(gasSpeed); }\n\n        double torque")
swap("            for (int h : b.heads) { num +=", "            if (!b.pairs.empty()) {\n                for (auto& p : b.pairs) {\n                    Header &x = headers[p.a], &y = headers[p.b];\n                    p.pj = 2 * (p.pipe.Y * p.pipe.outB + x.pipe.Y * x.pipe.outF + y.pipe.Y * y.pipe.outF) / (p.pipe.Y + x.pipe.Y + y.pipe.Y);\n                    num += p.pipe.Y * p.pipe.outF; den += p.pipe.Y;\n                }\n            } else for (int h : b.heads) { num +=")
swap("""            Header& H = headers[h];
            H.pipe.send(H.pipe.outB + H.pipe.Z * H.U, b.pj - H.pipe.outF);""", """            Header& H = headers[h];
            double pj = b.pj;
            for (auto& p : b.pairs) if (h == p.a || h == p.b) pj = p.pj;
            H.pipe.send(H.pipe.outB + H.pipe.Z * H.U, pj - H.pipe.outF);""")
swap("        for (auto& b : banks) b.fIn = b.pj - b.pipes[0].outB;\n", "        for (auto& b : banks) { for (auto& p : b.pairs) p.pipe.send(p.pj - p.pipe.outB, b.pj - p.pipe.outF); b.fIn = b.pj - b.pipes[0].outB; }\n")
swap("                    b.pj = 2 * (p.Y * p.outF + q.Y * q.outB) / (p.Y + q.Y);\n", "                    b.pj = static_cast<int>(k) == spec.sideAfter ? 2 * (p.Y * p.outF + q.Y * q.outB + b.side.Y * b.side.outB) / (p.Y + q.Y + b.side.Y) : 2 * (p.Y * p.outF + q.Y * q.outB) / (p.Y + q.Y);\n")
swap("                    const double nextIn = after - q.outB;\n", "                    if (static_cast<int>(k) == spec.sideAfter && R <= 0) b.side.send(pj - b.side.outB, b.side.outF);\n                    const double nextIn = after - q.outB;\n")
swap("    // Run on a virtual dyno for a moment and set each microphone", """public:
    void refit() { // the same sizes as in build(), after spec has changed
        const double cEx = 575, rhoEx = 0.40, Sh = PI * spec.headerDia * spec.headerDia / 4;
        int nb = 0;
        for (auto& c : spec.cyl) nb = std::max(nb, c.bank + 1);
        banks.clear(); banks.resize(nb);
        for (size_t h = 0; h < headers.size(); ++h) {
            Cylinder& c = cyls[h]; c.s = spec.cyl[h]; c.Ux = 0; // every car of the game has a header for each cylinder
            headers[h] = Header(); headers[h].bank = c.s.bank;
            headers[h].pipe.init(c.s.headerLen * c.slack, Sh, cEx * 1.06, rhoEx, 14000, 0.985, spec.steep);
            banks[c.s.bank].heads.push_back(static_cast<int>(h));
        }
        for (int b = 0; b < nb; ++b) {
            Bank& bk = banks[b];
            for (auto& p : spec.exhaust) {
                bk.pipes.emplace_back();
                bk.pipes.back().init(p.len * (1 + 0.035 * b / std::max(1, nb)), PI * p.dia * p.dia / 4, cEx * 0.95, rhoEx, p.lossHz, p.gain, spec.steep);
                bk.pipes.back().R = p.resist / bk.pipes.back().S;
            }
            if (spec.pairs && bk.heads.size() == 4) for (int i = 0; i < 2; ++i) {
                bk.pairs.emplace_back();
                auto& p = bk.pairs.back(); p.a = bk.heads[i]; p.b = bk.heads[spec.pairs == 2 ? 3 - i : i + 2]; p.pj = 0;
                p.pipe.init(spec.pairLen * (1 + 0.006 * i), PI * spec.pairDia * spec.pairDia / 4, cEx, rhoEx, 10000, 0.985, spec.steep);
            }
            if (spec.sideAfter >= 0) bk.side.init(spec.sideLen, PI * spec.sideDia * spec.sideDia / 4, cEx * 0.95, rhoEx, 7000, 0.96, 0);
            bk.tip.set(clampd(0.18 * cEx / (spec.exhaust.back().dia / 2), 800, 9000));
            bk.n1.set(900); bk.n2.set(60); bk.air.set(spec.airHz);
            const double pan = nb == 1 ? 0 : (2.0 * b / (nb - 1) - 1) * 0.55;
            bk.panL = std::cos((pan + 1) * PI / 4); bk.panR = std::sin((pan + 1) * PI / 4);
        }
    }
private:

    // Run on a virtual dyno for a moment and set each microphone""")
open(p, "w").write(s)
