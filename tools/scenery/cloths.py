"""Draws everything with writing or a picture on it: nobori, flags, banners, stall signs, billboards. One picture for each region, so a track loads only its own.

    python3 tools/scenery/cloths.py <folder with the fonts> [--out=folder]   # writes app/data/scenery/<set>.webp and cloths.json (where each picture lies)

The fonts are under the Open Font License and are not in this repository: npm pack @expo-google-fonts/dela-gothic-one (and yuji-boku, reggae-one, anton, racing-sans-one, rye), unpacked into one folder.
The names on the banners are made up. No real sponsor belongs here.
"""
import glob
import json
import math
import os
import random
import sys

from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__)); BIG = 2  # drawn twice as large, then made smaller: smooth edges
flags = dict((a[2:].split('=', 1) + [''])[:2] for a in sys.argv[1:] if a.startswith('--')); FONTS = [a for a in sys.argv[1:] if not a.startswith('--')][0]
FILE = {k: glob.glob(os.path.join(FONTS, '**', v + '*.ttf'), recursive=True)[0] for k, v in {'gothic': 'DelaGothicOne', 'brush': 'YujiBoku', 'reggae': 'ReggaeOne', 'anton': 'Anton', 'race': 'RacingSansOne', 'west': 'Rye'}.items()}
WHITE, BLACK, RED, BLUE, YELLOW, GREEN, ORANGE, NAVY, PINK, SKY = '#f6f5f0', '#17181b', '#cf1f22', '#1b4fa8', '#ffd21c', '#1d8a4a', '#f0691a', '#152a55', '#ee5a8c', '#45a7dc'

def font(name, size): return ImageFont.truetype(FILE[name], max(4, int(size)))
def sheet(w, h, colour): im = Image.new('RGB', (w * BIG, h * BIG), colour); return im, ImageDraw.Draw(im), w * BIG, h * BIG

def fit(d, text, face, box, colour, edge=None, wide=0, slant=0):
    """Writes text as large as it goes into box = (x0, y0, x1, y1)."""
    x0, y0, x1, y1 = box; f = font(face, 100); b = d.textbbox((0, 0), text, font=f, stroke_width=int(wide * 100)); k = min((x1 - x0) / (b[2] - b[0]), (y1 - y0) / (b[3] - b[1])); f = font(face, 100 * k); s = int(wide * 100 * k); b = d.textbbox((0, 0), text, font=f, stroke_width=s)
    d.text(((x0 + x1 - b[2] - b[0]) / 2, (y0 + y1 - b[3] - b[1]) / 2), text, font=f, fill=colour, stroke_width=s, stroke_fill=edge)

def nobori(text, face, ground, ink, edge=None, second=None, foot=None, top=None, style=0, seed=1):
    """Writing from top to bottom, one sign under the other."""
    w, h = 112, 376; im, d, W, H = sheet(w, h, ground); r = random.Random(seed)
    if style == 1: d.rectangle((0, 0, W, H * .13), fill=second); d.rectangle((0, H * .87, W, H), fill=second)  # bands
    if style == 2: [d.polygon([(W / 2, H * .5), (W / 2 + 2 * H * math.cos(a), H / 2 + 2 * H * math.sin(a)), (W / 2 + 2 * H * math.cos(a + .13), H / 2 + 2 * H * math.sin(a + .13))], fill=second) for k in range(24) for a in [k * math.tau / 24]]  # rays
    if style == 3: [d.polygon([(-W, y), (W * 2, y - W * 1.6), (W * 2, y - W * 1.6 + 26 * BIG), (-W, y + 26 * BIG)], fill=second) for y in range(0, H * 2, 58 * BIG)]  # stripes
    if style == 4: d.rectangle((0, 0, W * .16, H), fill=second); d.rectangle((W * .84, 0, W, H), fill=second)
    if style == 5: [d.arc((x - 30 * BIG, y - 30 * BIG, x + 30 * BIG, y + 30 * BIG), 180, 360, fill=second, width=3 * BIG) or d.arc((x - 18 * BIG, y - 18 * BIG, x + 18 * BIG, y + 18 * BIG), 180, 360, fill=second, width=3 * BIG) for row in range(4) for x in range(-20 * BIG, W + 60 * BIG, 60 * BIG) for y in [H - 6 * BIG - row * 15 * BIG] for x in [x + (row % 2) * 30 * BIG]]  # waves
    if style == 6:
        for a in range(8):
            for b in range(3): (a + b) % 2 and d.rectangle((a * W / 8, b * W / 8, (a + 1) * W / 8, (b + 1) * W / 8), fill=second); (a + b) % 2 and d.rectangle((a * W / 8, H - (b + 1) * W / 8, (a + 1) * W / 8, H - b * W / 8), fill=second)
    y0, y1 = H * (.16 if top or style in (1, 6) else .05), H * (.84 if foot or style in (1, 5, 6) else .95); n = len(text); step = (y1 - y0) / n
    for k, c in enumerate(text):
        one = c in 'ーｰ'; box = (W * .13, y0 + k * step + step * .05, W * .87, y0 + (k + 1) * step - step * .05)
        if one: m = (box[1] + box[3]) / 2; d.rounded_rectangle((W * .44, m - step * .34, W * .56, m + step * .34), 6 * BIG, fill=ink, outline=edge, width=2 * BIG if edge else 0); continue
        fit(d, c, face, box, ink, edge, .05 if edge else 0)
    if top: fit(d, top, 'gothic', (W * .1, H * .03, W * .9, H * .12), second if style == 0 and second else WHITE)
    if foot: fit(d, foot, 'gothic', (W * .08, H * .885, W * .92, H * .975), second if style == 0 and second else WHITE)
    return im

def bars(w, h, colours, upright=False):
    im, d, W, H = sheet(w, h, WHITE); n = len(colours); [d.rectangle((k * W / n, 0, (k + 1) * W / n, H) if upright else (0, k * H / n, W, (k + 1) * H / n), fill=c) for k, c in enumerate(colours)]; return im

def japan(w=150, h=100): im, d, W, H = sheet(w, h, '#fbfaf7'); r = H * .3; d.ellipse((W / 2 - r, H / 2 - r, W / 2 + r, H / 2 + r), fill='#bc002d'); return im

def union(w=168, h=100):
    im, d, W, H = sheet(w, h, '#012169'); f = lambda a, b, k, c: d.line((a, b), fill=c, width=int(H * k)); c, e = '#f7f6f2', '#c8102e'; f((0, 0), (W, H), .2, c); f((0, H), (W, 0), .2, c)
    for (a, b), (u, v), (sx, sy) in (((0, 0), (W / 2, H / 2), (-1, 1)), ((W, H), (W / 2, H / 2), (1, -1)), ((W, 0), (W / 2, H / 2), (-1, -1)), ((0, H), (W / 2, H / 2), (1, 1))): o = H * .034; d.line(((a + sx * o * .5, b + sy * o * .86), (u + sx * o * .5, v + sy * o * .86)), fill=e, width=int(H * .067))
    d.rectangle((0, H / 3, W, H * 2 / 3), fill=c); d.rectangle((W / 2 - H / 6, 0, W / 2 + H / 6, H), fill=c); d.rectangle((0, H * .4, W, H * .6), fill=e); d.rectangle((W / 2 - H * .1, 0, W / 2 + H * .1, H), fill=e); return im

def stars(w=190, h=108):
    im, d, W, H = sheet(w, h, '#fbfaf7'); [d.rectangle((0, k * H / 13, W, (k + 1) * H / 13), fill='#b22234') for k in range(0, 13, 2)]; d.rectangle((0, 0, W * .4, H * 7 / 13), fill='#2c2f66')
    for row in range(9):
        for k in range(6 - row % 2): x = W * .4 * (k * 2 + 1 + row % 2) / 12; y = H * 7 / 13 * (row + 1) / 10; r = H * .026; d.polygon([(x + r * (1 if j % 2 == 0 else .4) * math.sin(j * math.pi / 5), y - r * (1 if j % 2 == 0 else .4) * math.cos(j * math.pi / 5)) for j in range(10)], fill=WHITE)
    return im

def cheq(w=150, h=100, n=9): im, d, W, H = sheet(w, h, WHITE); m = round(n * h / w); [d.rectangle((a * W / n, b * H / m, (a + 1) * W / n, (b + 1) * H / m), fill=BLACK) for a in range(n) for b in range(m) if (a + b) % 2]; return im

def board(w, h, ground, text, face='anton', ink=WHITE, edge=None, bar=None, small=None, slash=None, left=None):
    """A banner: one name, perhaps a line below it, a stripe, a mark on its left."""
    im, d, W, H = sheet(w, h, ground)
    if slash: d.polygon([(W * .7, 0), (W, 0), (W, H), (W * .56, H)], fill=slash); d.polygon([(W * .66, 0), (W * .68, 0), (W * .54, H), (W * .52, H)], fill=slash)
    if bar: d.rectangle((0, H * .87, W, H), fill=bar); d.rectangle((0, 0, W, H * .07), fill=bar)
    x = W * .04
    if left == 'ring': r = H * .3; d.ellipse((x, H / 2 - r, x + 2 * r, H / 2 + r), outline=ink, width=int(H * .09)); d.ellipse((x + r * .62, H / 2 - r * .38, x + r * 1.38, H / 2 + r * .38), fill=ink); x += 2.5 * r
    if left == 'bolt': r = H * .34; c = x + r * .7; d.polygon([(c + r * .3, H / 2 - r), (c - r * .6, H / 2 + r * .15), (c - r * .02, H / 2 + r * .15), (c - r * .3, H / 2 + r), (c + r * .6, H / 2 - r * .2), (c + r * .02, H / 2 - r * .2)], fill=YELLOW if ink != YELLOW else RED); x += 1.9 * r
    if left == 'drop': r = H * .24; c = x + r; d.ellipse((c - r, H / 2 - r * .5, c + r, H / 2 + r * 1.5), fill=ink); d.polygon([(c - r * .86, H / 2 + r * .1), (c, H / 2 - r * 1.7), (c + r * .86, H / 2 + r * .1)], fill=ink); x += 2.6 * r
    if left == 'peak': r = H * .32; c = x + r; d.polygon([(c - r, H / 2 + r), (c - r * .1, H / 2 - r), (c + r * .5, H / 2 + r * .1), (c + r * .75, H / 2 - r * .3), (c + r * 1.4, H / 2 + r)], fill=ink); x += 2.7 * r
    y0, y1 = H * (.16 if bar else .13), H * ((.62 if small else .8) if bar else (.64 if small else .87)); fit(d, text, face, (x, y0, W * .96, y1), ink, edge, .04 if edge else 0)
    if small: fit(d, small, 'anton' if small.isascii() else 'gothic', (x, H * (.67 if bar else .71), W * .96, H * (.83 if bar else .9)), ink)
    return im

def vend(ground, logo, seed):
    """The front of a vending machine: bottles and cans in three rows behind glass, buttons, slot."""
    im, d, W, H = sheet(120, 216, ground); r = random.Random(seed); fit(d, logo, 'gothic', (W * .1, H * .025, W * .9, H * .085), WHITE if ground != WHITE else RED); d.rectangle((W * .07, H * .1, W * .93, H * .56), fill='#e9f3f8'); cols = [RED, GREEN, YELLOW, BLUE, '#7a4a25', '#e9e4d8', ORANGE, SKY, '#2a2a2e', PINK]
    for row in range(3):
        y = H * (.235 + row * .15); d.rectangle((W * .07, y, W * .93, y + H * .022), fill='#c8d3da')
        for k in range(9):
            x = W * (.1 + k * .091); c = r.choice(cols); can = row == 2 or r.random() < .3; t = y - H * (.065 if can else .112); d.rounded_rectangle((x, t, x + W * .062, y), 3 * BIG, fill=c); d.rectangle((x + W * .006, t + (y - t) * .45, x + W * .056, t + (y - t) * .75), fill='#fafafa'); can or d.rectangle((x + W * .018, t - H * .012, x + W * .044, t + 1), fill=r.choice(['#ffffff', c])); d.rectangle((x, y + H * .005, x + W * .062, y + H * .017), fill=r.choice([BLUE, BLUE, RED]))
    d.rectangle((W * .07, H * .6, W * .6, H * .74), fill=RED if ground == WHITE else WHITE); fit(d, 'つめた〜い', 'gothic', (W * .1, H * .63, W * .57, H * .71), WHITE if ground == WHITE else BLUE); d.rectangle((W * .68, H * .6, W * .92, H * .73), fill='#30343a'); d.rectangle((W * .72, H * .615, W * .88, H * .64), fill='#39d98a'); d.ellipse((W * .84, H * .69, W * .9, H * .72), fill='#b8bcc2'); d.rounded_rectangle((W * .12, H * .81, W * .88, H * .92), 6 * BIG, fill='#15171a'); d.rectangle((W * .16, H * .825, W * .84, H * .85), fill='#3a3e45'); return im

def dish(ground, text, ink, edge, second, sample):
    """The skirt of a stall, with what it sells and the price."""
    im, d, W, H = sheet(280, 76, ground); [d.ellipse((W * (.02 + k * .16) - 30, H * (.5 + .3 * (k % 2)) - 30, W * (.02 + k * .16) + 130, H * (.5 + .3 * (k % 2)) + 130), fill=second) for k in range(7)]; fit(d, text, 'reggae', (W * .05, H * .08, W * .68, H * .92), ink, edge, .05); d.ellipse((W * .74, H * .08, W * .96, H * .92), fill=YELLOW, outline=RED, width=5); fit(d, sample, 'gothic', (W * .765, H * .3, W * .935, H * .7), RED); return im

def menu(w=84, h=118):
    im, d, W, H = sheet(w, h, '#23262b'); r = random.Random(3); fit(d, 'MENU', 'anton', (W * .2, H * .04, W * .8, H * .15), YELLOW)
    for k in range(8): y = H * (.2 + k * .097); d.rectangle((W * .08, y, W * (.4 + r.random() * .22), y + H * .035), fill='#e8e6df'); d.rectangle((W * .78, y, W * .92, y + H * .035), fill=YELLOW if k % 3 == 0 else '#e8e6df')
    return im

def screen(w=256, h=146):
    im, d, W, H = sheet(w, h, '#5f9d4e'); d.rectangle((0, 0, W, H * .35), fill='#9cc7e6'); d.polygon([(W * .1, H * .35), (W * .32, H * .24), (W * .6, H * .33), (W * .85, H * .2), (W, H * .3), (W, H * .4), (0, H * .4)], fill='#3f7440'); d.polygon([(W * .42, H * .38), (W * .5, H * .38), (W * 1.05, H), (W * .02, H)], fill='#50535a'); [d.polygon([(W * (.42 - .4 * a), H * (.38 + .62 * a)), (W * (.42 - .4 * b), H * (.38 + .62 * b)), (W * (.41 - .44 * b), H * (.38 + .62 * b)), (W * (.41 - .44 * a), H * (.38 + .62 * a))], fill=RED if k % 2 else WHITE) for k in range(14) for a, b in [((k / 14) ** 2, ((k + 1) / 14) ** 2)]]
    for x, y, s, c in ((.52, .74, 1, BLUE), (.4, .54, .5, RED), (.47, .47, .3, YELLOW)): z = W * .15 * s; X, Y = W * x, H * y; d.rounded_rectangle((X - z, Y - z * .3, X + z, Y + z * .35), int(z * .15), fill=c); d.rounded_rectangle((X - z * .72, Y - z * .72, X + z * .72, Y - z * .1), int(z * .2), fill=c); d.rounded_rectangle((X - z * .6, Y - z * .62, X + z * .6, Y - z * .2), int(z * .12), fill='#1c2a38'); d.rectangle((X - z * .9, Y + z * .3, X - z * .55, Y + z * .55), fill=BLACK); d.rectangle((X + z * .55, Y + z * .3, X + z * .9, Y + z * .55), fill=BLACK); d.rectangle((X - z * .85, Y - z * .1, X - z * .5, Y + z * .06), fill='#fff6d0'); d.rectangle((X + z * .5, Y - z * .1, X + z * .85, Y + z * .06), fill='#fff6d0')
    d.rectangle((W * .02, H * .05, W * .24, H * .52), fill='#14161a'); [(d.rectangle((W * .035, H * (.075 + k * .073), W * .06, H * (.075 + k * .073) + H * .045), fill=[YELLOW, '#d8d8d8', '#d8a070', '#8a8f98', '#8a8f98', '#8a8f98'][k]), fit(d, t, 'anton', (W * .075, H * (.075 + k * .073), W * .15, H * (.075 + k * .073) + H * .045), WHITE)) for k, t in enumerate(('FOR', 'RAP', 'GTD', 'MAC', 'BRO', 'HAC'))]; return im

def score(w=100, h=400):
    im, d, W, H = sheet(w, h, '#0c0d0f'); r = random.Random(5); fit(d, 'LAP 12', 'anton', (W * .08, H * .015, W * .92, H * .065), YELLOW)
    for k in range(12): y = H * (.085 + k * .075); d.rectangle((W * .06, y, W * .94, y + H * .066), fill='#16181c'); fit(d, str(k + 1), 'anton', (W * .1, y + H * .008, W * .32, y + H * .058), '#f2f2f2'); fit(d, str(r.randint(2, 99)), 'anton', (W * .45, y + H * .008, W * .86, y + H * .058), YELLOW if k < 3 else '#ff8a2a')
    return im

def ranch(): im, d, W, H = sheet(256, 40, '#8b765c'); r = random.Random(2); [d.line((0, y, W, y + r.randint(-6, 6)), fill='#7a664f', width=2) for y in range(4, H, 9)]; fit(d, 'SANDSTONE RANCH', 'west', (W * .04, H * .14, W * .96, H * .88), '#2c211a'); return im

plain = lambda c, w=60, h=40: sheet(w, h, c)[0]
common = lambda b1, b2, long, team: {'banner1': b1, 'banner2': b2, 'long1': long, 'truck': board(420, 82, WHITE, 'APEX WORKS RACING', 'race', NAVY, slash=RED), 'truck2': board(420, 82, '#1d2026', team, 'race', YELLOW, slash='#3b4049'), 'screen': screen(), 'yellow': plain(YELLOW), 'green': plain(GREEN), 'blue': plain(BLUE), 'cheq': cheq()}
SETS = {
    'desert': {'ranch': ranch()},
    'jp': {**common(board(256, 60, RED, '峠タイヤ', 'gothic', WHITE, left='ring'), board(256, 56, WHITE, '青嵐オイル', 'gothic', BLUE, bar=BLUE, left='drop'), board(512, 24, BLUE, "IT'S A CAR GAME  ドリフト選手権  峠タイヤ  青嵐オイル", 'gothic'), 'ISHIKAWA GARAGE'),
        'nobori1': nobori('全開走行', 'reggae', RED, WHITE, '#7d0e10', style=5, second='#e2564f', seed=1), 'nobori2': nobori('ドリフト', 'gothic', '#fff7d8', RED, None, YELLOW, '選手権', '第九回', 1), 'nobori3': nobori('必勝', 'brush', WHITE, BLACK, None, RED, '応援団', '祈願'), 'nobori4': nobori('走行会', 'gothic', BLUE, WHITE, None, SKY, None, None, 5), 'nobori5': nobori('歓迎', 'brush', '#f7c600', RED, None, RED, 'ようこそ', None, 0),
        'nobori6': nobori('決勝', 'reggae', '#1c1d21', YELLOW, RED, WHITE, None, None, 6), 'nobori7': nobori('峠タイヤ', 'gothic', RED, WHITE, None, '#a51216', None, None, 4), 'nobori8': nobori('焼きそば', 'reggae', '#ffcf2e', RED, WHITE, '#ffb400', None, None, 3), 'nobori9': nobori('かき氷', 'reggae', '#dff3ff', BLUE, WHITE, SKY, None, None, 5), 'nobori10': nobori('応援', 'reggae', GREEN, WHITE, '#0c4a26', '#2fa863', None, None, 2),
        'vend1': vend(RED, '自動販売機', 1), 'vend2': vend(WHITE, 'さくら珈琲', 2), 'vend3': vend(BLUE, '富士の水', 3), 'yatai1': dish(RED, '焼きそば', YELLOW, BLACK, '#e4423f', '五百円'), 'yatai2': dish('#ffcc22', 'たこ焼き', RED, WHITE, '#ffe07a', '六個入'), 'yatai3': dish(SKY, 'かき氷', WHITE, BLUE, '#8fd0f2', '三百円'),
        'counter1': board(256, 72, YELLOW, '焼きそば', 'reggae', RED), 'counter2': board(256, 72, RED, 'たこ焼き', 'reggae', WHITE), 'counter3': board(256, 72, WHITE, '氷', 'brush', RED), 'crown': board(384, 70, BLUE, "IT'S A CAR GAME", 'race', WHITE, small='ドリフト サーキット'), 'score': score(), 'jp': japan(), 'white1': board(150, 100, WHITE, '峠', 'brush', RED), 'white2': board(150, 100, BLUE, '走', 'brush', WHITE)},
    'gb': {**common(board(256, 60, GREEN, 'KITE BATTERIES', 'anton', WHITE, left='bolt'), board(256, 56, WHITE, 'HARROW TYRES', 'race', RED, bar=RED, left='ring'), board(512, 38, RED, "IT'S A CAR GAME   HARROW TYRES   KITE BATTERIES", 'anton'), 'BRIAR LANE GT'), 'burger': board(340, 50, RED, 'BURGERS · BACON ROLLS · TEA', 'anton', WHITE, bar=YELLOW), 'icecream': board(340, 50, SKY, "ICE CREAM · 99s · LOLLIES", 'anton', WHITE, bar=PINK), 'menu': menu(), 'gb': union()},
    'eu': {**common(board(256, 60, ORANGE, 'VOLTA KABEL', 'anton', WHITE, left='bolt'), board(256, 56, NAVY, 'ALPENÖL', 'race', WHITE, bar=RED, left='peak'), board(512, 38, NAVY, "IT'S A CAR GAME   ALPENÖL   VOLTA KABEL", 'anton'), 'EIFELWERK RACING'), 'frites': board(340, 60, RED, 'FRITES · FRIET · FRITEN', 'anton', YELLOW, bar=YELLOW), 'waffles': board(340, 60, GREEN, 'GAUFRES · WAFELS · KAFFEE', 'anton', WHITE), 'wurst': board(340, 48, WHITE, 'BRATWURST · BREZN · BIER', 'anton', RED, bar=RED), 'menu': menu(), 'be': bars(140, 100, ['#1b1a19', '#fdda25', '#ef3340'], True), 'nl': bars(150, 100, ['#ae1c28', WHITE, '#21468b']), 'de': bars(150, 90, ['#111111', '#dd0000', '#ffce00']), 'at': bars(150, 100, ['#c8102e', WHITE, '#c8102e']), 'orange': plain(ORANGE)},
    'us': {**common(board(256, 60, RED, 'LONE STAR TIRES', 'race', WHITE, left='ring'), board(256, 56, YELLOW, 'BIG SKY OIL', 'anton', BLACK, bar=BLACK, left='drop'), board(512, 38, BLUE, "IT'S A CAR GAME   LONE STAR TIRES   BIG SKY OIL", 'anton'), 'COYOTE FIVE RACING'), 'board1': board(384, 148, '#0f2d5c', 'BIG SKY OIL', 'anton', WHITE, small='GOOD FOR ANOTHER 200,000 MILES', slash='#c9a227', left='peak'), 'board2': board(384, 148, RED, 'LONE STAR TIRES', 'race', WHITE, small='EXIT 214  ·  OPEN RACE DAY', bar=WHITE), 'board3': board(384, 148, '#f3e3c3', "MAE'S PIE HOUSE", 'west', '#7a2318', small='11 MILES  ·  BREAKFAST ALL DAY', bar='#7a2318'),
        'tacos': board(340, 48, YELLOW, 'TACOS · BURRITOS · AGUA FRESCA', 'anton', '#0f5f62'), 'bbq': board(340, 48, '#f3e3c3', 'SMOKED BRISKET BBQ', 'west', '#7a2318'), 'menu': menu(), 'tower': board(512, 96, WHITE, "IT'S A CAR GAME", 'race', BLUE), 'us': stars()},
}

def pack(cells):
    """Shelves, highest first; every picture gets a border of its own edge colours, so that nothing bleeds in from its neighbour far away."""
    PAD = 4; items = sorted(((n, im.resize((im.width // BIG, im.height // BIG), Image.LANCZOS)) for n, im in cells.items()), key=lambda a: (-a[1].height, -a[1].width)); area = sum((i.width + 2 * PAD) * (i.height + 2 * PAD) for _, i in items); W = next(w for w in (512, 1024, 2048) if w * w * 1.05 >= area)
    while True:
        place, x, y, row = {}, 0, 0, 0
        shelves = []  # (y, height, next free x)
        for n, i in items:
            w, h = i.width + 2 * PAD, i.height + 2 * PAD; s = next((s for s in shelves if s[1] >= h and s[2] + w <= W), None)
            if not s: s = [sum(q[1] for q in shelves), h, 0]; shelves.append(s)
            place[n] = (s[2] + PAD, s[0] + PAD); s[2] += w
        H = sum(q[1] for q in shelves) + 3 & ~3
        if H <= 2048: break
        W *= 2
    im = Image.new('RGB', (W, H), '#808080'); where = {}
    for n, i in items:
        x, y = place[n]; w, h = i.size; im.paste(i.resize((w + 2 * PAD, h + 2 * PAD)), (x - PAD, y - PAD)); im.paste(i, (x, y)); where[n] = [round(v, 5) for v in ((x + .5) / W, 1 - (y + h - .5) / H, (x + w - .5) / W, 1 - (y + .5) / H)]  # left, bottom, right, top
    return im, where

if __name__ == '__main__':
    out = flags.get('out', os.path.join(HERE, '..', '..', 'app', 'data', 'scenery')); os.makedirs(out, exist_ok=True); all_ = {}
    for title, cells in SETS.items(): im, all_[title] = pack(cells); f = os.path.join(out, title + '.webp'); im.save(f, quality=82, method=6); print(title, im.size, len(cells), 'pictures', os.path.getsize(f) // 1000, 'KB')
    with open(os.path.join(out, 'cloths.json'), 'w') as f: f.write(json.dumps(all_, separators=(',', ':')) + '\n')
