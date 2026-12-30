# Packs gzipped data files again, about 8% smaller, the same content (pip install zopfli). A browser reads them as before.
#   python3 tools/squeeze.py mustang toyota_ae86_trueno_coupe_beams   # every packed file of these cars, some 5 s a car; after the script that made them and car-shade.mjs
# The Mustang comes with the start download, so there it counts most.
import glob, gzip, os, sys
import zopfli.gzip

DATA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'app', 'data')
for car in sys.argv[1:]:
    for path in sorted(sum((glob.glob(os.path.join(DATA, d, car + end)) for d in ('models', 'models-small', 'models-shade', 'cabins', 'damage') for end in ('.bin', '.shade', '-bent.bin')), [])):
        with open(path, 'rb') as f: old = f.read()
        if old[:2] != b'\x1f\x8b': continue
        raw = gzip.decompress(old)
        new = zopfli.gzip.compress(raw, numiterations=5)
        if len(new) >= len(old) or gzip.decompress(new) != raw: continue
        with open(path, 'wb') as f: f.write(new)
        print(os.path.relpath(path, DATA), len(old), '->', len(new))
