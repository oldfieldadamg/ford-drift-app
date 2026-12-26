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
