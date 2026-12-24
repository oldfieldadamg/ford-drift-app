"""Changes to Firing Order's simulation: flow resistance at a pipe joint (the narrow channels of a catalytic converter), the engine's shaking as a signal, and a microphone 3 for our own cabin."""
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
open(p, "w").write(s)
