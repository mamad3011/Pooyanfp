# Black Garage series cover «ماشین‌های ایرانی» (1080x1920; everything that matters inside the centre 3:4, y 240..1680).
# SERIES="ماشینِ آدم‌های معروف" overrides the series label.
# python3 tools/ig-series-cover.py <photo> <cx,cy,zoom> <episode> <title> <red subtitle> <out.jpg> [blur boxes x0,y0,x1,y1;...]
import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance, ImageOps
photo, frame, ep, title, sub, out = sys.argv[1:7]
blurs = sys.argv[7] if len(sys.argv) > 7 else ""
W, H = 1080, 1920
src = Image.open(photo).convert("RGB")
for b in filter(None, blurs.split(";")):
    x0, y0, x1, y1 = map(int, b.split(",")); src.paste(src.crop((x0, y0, x1, y1)).filter(ImageFilter.GaussianBlur(10)), (x0, y0))
cx, cy, zoom = map(float, frame.split(","))
# hero: car window 1080 wide, centred on (cx,cy) of the source, placed around y=1000
hw = src.width / zoom; hh = hw * 1100 / 1080
box = (cx * src.width - hw / 2, cy * src.height - hh / 2, cx * src.width + hw / 2, cy * src.height + hh / 2)
hero = src.crop(tuple(int(v) for v in box)).resize((1080, 1100), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=2, percent=70, threshold=2))
# one grade for the whole series: a little contrast, slightly muted colour, warm shadows
hero = ImageEnhance.Contrast(hero).enhance(1.12); hero = ImageEnhance.Color(hero).enhance(0.85)
bg = src.resize((W, int(W * src.height / src.width))).resize((W, H)).filter(ImageFilter.GaussianBlur(50))
bg = ImageEnhance.Brightness(bg).enhance(0.28)
c = bg.copy(); c.paste(hero, (0, 430))
d = ImageDraw.Draw(c, "RGBA")
for y in range(H):
    a = 0
    if y < 700: a = 245 if y < 430 else int((700 - y) / 270 * 245)
    if y > 1230: a = max(a, min(250, int((y - 1230) / 260 * 250)))
    if a: d.line([(0, y), (W, y)], fill=(11, 11, 12, a))
FA = lambda s: ImageFont.truetype("public/fonts/Vazirmatn-Black.ttf", s)
FB = ImageFont.truetype("public/fonts/Vazirmatn-Bold.ttf", 46)
LAT = ImageFont.truetype("public/v04/fonts/InterDisplay-ExtraBoldItalic.otf", 30)
CREAM, RED, DIM = (244, 241, 234), (227, 38, 44), (244, 241, 234, 150)
# series label
import os
lab = f"{os.environ.get('SERIES', 'ماشین‌های ایرانی')} · قسمت {ep}"
d.text((W // 2, 330), lab, font=FB, fill=CREAM, anchor="mm", direction="rtl")
lw = d.textlength(lab, font=FB, direction="rtl")
d.rectangle((W // 2 - lw / 2, 372, W // 2 + lw / 2, 378), fill=RED)
# title: as large as fits 900 px
size = 300
while d.textlength(title, font=FA(size), direction="rtl") > 920: size -= 10
ty = 1390
d.text((W // 2, ty + 12), title, font=FA(size), fill=(0, 0, 0, 160), anchor="mm", direction="rtl")
d.text((W // 2, ty), title, font=FA(size), fill=CREAM, anchor="mm", direction="rtl")
sw = d.textlength(sub, font=FA(62), direction="rtl")
d.polygon([(W/2 - sw/2 - 40, 1560), (W/2 + sw/2 + 50, 1560), (W/2 + sw/2 + 30, 1645), (W/2 - sw/2 - 60, 1645)], fill=RED)
d.text((W // 2, 1600), sub, font=FA(62), fill=CREAM, anchor="mm", direction="rtl")
d.text((W // 2, 1760), "BLACK GARAGE", font=LAT, fill=DIM, anchor="mm")
c.save(out, quality=94)
