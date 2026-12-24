// What the driver hears with the windows closed. s: exhaust left and right, intake, engine noise (all as heard outside), and the crank torque.
// 1. Through the body: measured on a passenger car, windows closed, dB lost: 500 Hz 24, 1 kHz 38, 2 kHz 44 (Acoustics 2012 Fremantle, paper 52, table 8). Nothing measured below 500 Hz, 12 dB is a guess.
//    A bare steel wall to the engine bay (bare: share of it) follows the mass law: 20 lg(6 kg/m2 x Hz) - 47 = 22 dB at 500 Hz, only 6 more per octave.
// 2. Through the engine mounts: as loud as the air path near 500 to 630 Hz, falling above (interior noise simulation, Rubatto; Honda R&D Technical Review 18-1).
// 3. The room: length mode 73 Hz, width 136 Hz, second length 142 Hz, damping about 4 % bare (Whear 1994, Rover Metro), twice that with seats and trim (guess).
// 5. An open racing car has none of that: the air intake is above the driver's head, the engine behind it, and a helmet with ear plugs takes most of the treble (guess: 3 dB at 700 Hz, up to 18 above).
// 4. Mustang: a tube from the intake into the cabin (Ford, 2010 Mustang), tuned to about 200 to 450 Hz (Ford's figure for the Focus ST).
struct CabinSpec { double leak = 1, exhaust = 1, bay = 1, shake = 1, tube = 0, length = 2.35, width = 1.27, head = 0.45; bool open = false; double bare = 0; };
class Cabin {
public:
    void init(const CabinSpec& c) {
        spec = c;
        for (int i = 0; i < 2; ++i) { body[i].lowpass(260 * c.leak, 0.7, RATE); }
        bay.lowpass(260 * c.leak, 0.7, RATE); mount.lowpass(420, 0.7, RATE); mountHp.set(25, RATE); sheet.set(148, RATE); tube.bandpass(300, 1.2, RATE);
        const double hz[3] = {343 / (2 * c.length), 343 / (2 * c.width), 343 / c.length};
        for (int i = 0; i < 3; ++i) mode[i].bandpass(hz[i], 6, RATE);
        at[0] = std::cos(PI * c.head); at[1] = 0.66; at[2] = std::fabs(std::cos(2 * PI * c.head)); // how strongly each mode is heard at the driver's head
        for (auto& e : echo) e.init(0.01 * RATE);
        for (auto& x : soft) x.set(c.open ? 700 : 1500, RATE);
    }
    void run(const double* s, double& L, double& R) {
        if (spec.open) {
            const double mid = 1.6 * (s[2] + s[3]) + 0.12 * s[4], l = 0.55 * s[0] + mid, r = 0.55 * s[1] + mid;
            L = 0.88 * soft[0].lp(l) + 0.12 * l; R = 0.88 * soft[1].lp(r) + 0.12 * r; return;
        }
        const double both = 0.7 * (s[0] + s[1]);
        const double near = 3.0 * spec.bay * (0.8 * s[2] + 0.8 * s[3]);            // the engine bay is closer and louder than the tail pipe
        const double low = through(bay, near) * (1 - spec.bare) + 0.25 * sheet.lp(near) * spec.bare;
        const double shake = mount.run(mountHp.hp(s[4])) * 0.18 * spec.shake;
        const double pipe = tube.run(s[2]) * 0.9 * spec.tube;
        const double mid = low + shake + pipe;
        L = through(body[0], (0.75 * s[0] + 0.45 * s[1]) * spec.exhaust) + mid;
        R = through(body[1], (0.45 * s[0] + 0.75 * s[1]) * spec.exhaust) + mid;
        double room = 0; const double x = 0.25 * both * spec.exhaust + mid;
        for (int i = 0; i < 3; ++i) room += at[i] * mode[i].run(x);
        L += room; R += room;
        // glass and dash send a little back: 1.1 and 1.6 m longer ways, no hall
        echo[0].write(L); echo[1].write(R);
        const double a = soft[0].lp(echo[1].read(0.0032 * RATE)), b = soft[1].lp(echo[0].read(0.0047 * RATE));
        L = GAIN * (L + 0.25 * a); R = GAIN * (R + 0.25 * b);
    }
private:
    static constexpr double GAIN = 5;                                              // the listener turns it up; the levelling after this does the rest
    double through(Biquad& f, double x) const { return 0.25 * f.run(x) + 0.004 * spec.leak * x; }
    CabinSpec spec; Biquad body[2], bay, mount, tube, mode[3]; OnePole mountHp, sheet, soft[2]; Delay echo[2]; double at[3]{};
};
