set -e
cd /home/user/sound; mkdir -p site/echo
npx esbuild src/worklet.js --bundle --format=iife --minify --outfile=site/worklet.js --log-level=error
npx esbuild work/synth/engine-worklet.js --bundle --format=iife --minify --outfile=site/synth-worklet.js --log-level=error
npx esbuild src/page.js --bundle --format=esm --minify --outfile=site/page.js --log-level=error; cp src/page.html site/index.html
npx esbuild src/offline.js --bundle --format=esm --outfile=site/offline.js --log-level=error
L=/tmp/ext/engine-sim/es/sound-library; cp $L/smooth/smooth_39.wav $L/new/mild_exhaust.wav $L/new/mild_exhaust_reverb.wav $L/new/minimal_muffling_01.wav site/echo/
rm -f site/first.wasm; echo '<!doctype html><script type=module src=offline.js></script>' > site/offline.html
{ echo "engine-sim (gas model and exhaust echo)"; cat /tmp/ext/engine-sim/LICENSE; echo; echo "engine-sound-synth"; cat /tmp/ext/engine-sound-synth/LICENSE; echo; echo "Firing Order"; cat /tmp/ext/firing-order/LICENSE; } > site/licenses.txt
[ -f site/real-mustang.mp3 ] || ffmpeg -y -v error -i wav/real-mustang-0.wav -i wav/real-mustang-1.wav -filter_complex "[0][1]acrossfade=d=0.15,volume=-6dB,afade=t=in:d=0.05,afade=t=out:st=4.45:d=0.2" -b:a 160k site/real-mustang.mp3
