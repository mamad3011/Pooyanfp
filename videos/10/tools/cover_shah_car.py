# V10 cover: real photo of Mohammad Reza Shah beside a car, warm B&W, series type.
# default: Finland 1970, Markku Lepola / Finnish Heritage Agency, CC BY 4.0. Args: src box(x0,y0,x1,y1) year out
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance, ImageOps
import math
W, H = 1080, 1920
import sys
SRC, BOX, YEAR, OUT = (sys.argv[1:5] + [None]*4)[:4] if len(sys.argv) > 1 else ("public/v10/img/shah-car-1970.jpg", "0.05,0.10,0.60,1.0", "1970", "videos/10/cover.jpg")
src = Image.open(SRC).convert("L")
x0, y0, x1, y1 = map(float, BOX.split(","))
hero = src.crop((int(x0*src.width), int(y0*src.height), int(x1*src.width), int(y1*src.height)))
hh = int(W * hero.height / hero.width); hero = hero.resize((W, hh), Image.LANCZOS)
hero = ImageOps.autocontrast(hero, cutoff=0.5); hero = ImageEnhance.Contrast(hero).enhance(1.12)
hero = hero.filter(ImageFilter.UnsharpMask(radius=2, percent=70, threshold=2))
hero = ImageOps.colorize(hero, (10, 9, 9), (247, 238, 220), mid=(128, 118, 104))
c = Image.new("RGB", (W, H), (11, 11, 12))
top = 300
m = Image.new("L", hero.size, 255); d = ImageDraw.Draw(m)
for y in range(160): d.line([(0, y), (W, y)], fill=int(255 * (y / 160) ** 1.5))
c.paste(hero, (0, top), m)
# vignette
vg = Image.new("L", (W // 4, H // 4), 0); vd = vg.load()
for yy in range(H // 4):
    for xx in range(W // 4):
        dx = (xx * 4 - 520) / 600; dy = (yy * 4 - 820) / 900
        vd[xx, yy] = int(255 * min(1.0, max(0.0, (math.hypot(dx, dy) - 0.5) / 0.65)) * 0.8)
c.paste(Image.new("RGB", (W, H), (8, 8, 9)), (0, 0), vg.resize((W, H), Image.BILINEAR))
d = ImageDraw.Draw(c, "RGBA")
for y in range(H):
    a = 0
    if y < top: a = 240
    if y > 1250: a = min(245, int((y - 1250) / 260 * 245))
    if a: d.line([(0, y), (W, y)], fill=(11, 11, 12, a))
FA = lambda s: ImageFont.truetype("public/fonts/Vazirmatn-Black.ttf", s)
FB = ImageFont.truetype("public/fonts/Vazirmatn-Bold.ttf", 46)
LAT = ImageFont.truetype("public/v04/fonts/InterDisplay-ExtraBoldItalic.otf", 30)
LAT2 = ImageFont.truetype("public/v04/fonts/InterDisplay-ExtraBoldItalic.otf", 24)
CREAM, RED, GOLD, DIM = (244, 241, 234), (227, 38, 44), (201, 164, 92), (244, 241, 234, 150)
lab = "ماشینِ آدم‌های معروف · قسمت ۱"
d.text((W // 2, 280), lab, font=FB, fill=CREAM, anchor="mm", direction="rtl")
lw = d.textlength(lab, font=FB, direction="rtl"); d.rectangle((W // 2 - lw / 2, 322, W // 2 + lw / 2, 328), fill=RED)
d.text((W - 60, 1250), YEAR, font=LAT2, fill=(201, 164, 92, 230), anchor="rm")
title = "فقط برای شاه"; size = 300
while d.textlength(title, font=FA(size), direction="rtl") > 920: size -= 10
d.text((W // 2, 1452), title, font=FA(size), fill=(0, 0, 0, 170), anchor="mm", direction="rtl")
d.text((W // 2, 1440), title, font=FA(size), fill=CREAM, anchor="mm", direction="rtl")
sub = "۳۴ تا در کل دنیا"; sw = d.textlength(sub, font=FA(62), direction="rtl")
d.polygon([(W/2 - sw/2 - 40, 1575), (W/2 + sw/2 + 50, 1575), (W/2 + sw/2 + 30, 1660), (W/2 - sw/2 - 60, 1660)], fill=RED)
d.text((W // 2, 1615), sub, font=FA(62), fill=CREAM, anchor="mm", direction="rtl")
d.text((W // 2, 1765), "BLACK GARAGE", font=LAT, fill=DIM, anchor="mm")
c.save(OUT, quality=94)
c.resize((540, 960)).save("/tmp/claude-0/-home-user-Pooyanfp/7e9d0fb9-806f-5ad8-9ca6-5e1d787e3c05/scratchpad/c10c.jpg")
