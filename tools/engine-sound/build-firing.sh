# engine-sound sample: Firing Order (commit e135537) as WebAssembly. Needs $EXT/firing-order and Zig's C++ compiler ($ZIG, pip install ziglang).
set -e
EXT=${EXT:-/tmp/ext}; ZIG=${ZIG:-/tmp/zig/ziglang/zig}; cd "$(dirname "$0")"
F=$EXT/firing-order/firing-order.cpp
{ sed -n '/^\/\/  1. CONSTANTS/,/^\/\/  7. AUTO-DRIVER/p' $F | sed '$d' | sed '/^static std::vector<EngineSpec> makeEngines/,/^}/d;s/^constexpr int    RATE = 48000;/static int RATE = 48000;/;s/^constexpr double SR   = RATE \* 2.0;/static double SR = 96000;/;s/^constexpr double DT   = 1.0 \/ SR;/static double DT = 1.0 \/ 96000;/'; } > src/firing/core.h
python3 patch-firing.py src/firing/core.h
$ZIG c++ -target wasm32-wasi -mexec-model=reactor -O3 -ffast-math -fno-exceptions -fno-rtti -std=c++17 -Wno-unused-function \
  -Wl,--export=begin -Wl,--export=render -Wl,--export=setting -Wl,--export=mic -Wl,--export=cabin -Wl,--export=exhaust -Wl,--export=refit -Wl,--strip-all src/firing/glue.cpp -o site/firing.wasm
ls -l site/firing.wasm
