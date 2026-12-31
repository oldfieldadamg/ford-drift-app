"""Number plates of northern Japan, made up, for the cars of a parking lot: python3 tools/parked/plates.py     1 s, writes app/data/parked/plates.webp
30 of them in the form of a skin (app/src/render/skin-tiles.js): colours above, below them what is paint (nothing here). lot.js lays one over the plate of each car. Fonts: IPAGothic (fonts-ipafont-gothic) and Liberation Sans, both free to use in pictures."""
import random
from PIL import Image, ImageDraw, ImageFont

W, H, COLS, ROWS = 1024, 600, 5, 6; CW, CH, BIG = W / COLS, H / ROWS, 4
KANA, DIGITS = '/usr/share/fonts/opentype/ipafont-gothic/ipag.ttf', '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'
PLACES = ['八戸', '八戸', '八戸', '青森', '青森', '岩手', '盛岡', '秋田', '宮城', '仙台']; NUMBERS = ['86', '180', '13-13', '30-00', '15-10', '326', '20-08', '24-0', '52-5', '7', '31-80', '55-5', '46-49', '88']
GREEN, WHITE, RED = (22, 84, 52), (236, 238, 234), (196, 40, 36)

def plate(d, x, y, n, r):
    w, h = CW * BIG, CH * BIG; d.rectangle([x, y, x + w, y + h], fill=WHITE); box = [x + 0.035 * w, y + 0.05 * h, x + 0.965 * w, y + 0.95 * h]; d.rounded_rectangle(box, 0.06 * h, outline=(196, 200, 196), width=int(0.018 * h))
    write = lambda text, cx, cy, size, face, wide=0: d.text((x + cx * w, y + cy * h), text, font=ImageFont.truetype(face, int(size * h)), fill=GREEN, anchor='mm', stroke_width=int(wide * h), stroke_fill=GREEN)
    write(r.choice(PLACES), 0.39, 0.205, 0.23, KANA, 0.008); write(str(r.choice([55, 56, 57, 33, 34, 500, 501, 530, 300, 330])), 0.66, 0.205, 0.24, DIGITS)
    write(r.choice('さすせそたちつてとなにぬねのはひふほまみむめもやゆらりるろ'), 0.105, 0.64, 0.2, KANA, 0.008)
    text = NUMBERS[n] if n < len(NUMBERS) else f'{r.randint(10, 99)}-{r.randint(10, 99)}'; digits = text.replace('-', '').rjust(4, '.')
    for i, c in enumerate(digits):
        cx = [0.265, 0.435, 0.665, 0.835][i]
        if c == '.': d.ellipse([x + (cx - 0.018) * w, y + 0.6 * h, x + (cx + 0.018) * w, y + 0.6 * h + 0.036 * w], fill=GREEN)
        else: write(c, cx, 0.63, 0.58, DIGITS)
    if '.' not in digits: d.rectangle([x + 0.525 * w, y + 0.62 * h, x + 0.575 * w, y + 0.66 * h], fill=GREEN)
    for cx in (0.2, 0.8): d.ellipse([x + (cx - 0.014) * w, y + 0.1 * h, x + (cx + 0.014) * w, y + 0.1 * h + 0.028 * w], fill=(150, 152, 150))
    if n % 13 == 12: d.line([x + 0.1 * w, y + 0.92 * h, x + 0.9 * w, y + 0.08 * h], fill=RED, width=int(0.05 * h)) # for a few days only, to drive a car without papers to the track

r = random.Random(8); big = Image.new('RGB', (W * BIG, H * BIG), WHITE); d = ImageDraw.Draw(big)
for n in range(COLS * ROWS): plate(d, n % COLS * CW * BIG, n // COLS * CH * BIG, n, r)
out = Image.new('RGB', (W, 2 * H)); out.paste(big.resize((W, H), Image.LANCZOS), (0, 0)); out.save('app/data/parked/plates.webp', quality=82, method=6)
