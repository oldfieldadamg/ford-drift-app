# Joins the pictures of look.mjs: python3 tools/rivals/sheet.py <out.jpg> <views, e.g. front,back> <car ids, comma> <folder:as:title> ...   (pip install pillow)
import sys
from PIL import Image, ImageDraw, ImageFont
out, views, ids, *cols = sys.argv[1:]
cols = [c.split(':') for c in cols]; cells = [(f, a, t, v) for f, a, t in cols for v in views.split(',')]
font = next((ImageFont.truetype(p, 24) for p in ['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'] if __import__('os').path.exists(p)), ImageFont.load_default(24))
rows = []
for id in ids.split(','):
    ims = [Image.open(f'{f}/{id}.{a}.{v}.png').convert('RGB') for f, a, _, v in cells]
    w, h = ims[0].size; row = Image.new('RGB', (w * len(ims), h)); d = ImageDraw.Draw(row)
    for k, (im, c) in enumerate(zip(ims, cells)):
        row.paste(im, (k * w, 0)); d.text((k * w + 12, 8), f'{id.replace("_", " ")}' if k == 0 else '', font=font, fill='white', stroke_width=2, stroke_fill='black')
        d.text((k * w + 12, h - 36), c[2], font=font, fill='white', stroke_width=2, stroke_fill='black')
    rows.append(row)
sheet = Image.new('RGB', (rows[0].width, sum(r.height for r in rows)))
y = 0
for r in rows: sheet.paste(r, (0, y)); y += r.height
sheet.save(out, quality=88)
