// Firing Order (https://github.com/Meenic/firing-order, MIT) as an audio processor for the browser: the simulation as it is, the game sets the revs.
// build-firing.sh cuts sections 1 to 6 out of the original into core.h.
#include <algorithm>
#include <array>
#include <atomic>
#include <cmath>
#include <cstdint>
#include <functional>
#include <string>
#include <vector>
#define private public // the crank, the idle air and the levels are set from outside
#include "core.h"
#undef private
#include "cars.h"

namespace {
Engine* engine; Studio* studio;
float out[2 * 128];
double revs, wanted, sparkless;
double sheet[80]; // the exhaust as numbers, see app/src/audio/exhaust.js: 0 cylinders, 1 header diameter, 2 pairs, 3 their length, 4 diameter, 5 crossing after pipe, 6 its share, 7 steep, 8 hiss, 9 crackle, 10 side pipe after pipe, 11 its length, 12 diameter, 13 pipes; from 14 the length of each header, from 22 its bank, from 30 five for each pipe, as in PipeSpec
}
extern "C" {
// levels: 0 = work them out (slow), otherwise the figures that settings() gave.
void begin(double rate, int car, double ex, double in, double mech, double idleAir) {
    SR = rate * 2; RATE = static_cast<int>(rate); DT = 1 / SR;
    EngineSpec spec = cars()[car]; spec.pedalTime = 0.06; // the game's own pedal has moved already
    delete engine; delete studio;
    engine = new Engine(spec, ex == 0); studio = new Studio();
    Engine& e = *engine;
    if (ex != 0) { e.gEx = ex; e.gIn = in; e.gMech = mech; e.idleTrim = idleAir; }
    studio->cabin.init(cabinOf(car)); e.warmStart(); e.heat = 0.6; revs = wanted = spec.idle;
    if (ex == 0) { double a, b, c, d; for (int i = 0; i < SR * 6; ++i) e.step(a, b, c, d); } // finds its own idle air
    e.holdRpm = true; studio->volume = 1;
}
double setting(int i) { const Engine& e = *engine; return i == 0 ? e.gEx : i == 1 ? e.gIn : i == 2 ? e.gMech : i == 3 ? e.idleTrim : i == 4 ? e.spec.redline : i == 5 ? e.boost : i == 6 ? e.turbo : i == 7 ? e.pPlenum : e.exFlow / e.exFlowRef; }
/** Writes the exhaust as it is now into the sheet and gives its address. */
double* exhaust() {
    const EngineSpec& s = engine->spec;
    const double all[14] = {double(s.cyl.size()), s.headerDia, double(s.pairs), s.pairLen, s.pairDia, double(s.crossAfter), s.crossMix, s.steep, s.exNoise, s.crackle, double(s.sideAfter), s.sideLen, s.sideDia, double(s.exhaust.size())};
    for (int i = 0; i < 14; ++i) sheet[i] = all[i];
    for (size_t i = 0; i < s.cyl.size(); ++i) { sheet[14 + i] = s.cyl[i].headerLen; sheet[22 + i] = s.cyl[i].bank; }
    double* at = sheet + 30;
    for (const auto& p : s.exhaust) { *at++ = p.len; *at++ = p.dia; *at++ = p.lossHz; *at++ = p.gain; *at++ = p.resist; }
    return sheet;
}
/** Hangs the exhaust of the sheet on the engine, which goes on turning. */
void refit() {
    EngineSpec& s = engine->spec; const double* v = sheet;
    s.headerDia = v[1]; s.pairs = int(v[2]); s.pairLen = v[3]; s.pairDia = v[4]; s.crossAfter = int(v[5]); s.crossMix = v[6]; s.steep = v[7]; s.exNoise = v[8]; s.crackle = v[9]; s.sideAfter = int(v[10]); s.sideLen = v[11]; s.sideDia = v[12];
    for (size_t i = 0; i < s.cyl.size(); ++i) { s.cyl[i].headerLen = v[14 + i]; s.cyl[i].bank = int(v[22 + i]); }
    s.exhaust.clear();
    for (int i = 0; i < int(v[13]) && i < 10; ++i) { const double* p = v + 30 + 5 * i; s.exhaust.push_back({p[0], p[1], p[2], p[3], p[4]}); }
    engine->refit();
}
void mic(int m) { studio->mic = m; }
void cabin(int car) { studio->cabin.init(cabinOf(car)); } // for a vehicle that shares its engine with another one
float* render(int frames, double rpm, double gas, int cut) {
    Engine& e = *engine;
    wanted = rpm; e.setThrottle(gas);
    if (cut) sparkless = 0.03; // the limiter leaves out about two rounds of all cylinders
    e.limiting = sparkless > 0; e.limitHold = 1; sparkless -= frames * 2 * DT;
    for (int done = 0; done < frames; done += 16) { // the revs move in small steps, without a stair to hear
        revs += (wanted - revs) * 16 / static_cast<double>(frames - done > 16 ? frames - done : 16);
        e.omega = revs * 2 * PI / 60;
        studio->render(e, out + 2 * done, 16);
    }
    return out;
}
}
